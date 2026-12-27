"""Natural Earth 10m countries -> small outlines used for the highlight tint."""
import json, sys
from shapely.geometry import shape
src, out = sys.argv[1:3]
res = {}
for f in json.load(open(src))["features"]:
    iso = f["properties"]["ADM0_A3"]
    if iso not in ("MYS","JPN","IDN","PHL","THA","KOR","VNM","CHN"): continue
    g = shape(f["geometry"]); polys = list(getattr(g, "geoms", [g]))
    rings = [list(p.simplify(.012).exterior.coords) for p in polys if p.area > .004]
    res[iso] = [[[round(x,3), round(y,3)] for x, y in r] for r in sorted(rings, key=len, reverse=True)]
    print(iso, len(res[iso]), sum(map(len, res[iso])))
json.dump(res, open(out, "w"), separators=(",", ":"))
