#!/bin/bash
# render one Ep4 scene in 5 parallel parts (frame-aligned), join without dropping frames, add the scene audio
# usage: ./render_scene.sh <n>
set -e; cd "$(dirname "$0")/../test"; N=$1
DUR=$(python3 -c "import json;print(json.load(open('../ep04/timeline.json'))['$N']['dur'])")
F=$(python3 -c "print(round($DUR*30))"); mkdir -p ../ep04/render
P() { node render_clip.js ep04/s$N.js ../ep04/render/s${N}_p$1.mp4 $(python3 -c "print(round($F*$1/5)/30)") $(python3 -c "print(round($F*($1+1)/5)/30)") > ../ep04/render/s${N}_p$1.log 2>&1; }
P 0 & P 1 & P 2 & P 3 & P 4 & wait
cd ../ep04/render
ffmpeg -nostdin -y -v error -i s${N}_p0.mp4 -i s${N}_p1.mp4 -i s${N}_p2.mp4 -i s${N}_p3.mp4 -i s${N}_p4.mp4 -i ../audio/s${N}_raw.wav \
  -filter_complex "[0:v][1:v][2:v][3:v][4:v]concat=n=5:v=1:a=0,setpts=N/30/TB[v]" -map "[v]" -map 5:a -r 30 -c:v libx264 -crf 16 -preset slow -tune animation -pix_fmt yuv420p -c:a pcm_s16le s${N}.mkv
echo "scene $N frames: $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 s${N}.mkv) expected $F"
