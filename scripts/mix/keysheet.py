import sys, os
from PIL import Image, ImageDraw
src, out, fps, w = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]); idx = [int(x) for x in sys.argv[5].split(",")]
cols = 6; h = int(w*16/9); rows = (len(idx)+cols-1)//cols
s = Image.new("RGB", (cols*w, rows*(h+16)), "black"); d = ImageDraw.Draw(s)
for k, n in enumerate(idx):
    im = Image.open(f"{src}/f_{n+1:04d}.jpg").resize((w, h)); x, y = (k%cols)*w, (k//cols)*(h+16)
    s.paste(im, (x, y+16)); d.text((x+3, y+2), f"#{n} {n/fps:.2f}s", fill="yellow")
s.save(out, quality=88)
