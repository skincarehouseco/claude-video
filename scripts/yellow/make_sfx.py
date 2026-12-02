"""Extra synthesized SFX for the Yellow OTMS edit (no third-party samples): click, bubble, impact, riser, nope."""
import numpy as np, wave, os, sys
SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else "public/audio"
rng = np.random.default_rng(3)
t = lambda d: np.arange(int(d * SR)) / SR

def save(name, x, peak=0.89):
    x = np.asarray(x, float); x = x / (np.max(np.abs(x)) or 1) * peak
    x = np.stack([x, x], 1)
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def lp(x, a):
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += a * (v - acc); y[i] = acc
    return y

# click: short filtered tick
tt = t(0.06); click = rng.normal(0, 1, len(tt)) * np.exp(-tt / 0.004) + 0.6 * np.sin(2*np.pi*2400*tt) * np.exp(-tt / 0.01)
save("click.wav", click)
# bubble: upward pitch blip
tt = t(0.16); f = 380 + 1400 * (tt / 0.16) ** 1.6
bub = np.sin(2*np.pi*np.cumsum(f)/SR) * np.minimum(tt/0.004, 1) * np.exp(-tt / 0.05)
save("bubble.wav", bub)
# impact: soft sub thump + noise tail
tt = t(0.7); f = 120 * np.exp(-tt / 0.08) + 45
imp = np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-tt / 0.22) + 0.25 * lp(rng.normal(0, 1, len(tt)), 0.08) * np.exp(-tt / 0.09)
save("impact.wav", imp)
# riser: filtered noise swell + rising tone
tt = t(1.0); sw = (tt / 1.0) ** 2
noise = lp(rng.normal(0, 1, len(tt)), 0.05) * sw
tone = 0.3 * np.sin(2*np.pi*np.cumsum(300 + 900*sw)/SR) * sw
ris = (noise + tone) * np.minimum((1.0 - tt) / 0.03, 1)
save("riser.wav", ris, 0.7)
# nope: two descending soft buzz notes (comedic "uh-uh")
def note(fr, d):
    tt = t(d); s = sum(np.sin(2*np.pi*fr*k*tt) / k for k in range(1, 7))
    return lp(s, 0.2) * np.minimum(tt / 0.01, 1) * np.exp(-tt / (d * 0.7))
nope = np.concatenate([note(330, 0.16), np.zeros(int(0.04*SR)), note(247, 0.3)])
save("nope.wav", nope, 0.8)
print("ok")
