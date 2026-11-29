// TEST F — cinematic camera presets with framing checks: WIDE (establishing) -> TRACKING (Nev walks to Jake) -> TWO-SHOT ->
// OVER-THE-SHOULDER (onto Jake as he speaks) -> CLOSE-UP (Jake) -> REACTION (Nev) -> MEDIUM (Nev). 180° rule kept (side 1).
import { setup, EXPR, exprTrack, browUp } from './common.js';
import { STAND, G, withArms, idle, walkPose, makeWalk, turnSteps, applyPose, lerpPose, smooth, ease } from '../anim.js';
import { smoothPose, smoothVec } from '../motion.js';
import { makeLipSync, makeBlink, saccade } from '../lipsync.js';
import { speakerPlan, speakerAccent, beats } from '../acting.js';
import { shot, tracking, blendShot, frameCheck } from '../camera.js';
const S = setup(); const { THREE, V, nev, jake, camera } = S; window.DUR = 11;
const LN = await (await fetch('/test/lines2.json')).json(), A = LN[45], TS = 5.0;
const JP = V(.8, 0, -.8), JY = -.62, N0 = V(-4.2, 0, -.7), N1 = V(-.7, 0, -.75), NY = .62;
const walk = makeWalk(N0, N1, .4, 4.0, { stride: .44 });
const lip = makeLipSync([{ start: TS, phones: A.phones }], .04), plan = speakerPlan(A, TS, { mood: 'unsure', seed: 3 }), bs = beats(A.env).map(b => ({ ...b, t: b.t + TS }));
const bN = makeBlink(3), bJ = makeBlink(8);
const place = t => t < 4.0 ? { pos: walk(t).pos, yaw: Math.PI / 2 } : (() => { const s = turnSteps(N1, Math.PI / 2, NY, 4.0, 4.7, t); return { pos: N1.clone(), yaw: s.yaw, legs: t < 4.7 ? s.legs : null }; })();
const nevRaw = t => { let p; if (t < 4.0) { const w = walk(t); p = w.k > 0 && w.k < 1 ? walkPose(STAND(), w.ph, { stride: w.stride }) : STAND(); const b = smooth((t - 3.75) / .25); if (b > 0) p = { ...lerpPose(p, STAND(), b), legs: p.legs }; }
  else p = idle(STAND(), t, 1, 1);
  const k = Math.min(smooth((t - 8.1) / .3), smooth((9.6 - t) / .3)); if (k > 0) p = lerpPose(p, withArms(STAND(), null, { ...G.cheek(-1), t: V(-.2, 1.18, .3) }), k);   // touches his lip: "a mustache??"
  const k2 = Math.min(smooth((t - 9.6) / .3), 1); if (k2 > 0) p = lerpPose(p, { ...withArms(STAND(), G.shrug(1), G.shrug(-1)), tilt: .1 }, k2); return p; };
const jakeRaw = t => { let p = idle(STAND(), t, 5, 1); for (const [a, b, fn] of plan) { const k = Math.min(smooth((t - a) / .25), smooth((b - t) / .3)); if (k > 0) p = lerpPose(p, fn(), k); }
  p.nod = (p.nod || 0) + speakerAccent(bs, 0, t).nod; return p; };
const nevPose = smoothPose(nev, nevRaw), jakePose = smoothPose(jake, jakeRaw);
const camPos = smoothVec(t => cam(t).pos, 3, .9), camTgt = smoothVec(t => cam(t).tgt, 3, .9);
// shot program (cuts are hard cuts; inside a shot the camera may move)
const SHOTS = [[0, 1.8, 'WIDE'], [1.8, 4.2, 'TRACKING'], [4.2, 5.0, 'TWO-SHOT'], [5.0, 7.1, 'OVER-THE-SHOULDER'], [7.1, 8.1, 'CLOSE-UP'], [8.1, 9.6, 'REACTION'], [9.6, 11, 'MEDIUM']];
const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
function cam(t) { const name = shotAt(t)[2];
  if (name === 'WIDE') return blendShot(shot('wide', nev, jake, { side: 1 }), shot('wide', nev, jake, { side: 1, push: .5 }), ease(t / 1.8));
  if (name === 'TRACKING') return tracking(nev, V(1, 0, 0), { dist: 4.0, lead: .45, height: .3 });
  if (name === 'TWO-SHOT') return shot('two', nev, jake, { side: 1 });
  // inside each held shot: slow push-in (cinematic, never a dead static frame)
  const [a, b] = shotAt(t), k = ease((t - a) / (b - a)), push = (type, A, B, amt) => blendShot(shot(type, A, B, { side: 1 }), shot(type, A, B, { side: 1, push: amt }), k);
  if (name === 'OVER-THE-SHOULDER') return push('ots', jake, nev, .2);
  if (name === 'CLOSE-UP') return push('closeup', jake, nev, .15);
  if (name === 'REACTION') return push('reaction', nev, jake, .15);
  return push('medium', nev, jake, .2); }
window.checks = [];
window.frame = (t, q) => {
  const pl = place(t); let p = nevPose(t); if (pl.legs) p = { ...p, legs: pl.legs };
  const cheat = c => c.headCenter().lerp(window.lastCam || V(0, 1.5, 4), .25);   // previous frame's camera (characters are posed first)
  applyPose(nev, p, { pos: pl.pos, yaw: pl.yaw, look: t < 3.6 ? V(3, 1.5, -.7) : cheat(jake) });
  applyPose(jake, jakePose(t), { pos: JP, yaw: JY, look: t < 2.5 ? V(-2, 1.5, 2) : cheat(nev) });
  const camNow = cam(t); window.lastCam = camNow.pos.clone();
  const sh = shotAt(t), moving = sh[2] === 'TRACKING' || sh[2] === 'WIDE';
  const c = moving ? { pos: camPos(t), tgt: camTgt(t), fov: camNow.fov } : camNow; S.lookShot(c);
  nev.setFace({ expr: exprTrack([[0, EXPR.happy], [TS + .4, EXPR.neutral], [8.1, EXPR.shock], [9.6, EXPR.smug]], t), mouth: t > 8.2 && t < 9.5 ? { w: .7, h: .4, round: .8 } : { w: 1, h: 0 }, blink: bN(t), gaze: nev.gazeAt(jake.headCenter()) });
  jake.setFace({ expr: browUp(exprTrack([[0, EXPR.neutral], [TS, EXPR.think]], t), speakerAccent(bs, 0, t).brow), mouth: lip(t), blink: bJ(t), gaze: jake.gazeAt(nev.headCenter()) });
  const subj = ['REACTION', 'MEDIUM', 'TRACKING', 'TWO-SHOT', 'WIDE'].includes(sh[2]) ? [nev, jake] : [jake, nev];
  window.checks.push({ t: +t.toFixed(2), shot: sh[2], ...frameCheck(camera, subj[0], subj[1]) });
  return S.render(q); };
window.shot = v => window.frame(+v); window.ready = true;
window.checkAll = () => { const out = {}; for (const [a, b, name] of SHOTS) { const t = (a + b) / 2; window.frame(t, .3); out[name] = window.checks[window.checks.length - 1]; } return JSON.stringify(out, null, 1); };
window.camAt = t => { window.frame(t, .3); const c = cam(t); return JSON.stringify({ pos: c.pos, tgt: c.tgt, n: nev.headCenter(), j: jake.headCenter() }); };
