"""Word-timed captions for the Yellow OTMS video.
Timings: Whisper large-v3 word timestamps (scripts/yellow/transcript_raw.json) with manual fixes:
 - "air kuku, kuih" -> "air kosong pun" (heard as the answer to "air biasa boleh ke?")
 - "air-air suka ... toner, acid" -> "I, I suka ... toner essence" (isolated re-transcription of 13.4-16.2 s)
 - "grape yogurt" -> "greek yogurt"; first-word onsets clamped to the segment starts."""
import json
W = [
 ("Yellow",0.00,0.54),("OTMS",0.54,1.10),("nak",1.14,1.40),("mix",1.68,1.94),("dengan",1.94,2.10),("air",2.10,2.42),("biasa",2.42,2.80),("boleh",2.80,3.08),("ke?",3.08,3.38),
 ("Kalau",3.48,3.62),("you",3.62,3.72),("nak",3.72,3.84),("mix",3.84,4.04),("yellow",4.04,4.22),("OTMS,",4.22,4.70),("nak",4.80,5.26),("mix",5.26,5.48),("dengan",5.48,5.64),("air",5.64,5.94),("kosong",5.94,6.40),("pun",6.56,7.20),("boleh",7.28,7.46),("je",7.46,7.72),("tau.",7.72,7.95),
 ("Selain",8.26,8.56),("air,",8.56,8.84),("you",8.84,9.16),("boleh",9.16,9.38),("mix",9.38,9.62),("juga",9.62,9.78),("dengan",9.78,10.06),("aloe",10.06,10.38),("vera",10.38,10.64),("gel,",10.64,10.90),("greek",11.16,11.44),("yogurt",11.44,12.00),("dan",12.00,12.30),("madu.",12.48,13.10),
 ("Kalau",13.52,13.66),("macam",13.66,13.88),("I,",13.88,14.08),("I",14.08,14.20),("suka",14.20,14.34),("mix",14.34,14.60),("dengan",14.60,14.78),("toner",14.78,15.08),("essence.",15.08,15.84),
 ("So",16.20,16.40),("boleh",16.40,16.68),("mixkan",16.68,17.08),("dengan",17.08,17.28),("produk",17.28,17.64),("yang",17.64,17.88),("ada",17.88,18.08),("hydrating,",18.08,18.68),("brightening",18.84,19.42),("and",19.42,19.60),("soothing",19.60,19.94),("ingredient.",19.94,20.50),
 ("Just",20.82,21.02),("elak",21.02,21.36),("yang",21.36,21.46),("ada",21.46,21.72),("acid-acid",21.72,22.30),("tu",22.30,22.36),("semua",22.36,22.58),("je,",22.58,22.74),("okay?",22.74,23.06),
]
# chunk boundaries (index of first word of each chunk) — short, meaningful phrases, max 22 chars
BREAKS = ["Yellow","mix@3","Kalau@9","yellow@13","nak@15","air@18","boleh@21","boleh@7","Selain","you@26","dengan@30","greek","Kalau@38","suka","So","produk","hydrating,","brightening","Just","acid-acid","okay?"]
starts = set()
for b in BREAKS:
    if "@" in b: starts.add(int(b.split("@")[1]))
    else: starts.add(next(i for i, w in enumerate(W) if w[0] == b))
chunks, cur = [], []
for i, w in enumerate(W):
    if i in starts and cur: chunks.append(cur); cur = []
    cur.append(w)
chunks.append(cur)
out = [dict(start=c[0][1], end=c[-1][2], words=[dict(text=a, start=s, end=e) for a, s, e in c]) for c in chunks]
for a, b in zip(out, out[1:]): a["end"] = round(min(b["start"], a["end"] + 0.45), 2)
out[-1]["end"] = 23.4
json.dump(out, open("src/yellow/captions.json", "w"), indent=1)
for c in out: print(f'{c["start"]:6.2f}-{c["end"]:6.2f}  ' + " ".join(w["text"] for w in c["words"]))
