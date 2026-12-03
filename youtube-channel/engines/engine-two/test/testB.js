// TEST B — hands & fingers. Finger joints are driven by a real THREE.AnimationMixer clip (QuaternionKeyframeTracks,
// slerp interpolation): open -> fist -> count 1..5 one finger at a time -> point -> open. Then talking gestures (springs).
import { setup, EXPR } from './common.js';
import { STAND, G, withArms, idle, applyPose, lerpPose, smooth, ease } from '../anim.js';
import { smoothPose } from '../motion.js';
import { makeBlink } from '../lipsync.js';
const S = setup({ jake: false }); const { THREE, V, nev } = S; window.DUR = 9;
const P = V(0, 0, -.6), blink = makeBlink(5);
// ---- finger clip: keyframes per joint (curl angles) ----
const OPEN = [[.06, .04], [.04, .03], [.06, .04], [.08, .05]], FIST = [[1.6, 1.7], [1.6, 1.7], [1.6, 1.7], [1.6, 1.7]];
const keys = [ // [time, finger curls (index..pinky), thumb [rx, rz, tip]]
  [0, OPEN, [-.15, -.8, 0]], [.7, OPEN, [-.15, -.8, 0]], [1.3, FIST, [-1.35, .05, -.55]],
  [1.9, [OPEN[0], FIST[1], FIST[2], FIST[3]], [-1.35, .05, -.55]],                                      // 1 (index)
  [2.5, [OPEN[0], OPEN[1], FIST[2], FIST[3]], [-1.35, .05, -.55]],                                      // 2
  [3.1, [OPEN[0], OPEN[1], OPEN[2], FIST[3]], [-1.35, .05, -.55]],                                      // 3
  [3.7, [OPEN[0], OPEN[1], OPEN[2], OPEN[3]], [-1.35, .05, -.55]],                                      // 4
  [4.3, OPEN, [-.15, -.85, 0]],                                                                        // 5 (thumb out)
  [5.0, [OPEN[0], FIST[1], FIST[2], FIST[3]], [-1.35, .05, -.55]],                                      // point
  [5.6, OPEN, [-.15, -.8, 0]]];
const q = (x, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, 0, z)).toArray();
const tracks = [];
for (let f = 0; f < 4; f++) for (let j = 0; j < 2; j++) tracks.push(new THREE.QuaternionKeyframeTrack(`R_f${f}_${j + 1}.quaternion`, keys.map(k => k[0]), keys.flatMap(k => q(-k[1][f][j]))));
tracks.push(new THREE.QuaternionKeyframeTrack('R_t1.quaternion', keys.map(k => k[0]), keys.flatMap(k => q(k[2][0], k[2][1]))));
tracks.push(new THREE.QuaternionKeyframeTrack('R_t2.quaternion', keys.map(k => k[0]), keys.flatMap(k => q(k[2][2]))));
const clip = new THREE.AnimationClip('count', 5.6, tracks), mixer = new THREE.AnimationMixer(nev.root), action = mixer.clipAction(clip); action.setLoop(THREE.LoopOnce); action.clampWhenFinished = true; action.play();
// ---- body: hand held up in front of the chest, palm to camera; then talking gestures ----
const HOLD = () => withArms(STAND(), null, { ...G.wave(-1), t: V(-.3, .98, .4), pole: V(-.9, .5, -.4), f: V(.1, 1, .05), b: V(0, 0, -1) });
const raw = t => { let p = idle(STAND(), t, 3, .6, { weightShift: false });
  const k = Math.min(smooth((t - .1) / .4), smooth((6.2 - t) / .4)); if (k > 0) p = lerpPose(p, HOLD(), k);
  for (const [a, b, fn] of [[6.4, 7.3, () => withArms(STAND(), G.talkLow(1), G.talkLow(-1))], [7.3, 8.1, () => withArms(STAND(), G.talkHigh(1), G.shrug(-1))], [8.1, 9, () => withArms(STAND(), G.talkLow(1), G.point(-1))]]) {
    const kk = Math.min(smooth((t - a) / .3), smooth((b - t) / .3)); if (kk > 0) p = lerpPose(p, fn(), kk); }
  return p; };
const pose = smoothPose(nev, raw);
window.frame = (t, qq) => {
  applyPose(nev, pose(t), { pos: P, yaw: 0, look: t < 6.2 ? nev.B.handR.getWorldPosition(new THREE.Vector3()) : V(0, 1.5, 4) });
  // the mixer only writes a joint when its value changed since its last write; the pose layer rewrites fingers every
  // frame, so re-activate the action each frame -> the mixer always writes the clip's value (it is the authority here)
  if (t < 6.2) { action.stop(); action.play(); mixer.setTime(Math.min(t, 5.6)); nev.root.updateMatrixWorld(true); }
  nev.setFace({ expr: t < 6.2 ? EXPR.think : EXPR.happy, blink: blink(t), gaze: t < 6.2 ? [-.5, -.2] : [0, 0] });
  if (t < 6.2) { const h = nev.B.handR.getWorldPosition(new THREE.Vector3()); S.look(V(h.x - .08, h.y + .02, h.z + .62), V(h.x, h.y + .09, h.z), 30); } // hand close-up
  else { const k = ease((t - 6.2) / .8); S.look(V(.1, 1.3, 2.0 + .4 * k), V(0, 1.05, -.6), 32); }
  return S.render(qq); };
window.shot = v => window.frame(+v); window.ready = true;
