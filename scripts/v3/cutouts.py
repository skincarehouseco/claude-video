"""Lash video: u2net_human_seg cut-outs (RGBA webp) for the background-scene frames."""
import os, subprocess, cv2, numpy as np
from PIL import Image, ImageFilter
from rembg import new_session, remove
RANGES = [(275, 387), (460, 551)]  # 9.16-12.9 "clean your lash area", 15.34-18.4 "bacteria"
os.makedirs("raw/lash_mf", exist_ok=True); os.makedirs("raw/lash_mk", exist_ok=True); os.makedirs("public/lash/cut", exist_ok=True)
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", "public/lash/main.mp4", "-start_number", "0", "raw/lash_mf/f_%04d.png"], check=True)
s = new_session("u2net_human_seg")
want = [f for a, b in RANGES for f in range(a, b + 1)]
for f in want:
    p = f"raw/lash_mk/f_{f:04d}.png"
    if not os.path.exists(p):
        remove(Image.open(f"raw/lash_mf/f_{f:04d}.png"), session=s, only_mask=True).save(p)
load = lambda i: np.asarray(Image.open(f"raw/lash_mk/f_{i:04d}.png").convert("L"), np.float32) / 255
have = set(want)
for i in want:
    cur = load(i); nb = [load(j) for j in (i - 1, i + 1) if j in have]
    m = 0.5 * cur + 0.5 * sum(nb) / len(nb)
    m = np.maximum(m, (cur > 0.98).astype(np.float32))
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8), 8)
    if n > 2:
        big = [k for k in range(1, n) if st[k, cv2.CC_STAT_AREA] >= 15000]
        m = m * cv2.dilate(np.isin(lab, big).astype(np.uint8), np.ones((15, 15), np.uint8))
    a = Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.3))
    a = np.clip((np.asarray(a, np.float32) / 255 - 0.1) / 0.8, 0, 1)
    rgb = Image.open(f"raw/lash_mf/f_{i:04d}.png").convert("RGB"); rgb.putalpha(Image.fromarray((a * 255).astype(np.uint8)))
    rgb.save(f"public/lash/cut/c_{i:04d}.webp", quality=88, alpha_quality=90, method=4)
print("done", len(want))
