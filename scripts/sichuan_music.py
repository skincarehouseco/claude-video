"""Synthesize an original upbeat afro-pop groove for the Sichuan route video.

No samples: kick, shaker, rim, log-drum bass, marimba-like plucks and a pad are
all generated here.  Writes public/sichuan/music.wav (convert to mp3 with ffmpeg).

    python3 scripts/sichuan_music.py 56   # length in seconds
"""
import os, sys, wave
import numpy as np

SR = 44100
LENGTH = float(sys.argv[1]) if len(sys.argv) > 1 else 56
BPM = 110
beat = 60 / BPM
s16 = beat / 4
rng = np.random.default_rng(11)
N = int((LENGTH + 2) * SR)
L = np.zeros(N); R = np.zeros(N)


def t(d): return np.arange(int(d * SR)) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)


def add(s, at, pan=0.5, g=1.0):
    i = int(at * SR); n = min(len(s), N - i)
    if n <= 0: return
    L[i:i + n] += s[:n] * g * (1 - pan) * 2 ** 0.5
    R[i:i + n] += s[:n] * g * pan * 2 ** 0.5


def kick():
    tt = t(0.35)
    f = 48 + 110 * np.exp(-tt / 0.035)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.13)


def shaker(acc=1.0):
    tt = t(0.07)
    nz = rng.standard_normal(len(tt))
    nz = np.diff(np.concatenate([[0], nz]))  # crude highpass
    return nz * np.minimum(tt / 0.008, 1) * np.exp(-tt / 0.025) * 0.25 * acc


def rim():
    tt = t(0.08)
    return (np.sin(2 * np.pi * 1700 * tt) * 0.6 + rng.standard_normal(len(tt)) * 0.3) * np.exp(-tt / 0.018)


def clap():
    tt = t(0.25)
    nz = np.diff(np.concatenate([[0], rng.standard_normal(len(tt))]))
    e = np.exp(-tt / 0.06) + 0.6 * np.exp(-np.maximum(tt - 0.012, 0) / 0.01) * (tt > 0.012)
    return nz * e * 0.35


def logdrum(m, d=0.45):
    tt = t(d)
    f = hz(m) * (1 + 0.35 * np.exp(-tt / 0.02))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.25 * np.sin(2 * ph)) * np.minimum(tt / 0.004, 1) * np.exp(-tt / 0.2)


def marimba(m, d=0.5):
    tt = t(d); f = hz(m)
    s = np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt / 0.03)
    return s * np.minimum(tt / 0.002, 1) * np.exp(-tt / 0.16)


def pad(ch, d):
    tt = t(d)
    s = sum(np.sin(2 * np.pi * hz(n) * tt + k) + 0.5 * np.sin(2 * np.pi * hz(n) * 1.004 * tt)
            for k, n in enumerate(ch))
    return s * np.minimum(tt / 0.4, 1) * np.minimum((d - tt) / 0.3, 1) * 0.045


# A major-ish: A - F#m - D - E  (bright, travel-vlog)
prog = [(57, [69, 73, 76]), (54, [66, 69, 73]), (50, [62, 66, 69]), (52, [64, 68, 71])]
bass_rhythm = [0, 3, 6, 8, 10, 14]          # 16th positions
marimba_rhythm = [0, 2, 3, 6, 8, 11, 12, 14]
bar = 4 * beat
bars = int(LENGTH / bar) + 1
for b in range(bars):
    t0 = b * bar
    root, ch = prog[b % 4]
    intro = b < 2
    add(pad(ch, bar + 0.2), t0, 0.5, 1.0)
    for k in range(16):
        at = t0 + k * s16
        add(shaker(1.0 if k % 2 == 0 else 0.6), at, 0.7, 0.8)
        if not intro and k in (0, 4, 8, 12):
            add(kick(), at, 0.5, 0.75)
        if not intro and k in (3, 6, 11, 14):
            add(rim(), at, 0.35, 0.18)
        if not intro and k in (4, 12):
            add(clap(), at, 0.5, 0.5)
        if k in bass_rhythm and not intro:
            m = root - 12 + (7 if k == 10 else 0) + (12 if k == 14 else 0)
            add(logdrum(m), at, 0.5, 0.5)
        if k in marimba_rhythm:
            n = ch[(k // 2 + b) % 3] + (12 if k in (3, 11) else 0)
            add(marimba(n), at, 0.3 + 0.4 * ((k // 2) % 2), 0.22)

mix = np.stack([L, R], 1)[: int(LENGTH * SR)]
fade = np.ones(len(mix)); nf = int(1.5 * SR); fade[-nf:] = np.linspace(1, 0, nf)
mix *= fade[:, None]
mix = np.tanh(mix / np.max(np.abs(mix)) * 1.6) * 0.85
os.makedirs("public/sichuan", exist_ok=True)
with wave.open("public/sichuan/music.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("wrote", LENGTH, "s")
