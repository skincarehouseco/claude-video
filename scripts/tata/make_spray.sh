#!/usr/bin/env bash
# Mist-spray SFX used by the Tata clip (public/cherpaire/audio2 is gitignored).
ffmpeg -v error -y -f lavfi -i "anoisesrc=d=0.7:c=pink:a=0.9" -af "highpass=f=2500,lowpass=f=11000,afade=t=in:d=0.03,afade=t=out:st=0.15:d=0.55,volume=1.4" -ar 48000 -ac 2 public/cherpaire/audio2/spray.wav
