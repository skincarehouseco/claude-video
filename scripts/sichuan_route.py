"""Build the driving route for the Sichuan winter trip (Option B itinerary).

Fetches real road geometry per leg from the public OSRM demo server, then writes
src/sichuan/route.json with every leg's polyline in *map pixel space* (same
projection as public/sichuan/map/*.jpg, built by sichuan_map.py) plus distances.

    python3 scripts/sichuan_route.py
"""
import json, math, os, sys, time, urllib.request

ZOOM = 11            # slippy-map zoom of the stitched basemap
TILE = 512           # @2x tiles
# basemap bounds (tile indices) - must match sichuan_map.py
from sichuan_map import X0, Y0, X1, Y1  # noqa: E402

P = {  # (lat, lon)
    "tfu": (30.3036, 104.4457),        # Chengdu Tianfu International Airport
    "chengdu": (30.6599, 104.0633),     # central Chengdu (Tianfu Square)
    "panda": (30.9660, 103.5808),       # Panda Valley, Dujiangyan
    "dujiangyan": (31.0034, 103.6093),  # Dujiangyan Scenic Area / Guanxian
    "xiling": (30.7011, 103.1868),      # Xiling Snow Mountain resort
    "bipenggou": (31.4155, 102.9849),   # Bipenggou visitor centre
}

# legs driven, in order; day = itinerary day number
LEGS = [
    (1, ["tfu", "chengdu"]),
    (1, ["chengdu", "panda"]),
    (1, ["panda", "dujiangyan"]),
    (1, ["dujiangyan", "chengdu"]),
    (2, ["chengdu", "xiling"]),
    (4, ["xiling", "dujiangyan"]),
    (4, ["dujiangyan", "bipenggou"]),
    (6, ["bipenggou", "chengdu"]),
    (8, ["chengdu", "tfu"]),
]


def px(lat, lon):
    n = 2 ** ZOOM
    x = (lon + 180) / 360 * n
    y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    return round((x - X0) * TILE, 1), round((y - Y0) * TILE, 1)


def osrm(a, b):
    (la, lo), (lb, lob) = P[a], P[b]
    url = (f"https://router.project-osrm.org/route/v1/driving/{lo},{la};{lob},{lb}"
           "?overview=full&geometries=geojson")
    for attempt in range(5):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "route-video/1.0"})
            with urllib.request.urlopen(req, timeout=60) as r:
                d = json.load(r)
            rt = d["routes"][0]
            return rt["geometry"]["coordinates"], rt["distance"] / 1000, rt["duration"] / 3600
        except Exception as e:  # noqa: BLE001
            print("retry", a, b, e, file=sys.stderr)
            time.sleep(2 * (attempt + 1))
    raise SystemExit(f"OSRM failed for {a}->{b}")


def simplify(pts, tol=1.5):
    """Drop points closer than tol px to the previous kept point."""
    out = [pts[0]]
    for p in pts[1:]:
        if math.hypot(p[0] - out[-1][0], p[1] - out[-1][1]) >= tol:
            out.append(p)
    if out[-1] != pts[-1]:
        out.append(pts[-1])
    return out


legs, total = [], 0.0
for day, (a, b) in LEGS:
    coords, km, hrs = osrm(a, b)
    pts = simplify([px(lat, lon) for lon, lat in coords])
    legs.append({"day": day, "from": a, "to": b, "km": round(km, 1),
                 "hours": round(hrs, 2), "startKm": round(total, 1), "points": pts})
    total += km
    print(f"day {day}: {a:>10} -> {b:<10} {km:6.1f} km {hrs:4.1f} h  {len(pts)} pts")
    time.sleep(1)

# background town labels (English), rank 1 = big city, 2 = town, 3 = small
LABELS = [
    ("Chengdu", 30.6599, 104.0633, 1), ("Dujiangyan", 31.0034, 103.6093, 2),
    ("Wenjiang", 30.6820, 103.8560, 3), ("Pidu", 30.8080, 103.8870, 3),
    ("Chongzhou", 30.6300, 103.6730, 3), ("Dayi", 30.5870, 103.5210, 3),
    ("Qionglai", 30.4150, 103.4640, 3), ("Pengzhou", 30.9900, 103.9580, 3),
    ("Xindu", 30.8230, 104.1590, 3), ("Shuangliu", 30.5740, 103.9230, 3),
    ("Longquanyi", 30.5560, 104.2740, 3), ("Jianyang", 30.4110, 104.5470, 3),
    ("Wenchuan", 31.4800, 103.5820, 2), ("Yingxiu", 31.0600, 103.4900, 3),
    ("Li County", 31.4385, 103.1655, 2), ("Xiling Snow Mtn", 30.7011, 103.1868, 2),
    ("Bipenggou", 31.4155, 102.9849, 2), ("Tianfu Airport", 30.3036, 104.4457, 2),
]

from sichuan_map import CHUNK  # noqa: E402
out = {"zoom": ZOOM, "tile": TILE, "chunk": CHUNK * TILE, "width": (X1 - X0) * TILE, "height": (Y1 - Y0) * TILE,
       "places": {k: px(*v) for k, v in P.items()},
       "labels": [{"name": n, "rank": r, "p": px(la, lo)} for n, la, lo, r in LABELS],
       "totalKm": round(total, 1), "legs": legs}
os.makedirs("src/sichuan", exist_ok=True)
with open("src/sichuan/route.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print("total km", round(total, 1))
