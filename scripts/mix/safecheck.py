"""Report frames whose graphics (alpha > 110, i.e. ignoring soft shadows/glows) leave the strict safe zone."""
import glob, re, sys, numpy as np
from PIL import Image
L, T, R, B = 80, 220, 880, 1420
bad = {}
files = sorted(glob.glob(sys.argv[1] + "/*.png"))
for fp in files:
    n = int(re.findall(r"(\d+)\.png$", fp)[0])
    a = np.asarray(Image.open(fp).getchannel("A")) > 110
    if not a.any(): continue
    ys, xs = np.where(a)
    v = []
    if xs.min() < L: v.append(f"L{L - xs.min()}")
    if xs.max() >= R: v.append(f"R{xs.max() - R + 1}")
    if ys.min() < T: v.append(f"T{T - ys.min()}")
    if ys.max() >= B: v.append(f"B{ys.max() - B + 1}")
    if v: bad[n] = (" ".join(v), int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))
# group consecutive frames
runs, prev = [], None
for n in sorted(bad):
    if prev is not None and n == prev + 1 and bad[n][0].split()[0][0] == bad[prev][0].split()[0][0]: runs[-1][1] = n
    else: runs.append([n, n])
    prev = n
for a, b in runs:
    bb = [bad[n][1:] for n in range(a, b + 1) if n in bad]
    u = (min(x[0] for x in bb), min(x[1] for x in bb), max(x[2] for x in bb), max(x[3] for x in bb))
    print(f"frames {a}-{b}: {bad[a][0]}  union bbox x{u[0]}..{u[2]} y{u[1]}..{u[3]}")
print(f"checked {len(files)} frames, {len(bad)} with violations")
