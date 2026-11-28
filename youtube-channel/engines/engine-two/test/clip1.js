// Engine Two test clip 1 (~17 s): walk-in, turn, two-character dialogue with real lip-sync, gestures, reactions, camera cuts.
import { studio } from '../studio.js';
import { makeRig, EXPR, mixFace } from '../rig.js';
import { STAND, G, lerpPose, withArms, idle, walkPose, applyPose, ease, smooth, clamp } from '../anim.js';
import { makeLipSync, makeBlink, saccade } from '../lipsync.js';
const { THREE, scene, composer, look, renderer } = studio(); const V = (x, y, z) => new THREE.Vector3(x, y, z);
const LINES = await (await fetch('/test/lines.json')).json();
const JS = 4.6, NS = 9.6; window.DUR = 17;
const nev = makeRig({ hoodie: '#D2512E' }), jake = makeRig({ hoodie: '#3fae6a', shoe: '#3fae6a', iris: '#2a3a20', curl: false });
scene.add(nev.root, jake.root);
// a cap for Jake (identity)
{ const cap = new THREE.Group(); jake.head.add(cap); const m = new THREE.MeshPhysicalMaterial({ color: '#1f6b3f', roughness: .7, sheen: .4 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.392, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2.6), m); dome.castShadow = true; cap.add(dome);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .02, 32, 1, false, -Math.PI / 2 - .9, 1.8), m); brim.position.set(0, .2, .2); brim.scale.z = 1.5; brim.rotation.x = .12; cap.add(brim); }
const lipN = makeLipSync([{ start: NS, phones: LINES[34].phones }]), lipJ = makeLipSync([{ start: JS, phones: LINES[17].phones }]);
const blinkN = makeBlink(3), blinkJ = makeBlink(8);
const rel = (t, s) => t - s;
// expression track: [[time, EXPR]] -> blended with 0.35 s transitions
const exprAt = (track, t) => { let cur = track[0][1]; for (let i = 1; i < track.length; i++) { const [ti, e] = track[i]; if (t >= ti) cur = mixFace(cur, e, smooth((t - ti) / .35)); } return cur; };
// gesture track: [[t0, t1, poseFn(t)]] blended in/out over 0.35 s on top of base
const gestAt = (base, track, t) => { let p = base; for (const [a, b, fn] of track) { const k = Math.min(smooth((t - a) / .35), smooth((b - t) / .35)); if (k > 0) p = lerpPose(p, fn(t), k); } return p; };

const JP = V(.85, 0, 0), JYAW = -.75;
function frameNev(t) {
  let pos, yaw, p;
  const x0 = -2.6, x1 = -.72, w0 = .3, w1 = 3.6;
  if (t < w1) { const k = clamp((t - w0) / (w1 - w0)), x = x0 + (x1 - x0) * k; pos = V(x, 0, 0); yaw = Math.PI / 2;
    const ph = (x - x0) / (2 * .42); p = walkPose(STAND(), ph, { stride: .42 }); if (t < w0) p = STAND(); if (k >= 1) p = STAND();
    const blendOut = smooth((t - (w1 - .35)) / .35); if (blendOut > 0) p = lerpPose(p, STAND(), blendOut); }
  else { pos = V(x1, 0, 0); yaw = Math.PI / 2 + (.62 - Math.PI / 2) * ease((t - w1) / .7); p = STAND(); }
  p = idle(p, t, 1, t > NS ? 1.2 : .8);
  const r = rel(t, NS);
  p = gestAt(p, [
    [JS + .3, JS + 4.4, () => withArms(STAND(), G.pocket(1), G.pocket(-1))],                         // listening, hands in pocket
    [NS - .1, NS + .7, () => withArms(STAND(), null, G.wave(-1))],                                    // "Hola" wave
    [NS + 1.1, NS + 2.4, () => withArms(STAND(), null, G.pointSelf(-1))],                              // "me llamo Nev"
    [NS + 3.0, NS + 4.0, tt => withArms(STAND(), G.talkLow(1), G.talkLow(-1))],                       // "son las..."
    [NS + 4.5, NS + 6.4, () => ({ ...withArms(STAND(), G.shrug(1), G.shrug(-1)), tilt: .12 })],       // "six fifty-nine" shrug
    [NS + 6.6, 17.5, () => withArms(STAND(), G.hip(1), G.hip(-1))],
  ], t);
  if (r > -.1 && r < .7) p.arms.R = { ...p.arms.R, t: p.arms.R.t.clone().add(V(Math.sin(t * 14) * .05, 0, 0)) }; // wave motion
  if (r > 0 && r < 6.2) p.nod = (p.nod || 0) + Math.sin(t * 7) * .025; // speech head beat
  const lookAt = t < 3.4 ? V(3, 1.5, 0) : jake.headCenter();
  applyPose(nev, p, { pos, yaw, look: lookAt });
  const ex = exprAt([[0, EXPR.neutral], [3.8, EXPR.happy], [JS + 2.6, EXPR.happy], [NS - .2, EXPR.happy], [NS + 4.4, EXPR.smug], [NS + 6.5, EXPR.happy]], t);
  const sc = saccade(t, 2); nev.setFace({ expr: ex, mouth: lipN(t), blink: blinkN(t), gaze: [sc[0], sc[1]] });
}
function frameJake(t) {
  let p = STAND(); const r = rel(t, JS);
  p = idle(p, t, 5, 1);
  p = gestAt(p, [
    [JS - .1, JS + .9, () => withArms(STAND(), G.talkLow(1), G.talkLow(-1))],                       // "okay, okay"
    [JS + 1.0, JS + 2.5, () => ({ ...withArms(STAND(), G.talkHigh(1), G.talkHigh(-1)), lean: -.06 })], // "best day of my life!"
    [JS + 2.6, JS + 4.6, () => ({ ...withArms(STAND(), G.hold(1), G.hold(-1)), lean: -.12 })],       // laughing, hands to belly
    [NS + 1.6, NS + 6.2, () => withArms(STAND(), G.cross(1), G.chin(-1))],                            // confused: hand to chin
    [NS + 6.5, 17.5, () => withArms(STAND(), null, G.thumb(-1))],                                     // thumbs up
  ], t);
  if (r > 2.6 && r < 4.6) { p.nod = (p.nod || 0) - .12 + Math.abs(Math.sin(t * 16)) * .1; p.hipsOff = p.hipsOff.clone().add(V(0, Math.abs(Math.sin(t * 16)) * .015, 0)); }
  if (r > 0 && r < 2.6) p.nod = (p.nod || 0) + Math.sin(t * 8) * .035;
  if (t > NS && t < NS + 6.2) p.tilt = (p.tilt || 0) + .15 * smooth((t - NS - 1.5) / .5);
  applyPose(jake, p, { pos: JP, yaw: JYAW, look: t < 3.2 ? V(0, 1.4, 6) : nev.headCenter() });
  const ex = exprAt([[0, EXPR.happy], [JS, EXPR.happy], [NS + 1.6, EXPR.think], [NS + 6.5, EXPR.happy]], t);
  const lm = lipJ(t); if (r > 2.6 && r < 4.6) lm.h = Math.max(lm.h, .55 + Math.abs(Math.sin(t * 16)) * .35); // laugh mouth
  const sc = saccade(t, 9); jake.setFace({ expr: ex, mouth: lm, blink: blinkJ(t), gaze: [sc[0] + (t > NS + 1.6 && t < NS + 6.2 ? .5 : 0), sc[1] + (t > NS + 1.6 && t < NS + 6.2 ? .4 : 0)] });
}
function camera(t) {
  if (t < 4.3) { const k = ease(t / 4.3); look(V(-1.6 + 1.5 * k, 1.25, 5.4), V(-1.2 + 1.2 * k, 1.0, 0), 32); }
  else if (t < 9.25) { const k = ease((t - 4.3) / 5); look(V(-1.75 + .1 * k, 1.72, 1.75 - .1 * k), V(.85, 1.38, 0), 30); }       // over Nev's shoulder onto Jake
  else if (t < 14.2) { const k = ease((t - 9.25) / 5); look(V(1.75 - .1 * k, 1.65, 2.1 - .15 * k), V(-.72, 1.25, 0), 30); }   // onto Nev, Jake's side
  else { const k = ease((t - 14.2) / 2.8); look(V(.05, 1.2, 4.6 - .3 * k), V(.05, 1.0, 0), 32); }                               // two-shot
}
window.frame = (t, q = .92) => { frameNev(t); frameJake(t); camera(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', q); };
window.shot = v => window.frame(+v);
window.ready = true;
