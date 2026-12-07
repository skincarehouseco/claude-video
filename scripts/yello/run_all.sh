#!/usr/bin/env bash
# Sequential pipeline (one heavy job at a time — the session memory limit can't fit matting + rendering together).
set -u
cd "$(dirname "$0")/../.."
M() { python3 -I scripts/cherpaire/matte.py public/yello/$1.mp4 public/yello/matte_$1 $2 > /dev/null 2>&1; echo "matte $1 done $(ls public/yello/matte_$1/m_* | wc -l)"; }
R() { scripts/yello/render_clip.sh $1 > out/yello_render_$1.log 2>&1 && echo "RENDERED clip$1" || echo "FAILED clip$1"; }
R 1
R 3
M clip5 118-170; R 5
M clip2 997-1064; R 2
M clip4 508-572; R 4
M clip6 745-790; R 6
echo ALL_DONE
