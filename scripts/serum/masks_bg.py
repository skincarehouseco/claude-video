"""Frames + foreground masks (person + bottles) for the background-swap ranges."""
import os, subprocess, numpy as np
from PIL import Image
from rembg import new_session
from fgmask import fg_mask
RANGES = [(565, 688), (944, 1018), (1263, 1313)]
s = new_session("u2net_human_seg")
for a, b in RANGES:
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", f"{a/30+0.001:.4f}", "-i", "public/serum/main.mp4",
                    "-frames:v", str(b - a + 1), "-start_number", str(a), "raw/mf/f_%04d.png"], check=True)
    for f in range(a, b + 1):
        if os.path.exists(f"raw/mk/f_{f:04d}.png"): continue
        Image.fromarray(fg_mask(Image.open(f"raw/mf/f_{f:04d}.png").convert("RGB"), s)).save(f"raw/mk/f_{f:04d}.png")
print("done")
