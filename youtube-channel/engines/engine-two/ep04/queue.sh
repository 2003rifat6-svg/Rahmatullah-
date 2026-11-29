#!/bin/bash
# render queue: each scene waits for its ready marker (render/ready_<n>, created after QA) and for the CPU to be free,
# then renders (5 parallel parts) and joins. Scenes are independent clips.
cd "$(dirname "$0")"; mkdir -p render
ORDER="${@:-2 3 4 6a 6b 7 8a 8b 9 1 5}"
for n in $ORDER; do
  while [ ! -f render/ready_$n ]; do sleep 30; done
  while pgrep -f "render_clip.js|render_scene.sh|ffmpeg.*concat" > /dev/null; do sleep 20; done
  if [ ! -f render/s$n.mkv ]; then ./render_scene.sh $n > render/log_s$n.txt 2>&1; fi
  echo "$(date +%T) scene $n done: $(tail -n1 render/log_s$n.txt)" >> render/queue.log
done
echo ALL_DONE >> render/queue.log
