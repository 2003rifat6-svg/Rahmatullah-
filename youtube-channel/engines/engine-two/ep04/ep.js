// Ep4 scene helpers (scene-local time). Loads the cut voice lines + the scene timeline, builds the automatic acting per
// character (idle life, beat gestures, listener nods, fidgets, body life, scripted story poses, hybrid lip-sync; thought
// lines = no lip movement), and the head-look springs. Every frame is a pure function of t.
import * as THREE from 'three';
import { setupScene } from '../scene.js';
import { STAND, idle, lerpPose, smooth, applyPose } from '../anim.js';
import { smoothPose, smoothVec } from '../motion.js';
import { makeLipSync, makeBlink, saccade } from '../lipsync.js';
import { speakerPlan, speakerAccent, listenerAccent, phraseEnds, beats, fidgets, bodyLife } from '../acting.js';
import { EXPR, mixFace } from '../rig.js';
export { EXPR };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export async function loadScene(n) {
  const LN = await (await fetch('/ep04/lines.json')).json(), TL = (await (await fetch('/ep04/timeline.json')).json())[n];
  const L = k => TL.lines[k], W = (k, word) => TL.lines[k].start + (LN[k].words.find(w => w[0].startsWith(word)) || [0, 0])[1];
  return { LN, TL, L, W, ids: Object.keys(TL.lines) };
}
export const windowed = (base, wins) => t => { let p = base(t); for (const [a, b, fn, fi = .3, fo = .3] of wins) { const k = Math.min(smooth((t - a) / fi), smooth((b - t) / fo)); if (k > 0) p = lerpPose(p, fn(t), k); } return p; };
// one character's full performance. who: cast name (lower case) ; voice: line 'who' (upper case)
export function actor(D, voice, { seed = 1, scriptWins = [], moods = {}, skipBeats = [], t0 = 0, t1 = 999, energy = 1 } = {}) {
  const mine = D.ids.filter(k => D.LN[k].who === voice), spoken = mine.filter(k => !D.LN[k].thought), other = D.ids.filter(k => D.LN[k].who !== voice && !D.LN[k].thought);
  const lip = makeLipSync(spoken.map(k => ({ start: D.L(k).start, phones: D.LN[k].phones, env: D.LN[k].env })), .02);
  const bs = spoken.flatMap(k => beats(D.LN[k].env).map(b => ({ ...b, t: b.t + D.L(k).start })));
  const plan = spoken.filter(k => !skipBeats.includes(+k)).flatMap((k, i) => speakerPlan(D.LN[k], D.L(k).start, { mood: moods[k] || 'calm', seed: seed + i, hand: i % 2 ? 'L' : 'R' }));
  const ends = other.flatMap(k => phraseEnds(D.LN[k].words).map(x => x + D.L(k).start));
  const busy = [...plan.map(([a, b]) => [a - .1, b + .1]), ...scriptWins.map(([a, b]) => [a - .2, b + .2])];
  const fid = fidgets(seed, t0, t1, { busy }), life = bodyLife(seed, t0, t1);
  const alive = fn => tt => idle(fn(tt), tt, seed, .8 * energy);
  const raw = windowed(windowed(windowed(t => idle(STAND(), t, seed, energy), fid.map(([a, b, fn, fi, fo]) => [a, b, alive(fn), fi, fo])), plan.map(([a, b, fn]) => [a, b, alive(fn), .25, .3])),
    scriptWins.map(([a, b, fn, fi, fo]) => [a, b, alive(fn), fi, fo]));
  const pose = t => { const p = raw(t), a = speakerAccent(bs, 0, t), l = listenerAccent(ends, 0, t, { strength: .9 }); p.nod = (p.nod || 0) + a.nod + l.nod; p.tilt = (p.tilt || 0) + l.tilt * .6;
    const d = life(t); p.headYaw = (p.headYaw || 0) + d.headYaw; p.lean = (p.lean || 0) + d.lean; p.nod += d.nod; p.tilt += d.tilt; p.breath = (p.breath || 0) + d.breath;
    if (d.stepZ || d.stepLift) { const Lg = p.legs[d.foot]; if (Lg && Lg.t) { p.legs = { ...p.legs, [d.foot]: { ...Lg, t: Lg.t.clone().add(V(0, d.stepLift, d.stepZ)) } }; p.hipsOff = p.hipsOff.clone().add(V(0, 0, d.hipZ)); } }
    return p; };
  return { lip, bs, ends, pose, blink: makeBlink(seed + 3), brow: t => speakerAccent(bs, 0, t).brow, sac: t => saccade(t, seed + 5) };
}
export const exprTrack = (track, t, dur = .35) => { let cur = track[0][1]; for (let i = 1; i < track.length; i++) { const [ti, e] = track[i]; if (t >= ti) { const k = Math.min(1, (t - ti) / dur); cur = mixFace(cur, e, k * k * (3 - 2 * k)); } } return cur; };
export const browUp = (e, d) => ({ ...e, brow: e.brow.map(([a, b, c]) => [a + d, b + d * .7, c]) });
// smoothed head-look target: pure fn of t -> spring
export const lookTrack = fn => smoothVec(fn, 1.7, .9);
// apply everything for one cast member in one frame
export function perform(rig, A, t, { pos, yaw, look, gaze, expr, mouthOverride, poseFn }) {
  // springs (overlap, arcs, settle) on every upper-body channel: without them gestures snap between windows
  const key = poseFn ? 'sm2' : 'sm'; if (!A[key]) A[key] = smoothPose(rig, poseFn || A.pose);
  applyPose(rig, A[key](t), { pos, yaw, look });
  const s = A.sac(t), g = rig.gazeAt(gaze); const m = mouthOverride ? mouthOverride(A.lip(t)) : A.lip(t);
  rig.setFace({ expr: browUp(expr, A.brow(t)), mouth: m, blink: A.blink(t), gaze: [g[0] + s[0] * .35, g[1] + s[1] * .35] });
}
export { setupScene, V };
