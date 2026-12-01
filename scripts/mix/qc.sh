#!/usr/bin/env bash
# QC of the rendered edit: stream specs, black frames, frozen/duplicate runs, loudness, every-frame contact sheets.
set -euo pipefail
V=${1:-out/mix_final.mp4}; Q=${2:-/tmp/mixqc}
mkdir -p $Q/frames
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels -of compact "$V"
echo "--- black frames"; ffmpeg -v info -i "$V" -vf blackdetect=d=0.03:pix_th=0.08 -an -f null - 2>&1 | grep blackdetect || echo none
echo "--- loudness"; ffmpeg -v info -i "$V" -vn -af ebur128=peak=true -f null - 2>&1 | grep -A12 "Summary" | grep -E "I:|LRA:|Peak:"
ffmpeg -v error -y -i "$V" -vf scale=216:384 -q:v 4 $Q/frames/f_%04d.jpg
python3 scripts/mix/sheets.py $Q/frames $Q/sheets 30 30 6 180
