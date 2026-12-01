# Per-frame analysis: every frame compared with previous (global diff + top-band/bottom-band diffs) -> event list
import sys, glob, numpy as np
from PIL import Image
src, fps = sys.argv[1], float(sys.argv[2])
fs = sorted(glob.glob(src + "/f_*.jpg")); prev = None; ev = []
for i, f in enumerate(fs):
    a = np.asarray(Image.open(f).convert("L").resize((72, 128)), np.float32)
    if prev is not None:
        d = np.abs(a - prev); g = d.mean(); top = d[:45].mean(); mid = d[45:95].mean(); bot = d[95:].mean()
        if g > 18: ev.append((i, "CUT", g))
        elif top > 7 and top > 2*mid: ev.append((i, "TOP-OVERLAY", top))
        elif bot > 7 and bot > 2*mid: ev.append((i, "BOTTOM-OVERLAY", bot))
        elif mid > 9: ev.append((i, "MID-CHANGE", mid))
    prev = a
for i, k, v in ev: print(f"{i:5d} {i/fps:6.2f}s {k:15s} {v:5.1f}")
print("frames", len(fs), "events", len(ev))
