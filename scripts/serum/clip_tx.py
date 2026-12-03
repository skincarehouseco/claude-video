import sys, wave, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=4)
wf = wave.open(sys.argv[1]); a = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768
for rng in sys.argv[2:]:
    s, e = map(float, rng.split('-'))
    for lang in ("ms", "en"):
        segs, _ = m.transcribe(a[int(s*16000):int(e*16000)], language=lang, beam_size=5)
        print(rng, lang, '|', ' '.join(x.text for x in segs), flush=True)
