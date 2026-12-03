// Integrated test, scene A — CLASSROOM, after class. Nev walks in, Jake asks about the science project, Nev pitches a
// volcano... that makes pancakes. Real voice lines, automatic beat gestures + scripted story gestures, listener reactions,
// shot program with framing checks (180° rule, camera always on the open +z side).
import { setupInt, actor, windowed, exprTrack, browUp, EXPR } from './int_common.js';
import { STAND, G, withArms, walkPose, makeWalk, turnSteps, lerpPose, smooth, ease, applyPose } from '../../anim.js';
import { smoothPose, smoothVec } from '../../motion.js';
import { shot, blendShot, frameCheck } from '../../camera.js';
const S = await setupInt('classroom'); const { THREE, V, nev, jake, TL, LN, camera } = S;
const L = k => TL.lines[k], W = (k, word) => L(k).start + LN[k].words.find(w => w[0].startsWith(word))[1];
const lines = ['D00', 'D01', 'D02', 'D03', 'D04', 'D05', 'D06'].map(k => [k]);
// staging: Jake waits by the board, Nev walks in from the door side and stops facing him (both cheated toward camera)
const JP = V(-.8, 0, -1.25), JY = Math.PI / 2 - .55, N0 = V(3.3, 0, -.85), N1 = V(.85, 0, -1.2), NY = -Math.PI / 2 + .55;
const walk = makeWalk(N0, N1, .3, 3.0, { stride: .44 }), WY = Math.atan2(N1.x - N0.x, N1.z - N0.z);
// story gestures (body-local; right arm = -x). Board is behind Nev's right shoulder.
const pointBoard = () => ({ ...withArms(STAND(), null, { t: V(-.34, 1.46, .02), pole: V(-1, .6, -.4), f: V(-.25, .95, -.3), b: V(0, 0, 1), shape: 'point' }), twist: -.15, lean: -.03 });   // points UP-back at the doodle on the board
const nevWins = [
  [L('D01').start - .1, L('D01').speechEnd + .2, () => withArms(STAND(), G.talkLow(1), G.talkLow(-1)), .35, .4],            // "relax, I have a plan"
  [W('D03', 'volcano') - .45, L('D03').speechEnd + .9, pointBoard, .4, .45],                                                 // points at the volcano doodle
  [W('D05', 'pancakes') - .3, L('D05').speechEnd + 1.0, () => ({ ...withArms(STAND(), G.talkHigh(1), G.talkHigh(-1)), lean: -.03 }), .25, .5],
  [L('D02').start + .3, L('D02').speechEnd + .3, () => withArms(STAND(), G.hip(1), null), .4, .4],                             // listening, hand on hip
];
const jakeWins = [
  [L('D02').start - .2, L('D02').speechEnd + .5, () => ({ ...withArms(STAND(), G.cross(1), G.cross(-1)), lean: -.03 }), .4, .45], // arms crossed: "detention"
  [W('D04', 'mrs') - .2, L('D04').speechEnd + .2, () => withArms(STAND(), G.shrug(1), G.shrug(-1)), .3, .4],
  [L('D06').start - .5, TL.A_END, () => withArms(STAND(), null, G.chin(-1)), .45, .3],                                        // "okay... I'm listening"
  [W('D03', 'volcano') - .2, L('D03').speechEnd + .7, () => withArms(STAND(), G.pocket(1), null), .4, .4],
];
const nA = actor(S, 'NEV', { t0: 3.8, t1: TL.A_END, seed: 1, lines, moods: { D01: 'calm', D03: 'excited', D05: 'calm' }, scriptWins: nevWins, skipBeats: ['D01', 'D03'] });
const jA = actor(S, 'JAKE', { t0: 1.6, t1: TL.A_END, seed: 5, lines, moods: { D00: 'excited', D04: 'unsure', D06: 'calm' }, scriptWins: jakeWins, skipBeats: ['D02', 'D06'] });
// Nev's legs / walk-in overrides the acting until he has arrived and turned
window.fid = [nA.fid, jA.fid].map(l => l.map(x => [+x[0].toFixed(1), +x[1].toFixed(1), x[5]]));
const nevRaw = t => { if (t < 3.0) { const w = walk(t); let p = w.k > 0 && w.k < 1 ? walkPose(STAND(), w.ph, { stride: w.stride }) : STAND(); const b = smooth((t - 2.75) / .25); if (b > 0) p = { ...lerpPose(p, STAND(), b), legs: p.legs }; return p; }
  return nA.pose(t); };
const nevPose = smoothPose(nev, nevRaw), jakePose = smoothPose(jake, jA.pose);
const place = t => t < 3.0 ? { pos: walk(t).pos, yaw: WY } : (() => { const s = turnSteps(N1, WY, NY, 3.0, 3.6, t); return { pos: N1.clone(), yaw: s.yaw, legs: t < 3.6 ? s.legs : null }; })();
const nevExpr = [[0, EXPR.happy], [L('D00').start + .5, EXPR.neutral], [L('D01').start, EXPR.smug], [L('D02').start + .3, EXPR.neutral], [L('D03').start, EXPR.happy],
  [L('D04').start + .6, EXPR.think], [L('D05').start, EXPR.smug], [L('D06').start, EXPR.happy]];
const jakeExpr = [[0, EXPR.neutral], [L('D00').start, EXPR.worried], [L('D01').start + .6, EXPR.neutral], [L('D02').start, EXPR.smug], [L('D03').start + .5, EXPR.think],
  [W('D03', 'volcano'), EXPR.neutral], [L('D04').start, EXPR.think], [L('D05').start + .4, EXPR.neutral], [W('D05', 'pancakes') + .2, EXPR.shock], [L('D06').start + .3, EXPR.happy]];
// ---- shot program ----
const OPEN = V(0, 0, 1);
const SH = [
  [0, L('D00').speechStart + 1.2, 'WIDE'], [L('D00').speechStart + 1.2, L('D01').start, 'TWO'], [L('D01').start, L('D02').start, 'OTS_NEV'], [L('D02').start, L('D03').start, 'OTS_JAKE'],
  [L('D03').start, L('D04').start, 'TWO_BOARD'], [L('D04').start, L('D05').start, 'CU_JAKE'], [L('D05').start, L('D06').start - .2, 'MED_NEV'], [L('D06').start - .2, TL.A_END + .1, 'REACT_JAKE']];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
const camRaw = t => { const [a, b, name] = shotAt(t), k = ease((t - a) / (b - a)), o = { side: 1, open: OPEN }, push = (type, A, B, amt, extra = {}) => blendShot(shot(type, A, B, { ...o, ...extra }), shot(type, A, B, { ...o, ...extra, push: amt }), k);
  switch (name) {
    case 'WIDE': return { pos: V(.35, 1.95, 3.75).lerp(V(.3, 1.72, 2.85), ease(t / b)), tgt: V(.6, 1.12, -1.5).lerp(V(.15, 1.15, -1.4), ease(t / b)), fov: 38 };
    case 'TWO': return push('two', jake, nev, .3);
    case 'OTS_NEV': return push('ots', nev, jake, .2);
    case 'OTS_JAKE': return push('ots', jake, nev, .2);
    case 'TWO_BOARD': return push('two', jake, nev, .2, { push: -.5, height: .25 });
    case 'CU_JAKE': return push('closeup', jake, nev, .15);
    case 'MED_NEV': return push('medium', nev, jake, .25);
    default: return push('reaction', jake, nev, .15); } };
// HEAD LOOK — pure function of t and smoothed by a spring, so heads turn naturally instead of snapping
// (owner review: heads "jerked" left/right). The staging cheat leans toward a FIXED audience point on the open side of
// the set (not the per-frame camera), so a camera cut never makes the heads jump.
const AUD = V(.1, 1.5, 4.5), HN = t => place(t).pos.clone().add(V(0, 1.55, 0)), HJ = JP.clone().add(V(0, 1.55, 0));
const awayN = t => t < 2.6 ? V(-2, 1.5, -1.2) : (t > W('D03', 'volcano') - .4 && t < L('D03').speechEnd + .5) ? V(-.9, 1.9, -3.2) : null;
const awayJ = t => t < 1.4 ? V(-.6, 1.7, -3.2) : (t > W('D03', 'volcano') - .2 && t < L('D03').speechEnd + .4) ? V(-.9, 1.9, -3.2) : null;
const lookN = smoothVec(t => { const a = awayN(t); return a ? a.clone().lerp(AUD, .5) : HJ.clone().lerp(AUD, .28); }, 1.6, .9);
const lookJ = smoothVec(t => { const a = awayJ(t); return a ? a.clone().lerp(AUD, .45) : HN(t).lerp(AUD, .28); }, 1.6, .9);
window.checks = [];
window.frame = (t, q) => {
  const pl = place(t); let p = nevPose(t); if (pl.legs) p = { ...p, legs: pl.legs };
  const nevAway = awayN(t), jakeAway = awayJ(t), nevLook = lookN(t), jakeLook = lookJ(t);
  applyPose(nev, p, { pos: pl.pos, yaw: pl.yaw, look: nevLook }); applyPose(jake, jakePose(t), { pos: JP, yaw: JY, look: jakeLook });
  const [, , name] = shotAt(t), c0 = camRaw(t), cam = c0; S.lookShot(cam);   // every shot path is already eased; no spring swing from the previous shot
  const sn = nA.sac(t), gn = nev.gazeAt(nevAway || jake.headCenter()), sj = jA.sac(t), gj = jake.gazeAt(jakeAway || nev.headCenter());
  nev.setFace({ expr: browUp(exprTrack(nevExpr, t), nA.brow(t)), mouth: nA.lip(t), blink: nA.blink(t, jA.ends.slice(0)), gaze: [gn[0] + sn[0] * .35, gn[1] + sn[1] * .35] });
  const jm = jA.lip(t); if (t > W('D05', 'pancakes') + .2 && t < L('D06').start) { jm.w = Math.max(jm.w, .7); jm.h = Math.max(jm.h, .35); jm.round = .8; }
  jake.setFace({ expr: browUp(exprTrack(jakeExpr, t), jA.brow(t)), mouth: jm, blink: jA.blink(t, nA.ends), gaze: [gj[0] + sj[0] * .35, gj[1] + sj[1] * .35] });
  const subj = name.includes('JAKE') ? [jake, nev] : [nev, jake]; window.checks.push({ t: +t.toFixed(2), shot: name, ...frameCheck(camera, ...subj) });
  return S.render(q); };
window.shot = v => window.frame(+v); window.rigs = { nev, jake }; window.mouthAt = t => [nA.lip(t).h, jA.lip(t).h]; window.ready = true;
window.checkAll = () => JSON.stringify(SH.map(([a, b, n]) => { window.frame(a + (b - a) * .15, .2); const c1 = window.checks.at(-1); window.frame(a + (b - a) * .85, .2); const c2 = window.checks.at(-1); return [n, c1, c2]; }));
