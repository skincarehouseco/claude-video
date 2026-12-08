"""Whisper words -> src/serum2/captions.json ("back kuning" = beg kuning, the TikTok yellow basket)."""
import json
raw = json.load(open("scripts/v5/transcript_raw.json"))
FIX = {"back": "beg"}
words = []
for s in raw:
    for w in s["words"]:
        t = w["w"].strip(); core = t.rstrip(".,?!")
        if core in FIX: t = FIX[core] + t[len(core):]
        if t.startswith("-") and words:
            if "-" not in words[-1]["text"]:  # merge split hyphen tokens, max two parts per caption word
                words[-1]["text"] += t; words[-1]["end"] = w["e"]; continue
            t = t[1:]
        words.append(dict(text=t, start=w["s"], end=w["e"]))
json.dump([dict(start=0.0, end=24.8, words=words)], open("src/serum2/captions.json", "w"), indent=0, ensure_ascii=False)
print(" ".join(f"{w['start']:.2f}:{w['text']}" for w in words))
