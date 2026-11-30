// Ep4 scene 5 — CLASSROOM at night. Nev, in the white mask, sneaks in to check on the Echo Box (its red LED is still on). Gus's flashlight
// sweeps the door window: "Hello? I can hear you breathing!" Nev freezes. All Nev lines are his inner voice (no lip movement).
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, auditLines, nightFace } from './ep.js';
import { STAND, G, withArms, walkPose, makeWalk, turnSteps, lerpPose, smooth, ease } from '../anim.js';
import { shot, blendShot } from '../camera.js';
import { echoBox, ghostMask, flashlight, nightMode } from '../props.js';
const D = await loadScene('5'), { L, TL } = D;
const S = setupScene({ loc: 'classroom', cast: ['nev', 'gus'], crowd: null }); const { cast: C } = S;
nightMode(S.st, S.scene, { level: 1.3 }); nightFace(S); const mask = ghostMask(C.nev); mask.setOn(false); const fl = flashlight(S.scene, { intensity: 50, angle: .28 });
const box = echoBox(); box.position.set(-2.15, .78, .55); box.rotation.y = .5; S.scene.add(box);
const N0 = V(4.2, 0, -1.6), N1 = V(-.6, 0, .0), NY = Math.PI / 2 + .2, GP = V(4.65, 0, -1.7), GY = -Math.PI / 2 + .25;
const tPut = L(25).start + .5, tDoor = L(28).start - .5;
const walk = makeWalk(N0, N1, .25, 2.9, { stride: .42 }), WY = Math.atan2(N1.x - N0.x, N1.z - N0.z);
const nevPos = t => t < .25 ? N0 : t < 2.9 ? walk(t).pos : N1;
const nevYaw = t => t < 2.9 ? WY : WY + (1.25 - WY) * smooth((t - 3.0) / .8);      // then turns to look back at the door
const A = { nev: actor(D, 'NEV', { seed: 1, t0: 3.5, t1: TL.dur, energy: .6, scriptWins: [[tPut - .2, tPut + 1.4, () => withArms(STAND(), G.cheek(1), null), .25, .35], [L(26).start + 1, L(26).speechEnd, () => withArms(STAND(), G.chin(1), null), .5, .4], [tDoor - .2, TL.dur + 1, () => ({ ...withArms(STAND(), G.hold(1), G.hold(-1)), lean: -.04 }), .3, .2]] }),
  gus: actor(D, 'GUS', { seed: 17, t0: 0, t1: TL.dur, energy: 1, skipBeats: [28] }) };
const nevPoseFn = t => { if (t < 3.1) { const w = walk(t); let p = w.k > 0 && w.k < 1 ? walkPose(STAND(), w.ph, { stride: w.stride }) : STAND(); const b = smooth((t - 2.7) / .2); if (b > 0) p = { ...lerpPose(p, STAND(), b), legs: p.legs }; return t > 2.95 ? { ...p, legs: STAND().legs } : p; } return A.nev.pose(t); };
const gusPoseFn = t => t > tDoor - .4 ? withArms(A.gus.pose(t), { t: V(.1, 1.02, .5), pole: V(1, .3, -.2), f: V(0, -.05, 1), b: V(0, 1, 0), shape: 'hold' }, { t: V(-.28, 1.04, .52), pole: V(-1, .3, -.2), f: V(0, -.05, 1), b: V(0, 1, 0), shape: 'hold' }) : A.gus.pose(t);
const head = p => p.clone().add(V(0, 1.55, 0));
const lookN = lookTrack(t => t < 3 ? V(-1.5, 1.3, .3) : t < tDoor - .6 ? V(-2.15, .9, .55).lerp(V(-.5, 1.5, 3), .3) : V(4.6, 1.5, -1.6).lerp(V(-.5, 1.5, 3), .3));
const lookG = lookTrack(t => V(-1.5, 1.2, 0));
const E = { nev: [[0, EXPR.neutral], [L(25).start + 3.2, EXPR.worried], [L(27).start + 4, EXPR.fear], [tDoor, EXPR.shock], [L(29).start, EXPR.fear]], gus: [[0, EXPR.worried], [L(28).start, EXPR.fear]] };
const Pd = (p, t, f) => ({ pos: p, tgt: t, fov: f }), push = (a, b, k) => blendShot(a, b, ease(k));
const l25 = L(25).start, l26 = L(26).start, l27 = L(27).start, l28 = L(28).start, l29 = L(29).start;
const SH = [
  [0, 1.6, 'doorway', k => push(Pd(V(-1.2, 1.5, 3.6), V(3.4, 1.25, -1.6), 40), Pd(V(-.8, 1.5, 3.2), V(3.0, 1.25, -1.5), 38), k)],
  [1.6, 3.0, 'walkIn', k => push(Pd(V(-3.6, 1.4, 3.4), V(1.0, 1.2, -.4), 40), Pd(V(-3.2, 1.4, 3.0), V(.4, 1.2, -.2), 38), k)],
  [3.0, l26, 'mask', k => { const h = C.nev.headCenter(); return push(Pd(h.clone().add(V(-1.4, .0, 1.45)), h.clone().add(V(0, -.02, 0)), 28), Pd(h.clone().add(V(-1.15, .0, 1.2)), h.clone().add(V(0, -.02, 0)), 25), k); }],
  [l26, l27, 'boxLed', k => push(Pd(V(-1.3, 1.0, 1.9), V(-2.15, .86, .55), 32), Pd(V(-1.55, .95, 1.5), V(-2.15, .86, .55), 26), k)],
  [l27, l28 - .3, 'nevWide', k => push(Pd(V(-1.8, 1.55, 3.3), V(-.8, 1.2, 0), 38), Pd(V(-1.4, 1.5, 2.8), V(-.8, 1.2, 0), 34), k)],
  [l28 - .3, l29 - .2, 'gusDoor', k => push(Pd(V(.8, 1.5, -.2), V(4.6, 1.5, -1.7), 34), Pd(V(1.2, 1.5, -.3), V(4.6, 1.5, -1.7), 29), k)],
  [l29 - .2, TL.dur + 1, 'nevFreeze', k => { const h = C.nev.headCenter(); return push(Pd(h.clone().add(V(1.3, .0, 1.2)), h.clone().add(V(0, -.02, 0)), 27), Pd(h.clone().add(V(1.05, .0, 1.0)), h.clone().add(V(0, -.02, 0)), 24), k); }],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.frame = (t, q) => {
  mask.setOn(t > tPut + .55); box.setLed(Math.sin(t * 5) > -.3);
  C.gus.root.visible = t > tDoor - 1.0;
  perform(C.nev, A.nev, t, { pos: nevPos(t), yaw: nevYaw(t), look: lookN(t), gaze: lookN(t), expr: exprTrack(E.nev, t), poseFn: nevPoseFn });
  perform(C.gus, A.gus, t, { pos: GP, yaw: GY, look: lookG(t), gaze: lookG(t), expr: exprTrack(E.gus, t), poseFn: gusPoseFn });
  const hand = C.gus.B.handR.getWorldPosition(V(0, 0, 0)); fl.visible = t > tDoor - .9; fl.aim(hand.clone().add(V(0, .03, -.06)), V(1.5 + Math.sin(t * 1.7) * 2.2, .9, -.2 + Math.cos(t * 1.3) * 1.4));
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov); return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true; window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame)); window.DUR = TL.dur;
