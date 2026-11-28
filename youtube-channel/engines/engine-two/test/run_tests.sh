#!/bin/bash
cd "$(dirname "$0")"
lane() { for t in "$@"; do D=$(grep -o "window.DUR = [0-9.]*" $t.js | head -1 | grep -o "[0-9.]*$"); node render_clip.js test/$t.js test/$t.mp4 0 $D > $t.log 2>&1; done; }
lane testA testD testG & lane testB testE & lane testC testF & wait
echo ALL_DONE > tests.done
