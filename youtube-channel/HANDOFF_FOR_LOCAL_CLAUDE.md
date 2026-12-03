# HANDOFF — read this first (written 2026-12-03 for the Claude running on the owner's PC)

## Who / how to talk
- Owner: Bengali speaker, reads little English. Reply SHORT, simple Bengali; English only inside copy-paste blocks (title/description/prompts). Owner has limited usage quota: no long chatter, no side work. Do only what is asked; propose a plan first, wait for "yes".
- Channel: **Brevane**, US family 3D cartoon, long videos only (no Shorts), SRT uploaded (never burned in), −14 LUFS, 12–15 s end card with empty boxes. Audience data: ~40% TV, family co-viewing, US 31%. Plan in CHANNEL_PLAN_2026-11.md; rules in CLAUDE.md (read it fully).
- Never modify engines/engine-one (verify with engines/engine-one/verify.sh). All work in engines/engine-two. Never reuse footage/music/voice lines between episodes. Zero-cost: free tools, CPU/GPU only.
- Owner security: never ask them to paste API keys in chat. Gemini TTS voices (free tier 10 calls/day) key lives only in the cloud scratchpad; the owner rotated/should rotate it. Voices already exist for Ep4–6 in engines/engine-two/ep0N/vo (git-ignored, so they are NOT on this PC). New voices need a key via the owner's environment secret, not chat.

## What exists (all in this repo)
- Engine Two (three.js in headless Chromium, frames piped to ffmpeg). Episodes: ep04 (Ghost), ep05 (Bike Race, best so far), ep06 (Winter Picnic = owner called it "জঘন্য": one continuous scene, same close-up camera, back-of-head shots, little action).
- Rule from failures: split an episode into 8–12 scenes with hand-planned shot lists; something visibly happens every 5–8 s; QA a still at 3 points per scene (no back of head); keep colours vivid (warm key light).
- This PC (Windows 11, Ryzen 5 5600G, 16 GB, AMD driver now installed): a 3 s render test took 0.111 s/frame with the real GPU (ANGLE D3D11) vs ~9 s/frame in the cloud (≈80× faster). Repo cloned at C:\Users\USER\Brevane (branch claude/youtube-channel-strategy-usa-tjpqof). Git/Node/ffmpeg installed under C:\Users\USER\tools.

## Current goal (owner's request)
Make the characters look like the owner's reference (AI-made) image: big glossy white round head with pink cheeks, big glossy eyes with highlights, soft chunky hoodie with fabric folds + drawstrings, cargo pants with button pockets, sneakers with laces and coloured accents, round cartoon gloves, soft studio/neon lighting, blurred background. Engine Two already produced a still `render-test/test_picture.png` that is much closer. BUT the new hands/shoes/pockets/sleeves in that still are loose geometry, not attached to the skeleton, so they do not animate.
- Next steps (in order, ask the owner before each big step): (1) fix head look (glossier, warm cheek tint, slightly larger head, bigger eyes) and hoodie fabric texture for Nev first; (2) attach the new hands/shoes/pockets/sleeves to the rig bones so they animate in all existing scenes (rig.js, cast.js); (3) render a 30 s sample in the new look next to an Ep5 clip and show the owner; (4) only if the owner approves, rebuild Ep6 properly (8–12 scenes, see rules above).
- Do NOT change older episodes' output; work on a branch or copy (e.g. engines/engine-two-v2 or a git branch) so Ep4/Ep5 can still be re-rendered.

## Cast colours (keep): Nev orange hoodie, Jake green + green cap, Rex dark-navy hoodie (reference image shows red), Mia purple + ponytail, plus Brock/Dash/Bo/Marshal etc. in engines/engine-two/cast.js.

## Render/QA workflow
node test/shot.js <module> t1,t2 (stills), test/render_clip.js (clip), ep0N/render_scene.sh (5 parallel parts), assemble.py. On this PC use GPU Chromium args (ANGLE D3D11) instead of SwiftShader. After any render look at contact sheets before delivering.


## ROLES (decided 2026-12-03) — you (local Claude on the owner's PC) are now the MAIN worker
- The cloud chat ("USA-targeted animated YouTube channel strategy") has little memory left; it only advises when the owner gets stuck or asks for review of a picture/video. Do the real work yourself: engine upgrades, rendering, assembling, QA stills, delivering files to the owner (give full Windows paths so the owner can open them; keep deliverables inside C:\Users\USER\Brevane).
- Always keep this repo in sync: commit + push to branch claude/youtube-channel-strategy-usa-tjpqof after each milestone, so the cloud chat can read your progress.
- Output language to the owner: short simple Bengali. One question at a time. Never ask the owner to paste API keys.

## Episode history (short, for context)
- Ep1–3 (Engine One, phone/alarm stories, 2025-11). Ep4 "Ghost" (night school mystery; corrected after owner/YouTube review). Ep5 "What If the Whole School Raced for One Brand-New Bike?" (5:44, good: 11 scenes, bikes, hill/woods/pond park, music, SRT, thumbnail). Ep6 "Winter Picnic" 6:07 (owner: bad; see rules above). Channel has 4 subscribers; owner considered a new channel — advised NOT to; plan = 1 much better video/week.
- YouTube AI-review lessons (kept in CLAUDE.md): no black gaps >1 s; no dead air after last line; fade SFX tails; science explanations ≤15 s; end card boxes appear only after the final framing and never cover faces; strong-emotion thumbnails; upload our .srt + full description.
- Owner's reference image of the target look: 4 hoodie characters (orange/red/green/blue), huge glossy white round heads, big glossy eyes with highlights, pink cheeks, chunky wool-like hoodies, cargo pants, laced sneakers, neon blurred background. Ask the owner to re-send it if you need it.

## First task for you now
1. Read this file + CLAUDE.md + engines/engine-two/README.md; tell the owner in 5 short Bengali bullets what you understood and your first step. Wait for "yes".
2. Then do the plan under "Current goal" (head/eyes/hoodie look for Nev first → attach new hands/shoes to the rig → 30 s sample next to an Ep5 clip).
