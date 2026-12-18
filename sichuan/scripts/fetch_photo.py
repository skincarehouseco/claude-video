"""Download a Wikimedia Commons photo (1920px thumbnail) and record its licence/author.
usage: python3 fetch_photo.py <id> "<File title without File:>" "<place label>" [focus]
Writes public/photos/<id>.jpg and updates data/photo_sources.json (licence, author, source URL)."""
import sys, json, hashlib, re, html, time, urllib.request, urllib.parse, pathlib
UA = "ItineraryPosterBuilder/1.0 (bot)"
root = pathlib.Path(__file__).resolve().parent.parent
pid, title, place = sys.argv[1], sys.argv[2].replace(" ", "_"), sys.argv[3]
focus = sys.argv[4] if len(sys.argv) > 4 else None

def fetch(url, binary=False):
    for i in range(8):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60).read()
            return r if binary else r.decode()
        except Exception as e:
            print("  retry", e, file=sys.stderr, flush=True); time.sleep(20 * (i + 1))
    raise SystemExit("failed " + url)

page_url = "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(title)
h = fetch(page_url)
h = h.replace("&#95;", "_")
lic = re.findall(r'class="licensetpl_short"[^>]*>(.*?)</span>', h)
if "Public domain" in h and not lic: lic = ["Public domain"]
lic = [re.sub("<[^>]+>", "", l).strip() for l in lic]
lic = [l for l in lic if l] or ["?"]
m = re.search(r'fileinfotpl_aut"[^>]*>.*?</td>\s*<td[^>]*>(.*?)</td>', h, re.S)
author = html.unescape(re.sub(r"\s+", " ", re.sub("<[^>]+>", " ", m.group(1)))).strip() if m else "?"
author = re.sub(r"\s*\(talk.*$", "", author)
author = re.sub(r"^Uploaded by\s*", "", author)
w = int(re.search(r'data-file-width="(\d+)"', h).group(1)) if re.search(r'data-file-width="(\d+)"', h) else 4000
md5 = hashlib.md5(title.encode()).hexdigest()
q = urllib.parse.quote(title)
width = 1920 if w > 1920 else (1280 if w > 1280 else 960)
url = f"https://thumb.wikimedia.org/wikipedia/commons/thumb/{md5[0]}/{md5[:2]}/{q}/{width}px-{q}"
data = fetch(url, binary=True)
out = root / "public/photos" / f"{pid}.jpg"
out.write_bytes(data)
src = root / "data/photo_sources.json"
db = json.loads(src.read_text()) if src.exists() else {}
db[pid] = {"file": f"{pid}.jpg", "place": place, "commonsTitle": title, "author": author[:120], "license": lic[0], "source": page_url, **({"focus": focus} if focus else {})}
src.write_text(json.dumps(db, ensure_ascii=False, indent=1))
print(pid, "|", lic[0], "|", author[:60], "|", len(data) // 1024, "KB", width)
