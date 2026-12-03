import json, sys
from faster_whisper import WhisperModel
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=4)
import numpy as np, wave
wf = wave.open(sys.argv[1]); a = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768
segs, info = m.transcribe(a, language="ms", word_timestamps=True, beam_size=5, vad_filter=False,
    initial_prompt="Skincare TikTok, Bahasa Melayu campur English. serum, niacinamide, retinol, skin barrier, jerawat.")
out = []
for s in segs:
    out.append(dict(start=s.start, end=s.end, text=s.text, words=[dict(w=w.word, s=round(w.start,2), e=round(w.end,2)) for w in s.words]))
    print(f"{s.start:6.2f}-{s.end:6.2f} {s.text}", flush=True)
json.dump(out, open(sys.argv[2], "w"), indent=1, ensure_ascii=False)
