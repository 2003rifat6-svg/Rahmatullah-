#!/bin/bash
# render the integrated test in 5 parallel parts (frame-aligned boundaries), join, add the mixed audio
cd "$(dirname "$0")/.."
P() { node render_clip.js test/int/$1 test/int/$2.mp4 $3 $4 > int/$2.log 2>&1; }
P int_class.js p1 0 10.6 & P int_class.js p2 10.6 21.2 & P int_class.js p3 21.2 31.7 & P int_kitchen.js p4 31.7 42.4 & P int_kitchen.js p5 42.4 53.04 & wait
printf "file 'p1.mp4'\nfile 'p2.mp4'\nfile 'p3.mp4'\nfile 'p4.mp4'\nfile 'p5.mp4'\n" > test/int/parts.txt
# location change (classroom -> kitchen at A_END): soft dip to black instead of a hard jump
AE=$(python3 -c "import json;print(json.load(open('int/timeline.json'))['A_END'])")
ffmpeg -y -v error -f concat -safe 0 -i test/int/parts.txt -i int/int_audio.wav -map 0:v -map 1:a \
  -vf "fade=t=out:st=$(python3 -c "print($AE-.45)"):d=.45:color=black,fade=t=in:st=$(python3 -c "print($AE+.02)"):d=.5:color=black" \
  -c:v libx264 -crf 16 -preset slow -tune animation -pix_fmt yuv420p -c:a aac -b:a 192k -shortest ../previews/EngineTwo_IntegratedTest.mp4
echo DONE > int/int.done
