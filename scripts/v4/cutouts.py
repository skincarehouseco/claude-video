"""OTMS2 video: u2net_human_seg cut-outs (RGBA webp) for the background-scene frames."""
import os, subprocess, cv2, numpy as np
from PIL import Image, ImageFilter
from rembg import new_session, remove
RANGES = [(632, 736)]  # 21.07-24.53 period / tidur lambat (incl. cross-fade margins)
os.makedirs("raw/otms2_mf", exist_ok=True); os.makedirs("raw/otms2_mk", exist_ok=True); os.makedirs("public/otms2/cut", exist_ok=True)
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", "public/otms2/main.mp4", "-start_number", "0", "raw/otms2_mf/f_%04d.png"], check=True)
s = new_session("u2net_human_seg")
want = [f for a, b in RANGES for f in range(a, b + 1)]
for f in want:
    p = f"raw/otms2_mk/f_{f:04d}.png"
    if not os.path.exists(p):
        remove(Image.open(f"raw/otms2_mf/f_{f:04d}.png"), session=s, only_mask=True).save(p)
load = lambda i: np.asarray(Image.open(f"raw/otms2_mk/f_{i:04d}.png").convert("L"), np.float32) / 255
have = set(want)
for i in want:
    cur = load(i); nb = [load(j) for j in (i - 1, i + 1) if j in have]
    m = 0.5 * cur + 0.5 * sum(nb) / len(nb)
    m = np.maximum(m, (cur > 0.98).astype(np.float32))
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8), 8)
    if n > 2:
        big = [k for k in range(1, n) if st[k, cv2.CC_STAT_AREA] >= 15000]
        m = m * cv2.dilate(np.isin(lab, big).astype(np.uint8), np.ones((15, 15), np.uint8))
    # her face is covered in yellow mask paste, which the person model sometimes drops: add saturated-yellow regions
    # that touch the body mask (shelf boxes elsewhere in the frame do not touch her, so they stay out)
    hsv = cv2.cvtColor(cv2.imread(f"raw/otms2_mf/f_{i:04d}.png"), cv2.COLOR_BGR2HSV)
    yel = cv2.inRange(hsv, (14, 150, 120), (36, 255, 255))  # the paste is deep, saturated yellow; shelf boxes are pale
    yel = cv2.morphologyEx(yel, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    body = cv2.dilate((m > 0.5).astype(np.uint8), np.ones((7, 7), np.uint8))
    yel = yel * cv2.dilate((m > 0.5).astype(np.uint8), np.ones((41, 41), np.uint8))  # only gaps near her, never far shelf areas
    n2, lab2, st2, _ = cv2.connectedComponentsWithStats((yel > 0).astype(np.uint8), 8)
    touch = [k for k in range(1, n2) if (body[lab2 == k] > 0).any() and st2[k, cv2.CC_STAT_AREA] > 3000]
    m = np.maximum(m, np.isin(lab2, touch).astype(np.float32))
    m = np.maximum(m, cv2.morphologyEx((m > 0.5).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)).astype(np.float32))
    # fill interior holes (the textured yellow mask on her face sometimes reads as background -> see-through patches)
    solid = (m > 0.45).astype(np.uint8)
    ff = solid.copy(); h, w = ff.shape
    cv2.floodFill(ff, np.zeros((h + 2, w + 2), np.uint8), (0, 0), 2)
    m = np.maximum(m, (ff == 0).astype(np.float32))
    a = Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.3))
    a = np.clip((np.asarray(a, np.float32) / 255 - 0.3) / 0.4, 0, 1)  # firmer edges: no ghost hands
    rgb = Image.open(f"raw/otms2_mf/f_{i:04d}.png").convert("RGB"); rgb.putalpha(Image.fromarray((a * 255).astype(np.uint8)))
    rgb.save(f"public/otms2/cut/c_{i:04d}.webp", quality=88, alpha_quality=90, method=4)
print("done", len(want))
