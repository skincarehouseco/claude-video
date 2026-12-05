"""Cut one Q&A clip out of the live recording.
usage: python3 cut_clip.py <live.mp4> <clips.json> <clip_id> <public_dir> <words_dir> <data_dir>

clips.json entry:
  "id": "clip01",
  "windows": ["wR", ...]            word-level transcripts (transcribe_windows.py) the clip draws from
  "keep": [[window, "first words", "last words"], ...]   kept phrases, in playback order
  "crop": [x, y, w, h]              9:16 window in the 720x1440 live frame (default 520x924 at 20,236)
  "blur": [[x, y, w, h], ...]       live-frame boxes to blur (burned-in live banners)
  "banner": {"src": [x,y,w,h], "dst": [x,y,w]}   keep the live's promo banner sharp, re-placed in the output frame
  "fix": {"heard": "correct", "word@1459.7": "word?"}  caption fixes (all / one occurrence);  "drop": ["um"] words never shown

Writes <public_dir>/live/<id>.mp4 (1080x1920, 30 fps, no audio), <public_dir>/live/<id>.wav (cleaned voice) and
<data_dir>/<id>.json (duration, jump-cut points and word-synced caption chunks, all in cut-clip seconds)."""
import json, os, re, subprocess, sys, tempfile

live, clips_json, cid, pub, words_dir, data_dir = sys.argv[1:7]
clip = next(c for c in json.load(open(clips_json)) if c["id"] == cid)
os.makedirs(f"{pub}/live", exist_ok=True); os.makedirs(data_dir, exist_ok=True)
WIN = {w: json.load(open(f"{words_dir}/{w}.json"))["words"] for w in clip["windows"]}
norm = lambda t: re.sub(r"[^a-z0-9]", "", t.lower())

def find(words, phrase, after):
    p = [norm(x) for x in phrase.split()]
    for i in range(len(words) - len(p) + 1):
        if words[i]["s"] >= after and all(norm(words[i + k]["w"]) == p[k] for k in range(len(p))):
            return i
    raise SystemExit(f"{cid}: phrase not found after {after}: {phrase!r}")

keep = []
for win, a, b, *opt in clip["keep"]:
    W = WIN[win]
    after = opt[0] if opt else 0
    i = find(W, a, after)
    j = find(W, b, W[i]["s"]) + len(b.split()) - 1
    s0 = W[i]["s"] - 0.1
    if i > 0: s0 = max(s0, W[i - 1]["e"] + 0.02)
    e0 = W[j]["e"] + 0.22
    if j + 1 < len(W): e0 = min(e0, max(W[j]["e"] + 0.04, W[j + 1]["s"] - 0.03))
    keep.append([round(s0, 2), round(e0, 2)])
print(cid, "keep", keep)
x, y, cw, ch = clip.get("crop", [20, 236, 520, 924])
banner = clip.get("banner")  # {"src": [x, y, w, h] in the live frame, "dst": [x, y, w] in the 1080x1920 output}

# ---------- video: crop 540x960 -> 1080x1920, blur burned-in banners, 30 fps ----------
def build_graph(boxes):
    """crop/scale graph with feathered blur patches over burned-in live overlays"""
    from PIL import Image, ImageDraw, ImageFilter
    vf, mask_inputs = [], []
    for i, (bx, by, bw, bh) in enumerate(boxes):
        F = 28  # feathered edge (px) so the frosted patch has no hard border
        m = Image.new("L", (bw, bh), 0)
        ImageDraw.Draw(m).rectangle([0 if bx == 0 else F, F, bw - 1 - (0 if bx + bw >= 720 else F), bh - 1 - F], fill=255)
        mp = os.path.join(tempfile.gettempdir(), f"{cid}_{bx}_{by}_{bw}_{bh}.png")
        m.filter(ImageFilter.GaussianBlur(F / 2.3)).save(mp)
        mask_inputs += ["-loop", "1", "-i", mp]
        vf.append(f"[v{i}]split[base{i}][b{i}];[b{i}]crop={bw}:{bh}:{bx}:{by},gblur=sigma=38:steps=3,format=yuva420p[bb{i}];"
                  f"[{i + 1}:v]format=gray[m{i}];[bb{i}][m{i}]alphamerge[bm{i}];[base{i}][bm{i}]overlay={bx}:{by}:shortest=1[v{i+1}]")
    post = f"crop={cw}:{ch}:{x}:{y},scale=1080:1920:flags=lanczos,unsharp=5:5:0.6,fps=30"
    n = len(vf)
    if not banner:
        return ";".join(["[0:v]null[v0]"] + vf + [f"[v{n}]{post},format=yuv420p[vout]"]), mask_inputs
    # keep the live's own promo banner sharp: lift it from the un-blurred frame, scale it into the top of
    # the 9:16 frame and feather it over the frosted band (graphics move below it, see LiveClip topY)
    (sx, sy, sw, sh), (dx, dy, dw) = banner["src"], banner["dst"]
    dh = round(dw * sh / sw / 2) * 2
    FB = 16
    m = Image.new("L", (dw, dh), 0)
    ImageDraw.Draw(m).rounded_rectangle([FB, FB, dw - 1 - FB, dh - 1 - FB], radius=28, fill=255)
    mp = os.path.join(tempfile.gettempdir(), f"{cid}_banner_{dw}x{dh}.png")
    m.filter(ImageFilter.GaussianBlur(FB / 2.3)).save(mp)
    mask_inputs += ["-loop", "1", "-i", mp]
    return ";".join(["[0:v]split[v0][bsrc]"] + vf + [
        f"[v{n}]{post}[main]",
        f"[bsrc]crop={sw}:{sh}:{sx}:{sy},scale={dw}:{dh}:flags=lanczos,unsharp=5:5:0.5,fps=30,format=yuva420p[bn]",
        f"[{n + 1}:v]format=gray[bm]", "[bn][bm]alphamerge[ba]",
        f"[main][ba]overlay={dx}:{dy}:shortest=1,format=yuv420p[vout]"]), mask_inputs

def boxes_for(t):
    """the live's overlay layout changed during the stream: "blur_from": [[t, boxes], ...] overrides "blur" from t on"""
    boxes = clip.get("blur", [])
    for t0, bx in sorted(clip.get("blur_from", [])):
        if t >= t0: boxes = bx
    return boxes

tmp = tempfile.mkdtemp(prefix=f"{cid}_")
segs = []
CAPTIONS_ONLY = os.environ.get("CAPTIONS_ONLY") == "1"  # re-time captions without re-encoding media
for k, (s0, e0) in enumerate([] if CAPTIONS_ONLY else keep):
    # one segment at a time (low memory): accurate seek, crop/blur/scale, short audio fades against clicks
    d = e0 - s0
    sv, sa = f"{tmp}/s{k}.mp4", f"{tmp}/s{k}.wav"
    graph, mask_inputs = build_graph(boxes_for(s0))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s0:.3f}", "-t", f"{d:.3f}", "-i", live, *mask_inputs,
                    "-filter_complex", graph, "-map", "[vout]", "-c:v", "libx264", "-crf", "12", "-preset", "fast", "-an", sv,
                    "-map", "0:a", "-af", f"afade=t=in:d=0.02,afade=t=out:st={max(0, d - 0.03):.3f}:d=0.03",
                    "-ar", "48000", "-ac", "1", sa], check=True)
    segs.append((sv, sa))
ins = []
for sv, sa in segs: ins += ["-i", sv, "-i", sa]
cat = "".join(f"[{2 * k}:v][{2 * k + 1}:a]" for k in range(len(segs))) + f"concat=n={len(segs)}:v=1:a=1[cv][ca]"
voice = ("[ca]highpass=f=80,afftdn=nf=-30,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,"
         "loudnorm=I=-15:TP=-1.5:LRA=9,aresample=48000[aout]")
if not CAPTIONS_ONLY: subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", f"{cat};{voice}",
                "-map", "[cv]", "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-an", f"{pub}/live/{cid}.mp4",
                "-map", "[aout]", "-ac", "2", f"{pub}/live/{cid}.wav"], check=True)
subprocess.run(["rm", "-rf", tmp])

# ---------- captions: words inside the keep ranges, shifted to the cut timeline ----------
W = sorted({(w["s"], w["e"], w["w"]): w for ws in WIN.values() for w in ws}.values(), key=lambda w: w["s"])
fix, drop = clip.get("fix", {}), set(clip.get("drop", []))
offs, acc = [], 0.0
for s, e in keep:
    offs.append((s, e, acc)); acc += e - s
cuts = [round(o[2], 3) for o in offs[1:]]
PROPER = {"yello", "otms", "tata", "galtier", "snowmeric", "zarzou", "bloom", "hq", "ttc", "i", "bha", "aha", "ha", "nurin",
          "allah", "kishi", "korean", "indonesian", "thailand", "vitamin", "c", "pie", "pih", "spf"}
words = []
for s, e, o in offs:  # in playback order
    first = True
    for w in W:
        if not (s <= (w["s"] + w["e"]) / 2 < e): continue
        t = fix.get(f'{w["w"]}@{w["s"]:.1f}', fix.get(w["w"], w["w"]))
        if not t or norm(t) in drop: continue
        if t.startswith("-") and words and not first:  # Whisper splits reduplication: "mahal" "-mahal"
            words[-1]["w"] += t; words[-1]["e"] = round(min(e, w["e"]) - s + o, 2); continue
        core = norm(t)
        if core not in PROPER and not re.match(r"^[A-Z0-9]{2,}[.,?!]?$", t): t = t.lower()
        if core == "i": t = t.upper()
        if core in PROPER and t[0].islower() and core not in ("i",):
            t = fix.get(core, t[0].upper() + t[1:]) if core not in ("vitamin", "c") else t
        if not words or re.search(r"[.?!]$", words[-1]["w"]): t = t[0].upper() + t[1:]
        words.append(dict(w=t, s=round(max(s, w["s"]) - s + o, 2), e=round(min(e, w["e"]) - s + o, 2)))
        first = False
for w in words:  # clamp long onsets (Whisper often stretches the first word)
    if w["e"] - w["s"] > 0.6: w["s"] = round(w["e"] - 0.6, 2)
chunks, cur = [], []
def flush():
    if cur: chunks.append(dict(start=cur[0]["s"], end=cur[-1]["e"], words=[dict(text=c["w"], start=c["s"], end=c["e"]) for c in cur]))
def crosses_cut(a, b): return any(a["e"] <= c + 0.01 and b["s"] >= c - 0.01 for c in cuts)
for w in words:
    if cur:
        gap = w["s"] - cur[-1]["e"]
        txt = " ".join(c["w"] for c in cur + [w])
        if gap > 0.45 or len(txt) > 22 or len(cur) >= 4 or re.search(r"[.,!?]$", cur[-1]["w"]) or crosses_cut(cur[-1], w):
            flush(); cur = []
    cur.append(w)
flush()
for a, b in zip(chunks, chunks[1:]):
    a["end"] = round(min(b["start"], a["end"] + 0.5), 2)
if chunks: chunks[-1]["end"] = round(min(acc, chunks[-1]["end"] + 0.5), 2)
json.dump(dict(id=cid, duration=round(acc, 3), cuts=cuts, captions=chunks), open(f"{data_dir}/{cid}.json", "w"), ensure_ascii=False, indent=1)
print(cid, f"{acc:.1f}s", len(cuts), "cuts", len(chunks), "caption chunks")
