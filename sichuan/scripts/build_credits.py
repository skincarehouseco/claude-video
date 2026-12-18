"""Regenerate CREDITS.md from data/photo_sources.json + data/photo_assignments.json."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
d = json.load(open(root / 'data/photo_sources.json'))
a = json.load(open(root / 'data/photo_assignments.json'))
used = set()
for v in a['days'].values(): used |= {v['hero'], *v['support'], *v['video']}
used |= {a['cover']['hero'], *[h['photo'] for h in a['cover']['highlights']], a['essentials'], a['video']['intro'], a['video']['map'], *a['video']['outro']}
L = ["# Photo credits & licences", "",
     "All photographs are real photos of the places named, used under the licences below (Creative Commons BY, BY-SA or CC0), and are credited on each poster and in the video. They are cropped/scaled only, with no generative edits.",
     "", "- Photos marked *autumn photo* were taken in autumn: no suitably licensed winter photo of Bipenggou was found. They are labelled on the posters and in the video.",
     "- The photo marked *illustrative* is a winter scene in West Sichuan, used to set the mood for the Day 4 mountain transfer. It is not presented as a specific itinerary location.",
     "- No photos of the hotels are used. Tianfu Square, Chengdu Museum, Wenshu Monastery and the Twin Towers have no photo (none suitably licensed was found); they appear as text only.",
     "- CC BY-SA terms apply to the individual photos: if you modify a photo itself, share that modified photo under the same licence.", "",
     "| ID | Place shown | Author | Licence | Source | Note |", "|---|---|---|---|---|---|"]
for k in sorted(used):
    p = d[k]; note = 'illustrative' if p.get('illustrative') else (p['season'] + ' photo' if p.get('season') else '')
    L.append(f"| {k} | {p['place']} | {p['author']} | {p['license']} | {p['source']} | {note} |")
L += ["", "## Other assets",
      "- Music: original composition synthesised by `scripts/make_music.py` (no samples or third-party audio).",
      "- Fonts: Cormorant Garamond and Inter, SIL Open Font License (see `public/fonts`).",
      "- Plane icon path adapted from Lucide (ISC licence); other icons drawn for this project.",
      "- Route map: schematic drawing, with approximate positions and not to scale."]
(root / 'CREDITS.md').write_text("\n".join(L) + "\n")
missing = used - set(d)
assert not missing, missing
print(len(used), 'photos credited')
