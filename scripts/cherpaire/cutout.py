"""Cut the official product photo (shot on white) out to a tight transparent PNG.

Uses rembg (isnet-general-use) for the matte, then trims to the alpha bbox.
Usage: python3 cutout.py <in.png> <out.png>
"""
import sys
from PIL import Image
from rembg import remove, new_session

src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
out = remove(im, session=new_session("isnet-general-use"), post_process_mask=True)
bbox = out.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
out = out.crop(bbox)
pad = 24
canvas = Image.new("RGBA", (out.width + pad * 2, out.height + pad * 2), (0, 0, 0, 0))
canvas.paste(out, (pad, pad))
canvas.save(dst)
print(dst, canvas.size)
