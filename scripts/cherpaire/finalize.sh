#!/usr/bin/env bash
# Render picture + audio mix separately, then mux with ffmpeg's AAC encoder
# (correct priming/edit list => lip-sync measured at 0 ms vs the source).
set -euo pipefail
npx remotion render src/index.ts CherpaireEdit out/cherpaire_video.mp4 --codec h264 --crf 16 --pixel-format yuv420p --color-space bt709 --muted --timeout 120000
npx remotion render src/index.ts CherpaireEdit out/cherpaire_mix.wav --codec wav --timeout 120000
ffmpeg -v error -y -i out/cherpaire_video.mp4 -i out/cherpaire_mix.wav -map 0:v:0 -map 1:a:0 \
  -c:v copy -c:a aac -b:a 256k -ar 48000 -t 15.3 -movflags +faststart out/cherpaire_final.mp4
echo out/cherpaire_final.mp4
