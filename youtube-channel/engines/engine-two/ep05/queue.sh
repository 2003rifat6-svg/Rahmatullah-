#!/bin/bash
# renders scenes listed in render/todo.txt (one per line) in order; appended lines are picked up; skips done ones
cd "$(dirname "$0")"; mkdir -p render; touch render/todo.txt render/done.txt
while true; do
  n=$(grep -vxF -f render/done.txt render/todo.txt | head -1)
  if [ -z "$n" ]; then grep -q STOP render/todo.txt && break; sleep 30; continue; fi
  [ "$n" = STOP ] && break
  ./render_scene.sh $n > render/log_s$n.txt 2>&1; echo "$n" >> render/done.txt; echo "$(date +%T) scene $n: $(tail -n1 render/log_s$n.txt)" >> render/queue.log
done
