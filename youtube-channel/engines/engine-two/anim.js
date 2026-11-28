// Engine Two — animation library. Poses are written in BODY-LOCAL space (char faces +z, its right = -x),
// blended with lerpPose(), and applied with applyPose(char, spec, {pos, yaw, look}).
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = k => (k = clamp(k), k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const smooth = k => (k = clamp(k), k * k * (3 - 2 * k));
// deterministic noise for idle life
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
export const noise1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; };

// ---------- base poses ----------
const arm = (s, t, o = {}) => ({ t: V(s * t[0], t[1], t[2]), pole: V(s * (o.pole?.[0] ?? .9), o.pole?.[1] ?? .6, o.pole?.[2] ?? -.6),
  f: o.f ? V(s * o.f[0], o.f[1], o.f[2]) : null, b: o.b ? V(s * o.b[0], o.b[1], o.b[2]) : null, shape: o.shape || 'relax' });
const leg = (s, t = [.125, .14, -.01], toe = 0) => ({ t: V(s * t[0], t[1], t[2]), toe });
export const STAND = () => ({ hipsOff: V(0, 0, 0), lean: 0, twist: 0, side: 0, breath: 0, nod: 0, tilt: 0,
  arms: { L: arm(1, [.36, .64, .04]), R: arm(-1, [.36, .64, .04]) }, legs: { L: leg(1), R: leg(-1) } });

// Gesture library: each returns a partial pose (arms/body) — side s: 1 = left arm, -1 = right arm
export const G = {
  relax: s => arm(s, [.36, .64, .04]),
  hip: s => arm(s, [.3, .74, -.02], { pole: [1.2, .9, -.2], f: [-.3, -1, .2], b: [1, 0, 0], shape: 'flat' }),         // hand on hip
  pocket: s => arm(s, [.17, .75, .22], { pole: [.9, .6, -.5], shape: 'fist' }),                                          // hand in hoodie pocket
  talkLow: s => arm(s, [.3, .86, .32], { pole: [.9, .3, -.3], f: [-.2, .2, 1], b: [0, 1, 0], shape: 'open' }),          // open palm, explaining
  talkHigh: s => arm(s, [.34, 1.0, .34], { pole: [1, .2, -.2], f: [.1, .5, 1], b: [0, .3, -1], shape: 'open' }),
  point: s => arm(s, [.32, 1.12, .58], { pole: [1, .4, -.2], f: [0, .05, 1], b: [0, 1, 0], shape: 'point' }),             // point forward
  pointSelf: s => arm(s, [.08, .98, .26], { pole: [.9, .4, .2], f: [-1, .1, -.3], b: [0, 1, 0], shape: 'point' }),
  wave: s => arm(s, [.42, 1.42, .12], { pole: [.9, .7, -.3], f: [.1, 1, 0], b: [0, 0, -1], shape: 'wave' }),
  thumb: s => arm(s, [.36, 1.0, .3], { pole: [1, .5, -.3], f: [-.6, 0, .8], b: [s > 0 ? 0 : 0, 0, 0], shape: 'thumb' }),
  chin: s => arm(s, [.06, 1.0, .27], { pole: [.6, .2, .6], f: [-.12, 1, .05], b: [1, 0, 0], shape: 'point' }),
  cheek: s => arm(s, [.31, 1.23, .2], { pole: [1, .3, .3], f: [-.22, 1, .05], b: [1, 0, 0], shape: 'open' }),
  head: s => arm(s, [.26, 1.62, .12], { pole: [1, 1.2, -.2], f: [-.6, .3, .3], b: [.2, 1, 0], shape: 'open' }),          // hand on head (oh no)
  cross: s => arm(s, [-.16, .9, .26], { pole: [.8, .3, .6], f: [-1, s > 0 ? -.05 : .05, .1], b: [0, 1, 0], shape: 'fist' }), // arms crossed (pair L+R)
  shrug: s => arm(s, [.4, .9, .28], { pole: [1, .1, -.2], f: [.4, .3, 1], b: [0, -1, 0], shape: 'open' }),
  hold: s => arm(s, [.2, .95, .32], { pole: [.9, .2, -.3], f: [-.3, .2, 1], b: [s, 0, 0], shape: 'hold' }),              // holding phone/object in front
  reach: s => arm(s, [.25, 1.0, .62], { pole: [1, .3, -.3], f: [0, 0, 1], b: [0, 1, 0], shape: 'open' }),
};

// ---------- blending ----------
const lv = (a, b, k) => (a && b ? a.clone().lerp(b, k) : (k < .5 ? a : b));
const lerpArm = (a, b, k) => ({ t: lv(a.t, b.t, k), pole: lv(a.pole, b.pole, k), f: a.f && b.f ? lv(a.f, b.f, k) : (k < .5 ? a.f : b.f), b: a.b && b.b ? lv(a.b, b.b, k) : (k < .5 ? a.b : b.b), shape: k < .5 ? a.shape : b.shape, shapeB: b.shape, shapeA: a.shape, shapeK: k });
export function lerpPose(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b;
  const o = {}; for (const key of ['lean', 'twist', 'side', 'breath', 'nod', 'tilt', 'hipsPitch', 'hipsRoll', 'headYaw']) o[key] = lerp(a[key] || 0, b[key] || 0, k);
  o.hipsOff = lv(a.hipsOff, b.hipsOff, k);
  o.arms = { L: lerpArm(a.arms.L, b.arms.L, k), R: lerpArm(a.arms.R, b.arms.R, k) };
  o.legs = { L: { t: lv(a.legs.L.t, b.legs.L.t, k), toe: lerp(a.legs.L.toe, b.legs.L.toe, k) }, R: { t: lv(a.legs.R.t, b.legs.R.t, k), toe: lerp(a.legs.R.toe, b.legs.R.toe, k) } };
  return o;
}
export const withArms = (p, L, R) => ({ ...p, arms: { L: L || p.arms.L, R: R || p.arms.R } });

// ---------- procedural layers ----------
// idle life: breathing, weight shift, tiny head drift (different per character via seed)
export function idle(p, t, seed = 0, energy = 1) {
  const q = { ...p, hipsOff: p.hipsOff.clone(), arms: { ...p.arms }, legs: { ...p.legs } };
  q.breath = (p.breath || 0) + Math.sin(t * 1.6 + seed) * .018 * energy;
  q.hipsOff.x += noise1(t * .25 + seed * 7) * .018 * energy; q.side = (p.side || 0) + noise1(t * .25 + seed * 7) * .03 * energy;
  q.nod = (p.nod || 0) + noise1(t * .4 + seed * 3) * .03 * energy; q.tilt = (p.tilt || 0) + noise1(t * .3 + seed * 5) * .04 * energy;
  for (const k of ['L', 'R']) { const a = p.arms[k]; if (a.t) q.arms[k] = { ...a, t: a.t.clone().add(V(0, Math.sin(t * 1.6 + seed) * .006, 0)) }; }
  return q;
}
// walk cycle: returns pose (legs/arms/hips) at gait phase ph (cycles), stride in m, for a character walking +z (local)
export function walkPose(base, ph, { stride = .44, bounce = .03, armSwing = 1, style = 'normal' } = {}) {
  const q = { ...base, hipsOff: base.hipsOff.clone(), arms: { ...base.arms }, legs: {} };
  const c = ph * Math.PI * 2;
  for (const [k, s, off] of [['L', 1, 0], ['R', -1, Math.PI]]) {
    const a = c + off, fwd = Math.cos(a) * stride / 2, lift = Math.max(0, Math.sin(a)) * .09; // swing phase when sin>0
    q.legs[k] = { t: V(s * .12, .14 + lift, fwd + .02), toe: Math.max(0, Math.sin(a)) * .35 - Math.max(0, -Math.cos(a)) * .1 };
    const sw = -Math.cos(a) * .2 * armSwing; // opposite to leg
    if (!base.keepArms?.[k]) q.arms[k] = arm(s, [.35, .66 + Math.abs(sw) * .15, .03 + sw], { pole: [.9, .6, -.7], shape: 'relax' });
  }
  q.hipsOff.y += -Math.abs(Math.cos(c)) * bounce + bounce * .5; q.hipsOff.x += Math.sin(c) * .015;
  q.twist = (base.twist || 0) + Math.sin(c) * .08; q.lean = (base.lean || 0) + (style === 'sneak' ? .2 : .05); q.side = Math.sin(c) * .03;
  return q;
}
// sit pose on a seat at local height h (top of seat), feet on floor in front
export const SIT = (h = .45) => ({ ...STAND(), hipsOff: V(0, h - .68 + .23 - .02, -.04), lean: .1,
  legs: { L: leg(1, [.13, .14, .42]), R: leg(-1, [.13, .14, .42]) },
  arms: { L: arm(1, [.24, h + .1, .3], { f: [0, -.3, 1], b: [0, 1, 0] }), R: arm(-1, [.24, h + .1, .3], { f: [0, -.3, 1], b: [0, 1, 0] }) } });

// ---------- apply to a rig ----------
export function applyPose(c, p, { pos = V(0, 0, 0), yaw = 0, look = null, headYaw = 0 } = {}) {
  const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), W = v => v.clone().applyQuaternion(q).add(pos), D = v => v.clone().applyQuaternion(q);
  const arms = {}; for (const k of ['L', 'R']) { const a = p.arms[k];
    const sh = a.shapeK != null && a.shapeA !== a.shapeB ? c.lerpHand(c.HAND[a.shapeA], c.HAND[a.shapeB], smooth(a.shapeK)) : a.shape;
    arms[k] = { target: W(a.t), pole: W(a.pole), fingers: a.f ? D(a.f) : null, back: a.b && a.b.lengthSq() > 0 ? D(a.b) : null, shape: sh }; }
  const legs = {}; for (const k of ['L', 'R']) legs[k] = { target: W(p.legs[k].t), pole: W(V(k === 'L' ? .12 : -.12, .4, .7)), toe: p.legs[k].toe };
  c.pose({ pos, yaw, hipsOff: p.hipsOff, lean: p.lean, twist: p.twist, side: p.side, breath: p.breath, nod: p.nod, tilt: p.tilt, hipsPitch: p.hipsPitch, hipsRoll: p.hipsRoll,
    headYaw: p.headYaw || headYaw, look, arms, legs });
}
