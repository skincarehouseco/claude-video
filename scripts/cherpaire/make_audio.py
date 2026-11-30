"""Synthesize soft, premium SFX + a quiet warm music bed for the Cherpaire edit.

Everything is generated from scratch (no third-party samples), so it is cleared
for commercial use. Usage: python3 make_audio.py public/cherpaire/audio
"""
import os, sys, wave
import numpy as np

SR = 48000
OUT = sys.argv[1] if len(sys.argv) > 1 else "public/cherpaire/audio"
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(11)


def save(name, x, peak=0.89):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    x = x / (np.max(np.abs(x)) or 1) * peak
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def t(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.004, d=0.3):
    tt = np.arange(n) / SR
    return np.minimum(tt / a, 1) * np.exp(-tt / d)


def lp(x, a):
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc); y[i] = acc
    return y


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---- soft pop: rounded bubble, no harsh click
tt = t(0.12)
f = 520 * np.exp(-tt / 0.025) + 240
pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.002, 0.035)
save("pop.wav", lp(pop, 0.35))

# ---- airy whoosh: band-limited noise swell with a gentle sweep
tt = t(0.5)
nz = rng.standard_normal(len(tt))
cut = 0.02 + 0.18 * np.sin(np.pi * tt / tt[-1]) ** 2
y = np.empty_like(nz); acc = 0.0
for i, v in enumerate(nz):
    acc += cut[i] * (v - acc); y[i] = acc
y = y - lp(y, 0.01)
shape = np.sin(np.pi * np.clip(tt / 0.5, 0, 1)) ** 1.6
L = y * shape; R = np.roll(y, 90) * shape
save("whoosh.wav", np.stack([L, R], 1), peak=0.7)

# ---- light tap: tiny wooden tick
tt = t(0.08)
tap = (np.sin(2 * np.pi * 1750 * tt) * 0.6 + np.sin(2 * np.pi * 820 * tt)) * env(len(tt), 0.0008, 0.012)
save("tap.wav", tap)

# ---- gentle chime: two soft bell partials (for the "YES" / key word)
def bell(fr, d=1.0, dec=0.35):
    tt = t(d)
    s = (np.sin(2 * np.pi * fr * tt) + 0.25 * np.sin(2 * np.pi * 2.0 * fr * tt) * np.exp(-tt / 0.12)
         + 0.08 * np.sin(2 * np.pi * 3.01 * fr * tt) * np.exp(-tt / 0.06))
    return s * env(len(tt), 0.003, dec)

ch = np.zeros(int(1.1 * SR))
b1 = bell(hz(88)); ch[:len(b1)] += b1 * 0.8
b2 = bell(hz(95)); o = int(0.07 * SR); ch[o:o + len(b2)] += b2[: len(ch) - o] * 0.55
save("chime.wav", ch, peak=0.6)

# ---- music bed: warm, slow, minimal (Fmaj9 - Am7 - Dm9 - Bbmaj9), 80 bpm, ~18 s
BPM = 80; beat = 60 / BPM; bars = 6
N = int((bars * 4 * beat + 3) * SR)
mL = np.zeros(N); mR = np.zeros(N)

def add(buf, s, at, g=1.0):
    i = int(at * SR); n = min(len(s), len(buf) - i)
    if n > 0:
        buf[i:i + n] += s[:n] * g

prog = [[53, 57, 60, 64, 67], [57, 60, 64, 67], [50, 53, 57, 60, 64], [46, 50, 53, 57, 60]]
for b in range(bars):
    chord = prog[b % 4]; t0 = b * 4 * beat
    pd = t(4 * beat + 0.8)
    pad = sum(np.sin(2 * np.pi * hz(n) * pd) + 0.4 * np.sin(2 * np.pi * hz(n) * 1.004 * pd) for n in chord)
    pad *= np.minimum(pd / 0.9, 1) * np.minimum((pd[-1] - pd) / 0.8 + 1e-4, 1) * 0.045
    add(mL, pad, t0); add(mR, np.roll(pad, 200), t0)
    bs = t(4 * beat)
    add(mL, np.sin(2 * np.pi * hz(chord[0] - 12) * bs) * env(len(bs), 0.02, 1.2) * 0.16, t0)
    add(mR, np.sin(2 * np.pi * hz(chord[0] - 12) * bs) * env(len(bs), 0.02, 1.2) * 0.16, t0)
    # soft e-piano plucks on beats 1, 2.5, 4
    for k, at in enumerate((0, 1.5, 3)):
        n = chord[(k + b) % len(chord)] + 12
        s = bell(hz(n), 1.4, 0.5) * 0.10
        add(mL, s, t0 + at * beat, 0.6); add(mR, s, t0 + at * beat + 0.01, 0.4)
    # whisper-quiet brushed hat on off-beats
    for k in range(4):
        nz = rng.standard_normal(int(0.05 * SR)); nz = (nz - lp(nz, 0.25)) * env(len(nz), 0.002, 0.015)
        add(mL, nz, t0 + (k + 0.5) * beat, 0.03); add(mR, nz, t0 + (k + 0.5) * beat + 0.004, 0.03)
music = np.stack([lp(mL, 0.6), lp(mR, 0.6)], 1)
fi = int(0.6 * SR); fo = int(1.5 * SR)
music[:fi] *= np.linspace(0, 1, fi)[:, None]; music[-fo:] *= np.linspace(1, 0, fo)[:, None]
save("music.wav", music, peak=0.7)
print("audio written to", OUT)
