"""Synthesised dramatic sound kit (no third-party samples): boom, heartbeat, swell and a tense music bed.
Usage: python3 scripts/lm/make_drama_audio.py   -> public/cherpaire/audio2/{boom,heartbeat,swell}.wav, public/lm/drama_bed.wav
"""
import os, wave
import numpy as np
SR = 48000
rng = np.random.default_rng(7)

def save(path, x, peak=0.9):
    x = np.asarray(x, float)
    if x.ndim == 1: x = np.stack([x, x], 1)
    x = x / (np.max(np.abs(x)) or 1) * peak
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())

t = lambda d: np.arange(int(d * SR)) / SR

# boom: pitched-down sine sweep + noise thump, long tail
tt = t(2.2); f = 30 + 90 * np.exp(-tt * 9)
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 1.6)
n = rng.standard_normal(len(tt)) * np.exp(-tt * 30) * 0.5
boom = np.tanh((boom + n) * 1.8)
save('public/cherpaire/audio2/boom.wav', boom)

# heartbeat: two soft low thumps
def thump(d=0.35, f0=55):
    x = t(d); return np.sin(2 * np.pi * f0 * x * (1 - 0.3 * x)) * np.exp(-x * 14)
hb = np.zeros(int(1.0 * SR)); a = thump(); b = thump(f0=48) * 0.75
hb[:len(a)] += a; s = int(0.24 * SR); hb[s:s + len(b)] += b
save('public/cherpaire/audio2/heartbeat.wav', hb)

# swell: rising filtered noise + tone, ends abruptly (pre-impact build)
tt = t(1.6); k = tt / tt[-1]
tone = np.sin(2 * np.pi * np.cumsum(110 + 330 * k ** 2) / SR) * 0.4
noise = rng.standard_normal(len(tt))
noise = np.convolve(noise, np.ones(30) / 30, 'same')
swell = (tone + noise * 0.8) * k ** 2.2
save('public/cherpaire/audio2/swell.wav', swell)

# tense bed (60 s): minor pad drone (A, C, E, low A) with slow tremolo + soft pulse every beat at 70 bpm
D = 60; tt = t(D)
pad = sum(np.sin(2 * np.pi * fr * tt + p) * g for fr, p, g in [(55, 0, 1), (110, .3, .6), (130.81, .7, .35), (164.81, 1.1, .3), (220, 1.7, .15)])
pad *= 0.55 + 0.45 * np.sin(2 * np.pi * 0.12 * tt) ** 2
pulse = np.zeros_like(tt); beat = 60 / 70
for i in range(int(D / beat)):
    s = int(i * beat * SR); x = thump(0.3, 50) * 0.5; pulse[s:s + len(x)] += x[:len(pulse) - s]
bed = pad * 0.7 + pulse
fade = np.minimum(1, np.minimum(tt / 2, (D - tt) / 3))
save('public/lm/drama_bed.wav', bed * fade, peak=0.7)
print('ok')
