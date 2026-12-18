"""Check sichuan/data/itinerary.json against the source PDF, line by line.
usage: python3 sichuan/scripts/validate.py "CHENGDU TRIP ITINERARY.pdf"
Every schedule row (time + activity + transport), hotel/night footer, note, accommodation row and
travel-note bullet must appear verbatim in the PDF text (whitespace-normalised)."""
import json, re, subprocess, sys, pathlib
pdf = sys.argv[1]
data = json.load(open(pathlib.Path(__file__).parent.parent / "data/itinerary.json"))
raw = subprocess.run(["pdftotext", "-layout", pdf, "-"], capture_output=True, text=True).stdout
pages = raw.split("\f")
norm = lambda s: re.sub(r"\s+", " ", s).strip()
errors, checks = [], 0

def page_rows(page):
    """Table rows are blank-line separated blocks in `pdftotext -layout` output. In each block the
    time sits in the first column (on any line, pdftotext centres it vertically), the activity in the
    middle column and the transport label in the right column."""
    body = page.split("TRANSPORTATION", 1)[1].split("Hotel:", 1)[0].split("Confirm departure", 1)[0]
    out = []
    for block in re.split(r"\n\s*\n", body):
        lines = [l for l in block.splitlines() if l.strip()]
        if not lines: continue
        time, act, tr = None, [], []
        for ln in lines:
            m = re.match(r"^\s{0,8}(\d{1,2}:\d{2}(?:\s?(?:AM|PM))?(?:–\d{1,2}:\d{2}\s?(?:AM|PM))?)(?=\s|$)", ln)
            if m:
                time = m.group(1); ln = " " * m.end() + ln[m.end():]
            for cm in re.finditer(r"\S+(?: \S+)*", ln):   # runs of text separated by 2+ spaces
                (tr if cm.start() >= 90 else act).append(cm.group(0))
        out.append({"time": time, "activity": norm(" ".join(act)), "transport": [norm(t) for t in tr]})
    return out

for d in data["days"]:
    page = pages[d["day"]]
    hdr = f'DAY {d["day"]} — {d["weekday"].upper()}, {d["date"].upper()}'
    checks += 1
    if hdr not in page: errors.append(f"Day {d['day']}: header '{hdr}' not in PDF page {d['day']+1}")
    checks += 1
    if d["title"].upper() not in page.upper(): errors.append(f"Day {d['day']}: title '{d['title']}' not found")
    pdf_rows = page_rows(page)
    if len(pdf_rows) != len(d["schedule"]):
        errors.append(f"Day {d['day']}: {len(d['schedule'])} rows in data vs {len(pdf_rows)} in PDF")
    for a, b in zip(d["schedule"], pdf_rows):
        checks += 1
        if norm(a["time"]) != b["time"]: errors.append(f"Day {d['day']}: time {a['time']!r} vs PDF {b['time']!r}")
        if norm(a["activity"]) != b["activity"]: errors.append(f"Day {d['day']} {a['time']}: activity\n   data {a['activity']!r}\n   pdf  {b['activity']!r}")
        if a["transport"] != b["transport"]: errors.append(f"Day {d['day']} {a['time']}: transport {a['transport']} vs PDF {b['transport']}")
    pn = norm(page)
    if d["hotel"]:
        foot = f'Hotel: {d["hotel"]} ({d["night"]}).'
        checks += 1
        if foot not in pn: errors.append(f"Day {d['day']}: footer '{foot}' not in PDF")
    checks += 1
    if norm(d["note"]) not in pn: errors.append(f"Day {d['day']}: note not verbatim: {d['note']!r}")

p1 = norm(pages[0])
for a in data["accommodation"]:
    checks += 1
    if f'{a["date"]} {a["location"]} {a["nights"]}' not in p1: errors.append(f"Accommodation row not found: {a}")
checks += 1
if norm(data["trip"]["planningChange"]) not in p1: errors.append("Planning change text differs")
checks += 1
if " → ".join(data["trip"]["route"]) not in p1: errors.append("Route differs")
p10 = norm(pages[9])
for e in data["essentials"]:
    checks += 1
    if f'{e["title"]}: {e["text"]}' not in p10: errors.append(f"Essential '{e['title']}' not verbatim")

# business rules from the brief
top = [d["day"] for d in data["days"] if any("Top Mountain viewpoint" in r["activity"] for r in d["schedule"])]
checks += 1
if top != [3]: errors.append(f"Top Mountain scheduled on days {top}, expected only Day 3")
d3 = data["days"][2]["schedule"]
checks += 1
if [r for r in d3 if r["activity"].startswith("Return to hotel")][0]["transport"]: errors.append("Day 3 return-to-hotel must have no cable car label")
for dn in (6, 7):
    for r in data["days"][dn-1]["schedule"]:
        if re.match(r"^(2:30|3:30|5:30|7:00|8:30|9:00|11:00|12:30|1:30|4:00|7:30)", r["time"]) and dn == 7 and r["time"] not in ("7:30–8:30 AM",):
            checks += 1
            if r["transport"] != ["DIDI"]: errors.append(f"Day 7 {r['time']} should be DIDI")
print(f"{checks} checks, {len(errors)} errors")
for e in errors: print(" -", e)
sys.exit(1 if errors else 0)
