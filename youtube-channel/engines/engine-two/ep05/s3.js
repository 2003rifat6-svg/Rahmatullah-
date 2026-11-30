// Ep5 scene 3 — GARAGE. Nev pulls the dust sheet off Grandpa's old blue bike. Mom tells the story, Jake jokes, the pedal
// squeaks; Mia flips the bike upside down, oils the chain and explains gears while she turns the pedal (fast gear: the wheel
// spins fast; easy gear: slower). Nev gets it, Jake has noodle legs.
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, makeBike, PROPS, inHand, auditLines } from './ep.js';
import { blendShot } from '../camera.js';
import { ease, smooth, STAND, G, withArms } from '../anim.js';
import { BIKE, pedalAt } from '../bike.js';
import * as THREE from 'three';
const D = await loadScene('3'), { L, TL } = D;
const S = setupScene({ loc: 'garage', cast: ['nev', 'mom', 'jake', 'mia'], crowd: null }); const { cast: C, scene, set } = S, Z = set.zones;
const BP = V(.35, 0, .75), BY = Math.PI / 2;               // bike stands across the room, front wheel to +x
const bike = makeBike({ frame: '#6f8fa8', old: true }); scene.add(bike.root);
const P = { nev: V(-.4, 0, -.2), mom: V(-2.7, 0, -.1), jake: V(-1.6, 0, -1.25), mia: V(1.5, 0, -.1) };
const can = inHand(C.mia, 'R', PROPS.oilCan(), { pos: V(0, -.07, .07), rot: [.4, 0, 0] });
const tSheet0 = .5, tSheet1 = 1.5, tFlip0 = L(14).speechEnd - 2.6, tFlip1 = tFlip0 + .9, l15 = L(15).start, l16 = L(16).start;
const AUD = V(.3, 1.3, 4.5);
// bike state: upright -> flipped (seat + bars on the floor); crank turned by Nev (squeak) and by Mia (gears)
const crankAt = t => t < 14.7 ? 0 : t < 16.3 ? Math.sin((t - 14.7) * 4.5) * .35 * smooth((t - 14.7) / .3) :
  t < l15 + 2 ? 0 : t < l16 ? (t - l15 - 2) * 3.2 : t < L(17).start ? (L(16).start - l15 - 2) * 3.2 + (t - l16) * 2.6 : (L(17).start - l15 - 2) * 3.2;
const gearAt = t => t < l16 ? 3.2 : 1.1;
const flipK = t => ease((t - tFlip0) / (tFlip1 - tFlip0));
const placeBike = t => { const k = flipK(t), c = crankAt(t);
  bike.place(BP.clone().add(V(0, .97 * k + Math.sin(k * Math.PI) * .25, 0)), BY, c * gearAt(t) * BIKE.wheelR, { roll: Math.PI * k, crankA: c, speed: t > l15 && t < l16 ? 6 : 2 }); };
// Mia's right hand follows the right pedal while she turns it (world -> her body frame)
const toLocal = (p, pos, yaw) => p.clone().sub(pos).applyAxisAngle(V(0, 1, 0), -yaw);
const MY = Math.atan2(BP.x - P.mia.x, BP.z - P.mia.z);
const pedalW = () => bike.crank.children[1].userData.pedal.getWorldPosition(new THREE.Vector3());
const miaTurn = t => { placeBike(t); bike.root.updateMatrixWorld(true); const w = pedalW(), l = toLocal(w, P.mia, MY); return { ...withArms(STAND(), null, { t: l.add(V(0, .05, 0)), pole: V(-1, .2, -.4), f: V(0, -.5, 1), b: V(0, 1, 0), shape: 'fist' }), lean: .28 }; };
const A = {
  nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur, scriptWins: [[tSheet0 - .3, tSheet1, () => ({ ...withArms(STAND(), G.reach(1), G.reach(-1)), lean: .15 }), .3, .4], [14.5, 16.4, () => ({ ...withArms(STAND(), null, { t: V(-.1, .62, .5), pole: V(-1, .4, -.3), f: V(0, -1, .3), b: V(0, 0, 1), shape: 'open' }), lean: .35 }), .3, .4]] }),
  mom: actor(D, 'MOM', { seed: 13, t0: 0, t1: TL.dur, moods: { 10: 'happy' } }),
  jake: actor(D, 'JAKE', { seed: 3, t0: 0, t1: TL.dur, moods: { 11: 'excited', 19: 'excited' }, scriptWins: [[L(19).start + .2, L(19).speechEnd + .6, () => ({ ...withArms(STAND(), G.shrug(1), G.shrug(-1)), lean: -.05 }), .3, .4]] }),
  mia: actor(D, 'MIA', { seed: 5, t0: 0, t1: TL.dur, moods: { 15: 'excited', 16: 'calm' }, skipBeats: [], scriptWins: [[tFlip0 - .2, tFlip1 + .3, () => ({ ...withArms(STAND(), G.reach(1), G.reach(-1)), lean: .3 }), .25, .3], [tFlip1 + .3, l15 + 1.6, () => ({ ...withArms(STAND(), null, { t: V(-.2, .82, .5), pole: V(-1, .3, -.3), f: V(.3, -.6, 1), b: V(0, 1, 0), shape: 'hold' }), lean: .3 }), .3, .4], [l15 + 2, L(17).start, miaTurn, .4, .5]] }),
};
const hd = n => C[n].headCenter(), BH = BP.clone().add(V(0, .9, 0));
const lookOf = n => lookTrack(t => {
  const sp = D.ids.find(k => t >= D.L(k).start - .2 && t <= D.L(k).speechEnd + .3), who = sp ? { NEV: 'nev', MOM: 'mom', JAKE: 'jake', MIA: 'mia' }[D.LN[sp].who] : null;
  if (t < 2) return BH; if (t > 14.4 && t < 16.4) return BP.clone().add(V(0, .3, 0));
  if (t > l15 + 2 && t < L(17).start && n !== 'mia' && (t < l15 + 6 || (t > l16 && t < l16 + 3))) return BP.clone().add(V(-.5, .6, 0));
  if (who && who !== n) return hd(who); if (n === 'mia' && t > l15 && t < L(17).start) return t % 6 < 3 ? hd('nev') : BP.clone().add(V(0, .7, 0));
  return who === n ? (n === 'mom' ? hd('nev') : hd(n === 'nev' ? 'mia' : 'nev')).lerp(AUD, .3) : BH; });
const LK = Object.fromEntries(Object.keys(P).map(n => [n, lookOf(n)]));
const E = { nev: [[0, EXPR.neutral], [tSheet1, EXPR.shock], [L(9).speechEnd, EXPR.worried], [L(10).start + 3, EXPR.happy], [L(13).start, EXPR.sad], [L(15).start + 3, EXPR.think], [L(17).start, EXPR.happy]],
  mom: [[0, EXPR.happy]], jake: [[0, EXPR.happy], [L(11).start, EXPR.shock], [L(12).speechEnd, EXPR.happy]], mia: [[0, EXPR.neutral], [L(14).start, EXPR.smug], [l15, EXPR.happy]] };
const Pd = (pos, tgt, fov) => ({ pos, tgt, fov }), push = (a, b, k) => blendShot(a, b, ease(k));
const cu = (n, dx, k, d = 2.3, up = .03) => { const h = hd(n); return push(Pd(h.clone().add(V(dx, up, d)), h.clone().add(V(0, -.1, 0)), 26), Pd(h.clone().add(V(dx * .8, up, d * .82)), h.clone().add(V(0, -.08, 0)), 25), k); };
const SH = [
  [0, 2.3, 'est', k => push(Pd(V(1.6, 1.75, 3.8), V(-.2, .8, -.6), 46), Pd(V(1.3, 1.6, 3.2), V(-.2, .8, -.6), 44), k)],
  [2.3, L(10).start + .3, 'nev', k => cu('nev', .7, k, 2.4)],
  [L(10).start + .3, L(11).start - .1, 'mom', k => cu('mom', .9, k, 2.6)],
  [L(11).start - .1, 14.5, 'twoJM', k => { const m = hd('jake').lerp(hd('mom'), .5); return push(Pd(m.clone().add(V(1.3, .1, 3.2)), m.clone().add(V(0, -.3, 0)), 34), Pd(m.clone().add(V(1.1, .1, 2.8)), m.clone().add(V(0, -.3, 0)), 33), k); }],
  [14.5, 16.4, 'pedal', k => push(Pd(BP.clone().add(V(.35, .55, 1.35)), BP.clone().add(V(0, .25, .05)), 34), Pd(BP.clone().add(V(.28, .5, 1.1)), BP.clone().add(V(0, .25, .05)), 32), k)],
  [16.4, L(14).start, 'jake', k => cu('jake', -.2, k, 2.4, .32)],
  [L(14).start, l15 + 1.8, 'flip', k => push(Pd(V(.9, 1.6, 3.3), V(.5, .8, -.4), 40), Pd(V(.8, 1.5, 2.9), V(.6, .8, -.4), 38), k)],
  [l15 + 1.8, l15 + 5.2, 'miaM', k => { const h = hd('mia'); return push(Pd(h.clone().add(V(-.4, -.1, 3.0)), h.clone().add(V(-.3, -.4, 0)), 34), Pd(h.clone().add(V(-.35, -.1, 2.6)), h.clone().add(V(-.3, -.4, 0)), 32), k); }],
  [l15 + 5.2, l15 + 8.6, 'wheelF', k => push(Pd(BP.clone().add(V(.9, 1.05, 1.5)), BP.clone().add(V(.45, .72, 0)), 36), Pd(BP.clone().add(V(.75, 1.0, 1.2)), BP.clone().add(V(.45, .72, 0)), 33), k)],
  [l15 + 8.6, l16, 'miaCU', k => cu('mia', -1.9, k, 1.5)],
  [l16, l16 + 3.4, 'wheelS', k => push(Pd(BP.clone().add(V(-.2, 1.1, 1.6)), BP.clone().add(V(-.4, .72, 0)), 36), Pd(BP.clone().add(V(-.15, 1.0, 1.3)), BP.clone().add(V(-.4, .72, 0)), 33), k)],
  [l16 + 3.4, L(17).start, 'twoNM', k => { const m = hd('nev').lerp(hd('mia'), .5); return push(Pd(m.clone().add(V(.2, .1, 3.6)), m.clone().add(V(0, -.35, -.2)), 38), Pd(m.clone().add(V(.15, .1, 3.1)), m.clone().add(V(0, -.35, -.2)), 36), k); }],
  [L(17).start, L(18).start - .1, 'nevCU', k => cu('nev', 1.0, k, 2.1)],
  [L(18).start - .1, L(19).start - .1, 'miaCU2', k => cu('mia', -1.9, k, 1.5)],
  [L(19).start - .1, TL.dur - 1.2, 'jake2', k => { const h = hd('jake'); return push(Pd(h.clone().add(V(-.2, .2, 2.6)), h.clone().add(V(0, -.3, 0)), 27), Pd(h.clone().add(V(-.15, .2, 2.2)), h.clone().add(V(0, -.3, 0)), 26), k); }],
  [TL.dur - 1.2, TL.dur + 1, 'out', k => push(Pd(V(.4, 1.8, 3.6), V(-.3, .9, -.4), 46), Pd(V(.5, 1.9, 4.0), V(-.3, .9, -.4), 47), k)],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.frame = (t, q) => {
  placeBike(t); can.visible = t > tFlip1 + .2 && t < l15 + 1.8;
  const ks = smooth((t - tSheet0) / (tSheet1 - tSheet0)); set.sheet.position.copy(BP).add(V(-ks * 1.0, ks * .5 - smooth((t - tSheet1) / .4) * .6, ks * .7)); set.sheet.rotation.set(-ks * .9, 0, ks * .5); set.sheet.visible = t < tSheet1 + .35;
  for (const n of Object.keys(P)) { const p = P[n], lk = LK[n](t), yaw = n === 'mia' ? MY : Math.atan2(BP.x - p.x, BP.z - p.z) * .7 + Math.atan2(AUD.x - p.x, AUD.z - p.z) * .3;
    perform(C[n], A[n], t, { pos: p, yaw, look: lk, gaze: lk, expr: exprTrack(E[n], t) }); }
  placeBike(t);
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov);
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true; window.DUR = TL.dur;
window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame));
