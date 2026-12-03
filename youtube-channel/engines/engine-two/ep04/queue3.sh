#!/bin/bash
# Ep4 correction pass: re-render only the changed scenes (new camera/light/acting), one after another
cd "$(dirname "$0")"; mkdir -p render/old_v1
for n in 8b 1 3 5 6b 2 7; do
  while pgrep -f "render_clip.js|render_scene.sh" > /dev/null; do sleep 20; done
  [ -f render/s$n.mkv ] && mv render/s$n.mkv render/old_v1/s$n.mkv
  ./render_scene.sh $n > render/log_s$n.txt 2>&1; echo "$(date +%T) fix scene $n: $(tail -n1 render/log_s$n.txt)" >> render/queue3.log
done
echo FIX_DONE >> render/queue3.log
