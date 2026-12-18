#!/usr/bin/env bash
# Render the 1080x1920 / 30 fps vertical video in independent chunks (each a fresh Remotion process),
# join them losslessly and mux the music. Output: sichuan/out/video/Sichuan-Winter-Trip-Option-B.mp4
set -e
cd "$(dirname "$0")/../.."
BX=${BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
[ -f sichuan/public/audio/music.wav ] || python3 sichuan/scripts/make_music.py 110.5
OUT=sichuan/out/video; TMP=$OUT/chunks; mkdir -p $TMP
TOTAL=3315  # = VIDEO_FRAMES in src/video/TripVideo.tsx
CHUNK=${CHUNK:-550}
rm -f $TMP/list.txt
for ((s=0; s<TOTAL; s+=CHUNK)); do
  e=$((s+CHUNK-1)); ((e>=TOTAL)) && e=$((TOTAL-1))
  f=$TMP/part_$(printf %05d $s).mp4
  if [ ! -f "$f" ]; then
    for attempt in 1 2 3; do
      npx remotion render sichuan/src/index.ts TripVideo "$f.tmp.mp4" --frames=$s-$e --muted --codec h264 --crf 20 \
        --pixel-format yuv420p --public-dir=sichuan/public --timeout 120000 --log=error ${BX:+--browser-executable=$BX} && mv "$f.tmp.mp4" "$f" && break
      echo "chunk $s-$e failed (attempt $attempt), retrying"
    done
  fi
  echo "file '$(basename $f)'" >> $TMP/list.txt
  echo "chunk $s-$e done"
done
ffmpeg -y -loglevel error -f concat -safe 0 -i $TMP/list.txt -c copy $TMP/joined.mp4
ffmpeg -y -loglevel error -i $TMP/joined.mp4 -i sichuan/public/audio/music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart $OUT/Sichuan-Winter-Trip-Option-B.mp4
echo "wrote $OUT/Sichuan-Winter-Trip-Option-B.mp4"
