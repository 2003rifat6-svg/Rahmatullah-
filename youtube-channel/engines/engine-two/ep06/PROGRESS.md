# Ep6 "What If Your Winter Picnic Got Snowed In?" — progress (read first if the session was cut)
Plan: ONE continuous scene (s1.js = whole film), snow world env_snow.js, ~3.5 min. Steps: voice.py tts -> voice.py cut -> mklines.py -> plan.py -> s1.js QA -> render_scene.sh 1 -> assemble.py all -> thumbnail -> UPLOAD.md.
Check each step's output file exists before redoing it.
- 2026-12-01: script.json, env_snow.js, s1.js, plan.py, assemble.py written. NEV+JAKE voices done; MIA+REX blocked by free TTS quota (10/day) -> wait_tts.sh retries automatically, then cut/lines/plan (see cut.log, ends with DONE).
- NEXT after cut.log says DONE: node test/sheet.sh ep06/s1.js <times> out.jpg (QA stills), fix, ./render_scene.sh 1, python3 assemble.py all, thumbnail (ep05/thumb recipe), episodes/ep06-winter-picnic/UPLOAD.md, commit+push.
- voices done (new key in scratchpad only), QA ok, render started (render/s1.mkv). NEXT: python3 assemble.py all, thumbnail, UPLOAD.md
- script 92 lines (6:07), voices done, colors fixed (key light warm + ffmpeg eq saturation), render running: render/s1.mkv. NEXT: assemble.py all, thumbnail, UPLOAD.md
- DONE: video, srt, thumbnail, UPLOAD.md delivered.
