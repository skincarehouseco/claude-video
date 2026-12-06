"""Whisper words -> src/lash/captions.json (one-word captions), with spelling fixes."""
import json
raw = json.load(open("scripts/v3/transcript_raw.json"))
FIX = {"ketumbir": "ketumbit", "Ketumbir": "Ketumbit"}
words = []
for s in raw:
    for w in s["words"]:
        t = w["w"].strip()
        core = t.rstrip(".,?!")
        if core in FIX: t = FIX[core] + t[len(core):]
        if t.startswith("-") and words:  # merge split hyphen tokens
            words[-1]["text"] += t; words[-1]["end"] = w["e"]; continue
        words.append(dict(text=t, start=w["s"], end=w["e"]))
json.dump([dict(start=0.0, end=37.4, words=words)], open("src/lash/captions.json", "w"), indent=0, ensure_ascii=False)
print(" ".join(f"{w['start']:.2f}:{w['text']}" for w in words))
