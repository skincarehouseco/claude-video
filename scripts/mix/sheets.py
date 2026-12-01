# Contact sheets of EVERY frame: each sheet = `per` consecutive frames, labelled with frame number + timecode
import sys, glob, os
from PIL import Image, ImageDraw
src, out, fps, per, cols, w = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6])
os.makedirs(out, exist_ok=True)
fs = sorted(glob.glob(src + "/f_*.jpg"))
h = int(w * 16 / 9)
for s in range(0, len(fs), per):
    chunk = fs[s:s+per]; rows = (len(chunk)+cols-1)//cols
    sheet = Image.new("RGB", (cols*w, rows*(h+14)), "black"); d = ImageDraw.Draw(sheet)
    for i, f in enumerate(chunk):
        im = Image.open(f).resize((w, h)); x, y = (i%cols)*w, (i//cols)*(h+14)
        sheet.paste(im, (x, y+14)); n = s+i
        d.text((x+2, y+1), f"{n} {n/fps:05.2f}s", fill="yellow")
    sheet.save(f"{out}/sheet_{s:05d}.jpg", quality=85)
print(len(fs))
