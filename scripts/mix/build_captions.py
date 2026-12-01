"""Word-level captions for the 'mix' edit from Whisper large-v3 word timings, with manual corrections
(verified by re-decoding the ambiguous spans with large-v2 / medium, no prompt)."""
import json, re, os
ROOT = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(f"{ROOT}/transcript_raw.json"))
W = [{"t": w["w"].strip(), "s": w["s"], "e": w["e"]} for s in d["segments"] for w in s["words"]]
out = []
i = 0
while i < len(W):
    w = W[i]
    # 2.74-4.30: prompt-biased decode said "hari ni I night share"; unbiased decodes agree on "how are you? I'm Aishah."
    if w["t"] == "hari" and abs(w["s"] - 3.34) < 0.05:
        out += [{"t": "how", "s": 3.34, "e": 3.46}, {"t": "are", "s": 3.46, "e": 3.58}, {"t": "you?", "s": 3.58, "e": 3.80},
                {"t": "I'm", "s": 3.80, "e": 3.98}, {"t": "Aishah.", "s": 3.98, "e": 4.30}]
        i += 5; continue
    if w["t"] == "hudahkan": w = {**w, "t": "pudarkan"}
    if w["t"] == "-jaga": out[-1]["t"] += "-jaga"; out[-1]["e"] = w["e"]; i += 1; continue
    if w["t"] == "together." and w["s"] < 3: w = {**w, "t": "together?"}
    out.append(w); i += 1
words = out
HL_Y = {"vitamin", "c", "retinol", "retinol.", "niacinamide,", "niacinamide", "bha,", "hyaluronic", "acid.", "combo.", "yes.", "anything.",
        "brighten", "dark", "spots", "pagi", "malam.", "barrier.", "follow.", "vouchers,", "tips", "pudarkan", "parut", "jerawat"}
HL_R = {"never", "harsh", "masalah", "wrong.", "berjaga-jaga", "over", "exfoliate", "berhasil.", "tak", "separately.", "irritation", "irritation.", "redness"}
for k, w in enumerate(words):
    if w["t"] == "tak" and k + 1 < len(words) and words[k + 1]["t"] == "berhasil.": w["neg"] = 1
chunks, cur = [], []
def flush():
    if cur: chunks.append(list(cur)); cur.clear()
for k, w in enumerate(words):
    cur.append(w)
    nxt = words[k + 1] if k + 1 < len(words) else None
    gap = (nxt["s"] - w["e"]) if nxt else 9
    glue = w["t"].lower() in {"vitamin", "hyaluronic", "dark", "over", "skin", "parut", "waktu", "pada", "tekan"}
    if glue and len(cur) < 4: continue
    if re.search(r"[.,?!]$", w["t"]) or len(cur) >= 3 or gap > 0.25 or (cur[-1]["e"] - cur[0]["s"]) > 0.9 or len(" ".join(x["t"] for x in cur)) > 16:
        flush()
flush()
res = []
for j, c in enumerate(chunks):
    end = min(c[-1]["e"] + 0.35, chunks[j + 1][0]["s"]) if j + 1 < len(chunks) else c[-1]["e"] + 0.4
    res.append({"start": round(c[0]["s"], 3), "end": round(end, 3),
                "words": [{"text": x["t"], "start": round(x["s"], 3), "end": round(x["e"], 3),
                           "hl": "y" if x["t"].lower() in HL_Y else ("r" if (x["t"].lower().strip("?") in HL_R - {"tak"} or x.get("neg")) else "")} for x in c]})
json.dump(res, open(f"{ROOT}/../../src/mix/captions.json", "w"), ensure_ascii=False, indent=1)
print(len(res), "chunks"); print("\n".join(f"{c['start']:6.2f}-{c['end']:6.2f} " + " ".join(w['text'] for w in c['words']) for c in res))
