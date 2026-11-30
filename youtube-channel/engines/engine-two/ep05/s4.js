// Ep5 scene 4 — TRAINING MONTAGE in the park (fast cuts; DAY labels added at assembly).
// A day 1: Nev wobbles and rides into a bush; Jake: "Ten out of ten landing!"   B day 2: Mia with a stopwatch.
// C day 3: Jake on a scooter with snacks falls behind.   D day 4: the hill — Nev stalls, Mia: "Gear down!", click, he climbs.
// E Rex + Brock + Dash fly past on shiny bikes: "Nice antique! Does it come with a museum?"
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, giveBikes, performRide, rideTrack, onRoad, PROPS, inHand, auditLines, straddlePose } from './ep.js';
import { mixFace } from '../rig.js';
import { blendShot } from '../camera.js';
import { ease, smooth, STAND, G, withArms, applyPose } from '../anim.js';
import * as THREE from 'three';
const D = await loadScene('4'), { L, TL } = D;
const CAST = ['nev', 'jake', 'mia', 'rex', 'brock', 'dash'];
const S = setupScene({ loc: 'park', cast: CAST, crowd: null }); const { cast: C, scene, set } = S, R = set.road;
const BK = giveBikes(scene, C, ['nev', 'mia', 'rex', 'brock', 'dash']); { const { ACC } = await import('../cast.js'); ACC.helmet(C.jake.head, '#3fae6a'); }
const A = { jake: actor(D, 'JAKE', { seed: 3, t0: 0, t1: TL.dur, moods: { 20: 'excited', 22: 'excited' } }), mia: actor(D, 'MIA', { seed: 5, t0: 0, t1: TL.dur, moods: { 23: 'excited' } }), rex: actor(D, 'REX', { seed: 7, t0: 0, t1: TL.dur }), nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur }) };
const watch = inHand(C.mia, 'R', PROPS.stopwatch(), { pos: V(0, -.06, .06), rot: [-.6, 0, 0] });
// scooter for Jake
const scoot = new THREE.Group(); scene.add(scoot); { const m = c => new THREE.MeshStandardMaterial({ color: c, roughness: .5 }); const dk = new THREE.Mesh(new THREE.BoxGeometry(.16, .04, .62), m('#2f6fd6')); dk.position.y = .1; scoot.add(dk);
  for (const z of [-.3, .3]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.055, .022, 8, 16), m('#26262c')); w.rotation.y = Math.PI / 2; w.position.set(0, .07, z); scoot.add(w); }
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .8, 10), m('#c9ced6')); st.position.set(0, .48, .31); scoot.add(st); const hb = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .44, 10), m('#2b2b33')); hb.rotation.z = Math.PI / 2; hb.position.set(0, .88, .31); scoot.add(hb);
  const bag = new THREE.Mesh(new THREE.BoxGeometry(.22, .26, .16), m('#e8a33c')); bag.position.set(0, .7, .36); scoot.add(bag); scoot.traverse(o => o.castShadow = true); }
// bush for the crash (day 1)
const sA0 = 168, crashQ = R.at(sA0 + 6.5, -4.4), bush = new THREE.Group(); scene.add(bush); bush.position.copy(crashQ.p).setY(0);
{ const m = new THREE.MeshStandardMaterial({ color: '#4c9c42', roughness: .9 }); for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.55 + (i % 3) * .1, 14, 10), m); b.position.set(Math.cos(i * 2.4) * .5, .45 + (i % 2) * .2, Math.sin(i * 2.4) * .5); b.castShadow = true; bush.add(b); } }
// segment boundaries
const TA = 0, TBb = 5.4, TC = 10.8, TD = 15.6, TE = 21.4;
const hide = (o, v) => { o.root ? o.root.visible = v : o.visible = v; };
const look5 = (p, yaw, up = 1.2) => p.clone().add(V(Math.sin(yaw) * 5, up, Math.cos(yaw) * 5));
const loc = (p, yaw, x, y, z) => p.clone().add(V(x, y, z).applyAxisAngle(V(0, 1, 0), yaw));
const Pd = (pos, tgt, fov) => ({ pos, tgt, fov }), push = (a, b, k) => blendShot(a, b, ease(k));
// --- A: wobble + bush ---
const trA = rideTrack([[0, 2.6, 1.6], [1.4, 2.6, 1.6], [1.7, 0, 1.6]], { s0: 0, t1: TBb });
const nevA = t => { const r = trA(t), k = smooth((t - .7) / .7), q = R.at(sA0 + r.s, -1.2 - k * 2.6), fall = smooth((t - 1.45) / .35);
  return { pos: q.p.clone().add(V(0, 0, 0)), yaw: q.yaw - k * .55, dist: r.s, speed: r.v, crankA: r.crank, roll: Math.sin(t * 6) * .07 * (1 - fall) - fall * 1.25, lean: .1 }; };
const jakeA = R.at(sA0 + 9.5, -5.2).p;
// --- B: stopwatch ---
const sB0 = 176, miaB = R.at(sB0 + 3, 4.6).p, trB = rideTrack([[0, 3.4, 2]], { s0: 0, t1: 6 });
// --- C: scooter ---
const sC0 = 4, trCn = rideTrack([[0, 3.6, 2]], { s0: 0, t1: 6 }), trCj = rideTrack([[0, 3.2, 2], [2.5, 2.4, 2], [4.8, 1.6, 2]], { s0: 0, t1: 6 });
// --- D: the hill (Nev stalls, then easy gear) ---
const sD0 = 66, tClick = L(23).speechEnd + .2 - TD, trD = rideTrack([[0, 1.3, 2.4], [1.6, .35, 2.4], [tClick, .3, 2.4], [tClick + .4, 2.0, 1.0], [6, 2.2, 1.0]], { s0: 0, t1: 6.2 });
const miaD = R.at(sD0 + 14, 3.6).p;
// --- E: Rex gang overtakes Nev on the flat ---
const sE0 = 150, trEn = rideTrack([[0, 3.2, 2.2]], { s0: 0, t1: 5 }), trEg = rideTrack([[0, 7.5, 3.2]], { s0: -14, t1: 5 });
const NE = t => t < TBb ? (t < 1.4 ? EXPR.worried : EXPR.shock) : t < TC ? mixFace(EXPR.angry, EXPR.neutral, .5) : t < TD ? EXPR.happy : t < TD + tClick ? EXPR.worried : t < TE ? mixFace(EXPR.angry, EXPR.happy, .4) : (t < TE + 1.5 ? EXPR.neutral : EXPR.sad);
const SH = [
  [0, 1.6, 'aTrack', () => { const s = nevA(.0 + 0); const q = R.at(sA0 + trA(Math.min(1.6, S.T)).s, -1.5); return Pd(loc(q.p, q.yaw, -4.6, 1.2, 1.5), q.p.clone().add(V(0, .8, 0)), 42); }],
  [1.6, TBb, 'aBush', k => { const d = bush.position.clone().sub(jakeA).setY(0).normalize(), sd = V(-d.z, 0, d.x), m = bush.position.clone().lerp(jakeA, .45).add(V(0, .8, 0));
    return push(Pd(bush.position.clone().addScaledVector(d, 3.4).addScaledVector(sd, 3.0).add(V(0, 1.6, 0)), m, 42), Pd(bush.position.clone().addScaledVector(d, 3.0).addScaledVector(sd, 2.6).add(V(0, 1.5, 0)), m, 40), k); }],
  [TBb, TC, 'bWatch', k => { const h = C.mia.headCenter(), q = R.at(sB0 + 3, 0); return push(Pd(loc(h, q.yaw, -.6, .1, -4.2), h.clone().add(V(0, -.35, 0)).addScaledVector(q.left, -1.2), 40), Pd(loc(h, q.yaw, -.5, .1, -3.6), h.clone().add(V(0, -.35, 0)).addScaledVector(q.left, -1.2), 38), k); }],
  [TC, TD, 'cTrack', () => { const t = S.T - TC, q = R.at(sC0 + trCn(t).s, 0); return Pd(loc(q.p, q.yaw, -1.8, 1.3, 6.0), loc(q.p, q.yaw, -.2, .9, -1.2), 40); }],
  [TD, L(23).start - .1, 'dSlope', k => { const q = R.at(sD0 + trD(S.T - TD).s, 0); return push(Pd(loc(q.p, q.yaw, -6.5, .6, 1.0), q.p.clone().add(V(0, 1.1, 0)), 40), Pd(loc(q.p, q.yaw, -6.0, .6, 1.2), q.p.clone().add(V(0, 1.1, 0)), 38), k); }],
  [L(23).start - .1, tClick + TD + .4, 'dMia', k => { const h = C.mia.headCenter(); const q = R.at(sD0 + 14, 0); return push(Pd(loc(h, q.yaw, -1.4, .0, -2.4), h.clone().add(V(0, -.12, 0)), 30), Pd(loc(h, q.yaw, -1.2, .0, -2.0), h.clone().add(V(0, -.12, 0)), 29), k); }],
  [tClick + TD + .4, TE, 'dClimb', () => { const q = R.at(sD0 + trD(S.T - TD).s, -.9); return Pd(loc(q.p, q.yaw, -1.0, 1.1, 3.4), q.p.clone().add(V(0, .95, 0)), 40); }],
  [TE, L(24).start + .2, 'eSide', () => { const q = R.at(sE0 + trEn(S.T - TE).s, -1.1); return Pd(loc(q.p, q.yaw, -5.2, 1.2, 1.2), q.p.clone().add(V(0, .85, 0)).addScaledVector(q.left, .8), 42); }],
  [L(24).start + .2, TL.dur + 1, 'eRex', () => { const h = C.rex.headCenter(), q = R.at(sE0 + 14 + trEg(S.T - TE).s, 0); return Pd(loc(h, q.yaw, -.7, .3, 3.0), h.clone().add(V(0, -.25, 0)), 34); }],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
const show = (names, v) => names.forEach(n => { C[n].root.visible = v; if (!v) C[n].root.position.set(500, 0, 500); if (BK[n]) BK[n].root.visible = v; });
window.frame = (t, q) => { S.T = t;
  show(CAST, false); scoot.visible = false; bush.visible = t < TBb; watch.visible = false;
  if (t < TBb) { show(['nev', 'jake'], true); const st = nevA(t); performRide(C.nev, BK.nev, A.nev, t, { ...st, look: look5(st.pos, st.yaw), expr: NE(t) });
    perform(C.jake, A.jake, t, { pos: jakeA, yaw: Math.atan2(bush.position.x - jakeA.x, bush.position.z - jakeA.z) - .4, look: bush.position.clone().add(V(0, .8, 0)), gaze: bush.position.clone().add(V(0, .6, 0)), expr: EXPR.happy }); }
  else if (t < TC) { show(['nev', 'mia'], true); watch.visible = true; const r = trB(t - TBb), qn = R.at(sB0 - 7 + r.s, -1.0);
    performRide(C.nev, BK.nev, A.nev, t, { pos: qn.p, yaw: qn.yaw, dist: r.s, speed: r.v, crankA: r.crank, look: look5(qn.p, qn.yaw), expr: NE(t), lean: .2, effort: 1.4 });
    const qy = R.at(sB0 + 3, 0).yaw; BK.mia.root.visible = false;
    perform(C.mia, A.mia, t, { pos: miaB, yaw: qy + Math.PI * .5 + .5, look: t < L(21).start + .3 ? C.nev.headCenter() : miaB.clone().add(V(0, .9, 0)).addScaledVector(R.at(sB0 + 3, 0).left, -.25), gaze: C.nev.headCenter(), expr: t < L(21).start ? EXPR.think : EXPR.smug,
      poseFn: tt => withArms(STAND(), null, { t: V(-.12, 1.02, .34), pole: V(-1, .2, -.3), f: V(0, .3, 1), b: V(0, 0, -1), shape: 'hold' }) }); }
  else if (t < TD) { show(['nev', 'mia', 'jake'], true); scoot.visible = true; const tt = t - TC, rn = trCn(tt), qn = R.at(sC0 + rn.s, -1.1), qm = R.at(sC0 + rn.s - .8, 1.1), rj = trCj(tt), qj = R.at(sC0 - 1.8 + rj.s, -2.0);
    performRide(C.nev, BK.nev, A.nev, t, { pos: qn.p, yaw: qn.yaw, dist: rn.s, speed: rn.v, crankA: rn.crank, look: look5(qn.p, qn.yaw), expr: NE(t) });
    performRide(C.mia, BK.mia, A.mia, t, { pos: qm.p, yaw: qm.yaw, dist: rn.s, speed: rn.v, crankA: rn.crank + 1, look: C.nev.headCenter(), expr: EXPR.happy });
    scoot.position.copy(qj.p); scoot.rotation.set(0, qj.yaw, 0);
    const jp = { ...STAND(), hipsOff: V(0, .07 + Math.abs(Math.sin(tt * 5)) * .02, 0), lean: .1, legs: { L: { t: V(.08, .28, .05), toe: 0 }, R: { t: V(-.1, .26 + Math.max(0, Math.sin(tt * 5)) * .1, -.25 + Math.sin(tt * 5) * .2), toe: 0 } },
      arms: { L: { t: V(.2, .9, .34), pole: V(1, .5, -.5), f: V(0, 0, 1), b: V(0, 1, 0), shape: 'fist' }, R: { t: V(-.2, .9, .34), pole: V(-1, .5, -.5), f: V(0, 0, 1), b: V(0, 1, 0), shape: 'fist' } } };
    perform(C.jake, A.jake, t, { pos: qj.p, yaw: qj.yaw, look: C.nev.headCenter(), gaze: C.nev.headCenter(), expr: EXPR.happy, poseFn: () => jp }); }
  else if (t < TE) { show(['nev', 'mia'], true); const tt = t - TD, r = trD(tt), qn = R.at(sD0 + r.s, -.9), stall = tt < tClick;
    performRide(C.nev, BK.nev, A.nev, t, { pos: qn.p, yaw: qn.yaw, dist: r.s, speed: r.v, crankA: r.crank, pitch: qn.pitch, roll: stall ? Math.sin(tt * 3) * .06 : 0, look: t < L(23).start ? look5(qn.p, qn.yaw, 2) : C.mia.headCenter(), expr: NE(t), stand: stall ? .9 : .1, effort: stall ? 1.8 : 1.2, lean: stall ? .2 : .25 });
    const qy = R.at(sD0 + 14, 0); BK.mia.place(R.at(sD0 + 15.5, 4.4).p.add(V(0, .02, 0)), qy.yaw + 1.2, 0, { roll: 0 });
    perform(C.mia, A.mia, t, { pos: miaD, yaw: qy.yaw + Math.PI - .5, look: C.nev.headCenter(), gaze: C.nev.headCenter(), expr: EXPR.happy }); }
  else { show(['nev', 'rex', 'brock', 'dash'], true); const tt = t - TE, rn = trEn(tt), qn = R.at(sE0 + rn.s, -1.1);
    performRide(C.nev, BK.nev, A.nev, t, { pos: qn.p, yaw: qn.yaw, dist: rn.s, speed: rn.v, crankA: rn.crank, pitch: qn.pitch, look: t > L(24).start ? C.rex.headCenter() : look5(qn.p, qn.yaw), expr: NE(t) });
    const rg = trEg(tt); for (const [n, ds, ln] of [['rex', 0, 1.2], ['brock', -2.2, 2.2], ['dash', -3.6, .6]]) { const q = R.at(sE0 + rg.s + ds, ln);
      performRide(C[n], BK[n], n === 'rex' ? A.rex : null, t, { pos: q.p, yaw: q.yaw, dist: rg.s, speed: rg.v, crankA: rg.crank + ds, pitch: q.pitch, look: n === 'rex' && t > L(24).start - .2 && t < L(24).speechEnd ? C.nev.headCenter() : look5(q.p, q.yaw), expr: n === 'rex' ? EXPR.smug : EXPR.happy, lean: .3 }); } }
  const fp = C.nev.root.position; S.st.key.position.copy(fp).add(V(-14, 22, 16)); S.st.key.target.position.copy(fp);
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov);
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true; window.DUR = TL.dur;
window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame));
