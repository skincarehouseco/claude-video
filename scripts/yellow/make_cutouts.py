"""Speaker cut-outs + framing data for the Yellow OTMS edit.
in: frames dir (f_0001.png.. from public/yellow/main.mp4), u2net_human_seg masks dir (same names)
out: public/yellow/cut/c_XXXX.webp (RGBA, lossy) and src/yellow/framing.json (head top / subject scale per frame)."""
import glob, os, sys, json, numpy as np
from PIL import Image, ImageFilter
fr, mk, out, js = sys.argv[1:5]
os.makedirs(out, exist_ok=True)
names = sorted(glob.glob(mk + "/f_*.png")); N = len(names)
load = lambda i: np.asarray(Image.open(names[i]).convert("L"), np.float32) / 255
CUTS = [0, 104, 242, N]  # shot boundaries (frames)
shot = lambda i: max(k for k in range(3) if CUTS[k] <= i)
tops = []
prev = load(0); cur = prev
for i in range(N):
    nxt = load(i + 1) if i + 1 < N else cur
    # temporal smoothing within a shot only (no bleeding across jump cuts)
    p = prev if i > 0 and shot(i - 1) == shot(i) else cur
    n = nxt if i + 1 < N and shot(i + 1) == shot(i) else cur
    m = 0.5 * cur + 0.25 * p + 0.25 * n
    a = Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.3))
    a = np.clip((np.asarray(a, np.float32) / 255 - 0.1) / 0.8, 0, 1)
    rows = np.where((a[:, 200:880] > 0.5).sum(1) > 25)[0]
    tops.append(int(rows[0]) if len(rows) else 1920)
    rgb = Image.open(f"{fr}/{os.path.basename(names[i])}").convert("RGB")
    rgb.putalpha(Image.fromarray((a * 255).astype(np.uint8)))
    rgb.save(f"{out}/c_{i:04d}.webp", quality=88, alpha_quality=90, method=4)
    prev, cur = cur, nxt
# subject scale for the studio section (shots 1-2): keep the head top at or below y=TARGET
TARGET = 560
raw = np.array([min(1.0, (1920 - TARGET) / max(1, 1920 - t)) for t in tops])
scale = raw.copy()
for k in range(2):
    a, b = CUTS[k], CUTS[k + 1]
    seg = raw[a:b]
    # smooth (gaussian, sigma 7 frames) but never above the raw need -> head never rises past TARGET by much
    x = np.arange(-21, 22); g = np.exp(-x**2 / (2 * 7**2)); g /= g.sum()
    pad = np.pad(seg, 21, mode="edge")
    sm = np.convolve(pad, g, mode="same")[21:-21]
    mn = np.array([seg[max(0, j - 8): j + 9].min() for j in range(len(seg))])
    sm2 = np.convolve(np.pad(np.minimum(sm, mn), 21, mode="edge"), g, mode="same")[21:-21]
    scale[a:b] = np.clip(sm2, 0.7, 1.0)
json.dump(dict(top=tops, scale=[round(float(s), 4) for s in scale]), open(js, "w"))
print("frames", N, "scale range shots1-2", scale[:242].min().round(3), scale[:242].max().round(3))
