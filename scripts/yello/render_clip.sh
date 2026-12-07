#!/usr/bin/env bash
# Render one Yello clip -> out/yello_clipN.mp4 (picture + audio rendered separately, muxed with ffmpeg AAC).
# Usage: scripts/yello/render_clip.sh <N>
set -euo pipefail
N=$1; ID=YelloClip$N; C=clip$N
[ -d public/yello/matte_$C ] && python3 -I scripts/cherpaire/prepare_mattes.py public/yello/matte_$C
FR=$(node -e "console.log(require('./src/yello/data/$C.json').durationFrames)")
for attempt in 1 2 3; do
  npx remotion render src/yello/index.ts $ID out/yello_${C}_video.mp4 --codec h264 --crf 15 --pixel-format yuv420p --color-space bt709 --muted --concurrency 2 --timeout 240000
  GOT=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 out/yello_${C}_video.mp4)
  [ "$GOT" = "$FR" ] && break
  echo "frame count $GOT != $FR (render glitch) - re-rendering"
done
[ "$GOT" = "$FR" ] || { echo "frame count still wrong"; exit 1; }
npx remotion render src/yello/index.ts $ID out/yello_${C}_mix.wav --codec wav --timeout 240000
DUR=$(python3 -c "print($FR/30)")
ffmpeg -v error -y -i out/yello_${C}_video.mp4 -i out/yello_${C}_mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -ar 48000 -t $DUR -movflags +faststart out/yello_${C}.mp4
echo out/yello_${C}.mp4
