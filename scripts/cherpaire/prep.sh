#!/usr/bin/env bash
# Prepare media for the Cherpaire edit.
# Usage: scripts/cherpaire/prep.sh <src_dir>
#   <src_dir>/main.mov     main talking-head video (1080x1920)
#   <src_dir>/broll1.mov   balm texture macro (1728x3072 @60)
#   <src_dir>/broll2.mov   usage demo (1080x1920)
#   <src_dir>/web/img*.png official product photos from tatagaltier.com
set -euo pipefail
SRC=${1:?source dir}
OUT=public/cherpaire
mkdir -p "$OUT"

# Talking head: picture only (audio handled separately), 30 fps CFR, near-lossless.
ffmpeg -v error -y -i "$SRC/main.mov" -map 0:v:0 -c:v libx264 -crf 12 -preset slow \
  -pix_fmt yuv420p -r 30 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -an "$OUT/main.mp4"

# Voice: gentle cleanup, keep it natural, loudness for TikTok.
ffmpeg -v error -y -i "$SRC/main.mov" -vn \
  -af "highpass=f=75,afftdn=nf=-32,acompressor=threshold=-21dB:ratio=2.2:attack=10:release=140:makeup=1.5,loudnorm=I=-14:TP=-1.5:LRA=8,atrim=start=0.025,asetpts=N/SR/TB" \
  -ar 48000 -ac 2 "$OUT/voice.wav"

# B-roll: 1080x1920 30 fps, muted.
ffmpeg -v error -y -i "$SRC/broll1.mov" -map 0:v:0 -vf "scale=1080:1920:flags=lanczos,fps=30" \
  -c:v libx264 -crf 14 -preset slow -pix_fmt yuv420p -an "$OUT/broll_texture.mp4"
ffmpeg -v error -y -i "$SRC/broll2.mov" -map 0:v:0 -vf "fps=30" \
  -c:v libx264 -crf 14 -preset slow -pix_fmt yuv420p -an "$OUT/broll_demo.mp4"

# Official product shot on white -> transparent PNG cut-out.
python3 -I scripts/cherpaire/cutout.py "$SRC/web/img1.png" "$OUT/product_cutout.png"
echo done
