# House editing rules (apply to every edit in this repo)

## Meme inserts
- Never place memes as small decorative overlays in the upper corners or above the speaker's head.
- Place memes **prominently in the centre of the frame**, overlapping the speaker's head / upper body where it suits the joke.
  Covering her face or body briefly for comedic impact is fine.
- Size: **~50–70% of the video width** (≈540–760 px on 1080 wide), but never wider than the safe zone allows (w × 1.06 pop overshoot ≤ 800 px).
- **No coloured borders, decorative frames, lightbulb or other stickers** around memes (a soft drop shadow is fine).
- Entrance: quick pop-in (overshoot in ~5 frames) or a punchy hard cut; exit: fast snap-out (~3 frames).
- Always pair with a suitable CapCut-style comedic SFX (pop / vine boom / record scratch / cha-ching / ding …).
- Hold each meme **~0.8–1.5 s** depending on comedic timing.
- Subtitles must stay readable: memes end above the subtitle line (y≈1336) and stay inside the strict safe zone below.
- Implementation: `MemePop` in `src/mix/kit.tsx`.

## Strict TikTok safe zone (1080×1920)
- Margins: **top 220 px, bottom 500 px, left 80 px, right 200 px** → safe rect **x 80–880, y 220–1420** (centre x = 480).
  This clears the top tabs, the right-hand like/comment/share column, the TikTok Shop yellow basket / product anchor,
  the username, the description and the sound line.
- Everything important stays inside the safe rect **for every frame, including entrance/exit animations and overshoots**:
  subtitles, headlines / oversized type, infographics and ingredient labels, product names / selling points, memes,
  reaction images, important B-roll, CTA and promo text.
- Subtitles: one line, raised to **y≈1336** (not at the bottom), auto-fitted to the safe width.
- Text behind the head: big words must stay **readable**. If her head top sits too high, top-anchor the camera (oy 0) to lower her
  slightly, or swap words in place. Don't let the head hide most of a word.
- Memes stay big and centred over the head and upper body (see above), not as small corner images.
- Order of fixes: **reposition first, resize only when necessary**. Keep the style, animations, fonts and concept.
- Check: `SAFE` in `src/mix/theme.ts`. The temporary overlay is `SafeZoneOverlay` (input prop `showSafeZone`, previews only; it is never in
  the export). For overlay previews run `node scripts/mix/stills.mjs <dir> <frames> safe`. The automated per-frame check is
  `node scripts/mix/safecheck.mjs <dir>` + `python3 scripts/mix/safecheck.py <dir>`, which must report 0 violations before a final render.

## Carried over from earlier feedback
- No floating miniature copies of the talent's face as B-roll.
- No fast / repeated zoom in-out (the Cherpaire 0:04–0:05 move was too fast); one slow eased move per shot, aggressive moves only for a deliberate gag.
- Keep original footage colours; no TikTok watermark or reference creator outro.
