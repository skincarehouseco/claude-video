"""Whisper words -> src/otms2/captions.json, with fixes (re-listened clips: 'tiny bum' = tiny bumps; brand spelling Yello)."""
import json
raw = json.load(open("scripts/v4/transcript_raw.json"))
FIX = {"balm": "bumps", "yellow": "Yello"}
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
json.dump([dict(start=0.0, end=32.74, words=words)], open("src/otms2/captions.json", "w"), indent=0, ensure_ascii=False)
print(" ".join(f"{w['start']:.2f}:{w['text']}" for w in words))
