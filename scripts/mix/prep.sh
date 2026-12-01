#!/usr/bin/env bash
# Rebuild every generated input of the MixEdit composition from the original source file.
# usage: scripts/mix/prep.sh /path/to/source.mov
set -euo pipefail
SRC="$1"; OUT=public/mix
# 1) 1080x1920 30p working copy (60p HEVC -> 30p H.264, lanczos)
ffmpeg -y -i "$SRC" -vf "scale=1080:1920:flags=lanczos,fps=30" -c:v libx264 -crf 14 -preset slow -pix_fmt yuv420p -an $OUT/main.mp4
# 2) dialogue: high-pass, light denoise, gentle compression, loudness to -15 LUFS
ffmpeg -y -i "$SRC" -vn -af "highpass=f=80,afftdn=nf=-30,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,loudnorm=I=-15:TP=-1.5:LRA=9" -ar 48000 -ac 2 $OUT/voice.wav
# 3) transcript (word timings) -> captions
ffmpeg -y -i "$SRC" -vn -ac 1 -ar 16000 /tmp/voice16k.wav
python3 scripts/mix/transcribe.py /tmp/voice16k.wav scripts/mix/transcript_raw.json
python3 scripts/mix/build_captions.py
# 4) subject matte (RobustVideoMatting resnet50; ~25 min CPU) -> alpha.mp4 is committed, skip if present
[ -f $OUT/alpha.mp4 ] || python3 scripts/mix/matte.py $OUT/main.mp4 $OUT/alpha.mp4
# 5) RGBA talent cut-out (alpha eroded 1px + feathered so no halo)
ffmpeg -y -i $OUT/main.mp4 -i $OUT/alpha.mp4 -filter_complex "[1:v]format=gray,erosion,gblur=sigma=1.1,lutyuv=y='clip((val-16)*1.08,0,255)'[a];[0:v]format=yuv420p[v];[v][a]alphamerge,format=yuva420p[o]" -map "[o]" -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 22 -deadline good -cpu-used 4 -row-mt 1 -auto-alt-ref 0 $OUT/fg.webm
# 6) hook close-up re-cropped from the 4K original (excludes the baked fake-LIVE UI) + its cut-out
ffmpeg -y -i "$SRC" -t 1.2 -vf "fps=30,crop=1238:2200:340:300,scale=1080:1920:flags=lanczos" -c:v libx264 -crf 14 -pix_fmt yuv420p -an $OUT/hook.mp4
ffmpeg -y -t 1.2 -i $OUT/alpha.mp4 -vf "scale=2160:3840:flags=bicubic,crop=1238:2200:340:300,scale=1080:1920:flags=lanczos" -c:v libx264 -crf 8 -pix_fmt yuv420p /tmp/hook_alpha.mp4
ffmpeg -y -i $OUT/hook.mp4 -i /tmp/hook_alpha.mp4 -filter_complex "[1:v]format=gray,erosion,gblur=sigma=1.4[a];[0:v][a]alphamerge,format=yuva420p[o]" -map "[o]" -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 20 -auto-alt-ref 0 $OUT/fg_hook.webm
