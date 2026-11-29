#!/bin/bash
# render the integrated test in 5 parallel parts (frame-aligned boundaries), join, add the mixed audio
cd "$(dirname "$0")/.."
P() { node render_clip.js test/int/$1 test/int/$2.mp4 $3 $4 > int/$2.log 2>&1; }
P int_class.js p1 0 10.6 & P int_class.js p2 10.6 21.2 & P int_class.js p3 21.2 31.7 & P int_kitchen.js p4 31.7 42.4 & P int_kitchen.js p5 42.4 53.04 & wait
printf "file 'p1.mp4'\nfile 'p2.mp4'\nfile 'p3.mp4'\nfile 'p4.mp4'\nfile 'p5.mp4'\n" > test/int/parts.txt
# join the parts WITHOUT dropping frames: concat filter + constant 30 fps timestamps (the concat demuxer dropped
# 6 frames at the part joins, which made the picture jump there), then the soft dip to black at the location change
AE=$(python3 -c "import json;print(json.load(open('int/timeline.json'))['A_END'])")
ffmpeg -nostdin -y -v error -i test/int/p1.mp4 -i test/int/p2.mp4 -i test/int/p3.mp4 -i test/int/p4.mp4 -i test/int/p5.mp4 -i int/int_audio.wav \
  -filter_complex "[0:v][1:v][2:v]concat=n=3:v=1:a=0,setpts=N/30/TB,fade=t=out:st=$(python3 -c "print(round(951/30-.45,3))"):d=0.45:color=black[a];[3:v][4:v]concat=n=2:v=1:a=0,setpts=N/30/TB,fade=t=in:st=0:d=0.5:color=black[b];[a][b]concat=n=2:v=1:a=0,setpts=N/30/TB[v]" \
  -map "[v]" -map 5:a -r 30 -c:v libx264 -crf 16 -preset slow -tune animation -pix_fmt yuv420p -c:a aac -b:a 192k ../previews/EngineTwo_IntegratedTest.mp4
N=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 ../previews/EngineTwo_IntegratedTest.mp4); echo "frames in final: $N (parts: 1591)"
echo DONE > int/int.done
