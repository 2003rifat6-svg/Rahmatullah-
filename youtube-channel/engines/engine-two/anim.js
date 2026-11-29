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
  talkLow: s => arm(s, [.3, .88, .37], { pole: [.9, .3, -.3], f: [-.2, .2, 1], b: [0, 1, 0], shape: 'open' }),          // open palm, explaining
  talkHigh: s => arm(s, [.34, 1.0, .34], { pole: [1, .2, -.2], f: [.1, .5, 1], b: [0, .3, -1], shape: 'open' }),
  point: s => arm(s, [.32, 1.12, .58], { pole: [1, .4, -.2], f: [0, .05, 1], b: [0, 1, 0], shape: 'point' }),             // point forward
  pointSelf: s => arm(s, [.08, .98, .26], { pole: [.9, .4, .2], f: [-1, .1, -.3], b: [0, 1, 0], shape: 'point' }),
  wave: s => arm(s, [.42, 1.42, .12], { pole: [.9, .7, -.3], f: [.1, 1, 0], b: [0, 0, -1], shape: 'wave' }),
  thumb: s => arm(s, [.36, 1.0, .3], { pole: [1, .5, -.3], f: [-.6, 0, .8], b: [s > 0 ? 0 : 0, 0, 0], shape: 'thumb' }),
  chin: s => arm(s, [.06, 1.0, .27], { pole: [.6, .2, .6], f: [-.12, 1, .05], b: [1, 0, 0], shape: 'point' }),
  cheek: s => arm(s, [.31, 1.23, .2], { pole: [1, .3, .3], f: [-.22, 1, .05], b: [1, 0, 0], shape: 'open' }),
  head: s => arm(s, [.26, 1.62, .12], { pole: [1, 1.2, -.2], f: [-.6, .3, .3], b: [.2, 1, 0], shape: 'open' }),          // hand on head (oh no)
  cross: s => arm(s, [.03, .95, .33], { pole: [.8, .3, .6], f: [-1, s > 0 ? -.05 : .05, .1], b: [0, 1, 0], shape: 'fist' }), // arms crossed (pair L+R)
  shrug: s => arm(s, [.4, .9, .28], { pole: [1, .1, -.2], f: [.4, .3, 1], b: [0, -1, 0], shape: 'open' }),
  hold: s => arm(s, [.17, .95, .38], { pole: [.9, .2, -.3], f: [-.3, .2, 1], b: [s, 0, 0], shape: 'hold' }),              // holding phone/object in front
  reach: s => arm(s, [.25, 1.0, .62], { pole: [1, .3, -.3], f: [0, 0, 1], b: [0, 1, 0], shape: 'open' }),
};

// ---------- blending ----------
const lv = (a, b, k) => (a && b ? a.clone().lerp(b, k) : (k < .5 ? a : b));
const lerpArm = (a, b, k) => ({ t: lv(a.t, b.t, k), pole: lv(a.pole, b.pole, k), f: a.f && b.f ? lv(a.f, b.f, k) : (k < .5 ? a.f : b.f), b: a.b && b.b ? lv(a.b, b.b, k) : (k < .5 ? a.b : b.b), shape: k < .5 ? a.shape : b.shape, shapeB: b.shape, shapeA: a.shape, shapeK: k });
export function lerpPose(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b;
  const o = {}; for (const key of ['lean', 'twist', 'side', 'breath', 'nod', 'tilt', 'hipsPitch', 'hipsRoll', 'hipsYaw', 'headYaw']) o[key] = lerp(a[key] || 0, b[key] || 0, k);
  o.hipsOff = lv(a.hipsOff, b.hipsOff, k);
  o.arms = { L: lerpArm(a.arms.L, b.arms.L, k), R: lerpArm(a.arms.R, b.arms.R, k) };
  const ll = (x, y) => ({ t: lv(x.t, y.t, k), toe: lerp(x.toe || 0, y.toe || 0, k), world: x.world && y.world ? lv(x.world, y.world, k) : (k < .5 ? x.world : y.world), yaw: lerp(x.yaw || 0, y.yaw || 0, k) });
  o.legs = { L: ll(a.legs.L, b.legs.L), R: ll(a.legs.R, b.legs.R) };
  return o;
}
export const withArms = (p, L, R) => ({ ...p, arms: { L: L || p.arms.L, R: R || p.arms.R } });

// ---------- procedural layers ----------
// idle life: breathing, weight shift, tiny head drift (different per character via seed)
export function idle(p, t, seed = 0, energy = 1, { weightShift = true } = {}) {
  const q = { ...p, hipsOff: p.hipsOff.clone(), arms: { ...p.arms }, legs: { ...p.legs } };
  q.breath = (p.breath || 0) + Math.sin(t * 1.6 + seed) * .018 * energy;
  q.nod = (p.nod || 0) + noise1(t * .4 + seed * 3) * .035 * energy; q.tilt = (p.tilt || 0) + noise1(t * .3 + seed * 5) * .05 * energy;
  // upper body never fully still: slow torso twist + lean drift (owner review: characters looked frozen)
  q.twist = (p.twist || 0) + noise1(t * .21 + seed * 13) * .07 * energy; q.lean = (p.lean || 0) + noise1(t * .18 + seed * 17) * .03 * energy;
  q.headYaw = (p.headYaw || 0) + noise1(t * .35 + seed * 19) * .06 * energy;
  // contrapposto: weight rests on one leg (hip shifts over it, pelvis tilts, the free knee bends a little),
  // and the weight moves to the other leg every few seconds
  if (weightShift && p.legs.L.t && p.legs.R.t) {
    const w = Math.tanh(noise1(t * .22 + seed * 11) * 3);           // -1 = on right leg, +1 = on left leg
    q.hipsOff.x += w * .036 * energy; q.hipsRoll = (p.hipsRoll || 0) - w * .05 * energy; q.side = (p.side || 0) + w * .035 * energy;
    q.hipsOff.y -= Math.abs(w) * .01 * energy;
    const free = w > 0 ? 'R' : 'L', fs = free === 'L' ? 1 : -1, k = Math.abs(w);
    q.legs[free] = { ...p.legs[free], t: p.legs[free].t.clone().add(V(fs * .015 * k, 0, .035 * k)), toe: (p.legs[free].toe || 0) + .06 * k };
  } else { q.hipsOff.x += noise1(t * .25 + seed * 7) * .018 * energy; q.side = (p.side || 0) + noise1(t * .25 + seed * 7) * .03 * energy; }
  for (const k of ['L', 'R']) { const a = p.arms[k]; if (a.t) q.arms[k] = { ...a, t: a.t.clone().add(V(0, Math.sin(t * 1.6 + seed) * .006, 0)) }; }
  return q;
}
// walk cycle (fixed): per foot u in [0,1): STANCE u<.5 — foot planted, slides back under the body at exactly body
// speed (so it stays locked to the ground); SWING u>=.5 — foot lifts and travels FORWARD in an arc.
// Heel strike (toe up) at stance start, roll to flat, push-off (heel up, toe down) at stance end.
// Arms swing opposite to the legs; hips bob (high at mid-stance), sway over the stance foot; shoulders counter-rotate.
export function walkPose(base, ph, { stride = .44, bounce = .028, armSwing = 1, style = 'normal' } = {}) {
  const q = { ...base, hipsOff: base.hipsOff.clone(), arms: { ...base.arms }, legs: {} };
  const z = {};
  for (const [k, s, off] of [['L', 1, 0], ['R', -1, .5]]) {
    const u = ((ph + off) % 1 + 1) % 1; let fz, lift = 0, toe;
    if (u < .5) { const k2 = u / .5; fz = stride / 2 - stride * k2;                       // planted, moving back (ground-locked)
      toe = k2 < .15 ? -.28 * (1 - k2 / .15) : (k2 > .7 ? .45 * smooth((k2 - .7) / .3) : 0); // heel strike -> flat -> heel off
      lift = k2 > .7 ? .035 * smooth((k2 - .7) / .3) : 0; }                                // ankle rises at push-off
    else { const k2 = (u - .5) / .5, e = ease(k2); fz = -stride / 2 + stride * e;           // swing forward
      lift = .035 * (1 - k2) + Math.sin(Math.PI * k2) * .07; toe = lerp(.45, -.28, smooth(k2)); }
    z[k] = fz; q.legs[k] = { t: V(s * .115, .14 + lift, fz + .02), toe };
  }
  for (const [k, s, o] of [['L', 1, 'R'], ['R', -1, 'L']]) {             // arm follows the OPPOSITE leg
    const sw = z[o] / (stride / 2) * .17 * armSwing;
    if (!base.keepArms?.[k]) q.arms[k] = arm(s, [.35, .655 + Math.abs(sw) * .12, .03 + sw], { pole: [.9, .6, -.7], shape: 'relax' });
  }
  const c = ph * Math.PI * 2;
  q.hipsOff.y += -bounce * .5 * Math.cos(c * 2) - bounce * .3;          // lowest at double support, highest at mid-stance
  q.hipsOff.x += Math.sin(c) * .018;                                       // sway over stance foot
  q.hipsYaw = Math.sin(c) * .08; q.twist = (base.twist || 0) - Math.sin(c) * .14;   // pelvis vs shoulders counter-rotate
  q.lean = (base.lean || 0) + (style === 'sneak' ? .2 : .05); q.side = -Math.sin(c) * .025;
  return q;
}
// walk segment with ease-in/out speed; stride shrinks with speed so the walk starts and stops with feet together.
export function makeWalk(from, to, t0, t1, { stride = .44 } = {}) {
  const N = 240, d = to.clone().sub(from), L = d.length(), yaw = Math.atan2(d.x, d.z), ph = [0], pos = [0];
  // speed profile: smooth start/stop (integral normalised to L)
  const vel = k => Math.sin(Math.PI * k) ** .6; let tot = 0; const acc = [0]; for (let i = 1; i <= N; i++) { tot += vel((i - .5) / N); acc.push(tot); }
  for (let i = 1; i <= N; i++) { const s = acc[i] / tot * L; pos.push(s); const v = (s - pos[i - 1]), sl = stride * (.35 + .65 * Math.min(1, vel(i / N) * 1.4));
    ph.push(ph[i - 1] + v / (2 * sl)); }
  const at = t => { const k = clamp((t - t0) / (t1 - t0)) * N, i = Math.min(N - 1, Math.floor(k)), f = k - i;
    return { pos: from.clone().add(d.clone().multiplyScalar(lerp(pos[i], pos[i + 1], f) / L)), ph: lerp(ph[i], ph[i + 1], f),
      stride: stride * (.35 + .65 * Math.min(1, vel(k / N) * 1.4)), yaw, k: k / N }; };
  return at;
}
// turning in place with two small steps (feet are not dragged): returns {yaw, legs (world targets)}
export function turnSteps(pos, yaw0, yaw1, t0, t1, t) {
  const k = clamp((t - t0) / (t1 - t0)), yaw = lerp(yaw0, yaw1, ease(k));
  const footW = (s, y) => V(s * .125, 0, -.01).applyAxisAngle(V(0, 1, 0), y).add(pos);
  const legs = {};
  for (const [kk, s, a, b] of [['R', -1, 0, .55], ['L', 1, .45, 1]]) {       // right foot steps first, then left
    const kf = smooth((k - a) / (b - a)), w = footW(s, yaw0).lerp(footW(s, yaw1), kf);
    legs[kk] = { world: V(w.x, .14 + Math.sin(Math.PI * kf) * .06, w.z), yaw: lerp(yaw0, yaw1, kf) - yaw };
  }
  return { yaw, legs };
}
// sit pose on a seat at local height h (top of seat), feet on floor in front
export const SIT = (h = .45) => ({ ...STAND(), hipsOff: V(0, h - .68 + .23 - .02, -.04), lean: .1,
  legs: { L: leg(1, [.13, .14, .42]), R: leg(-1, [.13, .14, .42]) },
  arms: { L: arm(1, [.24, h + .1, .3], { f: [0, -.3, 1], b: [0, 1, 0] }), R: arm(-1, [.24, h + .1, .3], { f: [0, -.3, 1], b: [0, 1, 0] }) } });

// ---------- apply to a rig ----------
export function applyPose(c, p, { pos = V(0, 0, 0), yaw = 0, look = null, headYaw = 0 } = {}) {
  const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), sc = c.root.scale.x || 1, W = v => v.clone().multiplyScalar(sc).applyQuaternion(q).add(pos), D = v => v.clone().applyQuaternion(q);   // sc: taller characters (adults)
  const arms = {}; for (const k of ['L', 'R']) { const a0 = p.arms[k];
    // hands in front of the chest/belly: bring the ELBOW forward and out, so the forearm stays in front of the body
    // (otherwise it passes inside the torso and only the glove is visible — owner review)
    const sd = k === 'L' ? 1 : -1, front = smooth((a0.t.z - .16) / .12) * smooth((.36 - Math.abs(a0.t.x - sd * .05)) / .16) * smooth((1.25 - a0.t.y) / .1);
    const a = front > 0 ? { ...a0, pole: a0.pole.clone().lerp(V(sd * .55, a0.t.y - .05, .75), front) } : a0;
    const pk = a.shapeA === 'pocket' || a.shapeB === 'pocket';
    const sh = a.handState ? a.handState : (a.shapeK != null && a.shapeA !== a.shapeB && !pk ? c.lerpHand(c.HAND[a.shapeA], c.HAND[a.shapeB], smooth(a.shapeK)) : a.shape);
    arms[k] = { target: W(a.t), pole: W(a.pole), fingers: a.f ? D(a.f) : null, back: a.b && a.b.lengthSq() > 0 ? D(a.b) : null, shape: sh }; }
  const legs = {}; for (const k of ['L', 'R']) { const L = p.legs[k]; legs[k] = { target: L.world ? L.world.clone() : W(L.t), pole: W(V(k === 'L' ? .12 : -.12, .4, .7)), toe: L.toe || 0, yaw: L.yaw || 0 }; }
  c.pose({ pos, yaw, hipsOff: p.hipsOff, lean: p.lean, twist: p.twist, side: p.side, breath: p.breath, nod: p.nod, tilt: p.tilt, hipsPitch: p.hipsPitch, hipsRoll: p.hipsRoll, hipsYaw: p.hipsYaw,
    headYaw: p.headYaw || headYaw, look, arms, legs });
}
