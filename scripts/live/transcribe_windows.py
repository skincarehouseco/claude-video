"""Batch version of transcribe_window.py: one model load, many windows.
usage: python3 transcribe_windows.py <live.mp4> <out_dir> <threads> name:start:end [name:start:end ...]"""
import json, os, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

src, out_dir, threads = sys.argv[1], sys.argv[2], int(sys.argv[3])
os.makedirs(out_dir, exist_ok=True)
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=threads)
for spec in sys.argv[4:]:
    name, a, b = spec.split(":"); a, b = float(a), float(b)
    if os.path.exists(f"{out_dir}/{name}.json"): continue
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(a), "-t", str(b - a), "-i", src, "-vn", "-ac", "1", "-ar", "16000",
                          "-f", "s16le", "-"], capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    segs, _ = m.transcribe(audio, language="ms", beam_size=5, word_timestamps=True, vad_filter=True,
                           condition_on_previous_text=False,
                           initial_prompt="Live skincare Yello OTMS, serum, toner, moisturizer, jerawat, parut, jeragat, kunyit, oat.")
    words = [dict(w=w.word.strip(), s=round(a + w.start, 2), e=round(a + w.end, 2)) for s in segs for w in s.words]
    json.dump(dict(start=a, end=b, words=words), open(f"{out_dir}/{name}.json", "w"), ensure_ascii=False, indent=0)
    print(name, len(words), "words", flush=True)
print("ALL DONE", flush=True)
