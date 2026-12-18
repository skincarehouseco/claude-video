#!/usr/bin/env bash
# Render all 10 posters at 2160x2700 (scale 2) into sichuan/out/posters
set -e
cd "$(dirname "$0")/../.."
BX=${BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
mkdir -p sichuan/out/posters
IDS=${@:-"Poster-01-Cover Poster-02-Day1 Poster-03-Day2 Poster-04-Day3 Poster-05-Day4 Poster-06-Day5 Poster-07-Day6 Poster-08-Day7 Poster-09-Day8 Poster-10-Essentials"}
for id in $IDS; do
  npx remotion still sichuan/src/index.ts "$id" "sichuan/out/posters/$id.png" --scale=2 --public-dir=sichuan/public ${BX:+--browser-executable=$BX} --log=error
  echo "rendered $id"
done
