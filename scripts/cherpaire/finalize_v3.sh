#!/usr/bin/env bash
# V3 render -> out/cherpaire_v3.mp4 (V2 with the 4–6 s section replaced by the V1 infographic; v1/v2 untouched).
# Picture and audio rendered separately and muxed with ffmpeg AAC for 0 ms lip-sync.
set -euo pipefail
python3 -I scripts/cherpaire/prepare_mattes.py public/cherpaire/matte_main
python3 -I scripts/cherpaire/prepare_mattes.py public/cherpaire/matte_demo
npx remotion render src/index.ts CherpaireV3 out/cherpaire_v3_video.mp4 --codec h264 --crf 15 --pixel-format yuv420p --color-space bt709 --muted --concurrency 3 --timeout 180000
npx remotion render src/index.ts CherpaireV3 out/cherpaire_v3_mix.wav --codec wav --timeout 180000
ffmpeg -v error -y -i out/cherpaire_v3_video.mp4 -i out/cherpaire_v3_mix.wav -map 0:v:0 -map 1:a:0 \
  -c:v copy -c:a aac -b:a 256k -ar 48000 -t 15.3 -movflags +faststart out/cherpaire_v3.mp4
echo out/cherpaire_v3.mp4
