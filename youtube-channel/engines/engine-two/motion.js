// Engine Two — motion quality layer.
// Springs (damped, slightly under-damped) give overshoot-and-settle instead of linear snaps; different spring speeds per
// body part give overlapping action (shoulder/hand lead, wrist follows, fingers follow one after another), and different
// speeds per axis make hands travel in arcs. Frames can be rendered in any order/in parallel: each track re-simulates the
// last 3 s when it jumps, and springs forget older history well within that window.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function springTrack(fn, freq, zeta = .7, dt = 1 / 60) {
  let T = null, x = null, v = null, F = null;
  const step = t => { const tg = fn(t); for (let i = 0; i < x.length; i++) { const w = 2 * Math.PI * F[i], a = w * w * (tg[i] - x[i]) - 2 * zeta * w * v[i]; v[i] += a * dt; x[i] += v[i] * dt; } };
  return t => {
    if (T === null || t < T - 1e-6 || t - T > 3) { const t0 = Math.max(0, t - 3); x = fn(t0).slice(); v = x.map(() => 0); F = Array.isArray(freq) ? freq : x.map(() => freq); T = t0; }
    while (T + dt <= t + 1e-9) { T += dt; step(T); }
    return x.slice();
  };
}

// ---- pose flattening (upper body + hips; legs are NOT smoothed so planted feet stay locked) ----
const SCAL = ['lean', 'twist', 'side', 'nod', 'tilt', 'breath', 'hipsYaw'];
const handArr = (rig, shape, st) => { const S = st || (typeof shape === 'string' ? rig.HAND[shape === 'pocket' ? 'fist' : shape] : shape) || rig.HAND.relax;
  return [...S.c.flat(), S.spread, ...S.th]; };
function flatten(rig, p) {
  const o = SCAL.map(k => p[k] || 0); o.push(...p.hipsOff.toArray());
  for (const [k, s] of [['L', 1], ['R', -1]]) { const a = p.arms[k];
    const f = a.f || a.t.clone().sub(V(s * .3, 1.07, 0)).normalize(), b = a.b || V(s, 0, 0);
    o.push(...a.t.toArray(), ...a.pole.toArray(), ...f.toArray(), ...b.toArray(), ...handArr(rig, a.shape, a.handState), a.shape === 'pocket' ? 1 : 0); }
  return o;
}
function unflatten(p, x) {
  const q = { ...p, hipsOff: V(0, 0, 0), arms: { ...p.arms } }; let i = 0;
  SCAL.forEach(k => { q[k] = x[i++]; }); q.hipsOff.set(x[i++], x[i++], x[i++]);
  for (const k of ['L', 'R']) { const a = { ...p.arms[k] }; const g3 = () => V(x[i++], x[i++], x[i++]);
    a.t = g3(); a.pole = g3(); a.f = g3().normalize(); a.b = g3();
    const c = [[x[i++], x[i++]], [x[i++], x[i++]], [x[i++], x[i++]], [x[i++], x[i++]]], spread = x[i++], th = [x[i++], x[i++], x[i++]], pocket = x[i++];
    a.handState = pocket > .5 ? null : { c, spread, th }; a.shape = pocket > .5 ? 'pocket' : 'relax'; a.shapeK = null; q.arms[k] = a; }
  return q;
}
// spring speeds (Hz): body channels, hips, then per arm: target xyz (y slower -> arcs), pole, fingers dir, back dir (wrist lags),
// 8 finger joints (index fastest -> pinky slowest: fingers close one after another), spread, thumb, pocket flag
const ARM_F = [3.4, 2.7, 3.4, 2.6, 2.6, 2.6, 2.4, 2.4, 2.4, 2.4, 2.4, 2.4, 3.4, 3.0, 3.1, 2.8, 2.8, 2.5, 2.5, 2.2, 2.6, 3.4, 3.4, 3.4, 6];
const FREQ = [3, 3, 3, 3.2, 3.2, 4, 6, 5, 5, 5, ...ARM_F, ...ARM_F];
export function smoothPose(rig, rawFn, zeta = .68) {
  let last = null; const tr = springTrack(t => { last = rawFn(t); return flatten(rig, last); }, FREQ, zeta);
  return t => { const x = tr(t); const raw = rawFn(t); return { ...unflatten(raw, x), legs: raw.legs }; };
}
// generic smoothed point (e.g. look target: eyes jump, head follows through this spring)
export const smoothVec = (fn, f = 2.5, z = .8) => { const tr = springTrack(t => fn(t).toArray(), f, z); return t => V(...tr(t)); };

// audio energy envelope (50 Hz frames) -> 0..1 intensity at time t (used to drive laughing, emphasis)
export const envelopeAt = (env, start, t, fps = 50) => { const i = (t - start) * fps; if (i < 0 || i >= env.length - 1) return 0; const k = Math.floor(i), f = i - k; return env[k] * (1 - f) + env[k + 1] * f; };
