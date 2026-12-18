# Sichuan Winter Trip | Option B: posters and video

Client presentation for the 28 Dec 2026 – 4 Jan 2027 itinerary (8D7N), built from `CHENGDU TRIP ITINERARY.pdf`.
One validated dataset drives both deliverables:

- **10 posters**, 4:5 at 2160 × 2700 (cover, Day 1–8, essentials), plus a combined PDF
- **Vertical video**, 1080 × 1920, 30 fps, about 110 s, with an original synthesised score

Finished files are in `deliverables/` at the repo root.

## Structure

```
sichuan/
  data/itinerary.json          source of truth: every row copied verbatim from the PDF, plus video highlight picks
  data/photo_sources.json      each photo's place, author, licence and source URL
  data/photo_assignments.json  which photo goes on which poster/scene
  scripts/validate.py          checks itinerary.json against the PDF line by line (131 checks) + business rules
  scripts/fetch_photo.py       downloads a Wikimedia Commons photo + licence metadata
  scripts/fetch_flickr.py      downloads a CC BY / BY-SA / CC0 Flickr photo + licence metadata
  scripts/make_music.py        original music bed (numpy synthesis, no samples)
  scripts/render_posters.sh    renders all posters (Remotion stills, scale 2)
  scripts/build_pdf.py         combines posters into the PDF and writes JPG copies
  scripts/build_credits.py     regenerates CREDITS.md
  scripts/render_video.sh      renders the MP4
  src/components/              reusable parts: DayHeader, Timeline, TransportBadge, HotelFooter, NoteCard (ui.tsx),
                               LocationMap, Photo, Icons
  src/posters/                 CoverPoster, DayPoster (+ per-day layout tuning in layouts.ts), EssentialsPoster
  src/video/                   TripVideo (scene order + timing), scenes.tsx, parts.tsx (Ken Burns, snowfall, kinetic type)
```

## Changing the itinerary

1. Edit `data/itinerary.json`. Times and activities appear verbatim on the posters; the `video.highlights` lists are
   the shortened lines used in the video.
2. `python3 sichuan/scripts/validate.py "<path to PDF>"`. If the PDF itself changed, this flags every row that no longer matches.
3. `sichuan/scripts/render_posters.sh && python3 sichuan/scripts/build_pdf.py`
4. `sichuan/scripts/render_video.sh` (about 15 min on 4 cores)

Preview and edit interactively with `npx remotion studio sichuan/src/index.ts --public-dir=sichuan/public`.
Once a Bipenggou or Chengdu hotel is confirmed, set `hotel` (and remove `hotelNameNote`) for that day.

## Design system

Palette: snow `#F7F9FB`, ink `#1D242C`, icy blue `#4E7896`, mist `#7F8C97`, champagne `#B8975A` / `#E9D8B4`.
Type: Cormorant Garamond (headlines) + Inter (details), both SIL OFL. Minimal 24 px line icons.
Poster body text is 25 px or larger on a 1080-wide canvas. Video type stays inside the Reels/TikTok safe zone
(x 80–910, y 170–1490), keeping the bottom 430 px and right 170 px clear.
