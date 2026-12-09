"""Cut one Yello clip out of the live recording and generate its data file.

Usage: python3 prep_clip.py <clipId> <source.mp4> <transcript.json | transcripts_dir>
Reads   src/yello/cuts.json         {clipId: {segments: [[s,e],...], fix: {wrong: right}, keys: [...]}}
Writes  public/yello/<clipId>.mp4           1080x1920 30fps (source 720x1440 scaled 1.5x, 120px trimmed top/bottom)
        public/yello/<clipId>_voice.wav     cleaned, loudness-normalised voice with click-free joins
        src/yello/data/<clipId>.json        {id, durationFrames, cuts, chunks}
"""
import glob, json, os, re, subprocess, sys

cid, src, trdir = sys.argv[1], sys.argv[2], sys.argv[3]
cfg = json.load(open('src/yello/cuts.json'))[cid]
segs = cfg['segments']
# per-clip picture chain (default: 720x1440 live recording -> 1080x1920); may include a colour grade
vf = cfg.get('vf', 'scale=1080:2160:flags=lanczos,crop=1080:1920:0:120')
os.makedirs('public/yello', exist_ok=True)
os.makedirs('src/yello/data', exist_ok=True)

# ---------------------------------------------------------------- video + audio
# one accurately-seeked input per segment (re-using one long input in a filter graph buffers whole minutes of frames)
vparts, aparts, fc, inputs = [], [], [], []
for i, (s, e) in enumerate(segs):
    d = e - s
    inputs += ['-ss', f'{s:.3f}', '-t', f'{d + 0.05:.3f}', '-i', src]
    fc.append(f"[{i}:v]trim=duration={d:.3f},setpts=PTS-STARTPTS,fps=30,{vf},setsar=1[v{i}]")
    fc.append(f"[{i}:a]atrim=duration={d:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={max(0, d - 0.015):.3f}:d=0.015[a{i}]")
    vparts.append(f"[v{i}]"); aparts.append(f"[a{i}]")
fc.append(''.join(vparts) + f"concat=n={len(segs)}:v=1:a=0[vout]")
fc.append(''.join(aparts) + f"concat=n={len(segs)}:v=0:a=1[araw]")
fc.append("[araw]highpass=f=80,afftdn=nf=-30,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=2,"
          "loudnorm=I=-14:TP=-1.5:LRA=8,aresample=48000[aout]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(fc),
                '-map', '[vout]', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-an', f'public/yello/{cid}.mp4',
                '-map', '[aout]', '-ac', '2', '-c:a', 'pcm_s16le', f'public/yello/{cid}_voice.wav'], check=True)

# loudnorm adds a small fixed latency: re-align voice to picture by cross-correlating with the raw cut
def raw_cut_audio():
    parts = ''.join(f"[{i}:a]atrim=duration={e - s:.3f},asetpts=PTS-STARTPTS[r{i}];" for i, (s, e) in enumerate(segs))
    cat = ''.join(f"[r{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=0:a=1[r]"
    out = subprocess.run(['ffmpeg', '-v', 'error', *inputs, '-filter_complex', parts + cat, '-map', '[r]', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    return out
import numpy as np
ref = np.frombuffer(raw_cut_audio(), np.int16).astype(float)
cur = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'public/yello/{cid}_voice.wav', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(float)
n = min(len(ref), len(cur), 16000 * 12)
c = np.fft.irfft(np.fft.rfft(cur[:n], 2 * n) * np.conj(np.fft.rfft(ref[:n], 2 * n)))
lag = int(np.argmax(c)); lag = lag if lag < n else lag - 2 * n
if lag > 0:
    tmp = f'public/yello/{cid}_voice_tmp.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'public/yello/{cid}_voice.wav', '-af', f'atrim=start={lag / 16000:.4f},asetpts=N/SR/TB', tmp], check=True)
    os.replace(tmp, f'public/yello/{cid}_voice.wav')
print(f'{cid}: voice re-aligned by {lag / 16:.1f} ms')

# ---------------------------------------------------------------- words -> clip time
words = []
for p in ([trdir] if os.path.isfile(trdir) else sorted(glob.glob(os.path.join(trdir, '*.json')))):
    for sgm in json.load(open(p)):
        words += sgm['words']
words.sort(key=lambda w: w['s'])
fix = {k.lower(): v for k, v in cfg.get('fix', {}).items()}
keys = {k.lower() for k in cfg.get('keys', [])}

clip_words, off = [], 0.0
for si, (s, e) in enumerate(segs):
    seen = set()
    for w in words:
        mid = (w['s'] + w['e']) / 2
        if s <= mid < e and (w['s'], w['w']) not in seen:
            seen.add((w['s'], w['w']))
            text = w['w'].strip()
            core = re.sub(r'[^\w\'-]', '', text).lower()
            punct = re.sub(r'[\w\'-]', '', text)
            rep = fix.get(core)
            if rep == '':
                continue
            parts = (rep or text if rep else text).split() if rep else [text]
            if rep:
                parts = rep.split(); parts[-1] += punct
            ws, we = off + max(w['s'], s) - s, off + min(w['e'], e) - s
            step = (we - ws) / len(parts)
            for k, ptxt in enumerate(parts):
                ck = re.sub(r'[^\w]', '', ptxt).lower()
                if ptxt.startswith('-') and clip_words and clip_words[-1]['seg'] == si:
                    clip_words[-1]['w'] += ptxt; clip_words[-1]['e'] = round(ws + (k + 1) * step, 3)
                    continue
                clip_words.append({'w': ptxt, 's': round(ws + k * step, 3), 'e': round(ws + (k + 1) * step, 3), 'key': ck in keys, 'seg': si})
    off += e - s

# phrase-level corrections (context-dependent mishearings), matched on lowercase cores within a segment
core = lambda t: re.sub(r'[^\w]', '', t).lower()
for wrong, right in cfg.get('phrases', []):
    wl, rl = wrong.split(), right.split()
    i = 0
    while i <= len(clip_words) - len(wl):
        span = clip_words[i:i + len(wl)]
        if [core(x['w']) for x in span] == wl and len({x['seg'] for x in span}) == 1:
            ws, we, punct = span[0]['s'], span[-1]['e'], re.sub(r'[\w\'-]', '', span[-1]['w'])
            step = (we - ws) / len(rl)
            new = [{'w': t + (punct if k == len(rl) - 1 else ''), 's': round(ws + k * step, 3), 'e': round(ws + (k + 1) * step, 3),
                    'key': t.lower() in keys, 'seg': span[0]['seg']} for k, t in enumerate(rl)]
            if i == 0 or True:
                new[0]['w'] = new[0]['w'][0].upper() + new[0]['w'][1:] if span[0]['w'][:1].isupper() else new[0]['w']
            clip_words[i:i + len(wl)] = new
            i += len(rl)
        else:
            i += 1

chunks, cur_c = [], []
for w in clip_words:
    if cur_c and (w['seg'] != cur_c[-1]['seg'] or w['s'] - cur_c[-1]['e'] > 0.35 or len(cur_c) >= 3 or sum(len(x['w']) for x in cur_c) + len(w['w']) > 18
                  or re.search(r'[.?!,]$', cur_c[-1]['w'])):
        chunks.append(cur_c); cur_c = []
    cur_c.append(w)
if cur_c:
    chunks.append(cur_c)
for c in chunks:
    for w in c:
        w.pop('seg', None)
        if not w['key']:
            w.pop('key')

total = sum(e - s for s, e in segs)
cuts, acc = [], 0.0
for s, e in segs[:-1]:
    acc += e - s; cuts.append(round(acc, 3))
json.dump({'id': cid, 'durationFrames': round(total * 30), 'cuts': cuts, 'chunks': chunks},
          open(f'src/yello/data/{cid}.json', 'w'), ensure_ascii=False, indent=1)
print(cid, f'{total:.2f}s', len(chunks), 'caption chunks')
