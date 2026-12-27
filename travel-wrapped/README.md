# My 2026 Travel Wrapped (Remotion)

1080x1920, 30 fps, 40 s, silent audio track. See `NUMBERS.md` for every statistic and its limits.

```bash
npm install
npm run studio      # edit with live preview
npm run render      # -> out/travel-wrapped-2026.mp4
```

| File | What to edit |
|---|---|
| `src/journey.ts` | Scene times, the order of hops, colours, camera keyframes |
| `src/Scenes.tsx` | Title, stats, overview, monthly timeline, ending text |
| `src/MapOverlay.tsx` | Arcs, plane, pins, city labels, country tint |
| `src/Globe.tsx` | WebGL globe and colour grade |
| `src/data/manual.json` | Trips added by hand (December, Chengdu) |
| `src/data/travel.json` | Generated numbers (do not edit by hand) |

Text stays inside x 120-960, y 160-1490, clear of TikTok/Reels captions and buttons.

**Add music:** put a file in `public/` and add `<Audio src={staticFile('song.mp3')} />` in `src/TravelWrapped.tsx`, or add a sound in TikTok.

**Update the data** with a newer export (needs `pip install shapely`):
```bash
python3 -I scripts/analyse_timeline.py Timeline.json <geo_dir> src/data/travel.json
```
`<geo_dir>` needs `IDN MYS JPN KOR THA PHL VNM .geojson` (geoBoundaries gbOpen ADM2, simplified) and `airports.csv` (OurAirports). New destinations also need an entry in `DEST` in that script and a hop in `src/journey.ts`.

## Assets
NASA Blue Marble Next Generation with topography and bathymetry (public domain), Natural Earth (public domain), geoBoundaries (CC BY 4.0, analysis only), OurAirports (public domain, analysis only), flag-icons (MIT), Inter and Covered By Your Grace (SIL OFL). Plane artwork is original. Remotion is free for individuals and companies of up to 3 people; larger companies need a licence.
