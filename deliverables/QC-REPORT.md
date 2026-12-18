# Quality-control report: Sichuan Winter Trip | Option B

Source: `CHENGDU TRIP ITINERARY.pdf` (10 pages, all read). Posters and video both render from one dataset,
`sichuan/data/itinerary.json`.

## Automated check against the PDF
`python3 sichuan/scripts/validate.py "CHENGDU TRIP ITINERARY.pdf"` gives **131 checks, 0 errors**. It covers:
- every schedule row on Days 1–8: time, activity wording and transport label, compared line by line with the PDF table
- day headers (weekday + date), day titles, hotel footers (name + night number), and the note under each day
- the accommodation summary, route, confirmed planning change, and all 7 travel-note bullets (verbatim)
- these business rules:
  - Xiling Top Mountain is scheduled **only on Day 3**. Day 4 says "No Top Mountain visit today".
  - The Day 3 "Return to hotel from the scenic area" row has **no cable-car label**. Cable car appears only at 8:00–9:00 AM and 11:00 AM–12:00 PM, as in the PDF.
  - Every Day 7 sightseeing/meal/return row is labelled **DIDI**. The Day 6 rows after check-in (3:30, 5:30, 7:00 and 8:30 PM) are **DIDI**, and the 10:00 AM–2:30 PM transfer is **Private Driver**.

## Manual checks
| Item | Result |
|---|---|
| Dates and weekdays (Mon 28 Dec 2026 → Mon 4 Jan 2027) | ✔ match the PDF |
| AM/PM on every row (incl. 11:30 AM–1:30 PM, 11:00 AM–12:30 PM, 10:00 AM–2:30 PM) | ✔ copied verbatim |
| Hotel spelling: "Yunxi Suite Hotel", "Xiling Xueshan Yangguang Holiday Hotel" | ✔ |
| Unnamed hotels (Bipenggou, Chengdu Days 6–7) | shown as "Bipenggou" / "Chengdu" with "(Hotel name not specified)" on posters and "hotel name TBC" in the video; no hotel invented |
| Reference prices / conditions | ATV "RM60/person, subject to conditions" and snowmobile "reference ¥100 / 15 min / 2 people, if operating" are marked **Conditional**, with gold notes and the essentials panel "not guaranteed inclusions". Optional/if-operating items in Days 6–7 are tagged too |
| Meals, prayer, rest, buffers | ✔ every PDF row is on the posters; nothing merged or dropped |
| Day 8 | 4:30 AM wake-up, 5:00 AM private transfer, 6:00 AM airport, 9:20 AM flight, 2:10 PM estimated arrival, plus the TFU/CTU note |
| Private data | no passenger names, booking references, flight numbers or contact details (the PDF contains none; the group size "8 passengers" comes from the travel notes) |
| Text clipping / overlap / contrast | every poster was rendered at 2160×2700 and inspected: no clipping or overlaps. Body text ≥ 25 px on a 1080 canvas; dark text on snow, white on ink |
| Video frames | 12 frames from the final MP4 inspected (title, map, each day, flight, closing). All type sits inside x 80–910 / y 170–1490 (bottom 430 px and right 170 px clear). Day photos sit in the upper frame so the timeline card does not cover subjects |
| Video spec | 1080×1920, 30 fps, H.264 + AAC, 110.5 s (3,315 frames) |

## Imagery honesty
- All photos are real photographs of the named places, licensed CC BY / CC BY-SA / CC0 (Wikimedia Commons, Flickr). Authors and licences are credited on each poster, on screen in the video, and in `sichuan/CREDITS.md`.
- **Bipenggou**: no suitably licensed winter photo could be found. The real Bipenggou photos are autumn shots, labelled "Autumn photo" on posters and in the video.
- **Day 4 hero**: a winter photo from West Sichuan labelled **Illustrative**. It is not claimed to be a specific stop.
- No hotel photos are used. Tianfu Square, Chengdu Museum, Wenshu Monastery and the Twin Towers have no suitably licensed photo, so they appear as text only.
- The route map is schematic: "Stylised map · not to scale · lines indicate order of travel, not exact roads".

## Known limitations
- Xiling winter photos (Flickr) are 1024 px originals, slightly soft on the 2160 px posters; the misty look matches the palette.
- Music is an original synthesised score (no licensing needed). You can swap in a licensed track by replacing `sichuan/public/audio/music.wav` and re-running the final ffmpeg step in `render_video.sh`.
