"""Adds per-frame horizontal scale anchor to src/yellow/framing.json: which frame side(s) the speaker touches.
anchor 0 = left edge, 1 = right edge, 0.5 = centre; both = 1 when she touches both sides (edges get softened)."""
import glob, sys, json, numpy as np
from PIL import Image
mk, js = sys.argv[1:3]
d = json.load(open(js))
L, R = [], []
for p in sorted(glob.glob(mk + "/f_*.png")):
    a = np.asarray(Image.open(p).convert("L"))
    L.append(float((a[:, :4] > 128).any(1).mean())); R.append(float((a[:, -4:] > 128).any(1).mean()))
L, R = np.array(L), np.array(R)
lt, rt = (L > 0.04).astype(float), (R > 0.04).astype(float)
anchor = 0.5 + 0.5 * (rt - lt)
both = lt * rt
def smooth(x):
    cuts = (0, 104, 242, len(x))
    out = x.copy(); k = np.arange(-9, 10); g = np.exp(-k**2 / 18); g /= g.sum()
    for a, b in zip(cuts, cuts[1:]):
        out[a:b] = np.convolve(np.pad(x[a:b], 9, mode="edge"), g, mode="same")[9:-9]
    return out
d["anchor"] = [round(float(v), 3) for v in smooth(anchor)]
d["both"] = [round(float(v), 3) for v in smooth(both)]
json.dump(d, open(js, "w"))
print("anchor sample", d["anchor"][0:240:20]); print("both", d["both"][0:240:20])
