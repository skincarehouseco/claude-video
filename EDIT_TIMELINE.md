# "Boleh mix?" skincare-ingredients edit — frame-accurate timeline

Source: `copy_DBDC388B….mov` — HEVC 2160×3840, 60 fps, **54.30 s** (3258 frames), AAC.
Output: `out/mix_final.mp4` — H.264 1080×1920, **30 fps, 1629 frames (0–1628)**, AAC 48 kHz. No speed change, nothing cut.
All frame numbers below are output frames @30 fps (frame = seconds × 30). Every frame 0–1628 is covered.

Dialogue comes from Whisper large‑v3 word timings. Two spans were re‑checked with large‑v2 / medium decoding without a prompt:
* 2.74–4.30 s: the first pass gave "hari ni I night share"; every unprompted decode gives **"how are you? I'm Aishah."**
* 26.10 s: the first pass gave "hudahkan"; the word is **"pudarkan"** (parut jerawat).

**Please confirm the talent's name spelling (Aishah / Aisha).** It appears in the subtitles only.

Things already baked into the source that the edit works around:
* fake‑LIVE UI (LIVE badge, viewers, hearts, comment bubbles): 0–27
* white flash: 27–33
* grey "myth" grade: 33–85
* yellow star doodles: 137–218
* red "CRITICAL ERROR" flash: 281–332
* face‑warp gag: 608–639

Source jump cuts are at 28, 85, 137, 218, 332, 608, 639, 723, 841, 969, 1124, 1222, 1292, 1486 and 1579.

Layers: **L1** footage (or the pagi/malam background) → **L2** headline type and photo pop‑ups *behind* the talent → **L3** masked talent (RobustVideoMatting alpha) → **L4** explainers, infographics, memes and stamps → **L5** subtitles. The subtitles are word‑timed, in Montserrat ExtraBold caps, with ingredients and positive words in yellow and warnings in red‑pink. They are always one line at **y≈1336** (raised), auto‑fitted to the safe width.

**Strict TikTok safe zone** (top 220 / bottom 500 / left 80 / right 200 → x 80–880, y 220–1420). Every graphic, subtitle, meme and CTA stays inside it on all 1629 frames, including entrance and exit animations. The automated per‑frame check (`scripts/mix/safecheck.*`) reports **0 violations**. Cards sit between the chin and the subtitles (y 1072–1316); headlines start at y≈228. Shots with text behind the head are top‑anchored so the big words stay readable.

| Frames | Time (s) | Dialogue | Purpose | Composition / typography | Graphics / memes | Animation | SFX | Out |
|---|---|---|---|---|---|---|---|---|
| 0–20 | 0.00–0.70 | "Korang tahu tak?" | Hook | **4K re‑crop close‑up** (sharp, removes all fake‑LIVE UI). "KORANG TAHU" Montserrat Black 94 + **"TAK?" Anton 250 yellow** (clip pushed 1.08 from the top to lower her head) tucked behind the hijab (text‑behind) | — | words pop on syllable (f0/7/11, 4‑frame ease) | pop f11 | swap headline |
| 21–32 | 0.70–1.10 | "Semua ingredients…" | Hook → myth | headline swaps to "SEMUA INGREDIENTS BOLEH" (50), behind talent | — | word reveals f21/35/46 | whoosh f26 (baked flash) | baked white flash |
| 33–84 | 1.10–2.83 | "…boleh mix together?" | The myth | grey baked shot, top‑anchored slow push 1.10→1.14. The row swaps in place to **"MIX?" Anton 210 yellow** behind her head | 🤔 sticker f60 | MIX? pops f58 | record scratch f58 | hard cut |
| 85–132 | 2.83–4.42 | "Hello everyone, how are you? I'm Aishah." | Intro, breathing room | clean talking head, top‑anchored slow push 1.04→1.08 | 👋 f88 by her waving hand | spring | bubble f88 | — |
| 133–217 | 4.42–7.26 | "Some skincare ingredients should **never** be mixed together." | Thesis | progressive headline "SOME / INGREDIENTS / SHOULD" (50), then **"NEVER" Anton 250 red‑pink** behind head | 🙅‍♀️ f182 | words f133/151/163, NEVER f180 | vine boom f180 | source cut |
| 218–285 | 7.26–9.50 | "And yes, even good ingredients pun boleh jadi…" | Calm beat | clean, slow drift 1.08→1.14 (no graphics on purpose) | — | — | — | baked error |
| 286–331 | 9.50–11.04 | "…masalah if you layer them wrong." | Warning | baked red error + reference‑style explainer "❌ layer salah = good ingredients / pun boleh jadi masalah" | ❌ | fade/lift 5 f | Windows error f282 | source cut |
| 332–394 | 11.04–13.16 | "First, vitamin C and retinol." | Point 01 | wide. **"01" Anton 320 yellow** left (partly behind head) + "VITAMIN C / + RETINOL" stacked right | — | f332/345/376 | click f332 | punch‑in |
| 395–424 | 13.16–14.16 | "Boleh jadi sangat…" | Build‑up | punch‑in 1.16→1.20 | explainer "🔥 Vit C + Retinol serentak / boleh jadi terlalu harsh" | — | — | freeze |
| 425–445 | 14.16–14.86 | "**harsh** for some…" | Comedic beat | **freeze‑frame of the talent**, one 4‑frame snap zoom 1.2→1.55, desaturated plus vignette. "HARSH!" Anton 180 red‑pink stamp | 🔥 | stamp lands 5 f | vine boom f425 | release |
| 446–457 | 14.86–15.28 | "…people." | — | punch‑in held | explainer still up | fades f458 | — | — |
| 458–488 | 15.28–16.30 | "Jadi to solve," | Solution set‑up | wide | "💡 to solve:" chip | spring | soft notification f462 | circular wipe |
| 489–543 | 16.30–18.12 | "pakai vitamin C pada waktu pagi" | AM routine | **background replaced**: sunrise gradient, sun, clouds behind the masked talent (warm tint). **"PAGI" Anton 280** behind head | card "☀️ WAKTU PAGI · VITAMIN C" | wipe 12 f, sun rises | ding f489 | crossfade |
| 544–607 | 18.12–20.27 | "and retinol pakai pada waktu malam." | PM routine | night sky, moon rises, gently twinkling stars, talent toned down slightly. **"MALAM" Anton yellow** | card "🌙 WAKTU MALAM · RETINOL" (swaps, never overlaps) | 10 f crossfade | sparkle f544 | source cut |
| 608–638 | 20.27–21.30 | "Separately." | Gag | baked face‑warp kept. **"SEPARATELY!" Anton 146** yellow stamp | — | stamp | boing f611 | source cut |
| 639–689 | 21.30–23.00 | "So kalau vitamin C and niacinamide," | Point 02 | "02" chip + "VITAMIN C / + NIACINAMIDE" centred stack behind head | — | f639/647/673 | pop f639 | punch‑in |
| 690–722 | 23.00–24.10 | "a very good combo." | Positive reaction | punch‑in 1.15. **Leo DiCaprio cheers** meme, 720 px wide (67 %), centred over her face, no border | explainer "✅ Vit C + Niacinamide / = very good combo!" | 5‑frame pop‑in, 3‑frame snap‑out (1.1 s) | bubble pop f690 + cha‑ching f691 | source cut |
| 723–832 | 24.10–27.76 | "Can brighten up dark spots and pudarkan parut jerawat dengan cepat." | Benefits | slow push 1.04→1.08 | **infographic card**: "Brighten dark spots" and "Pudarkan parut jerawat", each with an illustrated skin dot whose spots soften (a diagram, not a result) | rows f731 / f783 | bubbles f731 / f783 | card out |
| 833–871 | 27.76–29.07 | "Retinol and BHA," | Point 03 (caution) | "RETINOL / + BHA ⚠️" left, **"03" Anton 320 red‑pink** right (behind head) | — | f833/853 | click f833 | punch‑in |
| 872–910 | 29.07–30.37 | "kena berjaga‑jaga sebab these can…" | Suspicion | suspicious punch‑in 1.28 | **Monkey Puppet** meme, 600 px wide (56 %), centred over her face: panel 1 looks away, hard cut to panel 2 side‑eye at f887. Explainer "👀 Retinol + BHA? / kena berjaga‑jaga" (2 lines) below | pop‑in, hard cut, snap‑out (1.3 s) | suspense f872, vine boom f887 | reframe |
| 911–968 | 30.37–32.30 | "…over exfoliate your skin." | Explain | 1.05 | **diagram**: Retinol ↓ and BHA ↓ strip the top skin layer, which turns red‑pink. "⚠️ OVER‑EXFOLIATE / terlalu banyak 'kikis' lapisan kulit" | layer peels f924–950 | fast whoosh f924 | source cut |
| 969–1013 | 32.30–33.80 | "Retinol and niacinamide, yes." | Point 04 | "04" chip + "RETINOL / + NIACINAMIDE" behind head | **"YES ✅" stamp** f1003 | stamp | click f969, ding f1003 | — |
| 1014–1123 | 33.80–37.47 | "Sebab niacinamide ni boleh calmkan irritation and protect your skin barrier." | Explain | slow push 1.06→1.10 | **barrier diagram**: skin "bricks", the irritation zig‑zags calm down, then a green shield forms. Rows "😌 Calmkan irritation" and "🛡️ Protect skin barrier" | f1054 / f1090 | pop f1090 | source cut |
| 1124–1189 | 37.47–39.63 | "And last, hyaluronic acid." | Point 05 | "05 · LAST!" tilted chip + "HYALURONIC / ACID 💧" behind head | — | f1130/1142/1158 | whoosh f1124 | kinetic |
| 1190–1221 | 39.63–40.73 | "Yang ni you boleh mix with anything." | **Kinetic typography** | headline swaps in place: HA + VITAMIN C ✅ → RETINOL ✅ → BHA ✅ → **ANYTHING ✅** (Anton 180) | — | swaps f1190/1196/1202/1208 | 3 soft clicks, sparkle f1208 | source cut |
| 1222–1291 | 40.73–43.07 | "It can balance out redness and irritation." | Calm, clean | punch‑in 1.12→1.16, talking head | single explainer "💧 Hyaluronic acid bantu balance / redness & irritation" | — | — | source cut |
| 1292–1340 | 43.07–44.70 | "So ramai yang ingat skincare ni…" | Set‑up | clean 1.00→1.04 (deliberately empty) | — | — | — | hard cut |
| 1341–1375 | 44.70–45.87 | "…sebenarnya tak berhasil." | Punchline | **Sad Pablo Escobar** meme, 720 px wide (67 %), centred over her face, with the label "skincare aku: 'tak berhasil'" | — | pop‑in, snap‑out (1.17 s) | record scratch f1341, crickets f1343 | — |
| 1376–1419 | 45.87–47.33 | "Tapi sebenarnya kita je yang kena tahu…" | Turn | punch‑in 1.18 | **Roll Safe** meme, 740 px wide (69 %), centred over her face, f1385–1419 (no sticker, no border) | pop‑in, snap‑out (1.17 s) | pop f1385, ding f1388 | reframe |
| 1420–1559 | 47.33–52.00 | "…tak semua ingredients boleh campur. So kalau korang nak lagi banyak skincare tips…" | Recap (save‑worthy) | talent **reframed higher** (1.20–1.24, origin low) so the card never covers her face | **cheat sheet** "BOLEH CAMPUR?": ✅ Vit C+Niacinamide, ✅ Retinol+Niacinamide, ✅ HA+semua, ⚠️ Retinol+BHA, ☀️🌙 Vit C pagi · Retinol malam | rows stagger 5 f | camera shutter f1422 | source cut at 1486 keeps the framing |
| 1560–1603 | 52.00–53.47 | "…and vouchers, boleh tekan button follow." | CTA | 1.06→1.08 | generic "+ FOLLOW" pill, which the 👆 taps at f1577 and turns into "✅ FOLLOWED". "skincare tips & vouchers 🎁" | spring, press | click f1577 | source cut at 1579 |
| 1604–1628 | 53.47–54.30 | "Bye!" | Out | 1.00→1.10. **"BYE!" Anton yellow** behind head | 👋 | pop | pop f1604 | end (no outro) |

**Audio**
* Original dialogue: high‑pass, light denoise, gentle compression, loudness‑normalised to −15 LUFS. It is the dominant layer.
* Music: an original synthesised bed at 7 % volume, faded in and out.
* SFX: CapCut‑style one‑shots (myinstants), each loudness‑normalised and placed on the frames listed above.

**Memes** (house rule in `EDITING_RULES.md`: big, centred, borderless, 0.8–1.5 s, with SFX): Leonardo DiCaprio Cheers, Monkey Puppet, Sad Pablo Escobar and Roll Safe (imgflip templates), plus a freeze‑frame of the talent herself.
**Emoji**: Twemoji (CC‑BY 4.0).
**Fonts**: Montserrat and Anton (SIL OFL).
