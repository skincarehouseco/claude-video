"""Combine the 10 rendered posters into one client-ready PDF (8 x 10 in pages, 270 dpi) and JPG copies."""
import glob, pathlib
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent
src = sorted(glob.glob(str(root / 'out/posters/Poster-*.png')))
assert len(src) == 10, src
jdir = root / 'out/posters-jpg'; jdir.mkdir(exist_ok=True)
pages = []
for f in src:
    im = Image.open(f).convert('RGB')
    im.save(jdir / (pathlib.Path(f).stem + '.jpg'), quality=93, subsampling=0)
    pages.append(im)
out = root / 'out/Sichuan-Winter-Trip-Option-B-Posters.pdf'
pages[0].save(out, save_all=True, append_images=pages[1:], resolution=270, quality=92)
print(out, round(out.stat().st_size / 1e6, 1), 'MB')
