// Ep4 scene 1 — COLD OPEN, school hallway at night. Gus the janitor, flashlight in hand, hears something. His beam finds a white mask
// at the end of the hall; it tilts its head. "Nope. Nope, nope, nope!" He sprints away. ("3 DAYS EARLIER" card is added at assembly.)
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, faceDot, auditLines, nightFace } from './ep.js';
import { STAND, G, withArms, walkPose, makeWalk, lerpPose, smooth, ease } from '../anim.js';
import { blendShot } from '../camera.js';
import { flashlight, ghostMask, nightMode } from '../props.js';
const D = await loadScene('1'), { L, TL } = D;
const S = setupScene({ loc: 'hallway', cast: ['gus', 'nev'], crowd: null }); const { cast: C } = S;
nightMode(S.st, S.scene, { level: 1.15 }); nightFace(S); const mask = ghostMask(C.nev); const fl = flashlight(S.scene, { intensity: 55, angle: .3 });
const G0 = V(3.4, 0, -.45), G1 = V(.2, 0, -.5), G2 = V(7.5, 0, -.5), NP = V(-6.4, 0, -.5), NY = Math.PI / 2;
const l0 = L(0), l1 = L(1), l2 = L(2), tReveal = l1.speechEnd - .5, tRun = l2.start + .55;
const walkIn = makeWalk(G0, G1, .3, 2.4, { stride: .42 }), runOut = makeWalk(G1, G2, tRun, tRun + 1.9, { stride: .7 });
const gusPos = t => t < .3 ? G0 : t < 2.4 ? walkIn(t).pos : t < tRun ? G1 : runOut(t).pos;
const gusYaw = t => t < tRun - .25 ? -Math.PI / 2 : t < tRun ? -Math.PI / 2 + (Math.PI) * smooth((t - tRun + .25) / .25) : Math.PI / 2;
const poseHold = () => withArms(STAND(), { t: V(.1, 1.02, .5), pole: V(1, .3, -.2), f: V(0, -.05, 1), b: V(0, 1, 0), shape: 'hold' }, { t: V(-.28, 1.04, .52), pole: V(-1, .3, -.2), f: V(0, -.05, 1), b: V(0, 1, 0), shape: 'hold' });
const A = { gus: actor(D, 'GUS', { seed: 17, t0: 0, t1: TL.dur, energy: 1.1, moods: { 1: 'excited' }, skipBeats: [0, 1, 2], scriptWins: [[.2, tRun - .2, poseHold, .3, .1]] }),
  nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur, energy: .4, scriptWins: [[tReveal + .5, TL.dur + 1, () => ({ ...STAND(), tilt: .34, nod: .06 }), .9, .1]] }) };
const gusPoseFn = t => { if (t < 2.7) { const w = walkIn(t); let p = w.k > 0 && w.k < 1 ? walkPose(STAND(), w.ph, { stride: w.stride, armSwing: 0 }) : STAND(); const b = smooth((t - 2.25) / .25); const hold = poseHold(); p = { ...lerpPose(p, hold, .85), legs: p.legs }; if (b > 0) p = { ...lerpPose(p, A.gus.pose(t), b), legs: p.legs }; return t > 2.45 ? { ...p, legs: STAND().legs } : p; }
  if (t >= tRun && t < tRun + 1.95) { const w = runOut(t); let p = w.k > 0 && w.k < 1 ? walkPose(STAND(), w.ph, { stride: w.stride, bounce: .05, armSwing: 1.6 }) : STAND(); return { ...p, lean: .16 }; } return A.gus.pose(t); };
const head = p => p.clone().add(V(0, 1.55, 0));
const lookG = lookTrack(t => t < 3 ? V(-3, 1.4, -.5) : t < tReveal - .5 ? V(-3.4 + Math.sin(t * 1.3) * 1.0, 1.3, -.2 + Math.cos(t * 1.1) * .9) : t < tRun ? V(-6.2, 1.5, -.5) : V(8, 1.5, -.5));
const lookN = lookTrack(t => V(0, 1.6, -.2));
const E = { gus: [[0, EXPR.worried], [l0.start, EXPR.fear], [tReveal, EXPR.shock], [tRun, EXPR.fear]], nev: [[0, EXPR.neutral]] };
const aimAt = t => t < 3 ? V(-2.6, 0, -.5) : t < tReveal - .5 ? V(-4 + Math.sin(t * 1.6) * 2.4, .1, -.5 + Math.cos(t * 1.3) * .9) : t < tRun ? V(-6.3, 1.2, -.5) : V(-6.3, 1.25, -.5);
const Pd = (p, t, f) => ({ pos: p, tgt: t, fov: f }), push = (a, b, k) => blendShot(a, b, ease(k));
const SH = [
  [0, 2.45, 'follow', k => { const g = gusPos(Math.max(.3, Math.min(2.4, k * 2.45))); return Pd(g.clone().add(V(3.0, .55, 1.4)), g.clone().add(V(-3.8, 1.15, -1.0)), 38); }],
  [2.45, l1.start - .1, 'cuGus', k => { const h = C.gus.headCenter(); return push(Pd(h.clone().add(V(-2.40, -0.20, 1.44)), h.clone().add(V(0, -.05, 0)), 30), Pd(h.clone().add(V(-2.08, -0.16, 1.28)), h.clone().add(V(0, -.04, 0)), 27), k); }],
  [l1.start - .1, tReveal, 'cuGus2', k => { const h = C.gus.headCenter(); return push(Pd(h.clone().add(V(-2.40, -0.39, 1.44)), h.clone().add(V(0, -.04, 0)), 32), Pd(h.clone().add(V(-2.00, -0.33, 1.20)), h.clone().add(V(0, -.02, 0)), 28), k); }],
  [tReveal, l2.start + .35, 'reveal', k => push(Pd(G1.clone().add(V(2.6, 1.0, 1.0)), V(-6.3, 1.45, -.5), 22), Pd(G1.clone().add(V(2.2, 1.0, .9)), V(-6.3, 1.5, -.5), 19), k)],
  [l2.start + .35, tRun + .1, 'gusFear', k => { const h = C.gus.headCenter(); return Pd(h.clone().add(V(-2.24, -0.13, 1.44)), h.clone().add(V(0, -.03, 0)), 27); }],
  [tRun + .1, TL.dur - 3.0, 'run', k => push(Pd(V(5.4, 1.45, 1.2), V(-1.0, 1.2, -.5), 40), Pd(V(5.4, 1.45, 1.2), V(-2.0, 1.2, -.5), 40), k)],
  [TL.dur - 3.0, TL.dur + 1, 'maskEnd', k => push(Pd(V(-1.8, 1.55, .5), V(-6.3, 1.55, -.5), 28), Pd(V(-3.6, 1.55, .1), V(-6.3, 1.55, -.5), 24), k)],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.frame = (t, q) => {
  C.nev.root.visible = t > tReveal - .7;
  perform(C.gus, A.gus, t, { pos: gusPos(t), yaw: gusYaw(t), look: lookG(t), gaze: lookG(t), expr: exprTrack(E.gus, t), poseFn: gusPoseFn });
  perform(C.nev, A.nev, t, { pos: NP, yaw: NY, look: lookN(t), gaze: lookN(t), expr: exprTrack(E.nev, t) });
  const hand = C.gus.B.handR.getWorldPosition(V(0, 0, 0)); fl.aim(hand.clone().add(V(0, .03, -.06)), aimAt(t)); fl.visible = t < tRun + 1.4;
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov); return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true; window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame)); window.DUR = TL.dur;
