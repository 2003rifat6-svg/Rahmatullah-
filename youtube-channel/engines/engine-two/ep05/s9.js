// Ep5 scene 9 — FINAL SPRINT. Nev reaches the crest dead last; Mia: "Fast gear! Now!" — "Big gear front, small gear back.
// Let's fly." — click — he bombs down the hill passing Ruby, Sam, Kai, Zoe and Jake (eating a sandwich: "Go, go, GO!").
// Final straight: Nev and Brock side by side. Slow motion over the line, beep-beep, frozen photo finish while Bo reads it:
// "...by half a wheel… NEV WINS!" Confetti, the crowd explodes.
import { loadScene, actor, perform, exprTrack, setupScene, EXPR, V, giveBikes, performRide, rideTrack, PROPS, inHand, auditLines, clearView } from './ep.js';
import { LOCATIONS } from '../locations.js';
import { makeCrowd } from '../crowd.js';
import { mixFace } from '../rig.js';
import { blendShot } from '../camera.js';
import { ease, smooth, G } from '../anim.js';
import * as THREE from 'three';
const D = await loadScene('9'), { L, TL, W } = D;
const RID = ['nev', 'mia', 'kai', 'zoe', 'jake', 'ruby', 'sam', 'brock', 'dash', 'leo', 'ty'];
const S = setupScene({ loc: 'park', cast: [...RID, 'bo', 'mom'], crowd: null }); const { cast: C, scene, set } = S, R = set.road;
const BK = giveBikes(scene, C, RID);
const A = { nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur }), mia: actor(D, 'MIA', { seed: 5, t0: 0, t1: TL.dur }), jake: actor(D, 'JAKE', { seed: 3, t0: 0, t1: TL.dur }), bo: actor(D, 'BO', { seed: 31, t0: 0, t1: TL.dur, moods: { 50: 'excited', 52: 'excited', 53: 'excited' } }) };
const at = (s, lane) => R.at(s, lane), FIN = R.length;
const BOP = at(FIN - 1.5, -6.6), MOMP = at(FIN - 7.5, 5.4);
const crowd = makeCrowd(scene, LOCATIONS.park.crowds.race(set).filter(a => ![BOP.p, MOMP.p].some(p => p.distanceTo(a.pos) < 1.3)).map((a, i) => ({ ...a, act: t => t > 28.8 ? (i % 2 ? 'cheer' : 'clap') : t > 19 ? 'cheer' : a.act })), { seed: 9 });
clearView(S, [crowd]);
const mega = PROPS.megaphone(); mega.position.set(-.06, -.16, .3); C.bo.head.add(mega);
const sw = inHand(C.jake, 'R', PROPS.sandwich(), { pos: V(0, -.03, .08) }); const sign = inHand(C.mom, 'R', PROPS.sign('GO NEV!'), { pos: V(-.25, .15, .1) });
// race time: real time until 21.6, slow motion (x.39) to the line, frozen photo finish until Bo's verdict, then on
const TS = 21.6, TC = 22.5, RATE = .39, T_CROSS = TS + (TC - TS) / RATE, T_GO = L(53).speechEnd + .1;
const tau = t => t < TS ? t : t < T_CROSS ? TS + (t - TS) * RATE : t < T_GO ? TC : TC + (t - T_GO);
// Nev: crest grind, click, fly. Calibrated so he crosses the line exactly at race time TC.
const tClick = L(49).speechEnd - .4;
const nevK = [[0, 1.8, 1.1], [tClick - .2, 1.8, 1.1], [tClick + .1, 2.0, 3.2], [10, 7.6, 3.2], [TC, 7.0, 3.2], [TC + 2, 5.5, 3.2], [TC + 12, 2.0, 3.2]];
const nev0 = rideTrack(nevK, { s0: 0, t1: TC + 13 }), NS0 = FIN - nev0(TC).s, nevTr = rideTrack(nevK, { s0: NS0, t1: TC + 13 });
// others: constant race pace; start chosen so Nev passes each one at the moment Bo names them
const passAt = { ruby: [10.6, 5.2, -1.6], sam: [11.8, 5.4, 1.7], kai: [W('50', 'kai'), 5.6, -1.2], zoe: [W('50', 'zoe'), 5.7, 1.4], jake: [W('50', 'jake') + .1, 4.8, -1.4], leo: [16.8, 5.9, 1.2], ty: [18.2, 6.0, -1.5] };
const TR = { nev: nevTr };
// everyone else rides RELATIVE to Nev: gap keys [race time, metres ahead of Nev] -> a natural overtaking order
const rel = (keys, gear = 2.8) => { const g = t => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [a, b] = [keys[i - 1], keys[i]]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return keys[keys.length - 1][1]; };
  const sOf = t => nevTr(t).s + g(t); return t => { const s = sOf(t), v = (sOf(t + .05) - sOf(t - .05)) / .1; return { s, v: Math.max(0, v), crank: s / BIKE_R / gear }; }; };
const BIKE_R = .27;
let ii = 0; for (const [n, [tp, , ]] of Object.entries(passAt)) { ii++; TR[n] = rel([[0, 5 + ii * 1.6], [7, 27 + ii * 1.6], [tp, 0], [TC, -(TC - tp) * 1.6], [TC + 12, -(TC - tp) * 1.6 - 6]]); }
TR.brock = rel([[0, 13], [7, 35], [10, 30], [19.3, 1.0], [TC, -.35], [TC + 3, -1.2], [TC + 12, -3]], 3.1);
TR.dash = rel([[0, 11], [7, 32], [10, 27], [19.3, -.6], [TC, -3.2], [TC + 12, -6]], 3.1);
TR.mia = rel([[0, 5.5], [L(48).speechEnd, 6.5], [7, 12], [12, 0], [TC, -14], [TC + 12, -20]]);
const LANE = { nev: .9, mia: 1.6, brock: -.4, dash: -1.8, ...Object.fromEntries(Object.entries(passAt).map(([n, v]) => [n, v[2]])) };
const st = (n, t) => { const r = TR[n](tau(t)), q = at(r.s, n === 'nev' && tau(t) > 18 ? .55 : LANE[n]); return { pos: q.p, yaw: q.yaw, dist: r.s, speed: t > TS && t < T_GO ? (t < T_CROSS ? r.v * .5 : 0) : r.v, crankA: r.crank, pitch: q.pitch, roll: 0 }; };
// confetti over the finish line (pure function of t)
const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.08, .05), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, vertexColors: false }), 420); scene.add(conf);
{ const cols = ['#e2483c', '#f2d24a', '#3c6ed2', '#6cc07a', '#e86aa0', '#ffffff'].map(c => new THREE.Color(c)); for (let i = 0; i < 420; i++) conf.setColorAt(i, cols[i % 6]); }
const finP = at(FIN, 0).p, m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), e3 = new THREE.Euler();
const confetti = t => { const k = t - T_GO; conf.visible = k > 0; if (k <= 0) return; for (let i = 0; i < 420; i++) { const h = Math.sin(i * 12.9898) * 43758.5453 % 1, h2 = Math.sin(i * 78.233) * 12345.678 % 1, h3 = Math.sin(i * 3.7) * 999.1 % 1;
    const y = 4.6 + h2 * 1.5 - Math.max(0, k - .15) * (.9 + Math.abs(h3) * .5), x = (h * 2 - 1) * 5 + Math.sin(k * 2 + i) * .3, z = h3 * 3 + Math.cos(k * 1.7 + i) * .3;
    e3.set(k * 4 + i, k * 3 + i * .3, 0); qq.setFromEuler(e3); m4.compose(V(finP.x + x, Math.max(.03, y), finP.z + z), qq, V(1, 1, 1)); conf.setMatrixAt(i, m4); } conf.instanceMatrix.needsUpdate = true; };
const NE = [[0, mixFace(EXPR.angry, EXPR.worried, .5)], [L(48).speechEnd, mixFace(EXPR.angry, EXPR.neutral, .5)], [tClick + .3, mixFace(EXPR.happy, EXPR.angry, .5)], [18, mixFace(EXPR.angry, EXPR.neutral, .3)], [T_GO, EXPR.happy]];
const look5 = (s0) => s0.pos.clone().add(V(Math.sin(s0.yaw) * 5, 1.1 + Math.sin(s0.pitch) * 5, Math.cos(s0.yaw) * 5));
const loc = (s0, x, y, z) => s0.pos.clone().add(V(x, y, z).applyAxisAngle(V(0, 1, 0), s0.yaw));
const Pd = (pos, tgt, fov) => ({ pos, tgt, fov }), push = (a, b, k) => blendShot(a, b, ease(k)), hd = n => C[n].headCenter();
const SH = [
  [0, L(48).start - .1, 'crest', (k, t) => { const s0 = st('nev', t); return Pd(loc(s0, -1.2, 1.0, 3.6), loc(s0, 0, .95, 0), 40); }],
  [L(48).start - .1, L(49).start - .1, 'mia', (k, t) => { const s0 = st('mia', t); return Pd(loc(s0, 1.7, .5, 2.3), hd('mia').add(V(0, -.12, 0)), 32); }],
  [L(49).start - .1, tClick + .5, 'nevCU', (k, t) => { const s0 = st('nev', t); return Pd(loc(s0, -.6, 1.45, 2.4), hd('nev').add(V(0, -.12, 0)), 30); }],
  [tClick + .5, L(50).start + .8, 'launch', (k, t) => { const s0 = st('nev', t); return Pd(loc(s0, -4.6, .6, 2.4), s0.pos.clone().add(V(0, .9, 0)), 46); }],
  [L(50).start + .8, W('50', 'kai') - .2, 'passSide', (k, t) => { const s0 = st('nev', t); return Pd(loc(s0, -5.4, 1.1, .6), loc(s0, 0, .9, .6), 40); }],
  [W('50', 'kai') - .2, W('50', 'jake') - .3, 'passFront', (k, t) => { const s0 = st('nev', t); return Pd(loc(s0, 1.6, .8, 4.4), loc(s0, -.4, .95, -1.5), 42); }],
  [W('50', 'jake') - .3, L(51).speechEnd + .2, 'jake', (k, t) => { const s0 = st('jake', t); return Pd(loc(s0, 1.5, .5, 2.6), hd('jake').add(V(0, -.15, 0)), 34); }],
  [L(51).speechEnd + .2, L(52).start - .1, 'bo', k => { const h = hd('bo'), f = at(FIN - 20, 0).p.sub(BOP.p).setY(0).normalize(), sd = V(-f.z, 0, f.x); return push(Pd(h.clone().addScaledVector(f, 2.6).addScaledVector(sd, .7).add(V(0, -.25, 0)), h.clone().add(V(0, -.15, 0)), 32), Pd(h.clone().addScaledVector(f, 2.2).addScaledVector(sd, .6).add(V(0, -.25, 0)), h.clone().add(V(0, -.12, 0)), 30), k); }],
  [L(52).start - .1, TS, 'duel', (k, t) => { const s0 = st('nev', t); return Pd(loc(s0, .1, .9, 4.6), loc(s0, -.5, .9, 0), 40); }],
  [TS, T_CROSS + .1, 'slowmo', k => { const q = at(FIN, 0); return push(Pd(q.p.clone().addScaledVector(q.left, -5.2).add(V(Math.sin(q.yaw) * 2.2, .55, Math.cos(q.yaw) * 2.2)), q.p.clone().add(V(0, .6, 0)), 36), Pd(q.p.clone().addScaledVector(q.left, -4.8).add(V(Math.sin(q.yaw) * 2.0, .5, Math.cos(q.yaw) * 2.0)), q.p.clone().add(V(0, .55, 0)), 32), k); }],
  [T_CROSS + .1, T_GO, 'photo', k => { const q = at(FIN, 0); return push(Pd(q.p.clone().addScaledVector(q.left, -3.6).add(V(0, .45, 0)).add(V(Math.sin(q.yaw) * .4, 0, Math.cos(q.yaw) * .4)), q.p.clone().add(V(0, .45, 0)).addScaledVector(q.left, .3), 28), Pd(q.p.clone().addScaledVector(q.left, -2.6).add(V(0, .35, 0)), q.p.clone().add(V(0, .35, 0)).addScaledVector(q.left, .3), 24), k); }],
  [T_GO, TL.dur + 1, 'party', (k, t) => { const q = at(FIN + 6, 0); return push(Pd(q.p.clone().addScaledVector(q.left, -6).add(V(0, 2.6, 0)).add(V(Math.sin(q.yaw) * 6, 0, Math.cos(q.yaw) * 6)), C.nev.root.position.clone().add(V(0, 1.0, 0)), 46), Pd(q.p.clone().addScaledVector(q.left, -5).add(V(0, 2.2, 0)).add(V(Math.sin(q.yaw) * 5, 0, Math.cos(q.yaw) * 5)), C.nev.root.position.clone().add(V(0, 1.0, 0)), 42), k); }],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.frame = (t, q) => { const T = tau(t);
  for (const n of RID) { const s0 = st(n, t), ahead = n === 'nev' || ['brock', 'dash'].includes(n);
    let look = look5(s0), expr = mixFace(EXPR.angry, EXPR.neutral, .4), oneHand = null, stand = 0, effort = 1.2, lean = .3;
    if (n === 'nev') { expr = exprTrack(NE, T); if (t > T_GO + .4) { oneHand = { k: 'L', arm: { ...G.wave(1), shape: 'fist' } }; } stand = T > 18 && T < TC ? .7 : 0; effort = T > 10 ? 1.6 : 1.1; lean = T > 10 ? .4 : .2; }
    if (n === 'mia' && t > L(48).start - .3 && t < L(48).speechEnd + .3) { look = loc(s0, 4, 1.3, -1.2); expr = EXPR.happy; }
    if (n === 'jake') { oneHand = { k: 'R', arm: { ...G.wave(-1), shape: 'hold' } }; expr = t > L(51).start - .3 ? EXPR.happy : mixFace(EXPR.happy, EXPR.neutral, .5); if (t > W('50', 'jake') - .3) look = hd('nev'); }
    if (n === 'brock') { expr = T > TC ? EXPR.shock : mixFace(EXPR.angry, EXPR.worried, .4); stand = T > 18 && T < TC ? .7 : 0; effort = 1.6; }
    if (t > T_GO + .6 && n !== 'nev') expr = n === 'brock' ? mixFace(EXPR.sad, EXPR.happy, .5) : EXPR.happy;
    performRide(C[n], BK[n], A[n] || null, T, { ...s0, look, gaze: look, expr, lean, stand, effort, oneHand }); }
  sw.visible = true;
  perform(C.bo, A.bo, t, { pos: BOP.p.clone().setY(.35), yaw: Math.atan2(at(FIN - 15, 0).p.x - BOP.p.x, at(FIN - 15, 0).p.z - BOP.p.z), look: hd('nev'), gaze: hd('nev'), expr: EXPR.happy });
  perform(C.mom, A.mom || (A.mom = { ...A.bo, lip: () => ({}), pose: A.bo.pose }), t, { pos: MOMP.p, yaw: Math.atan2(at(FIN - 8, 0).p.x - MOMP.p.x, at(FIN - 8, 0).p.z - MOMP.p.z), look: hd('nev'), gaze: hd('nev'), expr: EXPR.happy });
  confetti(t); crowd.update(t, { heroes: [] });
  const fp = C.nev.root.position; S.st.key.position.copy(fp).add(V(-14, 22, 16)); S.st.key.target.position.copy(fp);
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a))), t); S.look(cam.pos, cam.tgt, cam.fov);
  if (window.THUMB) { const s0 = st('nev', t); S.look(loc(s0, .9, .55, 3.6), loc(s0, -.45, 1.35, 0), 44); }   // thumbnail framing: low, heads in the lower 2/3
  return S.render(q, t); };
window.shot = v => { if (String(v).startsWith('th')) { window.THUMB = 1; return window.frame(+String(v).slice(2), .95); } return window.frame(+v); }; window.ready = true; window.DUR = TL.dur;
window.dbg = () => JSON.stringify({ NS0, T_CROSS, T_GO, s: [0, 5, 10, 13.4, 15, 20, 22.5].map(t => [t, +TR.nev(t).s.toFixed(1), +TR.kai(t).s.toFixed(1), +TR.brock(t).s.toFixed(1)]) });
window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame));
