# Instructions for Claude — Nevermode YouTube channel

This folder is the complete plan for the owner's US-targeted animated YouTube channel **Nevermode**.

## Read first
0. `CHANNEL_PLAN_2026-11.md` — current channel plan (approved 2026-11-30): family-TV audience, 8–9 min episodes, 2 per week, English + Spanish subtitles.
1. `CONVERSATION_SUMMARY.md` — what the owner asked for, decisions made and why, current status and the open task list.
2. `README.md` — index and 90-day plan.

## How to work with the owner
- Reply in **simple Bengali**. The owner does not read English well.
- English only inside copy-paste blocks (titles, descriptions, scripts, prompts), formatted as:
  ▼ কপি করুন
  ```
  <English text>
  ```
  ▲ এখানে
- The owner gave full responsibility: make decisions, don't ask about things with a sensible default. Ask only when the answer truly changes the work.
- Be honest: Claude cannot create the channel or upload videos; give exact click-by-click steps instead.

## Owner rule (2026-11-28) — opinion first, then work
- Before starting any new work, tell the owner your opinion/plan and wait for approval. Do only what was asked; no extra side-work (the owner was angry when a render was restarted while only a picture had been requested). This overrides "full responsibility" above for starting new tasks.

## ENGINE ONE / ENGINE TWO (permanent owner rule, 2026-11-28)
- **Engine One** = `engines/engine-one/` — the tested engine used for Ep1–3 (Ep3 final code). Rollback point: commit `a3f7170` (local tag `engine-one-v1`; pushing tags is blocked by the git proxy). Check integrity with `engines/engine-one/verify.sh`.
  - NEVER modify, overwrite, move or delete anything in `engines/engine-one/` without the owner's explicit permission. Render from a copy (e.g. scratchpad), never inside the folder.
- **Engine Two** = `engines/engine-two/` — v1 approved and saved by the owner on 2026-11-29 ("save it, we make movies with it now; fix errors later if a big video shows any"). It must never import from or write into Engine One; copy what it needs. Read `engines/engine-two/README.md` (files, scene workflow, hard rules) before making any video with it. Rollback point: see "ENGINE_TWO_V1" in that README. New episodes are made with Engine Two unless the owner says "Engine One".
- When the owner says "Engine One", use only Engine One. "Engine Two" → only Engine Two. If Engine Two has problems and the owner says so, go back to Engine One.
- Never delete either engine. The owner decides which engine makes each video; record the engine used in each episode package.
- Old folders (`engine-episode*`, `engine-ep02`, `engine-ep03`, ...) are history; leave them as they are.

## Channel rules (do not change without the owner's approval)
- Format, character (Nev), colors, voice (Charon), title formats and script structure are defined in `nevermode-studio-command.txt` and `02-brand-and-character.md`. New episodes must follow them.
- Script length 550–900 words. No real brands, no gore, content OK for 13+.
- Never copy other channels' title formats ("If X ever… DO NOT Y", "What If You Had…").
- Production tools: the owner's app Ruvo (repo `2003rifat6-svg/Rahmatullah-`), CapCut, Canva.

## New episode files
Use `episodes/ep01-phone-hidden-mode.md` as the template: summary table, TTS narration block, shot list (🎥 clips / 🖼️ stills), 3 thumbnails, upload pack, one-line Ruvo studio start.


## Owner rule (2026-11-27)
- **No Shorts.** Do not make or suggest Shorts anymore. Long videos only, every other day at 10 PM BD time.
- Style: pastel 3D + top-right counter + labels + character dialogue voices; background music kept low (~16 dB under voice), master -14 LUFS.

## Production rules from YouTube feedback on Ep1 v3 (apply to every new video)
1. **Title cards never cover a face.** On-screen title or big text goes on an empty area (top third, or over a wide/establishing shot), never over a character close-up.
2. **No static shot longer than ~4 s.** Long narration lines (e.g. reading a message) are split into 2–3 shots: slow push-in, then a reaction cut, then back. Every phone close-up gets slow motion (zoom/drift) at minimum.
3. **End-screen space:** finish every video with a 12–15 s end card (soft music, logo, two empty boxes for "next video" + subscribe) so YouTube End Screen elements fit (they need 5–20 s).
4. Keep what worked: clock/time hook in the first 10 s, top-right counter tied to the story, top-left time labels, music drop + SFX under big reveals, cliffhanger last line.
5. Always upload the English .srt as captions (never burned in).

## Audio mix rule (user feedback after Ep2)
- Voice must always be clearly heard. Music bed ~23 dB under voice (ducked to 22% while anyone speaks).
- Whooshes on cuts, ambient beds (room/town/crowd/water), risers, booms, heartbeats: very low and ducked under voice.
- On-time sync SFX stay audible: notification dings, coin counts, phone buzz, footsteps, cash register, horn, button clicks.

## Voice line cutting rule (user feedback: words were cut mid-word)
- Never split TTS by silence guessing alone. Force-align each group wav with pocketsphinx (offline, pip) to get word timings; cut in the gap between the last word of one line and the first word of the next, refined to the quietest 40 ms point.
- Seek with `-ss <start> -t <dur>` BEFORE `-i` when slicing; output-side -ss/-to after atempo shifts the cut (this caused the Ep2 bug).
- Verify every line file by re-aligning it to its own text; only laughter lines may fail.

## Ep2 YouTube review fixes (2026-11-27), apply to every new video
- **No empty frames, ever.** Before final render, check every shot at 2+ points (`preview2.js` with `FR=.2,.5,.9`). Ep2 bug: the camera was inside a car (the grandma stood on the driveway car's spot) and showed a blank wall for 4 s. Before placing a character in a set, check the set's prop positions (sets2.js) so nothing overlaps.
- After the full render, look at a 1 frame/sec contact sheet of the whole video, not only a 1 per 18 s sheet.
- **Money-rush sections:** notification dings must speed up (gap 0.5 s → 0.13 s, slight pitch variation), plus phone buzz every ~1 s.
- **Big button moments** (e.g. "Return all"): a reverse whoosh that builds into the press, then a heavy low thump + mechanical click + boom, landing on the frame where the finger hits.
- Description: first 2 lines = story hook in plain words (who + what + twist tease). Hashtags: #3DAnimation #AnimatedStory #WhatIf #Storytime #Brevane. Tags: the exact title phrase first.
- The owner makes thumbnails now; only deliver the video, SRT and UPLOAD.md.
- Fixing one shot: re-render only that time range (`node render.js segN.mp4 30 - a b`), cut the old video into pieces one by one (not one big filter, it runs out of memory), and join them with the concat demuxer.
- Full editing playbook: `EDITING_PLAYBOOK.md`.

## Subtitle rule (user feedback: Ep2 SRT had problems)
- Build the SRT with `engine-ep02/make_srt.py timing.json <draft.srt> <out.srt>`: caption standard, at most 2 lines × 42 chars per cue, long lines split into several cues at the real word times (pocketsphinx), line breaks at punctuation, speaker label (JAKE:, MOM:) only on the first cue of a line, cue ends ≤ next line start.
- Never deliver one-line cues longer than 42 chars.

## Ep3 lessons (shot QA)
- Preview every shot at 3 points (`FR=.12,.5,.9 node preview3.js <ids>`, files named by shot id) and look at the contact sheets before the full render. Ep3 needed ~20 camera fixes this way.
- `headCU(char, k, offset)`: the offset must point to where the character's face is looking (the `look` target turns the head). Most "back of head" shots came from this.
- Hide leftover set props that overlap new props (Ep3: the old bedroom clock covered the new alarm clock).
- Never use real time (performance.now) in shot code; every frame must be a pure function of t.
- Frozen-time look: desaturate + cyan soft-light wash, "TIME FROZEN" tag, music ducked 70%, ambience off, faint shimmer.

## Contrast rule (Ep3 user review — MUST apply every episode)
User complaint: "everything is white" — white heads vanished on white/cream walls, chairs, backgrounds.
- Every character gets a dark ink outline (inverted hull, `#2a2342`, ~1.1 cm). Char roots are tagged `userData.char = true` in core.js makeChar and sets2.js makeExtra.
- Contrast pass (`engine-ep03/contrast.js`, inserted before `window.frame`): any set surface with lightness ≥ .7 (or ≥ .58 and low saturation) becomes a mid-tone pastel (L ≈ .55–.6, S ≥ .4; grey/white gets a hue per 30 m set zone). Skip mapped, transparent, emissive, circle, cone and small road-paint planes.
- Set backgrounds (`bg` in lightRig) must be mid-tone, never near-white: school #7cb8a6, gym #8798c8, kitchen #d8a06a, library #c4946a, morning #9f88d6.
- Frozen-time filter: saturate(0.78), not 0.55 (0.55 greyed everything out).
- QA check: in every contact-sheet frame, the white head must clearly separate from what's behind it.

## Story variety (user request after Ep3) — read `STORY_VARIETY.md` before writing ANY new episode
**Owner rule 2026-11-29 (permanent):** not only the story — the structure, editing rhythm, camera language, transitions, colour mood, music, on-screen graphics, what the viewer learns and the ending style must differ from video to video, so YouTube can never flag the channel as reused / repetitive / mass-produced. Fill the 12-column "fingerprint" in `STORY_VARIETY.md` for every new episode, show it to the owner with the story, and change the plan if it matches any of the last 3 episodes in more than 3 columns. Never reuse footage, shots, music tracks or voice lines between videos.
Same cast, but rotate opening type / location / power source / structure / color mood. No bedroom-morning-phone openings for Ep4–Ep6. Avoid YouTube "generic or repetitive content" demonetization.

## Ep3 review v3 fixes (Gemini + owner review) — apply to every episode
- **Anti-clip (core.js poseChar):** hand targets are pushed out of the torso capsule (r .215) and head sphere (HR+.06). Never let hands/forearms pass through body, face or props.
- **Sleeves:** forearms use the hoodie colour by default (`sleeveFull ?? true`); white tube forearms read as "cut" limbs.
- **Reaching props (snooze button etc.):** target ≥ .10 above the prop top and raise the elbow with `elbowPole`, so the arm comes from above, not through the object.
- **Lying in bed:** always show a blanket over the body (capsule, pink) so a lone head never reads as a ball.
- **Sitting:** hands rest on the seat beside the hips (`sideHand`), not crossing the body.
- **Background crowds:** frozen extras get natural walk/wave arm poses. Never use T-pose (arms horizontal).
- **Two-person dialogue:** place the pair side-on to camera (profiles, slightly turned in). Camera never behind the speaker's head.
- **Body-detail shots (short jeans etc.):** still frame the full body with the head; no legs-only shot on empty background.
- **Face props (mustache):** offset off the skin (≥ radius) and `userData.noOutline = true`.
- **Eating close-ups:** no hand-to-mouth motion in a face close-up (the arm covers the face).
- **Audio:** every line gets a 60 ms fade-out and a light room tail (7 %), so voices never stop dead. Speech ducking 0.32 and frozen ducking 45 %; music never vanishes.
- **Mood:** the realisation beat gets its own 'sad' music section (slow, low pads + long piano). Big moments get layered SFX: ticks, pitch-drop whoom and ring at the freeze; spark crackle and hum at the plug pull; louder snooze click.
- Target loudness −14 LUFS (check after limiter; adjust gain).

## YouTube AI review of Ep4 (2026-11-30) — lessons for every new video
Kept (logical):
- **No black/silent gaps.** Time cards ("3 DAYS EARLIER") ≤ 1 s of black, or put the text over the next shot's first second. Never ~2 s of silent black.
- **No dead air after a scene's last line.** Cut to the next scene within ~1 s after the final word; no 3–4 s static hold + slow fade.
- **SFX tails always fade** (applause, crowd, music stings): ≥ 1.5 s fade-out, never a hard stop.
- **Outdoor ambience** (wind, crowd bed) must sit clearly under dialogue: measure it (keep ≥ 25 dB under voice), do not cut by a blind fixed %.
- **Night twist → day outro:** 0.8–1 s fade (or dip) plus a soft sound, never a hard cut from a night cliffhanger to a bright day scene.
- What worked, keep using: night-flashlight + held-breath + heartbeat tension beats; cold-open mystery in the first 12 s.
Not taken (conflicts with rules): trimming the end card to 4–5 s — YouTube End Screen needs 5–20 s, so keep 12–15 s, but give it gentle motion and soft music so it never feels like a dead hold.

## YouTube AI review of Ep5 (2026-12-01) — lessons for every new video
Checked against the real video; kept only what was true:
- **Science / rules explanations ≤ 15 s** in a row (Ep5 gears ≈ 19 s of talk + inserts felt slow). Split longer ones with action or a joke, or cut lines in the script stage.
- **End card: the boxes appear only after the camera has reached its final wide framing** with the characters on the LEFT half (Ep5: boxes came in during the pull-back and covered Jake's face). Check 3 frames inside the end card before delivery. The logo must not sit on other on-screen text (Ep5: BREVANE over the arch banner).
- **Thumbnails need strong emotion** (shock, determination, panic) and the key object (e.g. the shiny prize), and the text must ADD curiosity, not repeat the title. Set the faces for the thumbnail still on purpose (expression override), never take a neutral mid-scene frame.
- **Upload checklist (owner):** upload our English .srt (YouTube auto-captions made errors like "Noodle Eggs"), and paste the full description + hashtags from UPLOAD.md. Remind the owner every time.
Not taken: the review mixed up characters (said Brock was rescued; it was Rex) — no change needed.

## Ep6 failure (owner: "জঘন্য", 2026-12-02) — never repeat
- Ep6 was rushed into ONE continuous scene with one auto camera rule: same close-up everywhere, back-of-head shots, little action, story padded with extra dialogue instead of events. The owner rejected it.
- Rules: (1) always split an episode into 8–12 scenes like Ep5, each with its own hand-planned shot list (wide / two-shot / over-shoulder / tracking / close-up); (2) every 5–8 s something visibly HAPPENS (action beat), dialogue alone is never the filler; (3) QA a still at 3 points of every scene before rendering, no back-of-head, speaker's face visible; (4) 6+ min comes from more story events, not more talk; (5) keep colours as vivid as Ep5 (warm key light, no cool washed look); (6) a thumbnail must show faces with emotion.
- Ep6 source stays in engines/engine-two/ep06 (voices + snow world env_snow.js are reusable for a proper rebuild).
