"""Turn raw BiRefNet mattes (m_XXXX.png) into clean RGBA alpha masks (a_XXXX.png).

- temporal de-flicker: 3-frame median where neighbours agree (no ghosting on fast motion)
- edge shaping: smoothstep + 1 px dilation, so text never bleeds over the hijab edge.
  (The foreground layer uses the very same video pixels, so a slightly generous matte is invisible.)
Usage: python3 prepare_mattes.py <dir>
"""
import glob, os, re, sys
import numpy as np
from PIL import Image, ImageFilter

d = sys.argv[1]
raw = {int(re.search(r'm_(\d+)', p).group(1)): p for p in glob.glob(os.path.join(d, 'm_*.png'))}
cache = {}

def load(n):
    if n not in cache:
        cache[n] = np.asarray(Image.open(raw[n]).convert('L'), np.float32) / 255.0
    return cache[n]

for n in sorted(raw):
    cur = load(n)
    stack = [cur]
    for k in (n - 1, n + 1):
        if k in raw:
            nb = load(k)
            stack.append(np.where(np.abs(nb - cur) < 0.16, nb, cur))
    m = np.median(np.stack(stack), 0) if len(stack) == 3 else np.mean(np.stack(stack), 0)
    m = np.clip((m - 0.25) / 0.5, 0, 1); m = m * m * (3 - 2 * m)
    a = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))
    rgba = Image.new('RGBA', a.size, (255, 255, 255, 0)); rgba.putalpha(a)
    rgba.save(os.path.join(d, f'a_{n:04d}.png'), optimize=True)
print('prepared', len(raw), 'mattes in', d)
