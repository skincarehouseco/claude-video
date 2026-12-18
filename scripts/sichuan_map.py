"""Stitch the basemap for the Sichuan route video.

Label-free vector basemap (rendered by sichuan_basemap.js from OpenFreeMap /
OpenStreetMap), multiplied with a hillshade computed here from AWS Terrain Tiles
(Terrarium elevation) so the mountains read like a terrain map, plus a light snow
tint on high ground. Labels are drawn in English by the video itself.
Map data (c) OpenStreetMap contributors, OpenFreeMap, OpenMapTiles; elevation: Mapzen Terrain Tiles.

The pixel grid equals slippy-map zoom 11 at 512px tiles.

    node scripts/sichuan_basemap.js /tmp/basemap
    python3 scripts/sichuan_map.py /tmp/basemap   # -> public/sichuan/map/{cx}_{cy}.jpg
"""
import io, os, sys, time, urllib.request

ZOOM = 11
# tile index bounds at z11/512px (x: lon 102.48..105.29, y: lat 31.9..29.6); 16x16 tiles
X0, X1 = 1607, 1623
Y0, Y1 = 832, 848
CHUNK = 4  # z11 tiles per chunk side -> 2048px JPEG chunks (one huge image is too heavy for Chrome)

if __name__ == "__main__":
    import numpy as np
    from PIL import Image

    def get(url, mode="RGB"):
        for attempt in range(6):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "route-video/1.0"})
                with urllib.request.urlopen(req, timeout=60) as r:
                    return Image.open(io.BytesIO(r.read())).convert(mode)
            except Exception as e:  # noqa: BLE001
                print("retry", url, e, file=sys.stderr)
                time.sleep(2 * (attempt + 1))
        raise SystemExit("tile failed: " + url)

    W, H = (X1 - X0) * 512, (Y1 - Y0) * 512
    side = CHUNK * 512
    # --- basemap chunks rendered by sichuan_basemap.js
    src = sys.argv[1] if len(sys.argv) > 1 else "basemap"
    base = Image.new("RGB", (W, H))
    for cx in range(W // side):
        for cy in range(H // side):
            base.paste(Image.open(os.path.join(src, f"{cx}_{cy}.png")).convert("RGB"), (cx * side, cy * side))
    # --- elevation: z11 terrarium (256px), one tile of margin for edge gradients
    dem = np.zeros(((Y1 - Y0 + 2) * 256, (X1 - X0 + 2) * 256), np.float32)
    for x in range(X0 - 1, X1 + 1):
        for y in range(Y0 - 1, Y1 + 1):
            a = np.asarray(get(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/11/{x}/{y}.png"), np.float32)
            dem[(y - Y0 + 1) * 256:(y - Y0 + 2) * 256, (x - X0 + 1) * 256:(x - X0 + 2) * 256] = \
                a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
        print("dem column", x, flush=True)
    dem = np.maximum(dem, 0)
    # hillshade (sun from NW, 45 deg); pixel size at z11/256 near lat 31 ~ 65 m
    cell = 156543.03 * np.cos(np.radians(31)) / 2 ** 11
    gy, gx = np.gradient(dem, cell)
    slope = np.arctan(1.6 * np.hypot(gx, gy))           # 1.6 = vertical exaggeration
    aspect = np.arctan2(-gx, gy)
    az, alt = np.radians(315), np.radians(45)
    hs = np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(az - np.pi / 2 - aspect)
    hs = np.clip(hs, 0, 1)
    hs = hs[256:-256, 256:-256]
    hs_img = Image.fromarray((hs * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
    elev = Image.fromarray(np.clip(dem[256:-256, 256:-256] / 5000 * 255, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
    hs = np.asarray(hs_img, np.float32) / 255
    el = np.asarray(elev, np.float32) / 255 * 5000

    b = np.asarray(base, np.float32) / 255
    # gentle shading: flat ground ~1.0, shadowed slopes darker, lit slopes slightly brighter
    shade = 0.72 + 0.38 * hs
    shade = np.clip(shade / (0.72 + 0.38 * np.sin(np.radians(45))), 0.68, 1.08)[..., None]
    out = b * shade
    # wintry touch: blend high ground (> 2800 m) toward snow white
    snow = np.clip((el - 3300) / 1500, 0, 1)[..., None] * 0.6
    out = out * (1 - snow) + np.array([0.97, 0.98, 1.0]) * snow * np.clip(shade, 0.75, 1.1)
    out = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))

    os.makedirs("public/sichuan/map", exist_ok=True)
    for cx in range(0, W, side):
        for cy in range(0, H, side):
            out.crop((cx, cy, min(cx + side, W), min(cy + side, H))).save(
                f"public/sichuan/map/{cx // side}_{cy // side}.jpg", quality=86, optimize=True)
    print("saved", out.size)
