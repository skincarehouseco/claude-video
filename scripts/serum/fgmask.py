"""Foreground mask = person (u2net_human_seg) + the dark product bottles in her hands.
Bottles are near-black on a beige wall: dark pixels connected to the person are kept and filled as convex hulls."""
import numpy as np, cv2
from rembg import remove
from PIL import Image

def fg_mask(im: Image.Image, sess) -> np.ndarray:
    m = np.asarray(remove(im, session=sess, only_mask=True), np.uint8)
    rgb = np.asarray(im.convert("RGB"), np.int16)
    dark = (rgb.max(2) < 100).astype(np.uint8)
    dark = cv2.morphologyEx(dark, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    person = (m > 128).astype(np.uint8)
    near = cv2.dilate(person, np.ones((41, 41), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(dark, 8)
    add = np.zeros_like(person)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 2500 or y < 700:  # bottles are held at chest height or below; ignores shelf clutter higher up
            continue
        comp = (lab == i).astype(np.uint8)
        if (comp & near).sum() == 0 or (comp & (1 - person)).sum() < 0.3 * a:  # must touch her, mostly outside the person mask
            continue
        comp = cv2.dilate(comp, np.ones((9, 9), np.uint8))  # include the glossy cap edge
        hull = cv2.convexHull(cv2.findNonZero(comp))
        cv2.fillConvexPoly(add, hull, 1)
    out = np.maximum(m, add * 255)
    return out

if __name__ == "__main__":
    import sys
    from rembg import new_session
    s = new_session("u2net_human_seg")
    tiles = []
    for f in sys.argv[1:]:
        im = Image.open(f"raw/mf/f_{f}.png").convert("RGB")
        mk = fg_mask(im, s)
        bg = Image.new("RGB", im.size, (255, 0, 255)); bg.paste(im, mask=Image.fromarray(mk))
        tiles.append(bg.resize((270, 480)))
    o = Image.new("RGB", (270 * len(tiles), 480))
    for i, t in enumerate(tiles): o.paste(t, (270 * i, 0))
    o.save("raw/frames/masktest3.jpg")
