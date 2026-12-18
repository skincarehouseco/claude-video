"""Original instrumental winter score for the Sichuan trip video (synthesised; no samples, no third-party audio).
usage: python3 sichuan/scripts/make_music.py [seconds] -> sichuan/public/audio/music.wav
Slow D-major pad + celesta/piano arpeggios + bass + string swell, gentle build, soft wind at the open and close."""
import numpy as np, wave, sys, pathlib

SR = 48000
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 110.5
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)
BPM = 64; BEAT = 60 / BPM; BAR = 4 * BEAT
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# progression (2 bars each): Dmaj9, Bm9, Gmaj7#11, A6sus4 -> A
CHORDS = [
    [50, 57, 62, 66, 69, 73, 76],   # D  A  D F# A C# E
    [47, 54, 62, 66, 69, 73],       # B  F# D F# A C#
    [43, 50, 59, 62, 66, 69, 73],   # G  D  B D F# A C#
    [45, 52, 61, 64, 66, 71, 76],   # A  E  C# E F# B E
]
def chord_at(t):
    return CHORDS[int(t // (2 * BAR)) % 4]

def env(n, a, r):
    e = np.ones(n)
    ai = min(n, int(a * SR)); ri = min(n - ai, int(r * SR))
    if ai: e[:ai] = np.linspace(0, 1, ai) ** 2
    if ri: e[n - ri:] = np.linspace(1, 0, ri) ** 1.5
    return e

def add(sig, t0, pan=0.0, gain=1.0):
    i = int(t0 * SR)
    if i >= N: return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.cos((pan + 1) * np.pi / 4)
    R[i:i + len(sig)] += sig * np.sin((pan + 1) * np.pi / 4)

def master_curve(t):
    """Overall intensity 0..1: soft open, build to ~75 s, resolve at the end."""
    return np.interp(t, [0, 6, 14, 40, 75, 95, 104, DUR], [0.35, 0.45, 0.6, 0.75, 1.0, 0.95, 0.7, 0.0])

# --- pad ---
for b in range(int(DUR / (2 * BAR)) + 1):
    t0 = b * 2 * BAR
    if t0 > DUR: break
    n = int((2 * BAR + 2.5) * SR); tt = np.arange(n) / SR
    sig = np.zeros(n)
    for k, m in enumerate(chord_at(t0)[1:]):
        f = midi(m)
        for det in (-0.12, 0.0, 0.13):
            ff = f * 2 ** (det / 12)
            sig += np.sin(2 * np.pi * ff * tt + rng.uniform(0, 6.28)) * (1 + 0.3 * np.sin(2 * np.pi * 0.2 * tt + k))
            sig += 0.18 * np.sin(2 * np.pi * 2 * ff * tt)
    sig *= env(n, 2.2, 2.6) * 0.016 * float(master_curve(t0))
    add(sig, t0, pan=0.0)

# --- bass (from bar 4) ---
for b in range(int(DUR / (2 * BAR)) + 1):
    t0 = b * 2 * BAR
    if t0 < 4 * BAR or t0 > DUR - 4: continue
    n = int(2 * BAR * SR); tt = np.arange(n) / SR
    f = midi(chord_at(t0)[0] - 12)
    sig = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt)) * env(n, 0.6, 1.5) * 0.07 * float(master_curve(t0))
    add(sig, t0)

# --- celesta / piano arpeggios ---
def pluck(f, dur=2.6, bright=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * tt) * np.exp(-tt * 1.6)
         + 0.45 * bright * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 3.2)
         + 0.18 * bright * np.sin(2 * np.pi * 3.01 * f * tt) * np.exp(-tt * 5.5)
         + 0.08 * np.sin(2 * np.pi * 4.2 * f * tt) * np.exp(-tt * 9))
    a = int(0.004 * SR); s[:a] *= np.linspace(0, 1, a)
    return s

t = 2 * BAR
step = 0
while t < DUR - 3:
    density = 1 if t < 22 else (2 if t < 92 else 1)       # quarter -> eighth -> quarter
    ch = chord_at(t)
    tones = sorted(set([m + 12 for m in ch[2:]] + [m + 24 for m in ch[2:4]]))
    pattern = [0, 2, 1, 3, 2, 4, 3, 1]
    m = tones[pattern[step % 8] % len(tones)]
    g = 0.11 * float(master_curve(t)) * (0.85 + 0.3 * rng.random())
    add(pluck(midi(m), bright=0.8 + 0.4 * float(master_curve(t))), t + rng.normal(0, 0.006), pan=rng.uniform(-0.45, 0.45), gain=g)
    t += BEAT / density; step += 1

# --- melody (high register, 40 s -> 100 s) ---
MEL = [(0, 78, 2), (2, 76, 1), (3, 73, 1), (4, 74, 3), (7, 71, 1), (8, 73, 2), (10, 69, 2), (12, 71, 3), (15, 73, 1),
       (16, 78, 2), (18, 81, 1), (19, 78, 1), (20, 76, 3), (23, 73, 1), (24, 74, 2), (26, 76, 2), (28, 73, 4)]
for rep, start in enumerate([40.0, 40.0 + 32 * BEAT]):
    for beat, m, ln in MEL:
        tt0 = start + beat * BEAT
        if tt0 > 100: break
        add(pluck(midi(m), dur=ln * BEAT + 2.2, bright=1.2), tt0, pan=0.15, gain=0.16 * float(master_curve(tt0)))

# --- string swell (45 s -> 100 s) ---
for b in range(int(DUR / (2 * BAR)) + 1):
    t0 = b * 2 * BAR
    if t0 < 44 or t0 > 100: continue
    n = int((2 * BAR + 2) * SR); tt = np.arange(n) / SR
    sig = np.zeros(n)
    for m in chord_at(t0)[2:5]:
        f = midi(m)
        for h in range(1, 7):
            sig += np.sin(2 * np.pi * f * h * tt * (1 + 0.0025 * np.sin(2 * np.pi * 5 * tt))) / h ** 1.6
    sig *= env(n, 2.8, 2.2) * 0.012 * float(master_curve(t0))
    add(sig, t0, pan=-0.2)

# --- final resolve chord ---
n = int(7 * SR); tt = np.arange(n) / SR
fin = sum(np.sin(2 * np.pi * midi(m) * tt) for m in [50, 57, 62, 66, 69, 74, 78]) * np.exp(-tt * 0.55) * 0.03
add(fin, DUR - 7.2)
for m in [74, 78, 81, 86]:
    add(pluck(midi(m), dur=5), DUR - 7.2 + [0, 0.25, 0.5, 0.75][[74, 78, 81, 86].index(m)], pan=0.2, gain=0.1)

# --- soft wind (natural texture) at the open and close ---
noise = rng.standard_normal(N)
spec = np.fft.rfft(noise); fr = np.fft.rfftfreq(N, 1 / SR)
spec *= np.exp(-((np.log(fr + 1) - np.log(500)) ** 2) / 1.2)
wind = np.fft.irfft(spec, N)
wind /= np.abs(wind).max()
tt = np.arange(N) / SR
wenv = np.interp(tt, [0, 2, 7, 10, DUR - 9, DUR - 5, DUR], [0, 1, 0.8, 0, 0, 0.6, 0]) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * tt) ** 2)
L += wind * wenv * 0.05; R += np.roll(wind, 2400) * wenv * 0.05

# --- reverb (stereo exponential-decay IR) ---
def reverb(x, seed):
    n = int(3.6 * SR); ir = np.random.default_rng(seed).standard_normal(n) * np.exp(-np.arange(n) / SR * 1.9)
    ir[: int(0.02 * SR)] = 0
    m = len(x) + n
    y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[: len(x)]
    return y / np.abs(ir).sum() * 18
wl, wr = reverb(L, 1), reverb(R, 2)
L, R = 0.72 * L + 0.42 * wl, 0.72 * R + 0.42 * wr

# fades, normalise to -1.5 dBFS peak
fade = np.interp(tt, [0, 0.8, DUR - 1.5, DUR], [0, 1, 1, 0])
L *= fade; R *= fade
peak = max(np.abs(L).max(), np.abs(R).max())
L, R = L / peak * 10 ** (-1.5 / 20), R / peak * 10 ** (-1.5 / 20)
out = pathlib.Path(__file__).resolve().parent.parent / 'public/audio/music.wav'
pcm = (np.stack([L, R], 1) * 32767).astype('<i2')
with wave.open(str(out), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', out, f'{DUR:.1f}s', 'rms dBFS', round(20 * np.log10(np.sqrt((L ** 2).mean())), 1))
