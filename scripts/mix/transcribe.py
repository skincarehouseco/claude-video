import sys, json
from faster_whisper import WhisperModel
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=4)
import soundfile as sf
audio, sr = sf.read(sys.argv[1], dtype="float32")
segs, info = m.transcribe(audio, language=sys.argv[3] if len(sys.argv)>3 else None, word_timestamps=True, beam_size=5, vad_filter=False,
    initial_prompt="Video skincare Malaysia, campur bahasa Melayu dan English. Cherpaire, serum, moisturizer, sunscreen, kulit, jerawat.")
out = []
for s in segs:
    out.append({"start": s.start, "end": s.end, "text": s.text, "words": [{"w": w.word, "s": w.start, "e": w.end, "p": w.probability} for w in s.words]})
    print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text}", flush=True)
json.dump({"lang": info.language, "segments": out}, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
