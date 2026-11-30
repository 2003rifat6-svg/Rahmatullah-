// Ep4 scene 6b — SCHOOL HALLWAY, night. The Ghost (Nev in the white mask) walks past the lockers; Jake, hiding, grabs its sleeve.
// Mask off: "Nev?!". They decide: don't steal the box back — let it talk, Friday, in front of the whole school.
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, faceDot, auditLines, nightFace } from './ep.js';
import { STAND, G, withArms, walkPose, makeWalk, lerpPose, smooth, ease } from '../anim.js';
import { shot, blendShot, frameCheck } from '../camera.js';
import { ghostMask, nightMode } from '../props.js';
const D = await loadScene('6b'), { L, W, TL } = D;
const S = setupScene({ loc: 'hallway', cast: ['nev', 'jake'], crowd: null }); const { cast: C } = S, camera = S.st.camera;
nightMode(S.st, S.scene, { level: 1.45 }); nightFace(S); const mask = ghostMask(C.nev);
const N0 = V(-5.2, 0, -1.0), N1 = V(.9, 0, -1.0), JP = V(1.85, 0, -1.2), JY = -Math.PI / 2 + .55, NY = Math.PI / 2 - .6, WY = Math.PI / 2;
const T_WALK = [.5, 3.5], walk = makeWalk(N0, N1, T_WALK[0], T_WALK[1], { stride: .42 });
const AUD = V(.2, 1.5, 4.2), head = p => p.clone().add(V(0, 1.55, 0));
const tMask = L(33).start - .1;
const A = { nev: actor(D, 'NEV', { seed: 1, t0: 4.4, t1: TL.dur, moods: { 33: 'calm', 35: 'excited' }, skipBeats: [33], scriptWins: [[tMask - .2, tMask + .9, () => ({ ...withArms(STAND(), G.cheek(1), null), nod: -.05 }), .15, .35], [L(35).start - .1, L(35).speechEnd + .2, () => withArms(STAND(), G.talkLow(1), G.talkLow(-1)), .3, .4]] }),
  jake: actor(D, 'JAKE', { seed: 5, t0: 4.4, t1: TL.dur, moods: { 34: 'excited', 36: 'calm' }, skipBeats: [32],
    scriptWins: [[3.5, 4.5, () => withArms(STAND(), null, { t: V(-.46, 1.03, .62), pole: V(-1, .3, -.3), f: V(-.2, -.1, 1), b: V(0, 1, 0), shape: 'fist' }), .12, .35], [W(34, 'cried') - .2, W(34, 'cried') + 1.0, () => withArms(STAND(), G.head(1), null), .25, .4]] }) };
const nevPoseFn = t => { if (t < 4.0) { const w = walk(t); let p = w.k > 0 && w.k < 1 ? walkPose(STAND(), w.ph, { stride: w.stride }) : STAND(); const b = smooth((t - 3.3) / .2); if (b > 0) p = { ...lerpPose(p, STAND(), b), legs: p.legs }; return t < 3.45 ? p : { ...p, legs: STAND().legs }; } return A.nev.pose(t); };
const jakeYaw = t => t < 3.3 ? .35 : .35 + (JY - .35) * smooth((t - 3.3) / .4);
const nevYaw = t => t < 3.5 ? WY : WY + (NY - WY) * smooth((t - 3.7) / .5);
const nevPos = t => t < 3.5 ? walk(t).pos : N1;
const jakeHide = t => t < 3.4 ? withArms(STAND(), { t: V(.18, .98, .16), pole: V(1, .4, -.3), f: V(-.1, 1, .4), b: V(0, 0, 1), shape: 'fist' }, { t: V(-.18, .98, .16), pole: V(-1, .4, -.3), f: V(.1, 1, .4), b: V(0, 0, 1), shape: 'fist' }) : null;
const jakePoseFn = t => jakeHide(t) && t < 3.4 ? { ...jakeHide(t), lean: .06 } : A.jake.pose(t);
const lookN = lookTrack(t => t < 3.6 ? V(6, 1.6, -1.0) : t < L(33).start - .2 ? head(JP) : t > L(37).start - .2 ? V(1.5, 1.7, -2.2).lerp(AUD, .35) : head(JP).lerp(AUD, .28));
const lookJ = lookTrack(t => t < 3.4 ? V(-3.5, 1.7, -1.0) : head(N1).lerp(AUD, .25));
const E = { nev: [[0, EXPR.neutral], [tMask, EXPR.worried], [L(34).start, EXPR.smug], [L(35).start, EXPR.think], [L(37).start, EXPR.happy]], jake: [[0, EXPR.worried], [3.5, EXPR.happy], [L(32).start, EXPR.shock], [L(33).start + .8, EXPR.fear], [L(34).start + 2.2, EXPR.happy], [L(36).start, EXPR.smug]] };
const Pd = (p, t, f) => ({ pos: p, tgt: t, fov: f }), push = (a, b, k) => blendShot(a, b, ease(k));
const l32 = L(32).start, l33 = L(33).start, l34 = L(34).start, l35 = L(35).start, l36 = L(36).start, l37 = L(37).start;
const SH = [
  [0, 1.9, 'walkA', k => Pd(V(-1.2, 1.1, 2.6).lerp(V(-.2, 1.1, 2.6), k), V(-2.6, 1.3, -1.0).lerp(V(-.6, 1.3, -1.0), k), 40)],
  [1.9, 3.4, 'jakeHide', k => push(Pd(V(3.2, 1.45, .9), V(1.85, 1.35, -1.3), 34), Pd(V(2.8, 1.45, .7), V(1.85, 1.35, -1.3), 31), k)],
  [3.4, l32, 'grab', k => push(Pd(V(-.4, 1.4, 1.4), V(1.4, 1.3, -1.1), 36), Pd(V(.1, 1.4, 1.2), V(1.4, 1.3, -1.1), 34), k)],
  [l32, l33 - .05, 'cuJ0', k => push(shot('two', C.nev, C.jake, { side: 1, push: .6 }), shot('two', C.nev, C.jake, { side: 1, push: .9 }), k)],
  [l33 - .05, l34, 'cuN0', k => push(shot('two', C.nev, C.jake, { side: 1, push: .8, height: .05 }), shot('two', C.nev, C.jake, { side: 1, push: 1.1, height: .05 }), k)],
  [l34, l34 + 3.2, 'two', k => push(shot('two', C.nev, C.jake, { side: 1 }), shot('two', C.nev, C.jake, { side: 1, push: .3 }), k)],
  [l34 + 3.2, l35, 'cuJ', k => push(shot('ots', C.jake, C.nev, { side: 1 }), shot('ots', C.jake, C.nev, { side: 1, push: .3 }), k)],
  [l35, l35 + 2.4, 'cuN', k => push(shot('ots', C.nev, C.jake, { side: 1 }), shot('ots', C.nev, C.jake, { side: 1, push: .3 }), k)],
  [l35 + 2.4, l36, 'medN', k => push(shot('medium', C.nev, C.jake, { side: 1 }), shot('medium', C.nev, C.jake, { side: 1, push: .25 }), k)],
  [l36, l37, 'cuJ2', k => push(shot('ots', C.jake, C.nev, { side: 1 }), shot('ots', C.jake, C.nev, { side: 1, push: .3 }), k)],
  [l37, TL.dur + 1, 'out', k => push(shot('two', C.nev, C.jake, { side: 1 }), shot('two', C.nev, C.jake, { side: 1, push: -.9, height: .35 }), k)],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.checks = [];
window.frame = (t, q) => {
  mask.setOn(t < tMask + .15);
  perform(C.nev, A.nev, t, { pos: nevPos(t), yaw: nevYaw(t), look: lookN(t), gaze: lookN(t), expr: exprTrack(E.nev, t), poseFn: nevPoseFn });
  perform(C.jake, A.jake, t, { pos: JP, yaw: jakeYaw(t), look: lookJ(t), gaze: lookJ(t), expr: exprTrack(E.jake, t), poseFn: jakePoseFn });
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov);
  const subj = { cuJ0: [C.jake, C.nev], cuN0: [C.nev, C.jake], two: [C.nev, C.jake], cuJ: [C.jake, C.nev], cuN: [C.nev, C.jake], medN: [C.nev, C.jake], cuJ2: [C.jake, C.nev], out: [C.nev, C.jake] }[name];
  if (subj) window.checks.push({ t: +t.toFixed(2), shot: name, ...frameCheck(camera, subj[0], subj[1]), fd: faceDot(subj[0], camera) });
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true;
window.checkAll = () => JSON.stringify(SH.map(([a, b, n]) => { window.frame(a + (b - a) * .5, .2); return [n, +a.toFixed(1), window.checks.at(-1)]; }));
window.__C = C; window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame)); window.DUR = TL.dur;
