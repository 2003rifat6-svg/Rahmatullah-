#!/bin/bash
# after the first queue is done: re-render scene 2 (box-wave camera fix) and any scenes listed in redo.txt
cd "$(dirname "$0")"
while ! grep -q ALL_DONE render/queue.log 2>/dev/null; do sleep 60; done
for n in 2 $(cat redo.txt 2>/dev/null); do
  while pgrep -f "render_clip.js|render_scene.sh" > /dev/null; do sleep 20; done
  rm -f render/s$n.mkv; ./render_scene.sh $n > render/log_s$n.txt 2>&1; echo "$(date +%T) redo scene $n: $(tail -n1 render/log_s$n.txt)" >> render/queue.log
done
echo REDO_DONE >> render/queue.log
