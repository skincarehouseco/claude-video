"""Speaker cut-outs (RGBA webp) for the behind-the-head frames, from u2net_human_seg masks in raw/mk.
Masks are smoothed over neighbouring frames of the same shot only (her own jump cuts are respected)."""
import glob, os, cv2, numpy as np
from PIL import Image, ImageFilter
CUTS = [92, 129, 154, 306, 343, 382, 565, 615, 773, 840, 894, 951, 1017, 1053, 1169, 1266, 1278, 1287]  # scene cuts (frames)
shot = lambda i: sum(c <= i for c in CUTS)
os.makedirs("public/serum/cut", exist_ok=True)
frames = sorted(int(os.path.basename(p)[2:6]) for p in glob.glob("raw/mk/f_*.png"))
have = set(frames)
load = lambda i: np.asarray(Image.open(f"raw/mk/f_{i:04d}.png").convert("L"), np.float32) / 255
for i in frames:
    cur = load(i)
    nb = [load(j) for j in (i - 1, i + 1) if j in have and shot(j) == shot(i)]
    m = cur if not nb else 0.5 * cur + 0.5 * sum(nb) / len(nb)
    m = np.maximum(m, (cur > 0.98).astype(np.float32))  # solid in this frame stays solid (no see-through bottles)
    # keep only the main body (her + the bottles in her hands); drops stray shelf objects
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8), 8)
    if n > 2:
        big = [k for k in range(1, n) if st[k, cv2.CC_STAT_AREA] >= 15000]  # her + bottles; small shelf bits dropped
        keep = cv2.dilate(np.isin(lab, big).astype(np.uint8), np.ones((15, 15), np.uint8))
        m = m * keep
    a = Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.3))
    a = np.clip((np.asarray(a, np.float32) / 255 - 0.1) / 0.8, 0, 1)
    rgb = Image.open(f"raw/mf/f_{i:04d}.png").convert("RGB")
    rgb.putalpha(Image.fromarray((a * 255).astype(np.uint8)))
    rgb.save(f"public/serum/cut/c_{i:04d}.webp", quality=88, alpha_quality=90, method=4)
print(len(frames), "cut-outs")
