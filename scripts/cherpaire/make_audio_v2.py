"""CapCut-style SFX kit + playful music bed for the Cherpaire v2 edit.

All sounds are synthesized here from scratch (no third-party samples), so they are
cleared for commercial use. Usage: python3 make_audio_v2.py public/cherpaire/audio2
"""
import os, sys, wave
import numpy as np

SR = 48000
OUT = sys.argv[1] if len(sys.argv) > 1 else "public/cherpaire/audio2"
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(23)


def save(name, x, peak=0.9):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    x = x / (np.max(np.abs(x)) or 1) * peak
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def t(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.003, d=0.2):
    tt = np.arange(n) / SR
    return np.minimum(tt / a, 1) * np.exp(-tt / d)


def onepole(x, a):
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc); y[i] = acc
    return y


def hp(x, a):
    return x - onepole(x, a)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


# pop — bubbly "plop" (CapCut-style)
tt = t(0.14)
f = 1100 * np.exp(-tt / 0.018) + 380
save("pop.wav", np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.0015, 0.045))

# whoosh — airy swish with stereo sweep
tt = t(0.55)
nz = rng.standard_normal(len(tt))
cut = 0.015 + 0.25 * np.sin(np.pi * tt / tt[-1]) ** 2
y = np.empty_like(nz); acc = 0.0
for i, v in enumerate(nz):
    acc += cut[i] * (v - acc); y[i] = acc
y = hp(y, 0.008)
shape = np.sin(np.pi * tt / tt[-1]) ** 1.5
pan = np.linspace(0.2, 0.8, len(tt))
save("whoosh.wav", np.stack([y * shape * (1 - pan), y * shape * pan], 1), 0.75)

# camera shutter — mechanical click-clack
sh = np.zeros(int(0.22 * SR))
for at, g, d in ((0.0, 1.0, 0.006), (0.075, 0.8, 0.009)):
    n = int(0.04 * SR); nz = hp(rng.standard_normal(n), 0.25) * env(n, 0.0004, d)
    th = np.sin(2 * np.pi * 180 * t(0.04)) * env(n, 0.001, 0.012) * 0.6
    i = int(at * SR); sh[i:i + n] += (nz + th) * g
save("shutter.wav", sh)

# comedic impact — punchy boom with transient
tt = t(0.9)
f = 38 + 110 * np.exp(-tt / 0.07)
boom = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * env(len(tt), 0.001, 0.32)
tr = onepole(rng.standard_normal(len(tt)), 0.4) * env(len(tt), 0.0005, 0.03) * 0.8
save("impact.wav", boom + tr)

# ding — bright notification bell
def bell(fr, d=1.2, dec=0.4):
    tt = t(d)
    return (np.sin(2 * np.pi * fr * tt) + 0.5 * np.sin(2 * np.pi * 2.76 * fr * tt) * np.exp(-tt / 0.15)
            + 0.25 * np.sin(2 * np.pi * 5.4 * fr * tt) * np.exp(-tt / 0.05)) * env(len(tt), 0.002, dec)
save("ding.wav", bell(1568), 0.7)

# satisfying click
tt = t(0.05)
save("click.wav", (np.sin(2 * np.pi * 2400 * tt) * 0.5 + np.sin(2 * np.pi * 1200 * tt)) * env(len(tt), 0.0003, 0.006))

# record scratch — read a tonal/noisy source with a back-and-forth "hand" speed curve
src_t = t(3.0)
src = (np.sign(np.sin(2 * np.pi * 196 * src_t)) * 0.3 + np.sign(np.sin(2 * np.pi * 247 * src_t)) * 0.25
       + onepole(rng.standard_normal(len(src_t)), 0.3) * 0.6)
dur = 0.42; tt = t(dur)
rate = np.interp(tt, [0, 0.07, 0.12, 0.2, 0.26, 0.34, dur], [0.3, 3.2, -2.6, -2.4, 2.8, 1.2, 0.0])
pos = np.clip(1.2 * SR + np.cumsum(rate), 0, len(src) - 2)
scr = np.interp(pos, np.arange(len(src)), src) * np.minimum(np.abs(rate) / 2.5, 1) ** 0.7
scr = hp(onepole(scr, 0.55), 0.03) * env(len(tt), 0.002, 0.5)
save("scratch.wav", scr)

# riser — short suspense swell
tt = t(0.55)
nz = rng.standard_normal(len(tt)); cut = 0.01 + 0.35 * (tt / tt[-1]) ** 2
y = np.empty_like(nz); acc = 0.0
for i, v in enumerate(nz):
    acc += cut[i] * (v - acc); y[i] = acc
tone = np.sin(2 * np.pi * np.cumsum(300 + 900 * (tt / tt[-1]) ** 2) / SR) * 0.35
save("riser.wav", (hp(y, 0.02) + tone) * (tt / tt[-1]) ** 2.2, 0.6)

# sparkle — tiny glitter run
sp = np.zeros(int(0.8 * SR))
for k, m in enumerate([88, 91, 95, 100, 103]):
    b = bell(hz(m), 0.5, 0.12) * (0.8 - k * 0.1); i = int(k * 0.045 * SR); sp[i:i + len(b)] += b[: len(sp) - i]
save("sparkle.wav", sp, 0.55)

# ---- playful music bed: 108 bpm, pizzicato + bouncy bass + finger snaps (~17 s)
BPM = 108; beat = 60 / BPM; bars = 8
N = int((bars * 4 * beat + 2) * SR)
mL = np.zeros(N); mR = np.zeros(N)

def add(buf, s, at, g=1.0):
    i = int(at * SR); n = min(len(s), len(buf) - i)
    if n > 0:
        buf[i:i + n] += s[:n] * g

def pluck(fr, d=0.5, dec=0.12):
    tt = t(d)
    s = np.sin(2 * np.pi * fr * tt) + 0.4 * np.sin(2 * np.pi * 2 * fr * tt) * np.exp(-tt / 0.05) + 0.15 * np.sin(2 * np.pi * 3 * fr * tt) * np.exp(-tt / 0.03)
    return s * env(len(tt), 0.002, dec)

prog = [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]]  # Cmaj7 Am7 Dm7 G7
pattern = [0, 2, 1, 3, 2, 1, 3, 2]
for b in range(bars):
    ch = prog[b % 4]; t0 = b * 4 * beat
    for k in range(8):
        n = ch[pattern[k]] + 12
        s = pluck(hz(n)) * (0.16 if k % 2 == 0 else 0.11)
        add(mL, s, t0 + k * beat / 2, 0.65 if k % 2 else 0.4); add(mR, s, t0 + k * beat / 2, 0.4 if k % 2 else 0.65)
    for k, at in enumerate((0, 1.5, 2, 3.5)):
        bs = pluck(hz(ch[0] - 24 + (7 if k == 2 else 0)), 0.4, 0.15) * 0.35
        add(mL, bs, t0 + at * beat); add(mR, bs, t0 + at * beat)
    for k in (1, 3):  # snap
        nz = hp(rng.standard_normal(int(0.08 * SR)), 0.2) * env(int(0.08 * SR), 0.0008, 0.02)
        add(mL, nz, t0 + k * beat, 0.12); add(mR, nz, t0 + k * beat + 0.003, 0.12)
    for k in range(4):  # soft kick
        kk = t(0.2); kick = np.sin(2 * np.pi * (45 + 80 * np.exp(-kk / 0.025)) * kk) * env(len(kk), 0.001, 0.07)
        add(mL, kick, t0 + k * beat, 0.25); add(mR, kick, t0 + k * beat, 0.25)
music = np.stack([onepole(mL, 0.5), onepole(mR, 0.5)], 1)
fi = int(0.3 * SR); fo = int(1.2 * SR)
music[:fi] *= np.linspace(0, 1, fi)[:, None]; music[-fo:] *= np.linspace(1, 0, fo)[:, None]
save("music.wav", music, 0.7)
print("written", OUT)
