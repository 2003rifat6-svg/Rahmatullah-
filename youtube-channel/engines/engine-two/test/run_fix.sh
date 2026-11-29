#!/bin/bash
cd "$(dirname "$0")"
r() { D=$(grep -o "window.DUR = [0-9.]*" $1.js | head -1 | grep -o "[0-9.]*$"); node render_clip.js test/$1.js test/$1.mp4 0 $D > $1.log 2>&1; }
r testF & r testD & r testG & wait
python3 post.py D F G > post_fix.log 2>&1
echo DONE > fix.done
