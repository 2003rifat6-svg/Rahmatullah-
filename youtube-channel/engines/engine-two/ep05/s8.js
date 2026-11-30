// Ep5 scene 8 — THE SHORTCUT. Rex races down the dirt path, his front wheel sinks in the mud and he flips into it. "Ow… my
// ankle. Brock! Dash! Help!" — they fly past on the road and can't hear. Up on the road Nev sees him and brakes (thinking:
// "If I stop now, I lose…"), U-turns ("Nev is going the WRONG WAY?!"), rides back down the path, and helps Rex. A race
// marshal arrives: "I got him, kid. Go! Go!"
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, giveBikes, performRide, rideTrack, auditLines } from './ep.js';
import { mixFace } from '../rig.js';
import { blendShot } from '../camera.js';
import { ease, smooth, SIT, STAND, G, withArms, walkPose, makeWalk, applyPose, lerpPose } from '../anim.js';
const D = await loadScene('8'), { L, TL } = D;
const S = setupScene({ loc: 'park', cast: ['rex', 'nev', 'brock', 'dash', 'marshal'], crowd: null }); const { cast: C, scene, set } = S, R = set.road, P = set.short;
const BK = giveBikes(scene, C, ['rex', 'nev', 'brock', 'dash']); { const { ACC } = await import('../cast.js'); }
const A = { rex: actor(D, 'REX', { seed: 7, t0: 0, t1: TL.dur, moods: { 41: 'unsure', 45: 'unsure' } }), nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur }), marshal: actor(D, 'MARSHAL', { seed: 41, t0: 0, t1: TL.dur, moods: { 47: 'excited' } }) };
const uM = P.uMud, MUD = P.at(uM), fwM = V(Math.sin(MUD.yaw), 0, Math.cos(MUD.yaw)), sdM = V(-fwM.z, 0, fwM.x);
const T_HIT = 1.4, T_LAND = 2.15;
const LANDP = MUD.p.clone().addScaledVector(fwM, 1.35).addScaledVector(sdM, .25); LANDP.y = set.H(LANDP.x, LANDP.z) + .03;
// Rex: down the path, flip over the bars, then sits in the mud holding his ankle
const rexTr = rideTrack([[0, 3.2, 2.2], [T_HIT, 3.2, 2.2]], { s0: uM - 3.2 * T_HIT, t1: T_HIT + .01 });
const sitMud = (t) => { const p = SIT(.13); p.lean = .12; p.legs.L.t = V(.14, .12, .5); p.legs.R.t = V(-.12, .2, .38);
  p.arms.R = { t: V(-.12, .3, .42), pole: V(-1, .6, -.3), f: V(0, -1, .3), b: V(0, 0, 1), shape: 'open' }; p.arms.L = { t: V(.32, .2, -.15), pole: V(1, .6, -.6), f: V(0, -1, -.2), b: V(0, 0, -1), shape: 'open' }; return p; };
A.rex.pose = (raw => t => { const p = raw(t), q = sitMud(t); return { ...p, hipsOff: q.hipsOff, legs: q.legs, lean: q.lean + (p.lean || 0) * .3, arms: { L: p.arms.L.t.z > .2 ? p.arms.L : q.arms.L, R: q.arms.R } }; })(A.rex.pose);
// Nev: road descent, brakes when he sees Rex, U-turn, back up to the path entrance (cut), then down the path to the mud
const T_SEE = 8.3, T_B0 = 8.6, T_B1 = 9.4, T_U0 = L(42).speechEnd + .1, T_U1 = T_U0 + 1.3, T_CUT = 16.0, T_ARR = L(44).start - .3;
const nevTr = rideTrack([[0, 5.8, 3], [T_B0, 5.8, 3], [T_B1, 0, 3], [T_U0, 0, 3], [T_U0 + .1, 1.6, 1.2], [T_U1, 3.0, 1.2], [T_CUT, 3.4, 1.2]], { s0: 0, t1: T_CUT + .1 });
const S0 = 101 - nevTr(T_B0).s;
const pathTr = rideTrack([[T_CUT, 4.2, 2], [T_ARR - .7, 4.2, 2], [T_ARR, 0, 2]], { s0: 0, t0: T_CUT, t1: T_ARR + .1 });
const uArr = pathTr(T_ARR).s, uStart = uM - 1.6 - uArr;
const sB = S0 + nevTr(T_B1).s, RT = 1.3;
const nevState = t => { const r = nevTr(Math.min(t, T_CUT));
  if (t < T_U0) { const q = R.at(S0 + r.s, -RT); return { pos: q.p, yaw: q.yaw, dist: r.s, speed: r.v, crankA: r.crank, pitch: q.pitch, roll: 0, lean: t > T_B0 ? -.06 : .2 }; }
  if (t < T_U1) { const k = ease((t - T_U0) / (T_U1 - T_U0)), ph = k * Math.PI, c = R.at(sB, 0), f = R.at(sB + 1, 0).p.sub(c.p).normalize(), pos = c.p.clone().addScaledVector(c.left, -RT * Math.cos(ph)).addScaledVector(f, RT * Math.sin(ph) * 1.2); pos.y = set.H(pos.x, pos.z) + .02;
    return { pos, yaw: c.yaw + ph, dist: r.s, speed: r.v, crankA: r.crank, pitch: 0, roll: .12 * Math.sin(ph), lean: .1 }; }
  if (t < T_CUT) { const back = r.s - nevTr(T_U1).s, q = R.at(sB - back, RT); return { pos: q.p, yaw: q.yaw + Math.PI, dist: r.s, speed: r.v, crankA: r.crank, pitch: -q.pitch, roll: 0, lean: .25, stand: .7, effort: 1.6 }; }
  const pr = pathTr(Math.min(t, T_ARR)), q = P.at(uStart + pr.s); return { pos: q.p, yaw: q.yaw, dist: r.s + pr.s, speed: pr.v, crankA: r.crank + pr.crank, pitch: q.pitch, roll: 0, lean: .3 }; };
// after arriving Nev stands next to Rex (bike dropped), offering his hand
const NEVSTAND = LANDP.clone().addScaledVector(fwM, -.2).addScaledVector(sdM, -1.7); NEVSTAND.y = set.H(NEVSTAND.x, NEVSTAND.z);
const RY = Math.atan2(NEVSTAND.x - LANDP.x, NEVSTAND.z - LANDP.z), rf = V(Math.sin(RY), 0, Math.cos(RY));
const dirTo = (a, b) => b.clone().sub(a).setY(0).normalize();
const nevBikeDrop = P.at(uM - 2.2).p.addScaledVector(sdM, -1.2);
const hand = { t: V(-.16, .82, .5), pole: V(-1, .2, -.3), f: V(0, -.3, 1), b: V(0, 1, 0), shape: 'open' };
A.nev.pose = (raw => t => { const p = raw(t); return t > L(44).start - .2 && t < L(46).speechEnd + .5 ? { ...p, arms: { ...p.arms, R: hand }, lean: (p.lean || 0) + .25 } : p; })(A.nev.pose);
// Brock + Dash fly past on the road above (they don't hear)
const gTr = rideTrack([[0, 6.6, 3]], { s0: 0, t1: TL.dur });
// Marshal walks in from the road down the path
const MW = makeWalk(P.at(uM - 9).p, LANDP.clone().addScaledVector(fwM, -.6).addScaledVector(sdM, 1.1), L(47).start - 3.2, L(47).start - .2);
const hd = n => C[n].headCenter();
const E = { rex: [[0, EXPR.smug], [T_HIT, EXPR.shock], [T_LAND + .3, EXPR.sad], [L(41).start + 2.2, EXPR.fear], [L(44).start - .5, EXPR.shock], [L(45).start, EXPR.sad], [L(46).speechEnd, mixFace(EXPR.sad, EXPR.happy, .5)]],
  nev: [[0, mixFace(EXPR.angry, EXPR.neutral, .4)], [T_SEE, EXPR.shock], [L(42).start, EXPR.worried], [T_U0, mixFace(EXPR.angry, EXPR.neutral, .5)], [L(44).start - .3, EXPR.worried], [L(46).start, mixFace(EXPR.happy, EXPR.neutral, .3)]], marshal: [[0, EXPR.worried], [L(47).start + .6, EXPR.happy]] };
const loc = (st, x, y, z) => st.pos.clone().add(V(x, y, z).applyAxisAngle(V(0, 1, 0), st.yaw));
const Pd = (pos, tgt, fov) => ({ pos, tgt, fov }), push = (a, b, k) => blendShot(a, b, ease(k));
const rexCam = MUD.p.clone().addScaledVector(fwM, 4.2).addScaledVector(sdM, -1.6).add(V(0, 1.1, 0));
const SH = [
  [0, T_HIT, 'rexRide', (k, t) => { const q = P.at(rexTr(t).s); return Pd(q.p.clone().add(V(Math.sin(q.yaw) * 3.2, 1.2, Math.cos(q.yaw) * 3.2)).addScaledVector(sdM, -.5), q.p.clone().add(V(0, .85, 0)), 40); }],
  [T_HIT, L(41).start - .2, 'flip', k => push(Pd(MUD.p.clone().addScaledVector(sdM, -4.6).addScaledVector(fwM, .9).add(V(0, 1.2, 0)), MUD.p.clone().addScaledVector(fwM, .8).add(V(0, .6, 0)), 42), Pd(MUD.p.clone().addScaledVector(sdM, -4.2).addScaledVector(fwM, 1.0).add(V(0, 1.1, 0)), MUD.p.clone().addScaledVector(fwM, 1.1).add(V(0, .5, 0)), 40), k)],
  [L(41).start - .2, L(41).start + 2.6, 'rexCU', k => { const h = hd('rex'); return push(Pd(h.clone().addScaledVector(rf, 2.3).addScaledVector(fwM, .6).add(V(0, .3, 0)), h.clone().add(V(0, -.1, 0)), 30), Pd(h.clone().addScaledVector(rf, 2.0).addScaledVector(fwM, .5).add(V(0, .3, 0)), h.clone().add(V(0, -.08, 0)), 29), k); }],
  [L(41).start + 2.6, T_SEE, 'road', k => { const h = hd('rex'); return push(Pd(h.clone().addScaledVector(fwM, -1.8).addScaledVector(sdM, -.5).add(V(0, .4, 0)), R.at(R.sB - 6, 0).p.add(V(0, 1.4, 0)), 48), Pd(h.clone().addScaledVector(fwM, -1.6).addScaledVector(sdM, -.4).add(V(0, .45, 0)), R.at(R.sB - 6, 0).p.add(V(0, 1.6, 0)), 46), k); }],
  [T_SEE, L(42).start - .1, 'nevSees', (k, t) => { const st = nevState(t), d = dirTo(st.pos, hd('rex')), f = V(Math.sin(st.yaw), 0, Math.cos(st.yaw)); return Pd(st.pos.clone().addScaledVector(f, 3.2).addScaledVector(d, 1.4).add(V(0, .7, 0)), st.pos.clone().add(V(0, 1.15, 0)), 40); }],
  [L(42).start - .1, T_U0, 'thought', (k, t) => { const h = hd('nev'), d0 = dirTo(h, hd('rex')), st = nevState(t), f = V(Math.sin(st.yaw), 0, Math.cos(st.yaw)), d = f.clone().multiplyScalar(.85).addScaledVector(d0, .3).normalize(), sd = V(-d.z, 0, d.x); return push(Pd(h.clone().addScaledVector(d, 2.4).addScaledVector(sd, .2).add(V(0, -.5, 0)), h.clone().add(V(0, -.05, 0)), 30), Pd(h.clone().addScaledVector(d, 2.0).addScaledVector(sd, .4).add(V(0, -.45, 0)), h.clone().add(V(0, -.03, 0)), 28), k); }],
  [T_U0, T_U1 + .5, 'uturn', k => { const c = R.at(sB, 0).p; return Pd(c.clone().addScaledVector(R.at(sB, 0).left, -7).add(V(0, 2.4, 0)), c.clone().add(V(0, .9, 0)), 40); }],
  [T_U1 + .5, T_CUT, 'back', (k, t) => { const st = nevState(t); return Pd(loc(st, -.9, 1.25, 3.6), loc(st, 0, 1.0, 0), 40); }],
  [T_CUT, T_ARR, 'path', (k, t) => { const st = nevState(t); return Pd(loc(st, -1.4, 1.0, 3.4), loc(st, 0, .95, 0), 42); }],
  [T_ARR, L(45).start - .1, 'two', k => { const m = hd('nev').lerp(hd('rex'), .5), d = dirTo(hd('rex'), hd('nev')), pp = V(-d.z, 0, d.x).multiplyScalar(V(-d.z, 0, d.x).dot(fwM) < 0 ? -1 : 1); return push(Pd(m.clone().addScaledVector(pp, 4.8).add(V(0, .5, 0)), m.clone().add(V(0, -.4, 0)), 40), Pd(m.clone().addScaledVector(pp, 4.2).add(V(0, .5, 0)), m.clone().add(V(0, -.4, 0)), 38), k); }],
  [L(45).start - .1, L(46).start - .1, 'rexCU2', k => { const h = hd('rex'), d = dirTo(h, hd('nev')); return push(Pd(h.clone().addScaledVector(d, 2.3).addScaledVector(fwM, .9).add(V(0, .45, 0)), h.clone().add(V(0, -.1, 0)), 30), Pd(h.clone().addScaledVector(d, 2.0).addScaledVector(fwM, .8).add(V(0, .45, 0)), h.clone().add(V(0, -.08, 0)), 29), k); }],
  [L(46).start - .1, L(47).start - .4, 'nevCU', k => { const h = hd('nev'), d = dirTo(h, hd('rex')); return push(Pd(h.clone().addScaledVector(d, 2.3).addScaledVector(fwM, .9).add(V(0, -.25, 0)), h.clone().add(V(0, -.12, 0)), 30), Pd(h.clone().addScaledVector(d, 2.0).addScaledVector(fwM, .8).add(V(0, -.25, 0)), h.clone().add(V(0, -.1, 0)), 29), k); }],
  [L(47).start - .4, TL.dur + 1, 'marshal', k => { const m = hd('marshal').lerp(hd('nev'), .5); return push(Pd(m.clone().addScaledVector(fwM, 4.2).add(V(0, .4, 0)), m.clone().add(V(0, -.4, 0)), 40), Pd(m.clone().addScaledVector(fwM, 3.6).add(V(0, .4, 0)), m.clone().add(V(0, -.4, 0)), 38), k); }],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.frame = (t, q) => {
  // Rex + his bike
  if (t < T_HIT) { const r = rexTr(t), qp = P.at(r.s); performRide(C.rex, BK.rex, A.rex, t, { pos: qp.p, yaw: qp.yaw, dist: r.s, speed: r.v, crankA: r.crank, pitch: qp.pitch, look: qp.p.clone().add(V(Math.sin(qp.yaw) * 5, 1, Math.cos(qp.yaw) * 5)), expr: exprTrack(E.rex, t), lean: .3 }); }
  else { BK.rex.place(MUD.p.clone().add(V(0, -.12, 0)).addScaledVector(fwM, .35), MUD.yaw, rexTr(T_HIT).s, { pitch: -.45, roll: .25, crankA: rexTr(T_HIT).crank });
    if (t < T_LAND) { const k = (t - T_HIT) / (T_LAND - T_HIT), pos = MUD.p.clone().lerp(LANDP, k).add(V(0, Math.sin(k * Math.PI) * .9, 0));
      performRide(C.rex, BK.nev /* dummy, re-placed below */, A.rex, t, { pos, yaw: MUD.yaw, dist: 0, speed: 0, crankA: 0, pitch: -k * Math.PI * 1.1, look: pos.clone().add(V(0, 0, 0)).addScaledVector(fwM, 3), expr: EXPR.shock, lean: .4 }); }
    else perform(C.rex, A.rex, t, { pos: LANDP, yaw: RY, look: t > T_ARR - .5 ? hd('nev') : t > L(41).start + 1.2 && t < L(41).speechEnd ? R.at(R.sB - 8, 0).p.add(V(0, 1.2, 0)) : LANDP.clone().addScaledVector(fwM, -2).add(V(0, .5, 0)), gaze: t > T_ARR - .5 ? hd('nev') : R.at(R.sB - 8, 0).p.add(V(0, 1.2, 0)), expr: exprTrack(E.rex, t) }); }
  // Nev
  if (t < T_ARR + .15) { const st = nevState(t); const lk = t > T_SEE - .3 && t < T_U0 ? st.pos.clone().add(V(Math.sin(st.yaw) * 4, 1.0, Math.cos(st.yaw) * 4)).lerp(hd('rex'), .4) : st.pos.clone().add(V(Math.sin(st.yaw) * 5, 1.1, Math.cos(st.yaw) * 5));
    performRide(C.nev, BK.nev, A.nev, t, { ...st, look: lk, expr: exprTrack(E.nev, t) }); }
  else { BK.nev.place(nevBikeDrop, MUD.yaw + .6, 0, { roll: 1.4, speed: 0 }); perform(C.nev, A.nev, t, { pos: NEVSTAND, yaw: Math.atan2(LANDP.x - NEVSTAND.x, LANDP.z - NEVSTAND.z), look: t > L(47).start - .2 ? hd('marshal') : hd('rex'), gaze: t > L(47).start - .2 ? hd('marshal') : hd('rex'), expr: exprTrack(E.nev, t) }); }
  if (t < T_HIT) BK.nev.root.visible = true;
  // Brock + Dash on the road (behind the trees, above the path) while Rex calls them
  for (const [n, ds, ln] of [['brock', 0, -.8], ['dash', -2.4, .9]]) { const r = gTr(t - (L(41).start + 1.0)), qq = R.at(R.sB - 18 + r.s + ds, ln); C[n].root.visible = BK[n].root.visible = t > L(41).start && t < T_SEE;
    performRide(C[n], BK[n], null, t, { pos: qq.p, yaw: qq.yaw, dist: r.s, speed: 6.6, crankA: r.crank + ds, pitch: qq.pitch, look: qq.p.clone().add(V(Math.sin(qq.yaw) * 5, 1, Math.cos(qq.yaw) * 5)), expr: mixFace(EXPR.angry, EXPR.neutral, .4), lean: .3 }); }
  // Marshal
  const mv = t > L(47).start - 3.3; C.marshal.root.visible = mv;
  if (mv) { const w = MW(t), p = w.k > 0 && w.k < 1 ? walkPose(STAND(), w.ph, { stride: w.stride }) : null; perform(C.marshal, A.marshal, t, { pos: w.pos, yaw: w.k < 1 ? w.yaw : w.yaw + .6, look: hd('nev'), gaze: hd('nev'), expr: exprTrack(E.marshal, t), poseFn: tt => { const ww = MW(tt); return ww.k > 0 && ww.k < 1 ? walkPose(STAND(), ww.ph, { stride: ww.stride }) : A.marshal.pose(tt); } }); }
  else C.marshal.root.position.set(500, 0, 500);
  const fp = MUD.p; S.st.key.position.copy(t > T_SEE && t < T_CUT ? C.nev.root.position : fp).add(V(-14, 22, 16)); S.st.key.target.position.copy(t > T_SEE && t < T_CUT ? C.nev.root.position : fp);
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a))), t); S.look(cam.pos, cam.tgt, cam.fov);
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true; window.DUR = TL.dur;
window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame));
window.cam = t => { window.frame(t, .2); const c = S.st.camera.position, r = hd('rex'), n = hd('nev'); return JSON.stringify([c, r, n].map(v => [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)])); };
window.lk = t => { window.frame(t, .2); const st = nevState(t), r = hd('rex'); return JSON.stringify({ pos: st.pos, yaw: st.yaw, rex: r, root: C.nev.root.rotation.y }); };
