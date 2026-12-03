"""u2net_human_seg masks for the frames that carry behind-the-head typography."""
import sys, subprocess, os
from rembg import new_session, remove
from PIL import Image
RANGES = [(0, 87), (314, 380), (1098, 1133)]  # frames: hook, "literally everything", "day to day"
s = new_session("u2net_human_seg")
for a, b in RANGES:
    for f in range(a, b + 1):
        p = f"raw/mf/f_{f:04d}.png"
        if not os.path.exists(p):
            subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", f"{f/30+0.001:.4f}", "-i", "public/serum/main.mp4", "-frames:v", "1", p], check=True)
        if os.path.exists(f"raw/mk/f_{f:04d}.png"): continue
        m = remove(Image.open(p), session=s, only_mask=True)
        m.save(f"raw/mk/f_{f:04d}.png")
print("done")
