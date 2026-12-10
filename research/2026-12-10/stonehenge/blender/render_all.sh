#!/bin/bash
# Renders every shot to PNG frames, then encodes each to mp4 with light denoise.
cd "$(dirname "$0")"
for n in hero sledge pit joints finale; do
  mkdir -p frames/$n
  blender -b --factory-startup -P shots.py -- $n frames/$n 1 0 14 > frames/$n.log 2>&1 || true
done
mkdir -p frames/aerial; blender -b --factory-startup -P shots.py -- aerial frames/aerial 1 1 64 --still > frames/aerial.log 2>&1
for n in hero sledge pit joints finale; do
  ffmpeg -v error -y -framerate 24 -i frames/$n/f_%04d.png -vf "hqdn3d=3:3:4:4,format=yuv420p" -c:v libx264 -crf 16 ../hf/assets/$n.mp4
done
cp frames/aerial/still_aerial_1.png ../hf/assets/aerial.png
echo ALLDONE
