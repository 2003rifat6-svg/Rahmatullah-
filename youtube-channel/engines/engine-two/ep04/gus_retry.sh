#!/bin/bash
# retry Gus's voice every 20 min until the free daily TTS quota is back (max ~20 h), then cut + verify + build line data
cd "$(dirname "$0")"
for i in $(seq 1 60); do
  python3 voice.py tts GUS > gus_tts.log 2>&1
  if [ -f vo/GUS.wav ]; then echo "GUS voice ready (try $i)" > gus.done; break; fi
  sleep 1200
done
