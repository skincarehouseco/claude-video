"""Download a CC-licensed Flickr photo at the largest public size (<=2048px) and record licence/author.
usage: python3 fetch_flickr.py <id> <flickr photo id> <owner nsid> "<place label>" [focus]"""
import sys, re, json, subprocess, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
pid, fid, owner, place = sys.argv[1:5]
focus = sys.argv[5] if len(sys.argv) > 5 else None
LIC = {4: "CC BY 2.0", 5: "CC BY-SA 2.0", 9: "CC0 1.0", 10: "Public Domain Mark 1.0"}
curl = lambda url: subprocess.run(["curl", "-sfL", "-A", "Mozilla/5.0", url], capture_output=True, timeout=90, check=True).stdout
page_url = f"https://www.flickr.com/photos/{owner}/{fid}/"
h = curl(page_url).decode("utf-8", "replace")
seg = h[h.find(f'"id":"{fid}"') - 20000:] if f'"id":"{fid}"' in h else h
lic = None
for m in re.finditer(r'"license":(\d+)', h):
    lic = int(m.group(1)); break
if lic not in LIC: raise SystemExit(f"licence {lic} not allowed")
name = re.search(r'"realname":"((?:[^"\\]|\\.)*)"', h); user = re.search(r'"username":"((?:[^"\\]|\\.)*)"', h)
author = json.loads('"' + (name.group(1) if name and name.group(1) else user.group(1)) + '"')
best = None
for k in ["k", "h", "l", "c"]:
    m = re.search(r'"%s":\{"data":\{"displayUrl":"([^"]+%s[^"]*)","width":(\d+),"height":(\d+)' % (k, fid), h)
    if m: best = ("https:" + m.group(1).replace("\\/", "/"), int(m.group(2)), int(m.group(3))); break
if not best: raise SystemExit("no size found")
title = re.search(r'<meta property="og:title" content="([^"]*)"', h)
out = root / "public/photos" / f"{pid}.jpg"
out.write_bytes(curl(best[0]))
src = root / "data/photo_sources.json"
db = json.loads(src.read_text()) if src.exists() else {}
db[pid] = {"file": f"{pid}.jpg", "place": place, "flickrTitle": title.group(1) if title else "", "author": author, "license": LIC[lic], "source": page_url, **({"focus": focus} if focus else {})}
src.write_text(json.dumps(db, ensure_ascii=False, indent=1))
print(pid, "|", LIC[lic], "|", author, "|", best[1], "x", best[2])
