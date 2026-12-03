# Ep4 "Ghost" — Correction Report (verified on the real render, before any change)
Method: 53 mid-speech stills (one per line) + 1 fps sheets + audio measurement of scene 7. Engine One untouched. Story, dialogue, voices, designs unchanged. No new voice / no API key needed.

## 1. Speaker visibility (highest priority) — VERIFIED
| Time | Scene / line | Problem | Fix | Area |
|---|---|---|---|---|
| 0:00–0:11 | s1 L0–L1 Gus close-up | head fills frame, top/left cropped | pull back to medium close-up, headroom, keep suspense | s1.js camera |
| 0:26 | s2 L3 Park | Park (speaker) NOT in frame; Jake's back + Nev shown | camera target → Park | s2.js shot |
| 0:46 | s2 L6 Nev | Nev's face half turned away, huge orange shoulder in front | OTS from Park/Jake side, Nev face visible | s2.js |
| 0:53–1:03 | s2 L8, L11 Nev | head ~80% of frame height | medium shot, smaller head | s2.js |
| 1:19, 1:27 | s3 L16 Ty, L17 Rex | extras' heads big on both frame edges | clearOther / move extras, reframe | s3.js, crowd |
| 3:03–3:21 | s6b L32/L34/L36 Jake | Jake half cropped at right edge, Nev head big at left | two-shot with both faces inside frame | s6b.js |
| 3:30 | s7 L38 Lane | Lane small at podium, big white crowd head at bottom-left | lift camera, remove foreground head | s7.js, crowd |
| 3:45 | s7 L41 Rex | Rex seen from behind — mouth hidden | camera to Rex's front side (stage side) | s7.js |
| 4:03 | s7 L46 Rex | face turned away, mouth hidden | same | s7.js |
| 4:09 | s7 L47 Lane | Lane tiny behind a wall of crowd backs | medium shot of Lane from the crowd side | s7.js |
| 3:58 | s7 L45 Park | face 3/4 away, crowd heads | slight camera move | s7.js |

## 2. Foreground obstruction / close-up framing — VERIFIED (see rows above; s1, s2, s3, s6b, s7). s8a/s9/s4 are fine.
## 3. Science Fair 3:24–4:12 — VERIFIED: foreground crowd heads block Lane/Rex (L38, L40, L47). Crowd stays; extras near the camera line are moved/hidden only for shots where they block, camera raised.
## 4. Acting — VERIFIED partly: in s6b and s7 listeners are almost still for 5–10 s (long two-shot). Fix: stronger listener nods/gaze shifts/weight shift/blink variety; measured by frame-motion before/after.
## 5. Night lighting — VERIFIED: s1/s6b/s8b faces are blue-grey and flat; mask seam in s5. Fix: soft fill + rim light on faces only, Echo Box glow warmer; stays night. No extra render cost.
## 6. Audio 3:24–4:12 — MEASURED: crowd/wind bed is −44 dB vs dialogue −20 dB (24 dB under) → it is NOT masking. Real problem: speaker levels differ (Lane −13, Rex −20/−22, Park −24, Nev −21 → 11 dB spread). Fix: per-line level matching (not a fixed % cut) in scene 7 only; no clipping, true peak ≤ −1 dBFS.
## 7. Applause 4:13 — VERIFIED: applause is cut by a 0.3 s fade at scene end. Fix: 1.5 s natural fade-out that tails into the next scene.
## 8. "3 DAYS EARLIER" 0:15–0:17 — VERIFIED: ~3.4 s quiet end of s1 + 2.6 s black card. Fix: trim s1 tail to ~1.6 s, card 2.0 s; text stays.
## 9. Night→day 4:43 — VERIFIED: 0.3 s dip + hard room-tone swap. Fix: 0.7 s fade, night ambience decays and birds fade in under it. No whoosh.
## 10. "LATER THAT NIGHT" 4:36–4:42 — twist kept. Only light/face fix + 0.4 s tighter hold.
## 11. Ending 4:48–4:55 — VERIFIED: last line ends ≈4:48, characters then idle ≈12 s. Fix: end card shortened to 12 s (channel rule 12–15 s for End Screen), gentle camera push + small character idle so it is not frozen, boxes appear immediately.
## 12. Thumbnail — VERIFIED: text covers the character's torso/arm. Fix: text ~55 % size, top-left dark negative space, same words, same photo.

## Plan
1. Fix shot code in s1, s2, s3, s6b, s7 (+ lighting s1, s5, s6b, s8b, listener acting) → 2. render stills/short samples of every fixed shot and check → 3. re-render only changed scenes → 4. audio fixes in plan/assemble → 5. final assembly + verification.
