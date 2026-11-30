// Ep5 scene 7 — THE HILL. The pack flies off; Nev's chain slips (pedals spin, bike crawls) — Bo: "Is he… moving?"
// Nev (thinking): "Come on, Grandpa." On the climb everyone stands and struggles; Mia looks back: "Nev! Remember!"
// "Easy gear!" — click — Nev spins up the hill seated, passing Kai, Ruby, Zoe. Bo: "...a mountain goat on a vintage bicycle!"
// At the top Rex glances back and swerves off the road into the woods.
import { loadScene, actor, exprTrack, setupScene, EXPR, V, giveBikes, performRide, auditLines } from './ep.js';
import { mixFace } from '../rig.js';
import { blendShot } from '../camera.js';
import { ease, smooth } from '../anim.js';
import { BIKE } from '../bike.js';
const D = await loadScene('7'), { L, TL } = D;
const RID = ['rex', 'brock', 'dash', 'kai', 'mia', 'zoe', 'leo', 'ty', 'sam', 'ruby', 'jake', 'nev'];
const S = setupScene({ loc: 'park', cast: RID, crowd: null }); const { cast: C, scene, set } = S, R = set.road, SH0 = set.short;
const BK = giveBikes(scene, C, RID);
const A = { nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur }), mia: actor(D, 'MIA', { seed: 5, t0: 0, t1: TL.dur }) };
const HILL = 50, tClick = L(39).speechEnd + .1;
// per rider: start s, lane, flat speed, climb speed. Speeds integrated once (240 Hz): pure functions of t.
const PLAN = { rex: [2, -1.6, 6.0, 1.6], brock: [1.4, .2, 5.9, 1.55], dash: [.4, 1.8, 5.9, 1.5], kai: [-.6, -.6, 5.7, 1.4], mia: [-1.8, 2.5, 5.6, 1.7], zoe: [-2.4, -1.9, 5.6, 1.55], leo: [-3.2, .6, 5.5, 2.2],
  ty: [-3.8, 1.3, 5.5, 2.1], sam: [-4.6, -1.0, 5.4, 2.05], ruby: [-5.2, 1.4, 5.3, 1.5], jake: [-6.2, -.3, 5.0, 1.3], nev: [-7, .9, 5.4, 2.9] };
const track = n => { const [s0, , vf, vc] = PLAN[n], dt = 1 / 240, N = Math.ceil((TL.dur + 1) / dt), S1 = new Float64Array(N + 1), Cr = new Float64Array(N + 1), Vv = new Float64Array(N + 1); S1[0] = s0;
  for (let i = 1; i <= N; i++) { const t = i * dt, s = S1[i - 1]; let v, g;
    if (n === 'nev') { if (t < 1) { v = 3.2 * t + .5; g = 2; } else if (t < 2.6) { v = .7; g = .22; } else if (t < 4.2) { v = .7 + (t - 2.6) / 1.6 * (vf - .7); g = 2.2; } else if (s < HILL) { v = vf; g = 2.6; } else if (t < tClick) { v = 1.35; g = 2.6; } else { v = Math.min(vc, 1.35 + (t - tClick) * 3); g = 1.05; } }
    else { const ramp = Math.min(1, (t + .6) / 1.6); v = s < HILL ? vf * ramp : vc + (s < HILL + 4 ? (vf - vc) * (1 - (s - HILL) / 4) : 0); g = s < HILL ? 2.6 : 1.5; }
    S1[i] = s + v * dt; Cr[i] = Cr[i - 1] + v * dt / BIKE.wheelR / g; Vv[i] = v; }
  return t => { const u = Math.min(N - 1.001, Math.max(0, t / dt)), i = Math.floor(u), f = u - i; return { s: S1[i] + (S1[i + 1] - S1[i]) * f, crank: Cr[i] + (Cr[i + 1] - Cr[i]) * f, v: Vv[i] }; }; };
const TR = Object.fromEntries(RID.map(n => [n, track(n)]));
// Rex leaves the road at the shortcut entrance (sA) and rides down the dirt path
const rexOff = (() => { for (let t = 0; t < TL.dur; t += .01) if (TR.rex(t).s >= R.sA) return t; return 99; })();
const state = (n, t) => { const r = TR[n](t), lane = PLAN[n][1];
  if (n === 'rex' && t > rexOff) { const u = (t - rexOff) * 3.2, k = smooth(u / 4), q0 = R.at(R.sA + u * (1 - k), lane), q1 = SH0.at(u);
    const p = q0.p.clone().lerp(q1.p, k), yaw = q0.yaw + (((q1.yaw - q0.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * k; return { pos: p, yaw, dist: r.s, speed: 3.2, crankA: r.crank, pitch: q1.pitch * k + q0.pitch * (1 - k), roll: .1 * Math.sin(k * Math.PI) }; }
  const q = R.at(r.s, lane), climbing = r.s > HILL && r.s < R.sA + 9; return { pos: q.p, yaw: q.yaw, dist: r.s, speed: r.v, crankA: r.crank, pitch: q.pitch, roll: 0, climbing }; };
const look5 = (st, up = 1.1) => st.pos.clone().add(V(Math.sin(st.yaw) * 5, up + Math.sin(st.pitch) * 5, Math.cos(st.yaw) * 5));
const NE = [[0, EXPR.happy], [1.0, EXPR.shock], [2.6, EXPR.worried], [L(37).start, mixFace(EXPR.angry, EXPR.neutral, .5)], [12.6, EXPR.worried], [L(39).start, mixFace(EXPR.angry, EXPR.happy, .3)], [tClick + 1.2, mixFace(EXPR.happy, EXPR.angry, .35)]];
const loc = (st, x, y, z) => st.pos.clone().add(V(x, y, z).applyAxisAngle(V(0, 1, 0), st.yaw));
const Pd = (pos, tgt, fov) => ({ pos, tgt, fov }), push = (a, b, k) => blendShot(a, b, ease(k));
const SH = [
  [0, 2.6, 'start', (k, t) => { const q = R.at(16, 0); return Pd(q.p.clone().add(V(0, .8, 0)).addScaledVector(q.left, 2.6), R.at(2, 0).p.add(V(0, .9, 0)), 40); }],
  [2.6, 5.2, 'slip', (k, t) => { const st = state('nev', t); return Pd(loc(st, -2.4, 1.0, 1.8), st.pos.clone().add(V(0, .75, 0)), 40); }],
  [5.2, L(37).start - .1, 'away', (k, t) => { const st = state('nev', t); return Pd(loc(st, -.6, 1.3, -3.4), st.pos.clone().add(V(0, 1.3, 0)).add(V(Math.sin(st.yaw) * 6, 0, Math.cos(st.yaw) * 6)), 44); }],
  [L(37).start - .1, 12.5, 'thought', (k, t) => { const st = state('nev', t), h = C.nev.headCenter(); return Pd(loc(st, -.4, 1.45, 2.6), h.clone().add(V(0, -.12, 0)), 30); }],
  [12.5, L(38).start - .1, 'slope', (k, t) => { const q = R.at(60, 0); return push(Pd(q.p.clone().addScaledVector(q.left, -7.5).add(V(0, 2.4, 0)), R.at(58, 0).p.add(V(0, 1.0, 0)), 48), Pd(q.p.clone().addScaledVector(q.left, -7).add(V(0, 2.3, 0)), R.at(60, 0).p.add(V(0, 1.1, 0)), 46), k); }],
  [L(38).start - .1, L(39).start - .1, 'mia', (k, t) => { const st = state('mia', t), h = C.mia.headCenter(); return Pd(loc(st, 1.5, .45, 2.4), h.clone().add(V(0, -.12, 0)), 32); }],
  [L(39).start - .1, tClick + .9, 'easy', (k, t) => { const st = state('nev', t), h = C.nev.headCenter(); return Pd(loc(st, -.7, .3, 2.3), h.clone().add(V(0, -.25, 0)), 32); }],
  [tClick + .9, L(40).start - .1, 'climb', (k, t) => { const st = state('nev', t); return Pd(loc(st, -4.2, .7, .6), st.pos.clone().add(V(0, 1.0, 0)), 42); }],
  [L(40).start - .1, L(40).start + 3, 'pass1', (k, t) => { const st = state('nev', t); return Pd(loc(st, -1.8, 1.0, 4.2), loc(st, .3, .9, -1), 40); }],
  [L(40).start + 3, L(40).speechEnd + .1, 'pass2', (k, t) => { const st = state('nev', t); return Pd(loc(st, 2.6, 1.0, 3.4), loc(st, -.3, .95, -1.2), 42); }],
  [L(40).speechEnd + .1, L(40).speechEnd + 1.4, 'rexLook', (k, t) => { const st = state('rex', t), h = C.rex.headCenter(); return Pd(loc(st, .2, .25, 2.6), h.clone().add(V(0, -.12, 0)), 32); }],
  [L(40).speechEnd + 1.4, TL.dur + 1, 'woods', (k, t) => { const q = R.at(R.sA + 3, 0); return push(Pd(q.p.clone().addScaledVector(q.left, -4.5).add(V(0, 2.4, 0)), set.short.at(6).p.add(V(0, .8, 0)), 46), Pd(q.p.clone().addScaledVector(q.left, -4).add(V(0, 2.2, 0)), set.short.at(9).p.add(V(0, .8, 0)), 44), k); }],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.frame = (t, q) => {
  for (const n of RID) { const st = state(n, t), struggle = st.climbing && !(n === 'nev' && t > tClick);
    let look = look5(st), expr = struggle ? mixFace(EXPR.worried, EXPR.angry, .5) : mixFace(EXPR.angry, EXPR.neutral, .4);
    if (n === 'nev') expr = exprTrack(NE, t);
    if (n === 'mia' && t > L(38).start - .4 && t < L(38).speechEnd + .3) { look = loc(st, 4, 1.3, -1.2); expr = EXPR.happy; }
    if (n === 'rex' && t > L(40).speechEnd + .2 && t < rexOff + .4) { look = st.pos.clone().add(V(-Math.sin(st.yaw) * 6, 1.3, -Math.cos(st.yaw) * 6)); expr = EXPR.smug; }
    const nevClimb = n === 'nev' && t > tClick;
    performRide(C[n], BK[n], A[n] || null, t, { ...st, look, expr, lean: struggle ? .1 : .28, stand: struggle ? .85 : (n === 'nev' && t > 4.2 && t < 12 ? .3 : 0), effort: struggle ? 1.9 : nevClimb ? 1.3 : 1.1, roll: st.roll + (struggle ? Math.sin(t * 3.2 + n.length) * .05 : 0) }); }
  const fp = C.nev.root.position; S.st.key.position.copy(fp).add(V(-14, 22, 16)); S.st.key.target.position.copy(fp);
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a))), t); S.look(cam.pos, cam.tgt, cam.fov);
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true; window.DUR = TL.dur;
window.dbg = () => JSON.stringify({ rexOff, at: [5, 10, 14.5, 16, 20, 24, 27].map(t => [t, +TR.nev(t).s.toFixed(1), +TR.mia(t).s.toFixed(1), +TR.kai(t).s.toFixed(1), +TR.rex(t).s.toFixed(1)]) });
window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame));
