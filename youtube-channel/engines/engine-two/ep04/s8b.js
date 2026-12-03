// Ep4 scene 8b — HALLWAY, night (button). The Echo Box clicks on by itself; at the far end of the hall a second white mask appears.
// Nev (thought): "Wait. That one's not mine."
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, auditLines, nightFace } from './ep.js';
import { STAND, G, withArms, ease, smooth } from '../anim.js';
import { blendShot } from '../camera.js';
import { echoBox, ghostMask, nightMode } from '../props.js';
const D = await loadScene('8b'), { L, TL } = D;
const S = setupScene({ loc: 'hallway', cast: ['nev', 'stranger'], crowd: null }); const { cast: C } = S;
nightMode(S.st, S.scene, { level: 1.4 }); nightFace(S); const mNev = ghostMask(C.nev); mNev.setOn(false); const mStr = ghostMask(C.stranger);
const box = echoBox(); box.position.set(2.8, .52, -1.85); box.rotation.y = .3; S.scene.add(box);
const NP = V(2.3, 0, -.9), NY = -Math.PI / 2 + .75, SP = V(-5.4, 0, -.2), SY = Math.PI / 2 - .12, T_BOX = 1.2, T_APPEAR = 2.3;
const A = { nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur, energy: .6, scriptWins: [[T_BOX, TL.dur + 1, () => withArms(STAND(), G.hold(1), G.hold(-1)), .4, .1]] }), str: actor(D, 'STRANGER', { seed: 21, t0: 0, t1: TL.dur, energy: .4, scriptWins: [[T_APPEAR + .8, TL.dur + 1, () => ({ ...STAND(), tilt: .3, nod: .05 }), .8, .1]] }) };
const head = p => p.clone().add(V(0, 1.55, 0));
const lookN = lookTrack(t => t < T_BOX + .6 ? V(2.8, .6, -1.85) : t < T_APPEAR + .3 ? V(2.8, .9, -1.85) : head(SP));
const lookS = lookTrack(t => V(3.5, 1.6, 1.4));
const E = { nev: [[0, EXPR.neutral], [T_BOX, EXPR.shock], [L(51).start, EXPR.fear]], str: [[0, EXPR.neutral]] };
const Pd = (p, t, f) => ({ pos: p, tgt: t, fov: f }), push = (a, b, k) => blendShot(a, b, ease(k));
const SH = [
  [0, T_BOX - .1, 'empty', k => push(Pd(V(5.2, 1.5, 2.6), V(-1.5, 1.2, -1.2), 44), Pd(V(4.6, 1.45, 2.3), V(-1.5, 1.2, -1.2), 42), k)],
  [T_BOX - .1, T_APPEAR, 'boxLed', k => push(Pd(V(3.6, .95, -.7), V(2.8, .62, -1.85), 30), Pd(V(3.3, .85, -.9), V(2.8, .62, -1.85), 25), k)],
  [T_APPEAR, L(51).start, 'reveal', k => push(Pd(V(5.6, 1.55, 1.6), V(-4.6, 1.45, -.2), 34), Pd(V(5.0, 1.55, 1.4), V(-4.8, 1.45, -.2), 30), k)],
  [L(51).start, L(51).start + 2.2, 'nevCu', k => { const h = C.nev.headCenter(); return push(Pd(h.clone().add(V(-1.3, .02, 1.5)), h.clone().add(V(0, -.02, 0)), 28), Pd(h.clone().add(V(-1.1, .02, 1.25)), h.clone().add(V(0, -.02, 0)), 25), k); }],
  [L(51).start + 2.2, TL.dur + 1, 'strangerWide', k => push(Pd(V(4.4, 1.5, 1.4), V(-5.4, 1.5, -.2), 30), Pd(V(3.4, 1.5, 1.1), V(-5.5, 1.55, -.2), 24), k)],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.frame = (t, q) => {
  box.setLed(t > T_BOX); C.stranger.root.visible = t > T_APPEAR;
  perform(C.nev, A.nev, t, { pos: NP, yaw: NY, look: lookN(t), gaze: lookN(t), expr: exprTrack(E.nev, t) });
  perform(C.stranger, A.str, t, { pos: SP, yaw: SY, look: lookS(t), gaze: lookS(t), expr: exprTrack(E.str, t) });
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov); return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true; window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame)); window.DUR = TL.dur;
