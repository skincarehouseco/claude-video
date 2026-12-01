"""Thumbnail preview sheet of the final video: one labelled frame per edit beat."""
import subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
V, OUT = sys.argv[1], sys.argv[2]
BEATS = [(15, "Hook: TAK?"), (70, "Myth: MIX?"), (100, "Intro"), (200, "NEVER"), (300, "Error + explainer"), (385, "01 Vit C + Retinol"),
         (435, "Freeze: HARSH!"), (470, "To solve"), (520, "PAGI bg swap"), (575, "MALAM bg swap"), (625, "SEPARATELY!"), (680, "02"),
         (705, "Leo cheers"), (800, "Benefits card"), (860, "03 Retinol + BHA"), (885, "Monkey side-eye"), (945, "Over-exfoliate"),
         (1008, "04 YES"), (1100, "Barrier diagram"), (1170, "05 HA"), (1215, "HA + ANYTHING"), (1250, "Redness"), (1360, "Sad Pablo"),
         (1400, "Roll Safe"), (1500, "Cheat sheet"), (1585, "Follow CTA"), (1615, "Bye!")]
cols, w, h = 6, 270, 480
rows = (len(BEATS) + cols - 1) // cols
sheet = Image.new("RGB", (cols * w, rows * (h + 44)), (24, 18, 20)); d = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 17)
except OSError: font = ImageFont.load_default()
for i, (fr, label) in enumerate(BEATS):
    tmp = f"/tmp/_thumb_{fr}.jpg"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", V, "-vf", f"select=eq(n\\,{fr}),scale={w}:{h}", "-frames:v", "1", tmp], check=True)
    x, y = (i % cols) * w, (i // cols) * (h + 44)
    sheet.paste(Image.open(tmp), (x, y + 44)); os.remove(tmp)
    d.text((x + 8, y + 4), f"{fr/30:05.2f}s  f{fr}", fill=(255, 226, 122), font=font)
    d.text((x + 8, y + 23), label, fill=(255, 252, 246), font=font)
sheet.save(OUT, quality=90); print(OUT, sheet.size)
