# Numbers in the video

Source: Google Maps Timeline export, records starting 1 Jan 2026 or later. The export stops on 1 Nov 2026, so these are **not full-year totals**.

**Added by hand:** Phu Quoc, Vietnam (October) and Chengdu, China (December). Neither is in the export. Together they add 1 country, 2 places and 1 trip: Phu Quoc is counted as part of the same Vietnam trip as Da Lat. They add nothing to flight km, visits or unique places, and are not marked as hand-added on screen.

| On screen | How it was calculated |
|---|---|
| **8 countries** (7 abroad + Malaysia) | 7 from Timeline + China. Each visit matched to a country and district polygon (geoBoundaries ADM2). |
| **17 cities & islands** | 15 from Timeline + Phu Quoc and Chengdu. Kuala Lumpur, Ipoh, Penang, Melaka, Tokyo, Sapporo, Chitose, Jakarta, Batam, Bali, Nusa Penida, Cebu, Hat Yai, Seoul, Da Lat. A place counts if visits there total 30+ minutes, or it was recorded on 2+ dates (Melaka), or the export ends there (Da Lat). |
| **12 trips abroad** | 11 from Timeline + Chengdu. Unbroken runs of non-Malaysian location records: Japan 1, Indonesia 6 (Jakarta 2, Batam 3, Bali 1), Philippines 1, Thailand 1, South Korea 1, Vietnam 1. |
| **17,229 km on 4 flights** | Sum of the 4 records Google labelled "flying": 5,352 + 5,944 + 1,267 + 4,666. Distances are straight-line, not flown track. |
| **76 unique places, 94 visits, 18 repeats** | 101 visit records, minus 3 nested duplicates and 4 airport stops = 94. Those have 76 different place IDs. |
| **+km on each hop** | The straight-line distance Google recorded for that movement. Hops with no record show no figure. |

The preliminary figures check out: 101 visit records, 85 movement records, 4 recorded flights, 17,229 km.

## Limitations

- **Flights are undercounted.** Four more legs were labelled as driving but are 1,167 to 2,505 km across open sea (Kuala Lumpur to Jakarta, Jakarta to Ipoh, Bali to Kuala Lumpur, Cebu to Kuala Lumpur; 7,017 km together). They are drawn with a plane but **not** added to 17,229 km.
- **Some legs have no record at all**: Tokyo to Sapporo, Kuala Lumpur to Hat Yai, and the journeys to Phu Quoc, Da Lat and Chengdu. These arcs are dashed. Their start points are assumed.
- For Bali and Cebu only the return was recorded, so the outbound hop shows no distance.
- **Thin evidence**: Melaka (one 2-minute visit in October, plus movement in March), Da Lat (one 5-minute visit, then the export ends), Penang (about 45 minutes in total), Batam in April (one 5-minute visit).
- **Left out**: Ho Chi Minh City (only the start of an overnight ride), Pontian and Johor Bahru (brief stops), airports, the Thai border crossing.
- Gaps of days to weeks exist, mostly in June, July, August and October. Trips Google missed are not in the video.
- The map shows each destination once, in the month it first has a visit. Repeats appear in "Month by month".
- Months are based on visit records only, so a drive to Ipoh in January does not appear.

## Privacy

Pins use generic city-centre coordinates, never recorded GPS points. `src/data/travel.json` holds cities, months and totals only: no addresses, place IDs, exact visit dates or daily movements. `Timeline*.json` is git-ignored.
