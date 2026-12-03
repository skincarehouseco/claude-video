"""Final foreground masks for the background scenes: u2net_human_seg (every frame) max BiRefNet-portrait
(every 2nd frame; in-between frames take the mean of their neighbours)."""
import os, numpy as np
from PIL import Image
from rembg import new_session, remove
RANGES = [(160, 226), (565, 688), (944, 1018), (1263, 1313)]
s = new_session("u2net_human_seg")
L = lambda p: np.asarray(Image.open(p).convert("L"), np.float32)
for a, b in RANGES:
    for f in range(a, b + 1):
        hm = np.asarray(remove(Image.open(f"raw/mf/f_{f:04d}.png").convert("RGB"), session=s, only_mask=True), np.float32)
        p = f"raw/bi/f_{f:04d}.png"
        if os.path.exists(p): bi = L(p)
        else:
            nb = [L(f"raw/bi/f_{g:04d}.png") for g in (f - 1, f + 1) if os.path.exists(f"raw/bi/f_{g:04d}.png")]
            bi = sum(nb) / len(nb) if nb else hm
        Image.fromarray(np.maximum(hm, bi).astype(np.uint8)).save(f"raw/mk/f_{f:04d}.png")
print("combined")
