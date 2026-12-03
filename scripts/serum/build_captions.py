"""One-word captions for the BluMarine tiny-bumps video.
Whisper large-v3 word timings (scripts/serum/transcript_raw.json) with fixes from isolated re-transcription:
 "I dah be -cleanse" -> "I double cleanse"; "bampi" -> "bumpy"; "Blue Marine" -> "BluMarine";
 split hyphen tokens ("betul -betul", "bertahun -tahun") joined."""
import json
raw = json.load(open("scripts/serum/transcript_raw.json"))
W = [[w["w"].strip(), w["s"], w["e"]] for s in raw for w in s["words"]]
out = []
i = 0
while i < len(W):
    t, s, e = W[i]
    nxt = W[i + 1] if i + 1 < len(W) else None
    if nxt and nxt[0].startswith("-"):
        t, e = t + nxt[0], nxt[2]; i += 1
    if nxt and t == "Blue" and nxt[0] == "Marine":
        t, e = "BluMarine", nxt[2]; i += 1
    out.append([t, s, e]); i += 1
fixed = []
for t, s, e in out:
    if t == "dah" and 6.8 < s < 6.95: t = "double"
    if t == "be-cleanse.": t = "cleanse."
    if t == "bampi": t = "bumpy"
    fixed.append(dict(text=t, start=s, end=e))
json.dump([dict(start=fixed[0]["start"], end=43.83, words=fixed)], open("src/serum/captions.json", "w"), indent=0)
print(" ".join(w["text"] for w in fixed))
