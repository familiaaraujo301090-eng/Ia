#!/bin/bash
# Uso: scripts/render_hist.sh <Comp> <pasta_historia>  -> out/<Comp>/final.mp4 (1080x1920, com som)
set -e
cd "$(dirname "$0")/.."
mkdir -p out/$1
REMOTION_TMP=/tmp/claude-0/-home-user-Ia/23a93e96-3273-583d-8729-4230b9fd6fa2/scratchpad/rtmp_r$1 npx remotion render ${1}720 out/$1/video720.mp4 --muted --log=error
ffmpeg -y -v error -i out/$1/video720.mp4 -i $2/mix.wav -map 0:v:0 -map 1:a:0 -vf scale=1080:1920:flags=lanczos,format=yuv420p -c:v libx264 -crf 17 -preset medium -c:a aac -b:a 192k -shortest out/$1/final.mp4
echo "PRONTO $1"
