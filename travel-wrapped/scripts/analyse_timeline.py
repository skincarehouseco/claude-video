#!/usr/bin/env python3
"""Turn a private Google Maps Timeline.json into a small, city-level data file.

usage: python3 -I scripts/analyse_timeline.py <Timeline.json> <geo_dir> <out.json>

geo_dir holds public boundary data (see README): geoBoundaries ADM2 per country
(IDN, MYS, JPN, KOR, THA, PHL, VNM .geojson) and OurAirports airports.csv.

PRIVACY: the output has no place IDs, no exact dates and no recorded coordinates.
Pins use generic public city-centre coordinates (DEST below), never GPS points.
"""
import csv, json, math, sys, collections
from datetime import datetime, timedelta
from pathlib import Path
from shapely.geometry import shape, Point
from shapely.strtree import STRtree

YEAR = 2026
BASE_COUNTRY = "MYS"
COUNTRY = {"MYS": "Malaysia", "JPN": "Japan", "IDN": "Indonesia", "PHL": "Philippines",
           "THA": "Thailand", "KOR": "South Korea", "VNM": "Vietnam"}
# generic, public city-centre coordinates used for every pin
DEST = {
    "Kuala Lumpur": ("MYS", 3.139, 101.687), "Tokyo": ("JPN", 35.682, 139.759),
    "Sapporo": ("JPN", 43.062, 141.354), "Chitose": ("JPN", 42.821, 141.651),
    "Jakarta": ("IDN", -6.200, 106.830), "Batam": ("IDN", 1.130, 104.030),
    "Bali": ("IDN", -8.650, 115.217), "Nusa Penida": ("IDN", -8.727, 115.544),
    "Ipoh": ("MYS", 4.597, 101.090), "Penang": ("MYS", 5.414, 100.329),
    "Melaka": ("MYS", 2.194, 102.249), "Pontian": ("MYS", 1.487, 103.389),
    "Cebu": ("PHL", 10.316, 123.886), "Hat Yai": ("THA", 7.008, 100.475),
    "Seoul": ("KOR", 37.566, 126.978), "Da Lat": ("VNM", 11.940, 108.458),
}

def km(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (*a, *b))
    h = math.sin((la2-la1)/2)**2 + math.cos(la1)*math.cos(la2)*math.sin((lo2-lo1)/2)**2
    return 2*6371.0088*math.asin(math.sqrt(h))

def geo(s): return tuple(float(x) for x in s[4:].split(","))
def ts(s): return datetime.fromisoformat(s.replace("Z", "+00:00"))

class Boundaries:
    def __init__(self, d):
        self.g, self.m = [], []
        for iso in COUNTRY:
            for f in json.load(open(Path(d)/f"{iso}.geojson"))["features"]:
                self.g.append(shape(f["geometry"])); self.m.append((iso, f["properties"]["shapeName"]))
        self.t = STRtree(self.g); self.c = {}
    def __call__(self, p):
        if p not in self.c:
            q = Point(p[1], p[0])
            hit = [i for i in self.t.query(q) if self.g[i].contains(q)]
            i = hit[0] if hit else int(self.t.nearest(q))   # coast slivers: nearest district
            self.c[p] = self.m[i] + (0.0 if hit else self.g[i].distance(q)*111,)
        return self.c[p]

# district name -> destination. Anything in Malaysia not listed falls back to the Greater-KL base
# only if it is within 60 km of the KL city centre; otherwise it stays None and is reported.
def destination(iso, district, p):
    d = district.lower()
    if iso == "JPN": return {"sapporo": "Sapporo", "chitose": "Chitose"}.get(d.split()[0], "Tokyo" if km(p, DEST["Tokyo"][1:]) < 25 else None)
    if iso == "KOR": return "Seoul" if km(p, DEST["Seoul"][1:]) < 20 else None
    if iso == "THA": return "Hat Yai" if km(p, DEST["Hat Yai"][1:]) < 15 else None
    if iso == "PHL": return "Cebu" if "cebu" in d or km(p, DEST["Cebu"][1:]) < 90 else None
    if iso == "VNM": return "Da Lat" if km(p, DEST["Da Lat"][1:]) < 15 else None
    if iso == "IDN":
        if p[1] > 115.42 and km(p, DEST["Bali"][1:]) < 60: return "Nusa Penida"
        for n, r in (("Bali", 60), ("Jakarta", 25), ("Batam", 25)):
            if km(p, DEST[n][1:]) < r: return n
        return None
    for n, r in (("Kuala Lumpur", 45), ("Ipoh", 20), ("Penang", 25), ("Melaka", 20), ("Pontian", 10)):
        if km(p, DEST[n][1:]) < r: return n
    return None

def main(src, geodir, out):
    segs = json.load(open(src)); where = Boundaries(geodir)
    air = [(float(r["latitude_deg"]), float(r["longitude_deg"])) for r in csv.DictReader(open(Path(geodir)/"airports.csv"))
           if r["type"] in ("large_airport", "medium_airport") and r["iata_code"]]
    near_airport = lambda p: any(abs(a[0]-p[0]) < .05 and km(a, p) < 3 for a in air)

    in_year = [s for s in segs if ts(s["startTime"]).year == YEAR]
    V = [s for s in in_year if "visit" in s]; A = [s for s in in_year if "activity" in s]
    print("records in year:", len(V), "visits,", len(A), "movements,", sum("timelinePath" in s for s in in_year), "paths")
    print("exact duplicate records:", len(in_year) - len({json.dumps(s, sort_keys=True) for s in in_year}))

    # --- visits
    rows, ids, cities = [], set(), collections.OrderedDict()
    nested = airport = 0
    for s in sorted(V, key=lambda s: ts(s["startTime"])):
        v = s["visit"]; p = geo(v["topCandidate"]["placeLocation"])
        if v["hierarchyLevel"] != "0": nested += 1; continue     # a place nested in an already-counted visit
        if near_airport(p): airport += 1; continue
        iso, dist, off = where(p); d = destination(iso, dist, p)
        h = (ts(s["endTime"]) - ts(s["startTime"])).total_seconds()/3600
        ids.add(v["topCandidate"]["placeID"])
        rows.append((s["startTime"][:10], iso, dist, round(off, 1), d, round(h, 1)))
        if d is None: print("UNMAPPED", rows[-1]); continue
        c = cities.setdefault(d, dict(visits=0, hours=0, months=[], days=set(), first=None))
        if h >= .25 and not c["first"]: c["first"] = s["startTime"][:10]   # a real stop, not a pass-through
        c["visits"] += 1; c["hours"] += h; c["days"].add(s["startTime"][:10])
        m = int(s["startTime"][5:7])
        # a visit that spills into the next month counts for both
        for mm in range(m, int(s["endTime"][5:7])+1 if s["endTime"][:4] == str(YEAR) else m+1):
            if mm not in c["months"]: c["months"].append(mm)
    print("nested duplicates:", nested, "| airport stops:", airport, "| kept visits:", len(rows), "| unique places:", len(ids))
    all_ids = {s["visit"]["topCandidate"]["placeID"] for s in V}
    print("unique place IDs over all visit records:", len(all_ids))

    # --- every located moment, in time order (visits, movement end-points, path points)
    # Ties are common (one record ends the second the next starts), so order by the record's own
    # start as well: otherwise the arrival can sort before the departure and split a trip in two.
    ev = []
    for s in in_year:
        n0 = len(ev)
        if "visit" in s:
            p = geo(s["visit"]["topCandidate"]["placeLocation"]); ev += [(ts(s["startTime"]), p), (ts(s["endTime"]), p)]
        elif "activity" in s:
            ev += [(ts(s["startTime"]), geo(s["activity"]["start"])), (ts(s["endTime"]), geo(s["activity"]["end"]))]
        else:
            for q in s["timelinePath"]:
                ev.append((ts(s["startTime"]) + timedelta(minutes=float(q["durationMinutesOffsetFromStartTime"])), geo(q["point"])))
        ev[n0:] = [(t, p, ts(s["startTime"])) for t, p in ev[n0:]]
    ev.sort(key=lambda e: (e[0], e[2])); ev = [e[:2] for e in ev]
    trips = []
    for t, p in ev:
        iso, dist, off = where(p)
        if off > 5: print("OFFSHORE?", t, iso, off)
        if iso == BASE_COUNTRY: trips.append(None); continue
        if not trips or trips[-1] is None: trips.append(dict(iso=[iso], t0=t, t1=t, n=0, d=[]))
        x = trips[-1]; x["t1"] = t; x["n"] += 1
        if iso not in x["iso"]: x["iso"].append(iso)
        d = destination(iso, dist, p)
        if d and d not in x["d"]: x["d"].append(d)
    # path points are bucketed in 2 h windows and can interleave with the return record: re-join
    # same-country runs less than 24 h apart. A run of ONE point is a movement record stamped with
    # the previous record's end time (an impossible zero-second jump), so it gets a wider window.
    merged = []
    for t in filter(None, trips):
        if merged and merged[-1]["iso"] == t["iso"] and t["t0"] - merged[-1]["t1"] < timedelta(hours=72 if merged[-1]["n"] == 1 else 24):
            m = merged[-1]; m["t1"] = max(m["t1"], t["t1"]); m["n"] += t["n"]; m["d"] += [x for x in t["d"] if x not in m["d"]]
        else: merged.append(t)
    trips = merged
    print("\ntrips outside Malaysia:", len(trips))
    for t in trips: print("  ", t["t0"].strftime("%d %b"), "-", t["t1"].strftime("%d %b"), t["iso"], t["d"], "evidence points:", t["n"])

    # evidence on separate dates, for the thin-evidence rule
    evdays = collections.defaultdict(set)
    for t, p in ev:
        d = destination(*where(p)[:2], p)
        if d: evdays[d].add(t.date())
    last_visit = max(V, key=lambda s: ts(s["endTime"])); lp = geo(last_visit["visit"]["topCandidate"]["placeLocation"])
    cities = dict(sorted(cities.items(), key=lambda kv: kv[1]["first"] or min(kv[1]["days"])))
    truncated = destination(*where(lp)[:2], lp)
    print("\ndestinations"); keep = []
    for d, c in cities.items():
        why = "dwell" if c["hours"] >= .5 else "export ends here" if d == truncated else "seen on 2+ dates" if len(evdays[d]) > 1 else None
        print(f"  {d:13} {COUNTRY[DEST[d][0]]:12} visits {c['visits']:3} hours {c['hours']:7.1f} months {c['months']} dates {len(evdays[d])} ->", why or "EXCLUDED (one brief stop)")
        if why: keep.append(d)

    # --- movements
    fl, relabel = [], []
    print("\nlong movements (>=300 km)")
    for s in A:
        a = s["activity"]; p, q = geo(a["start"]), geo(a["end"]); d = float(a["distanceMeters"])/1000
        kind = a["topCandidate"]["type"]
        if kind == "flying": fl.append((s, d))
        if d >= 300 or kind == "flying":
            hop = where(p)[0] != where(q)[0]
            if kind != "flying" and d >= 800: relabel.append(d)
            print(f"  {s['startTime'][:10]} {where(p)[0]}->{where(q)[0]} {kind:22} {d:7.1f} km recorded | {km(p,q):7.1f} km great-circle", "<- cannot be a road trip" if kind != "flying" and d >= 800 else "")
    print("recorded flights:", len(fl), "total", round(sum(d for _, d in fl), 1), "km | mislabelled air-distance legs:", len(relabel), round(sum(relabel), 1), "km")
    print("all movement km:", round(sum(float(s["activity"]["distanceMeters"]) for s in A)/1000, 1))

    kl = DEST["Kuala Lumpur"][1:]
    far = max(keep, key=lambda d: km(kl, DEST[d][1:]))
    def nm(p):
        iso, dist, _ = where(p); return destination(iso, dist, p) or COUNTRY[iso]
    MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
    legs = []   # straight-line distance Google recorded between two different destinations
    for s in A:
        a = s["activity"]; f, t = nm(geo(a["start"])), nm(geo(a["end"]))
        if f != t and f in keep and t in keep:
            legs.append({"month": MON[int(s["startTime"][5:7])-1], "from": f, "to": t, "km": round(float(a["distanceMeters"])/1000), "googleSaysFlying": a["topCandidate"]["type"] == "flying"})
    data = {
        "year": YEAR, "coverage": {"from": "1 Jan 2026", "to": "1 Nov 2026"},
        "totals": {
            "visitRecords": len(V), "movementRecords": len(A), "visits": len(rows), "uniquePlaces": len(ids),
            "recordedFlights": len(fl), "recordedFlightKm": round(sum(d for _, d in fl)),
            "countries": len({DEST[d][0] for d in keep}), "countriesAbroad": len({DEST[d][0] for d in keep}-{BASE_COUNTRY}),
            "cities": len(keep), "tripsAbroad": len(trips),
            "farthest": far, "farthestKm": round(km(kl, DEST[far][1:])),
        },
        "flights": [{"month": MON[int(s["startTime"][5:7])-1], "from": nm(geo(s["activity"]["start"])), "to": nm(geo(s["activity"]["end"])), "km": round(d)} for s, d in fl],
        "destinations": [{"name": d, "iso": DEST[d][0], "country": COUNTRY[DEST[d][0]], "lat": DEST[d][1], "lon": DEST[d][2],
                          "months": [MON[m-1] for m in cities[d]["months"]]} for d in keep],
        "recordedLegs": legs,
        "tripsAbroad": [{"month": MON[t["t0"].month-1], "countries": t["iso"], "stops": [x for x in t["d"] if x in keep]} for t in trips],
    }
    Path(out).write_text(json.dumps(data, indent=1, ensure_ascii=False))
    if "--rows" in sys.argv:
        for r in rows: print(r)

if __name__ == "__main__": main(*sys.argv[1:4])
