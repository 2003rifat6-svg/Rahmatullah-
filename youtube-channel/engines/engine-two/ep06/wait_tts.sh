#!/bin/bash
# free-tier TTS quota (10/day) was used up; retry MIA + REX after the window resets, then cut + lines + plan
cd "$(dirname "$0")"; sleep 6900
for i in 1 2 3 4 5 6; do python3 voice.py tts MIA,REX >> tts.log 2>&1; [ -f vo/MIA.wav ] && [ -f vo/REX.wav ] && break; sleep 1500; done
python3 voice.py cut > cut.log 2>&1 && python3 mklines.py >> cut.log 2>&1 && python3 plan.py >> cut.log 2>&1; echo DONE >> cut.log
