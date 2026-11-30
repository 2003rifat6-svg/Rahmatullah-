// Ep5 scene 1 — COLD OPEN on the hill descent: the pack flies downhill, Nev (old blue bike) suddenly brakes, U-turns and
// rides back UP the course. Coach Bo (voice over the PA): "...Nev is going the WRONG WAY?!" Freeze on Nev's determined face.
import { loadScene, actor, setupScene, EXPR, V, giveBikes, performRide, rideTrack, onRoad, exprTrack, lookTrack, auditLines } from './ep.js';
import { mixFace } from '../rig.js';
import { blendShot } from '../camera.js';
import { ease, smooth } from '../anim.js';
const D = await loadScene('1'), { L, TL } = D;
const RID = ['nev', 'brock', 'kai', 'zoe', 'leo', 'sam'];
const S = setupScene({ loc: 'park', cast: RID, crowd: null }); const { cast: C, scene, set } = S, R = set.road;
const BK = giveBikes(scene, C, RID);
const A = { nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur }) };
const FREEZE = TL.dur - 1.9, tf = t => Math.min(t, FREEZE);
// Nev: 6.4 m/s downhill, brakes at 1.5..2.4, U-turn 2.4..3.7 (radius 1.3, across the road), then climbs back at 3.2 m/s
const S0 = 101, TB0 = 1.5, TB1 = 2.4, TU = 3.7;
const nevTr = rideTrack([[0, 6.4, 3], [TB0, 6.4, 3], [TB1, .9, 2], [TU, 1.6, 1.2], [TU + 1, 3.2, 1.1], [TL.dur, 3.2, 1.1]], { s0: 0, t1: TL.dur + .1 });
const sB = S0 + nevTr(TB1 + .05).s, RT = 1.3;
const nevState = t0 => { const t = tf(t0), r = nevTr(t);
  if (t < TB1) { const q = R.at(S0 + r.s, -RT); return { pos: q.p, yaw: q.yaw, dist: r.s, speed: r.v, crankA: r.crank, pitch: q.pitch, roll: 0, lean: t > TB0 ? -.08 : .05 }; }
  if (t < TU) { const k = ease((t - TB1) / (TU - TB1)), ph = k * Math.PI, c = R.at(sB, 0), f = R.at(sB + 1, 0).p.sub(c.p).normalize();
    const pos = c.p.clone().addScaledVector(c.left, -RT * Math.cos(ph)).addScaledVector(f, RT * Math.sin(ph) * 1.2); pos.y = set.H(pos.x, pos.z) + .02;
    return { pos, yaw: c.yaw + ph, dist: r.s, speed: r.v, crankA: r.crank, pitch: 0, roll: .12 * Math.sin(ph), lean: .1 }; }
  const back = r.s - nevTr(TU).s, q = R.at(sB - back * .98, RT); return { pos: q.p, yaw: q.yaw + Math.PI, dist: r.s, speed: r.v, crankA: r.crank, pitch: -q.pitch, roll: 0, lean: .22, stand: .6, effort: 1.4 };
};
// the pack keeps flying downhill
const pack = { brock: [96, -.9, 6.9], kai: [104, 1.4, 6.6], zoe: [99, 1.6, 6.5], leo: [93, .2, 6.8], sam: [98.5, -2.0, 6.3] };
const TR = Object.fromEntries(Object.entries(pack).map(([n, [s0, , v]]) => [n, rideTrack([[0, v, 3.1], [TL.dur, v + .3, 3.1]], { s0, t1: TL.dur + .1, crank0: s0 })]));
const NE = [[0, mixFace(EXPR.neutral, EXPR.happy, .3)], [TB0 - .2, EXPR.shock], [TB1 + .4, EXPR.worried], [TU + .4, mixFace(EXPR.angry, EXPR.neutral, .45)]];
const lookN = lookTrack(t => { const st = nevState(t); return t > TB0 - .4 && t < TU - .4 ? set.zones.mud.clone().add(V(0, 1, 0)) : st.pos.clone().add(V(Math.sin(st.yaw) * 5, 1.2, Math.cos(st.yaw) * 5)); });
const loc = (st, x, y, z) => st.pos.clone().add(V(x, y, z).applyAxisAngle(V(0, 1, 0), st.yaw));
const Pd = (pos, tgt, fov) => ({ pos, tgt, fov });
const SH = [
  [0, 3.3, 'pack', (k, st, t) => { const q = R.at(S0 + nevTr(Math.min(t, TB1)).s - 1, 0); const c = q.p.clone().add(V(0, 0, 0)); return Pd(c.clone().addScaledVector(q.left, 6.2).add(V(Math.sin(q.yaw) * 8, 2.1, Math.cos(q.yaw) * 8)), c.clone().add(V(0, .9, 0)).addScaledVector(q.left, -.5), 46); }],
  [3.3, 6.4, 'wide', (k, st) => { const c = R.at(sB - 1, 0).p, tg = c.clone().lerp(st.pos, .75).add(V(0, .9, 0)); return blendShot(Pd(c.clone().add(V(9, 6, 7)), tg, 44), Pd(c.clone().add(V(7, 4.6, 4)), tg, 42), ease(k)); }],
  [6.4, FREEZE - .2, 'front', (k, st) => Pd(loc(st, -.9, 1.25, 3.6), loc(st, 0, 1.05, 0), 40)],
  [FREEZE - .2, TL.dur + 1, 'freeze', (k, st) => { const h = C.nev.headCenter(), d = V(Math.sin(st.yaw), 0, Math.cos(st.yaw)); return blendShot(Pd(h.clone().addScaledVector(d, 2.4).add(V(.5, .05, 0)), h.clone().add(V(0, -.08, 0)), 30), Pd(h.clone().addScaledVector(d, 1.7).add(V(.35, .03, 0)), h.clone().add(V(0, -.05, 0)), 26), ease(k)); }],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.frame = (t, q) => {
  const T = tf(t), st = nevState(t);
  performRide(C.nev, BK.nev, A.nev, T, { ...st, look: lookN(T), gaze: lookN(T), expr: exprTrack(NE, T) });
  for (const n of Object.keys(pack)) { const s = onRoad(R, TR[n], T, pack[n][1]); performRide(C[n], BK[n], null, T, { ...s, look: s.pos.clone().add(V(Math.sin(s.yaw) * 5, 1, Math.cos(s.yaw) * 5)), expr: mixFace(EXPR.neutral, EXPR.angry, .3), lean: .25, effort: 1.2 }); }
  S.st.key.position.copy(st.pos).add(V(-14, 22, 16)); S.st.key.target.position.copy(st.pos);
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a))), st, t); S.look(cam.pos, cam.tgt, cam.fov);
  return S.render(q, T); };
window.shot = v => window.frame(+v); window.ready = true; window.DUR = TL.dur;
window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame));
