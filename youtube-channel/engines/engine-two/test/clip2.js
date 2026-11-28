// Engine Two test clip 2 — same scene as clip 1 with Step A motion: fixed walk (ground-locked feet, heel-toe, opposite arm swing),
// turning with steps, springs/overlap on the upper body, weight shift, eyes-lead-head, audio-driven laugh, hand/sleeve fix.
import { studio } from '../studio.js';
import { makeRig, EXPR, mixFace } from '../rig.js';
import { STAND, G, lerpPose, withArms, idle, walkPose, makeWalk, turnSteps, applyPose, ease, smooth, clamp } from '../anim.js';
import { makeLipSync, makeBlink, saccade } from '../lipsync.js';
import { smoothPose, smoothVec, springTrack, envelopeAt } from '../motion.js';
const { THREE, scene, composer, look, renderer } = studio(); const V = (x, y, z) => new THREE.Vector3(x, y, z);
const LINES = await (await fetch('/test/lines.json')).json();
const JS = 4.6, NS = 9.6; window.DUR = 17;
const nev = makeRig({ hoodie: '#D2512E' }), jake = makeRig({ hoodie: '#3fae6a', shoe: '#3fae6a', iris: '#2a3a20', curl: false });
scene.add(nev.root, jake.root);
{ const cap = new THREE.Group(); jake.head.add(cap); const m = new THREE.MeshPhysicalMaterial({ color: '#1f6b3f', roughness: .7, sheen: .4 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.392, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2.6), m); dome.castShadow = true; cap.add(dome);
  const brim = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); brim.scale.set(.2, .03, .2); brim.position.set(0, .24, .27); brim.rotation.x = .38; brim.castShadow = true; cap.add(brim);
  const btn = new THREE.Mesh(new THREE.SphereGeometry(.025, 12, 8), m); btn.position.y = .392; cap.add(btn); }
const lipN = makeLipSync([{ start: NS, phones: LINES[34].phones }]), lipJ = makeLipSync([{ start: JS, phones: LINES[17].phones }]);
const blinkN = makeBlink(3), blinkJ = makeBlink(8);
const exprAt = (track, t) => { let cur = track[0][1]; for (let i = 1; i < track.length; i++) { const [ti, e] = track[i]; if (t >= ti) cur = mixFace(cur, e, smooth((t - ti) / .35)); } return cur; };
const gestAt = (base, track, t) => { let p = base; for (const [a, b, fn] of track) { const k = Math.min(smooth((t - a) / .3), smooth((b - t) / .3)); if (k > 0) p = lerpPose(p, fn(t), k); } return p; };
const JP = V(.85, 0, 0), JYAW = -.75, NP = V(-.72, 0, 0), NYAW = .62;
// laugh intensity from the REAL audio: loudness inside the laugh part of Jake's line, smoothed
const laugh = springTrack(t => { const r = t - JS; return [r > 2.45 && r < 4.6 ? Math.min(1, envelopeAt(LINES[17].env, JS, t) * 2.2) : 0]; }, 3, .9);

// ---------- Nev ----------
const walk = makeWalk(V(-2.6, 0, 0), NP, .3, 3.7, { stride: .42 });
function nevPlace(t) { if (t < 3.7) { const w = walk(t); return { pos: w.pos, yaw: Math.PI / 2 }; }
  const ts = turnSteps(NP, Math.PI / 2, NYAW, 3.7, 4.5, t); return { pos: NP.clone(), yaw: ts.yaw, legs: t < 4.5 ? ts.legs : null }; }
const nevRaw = t => {
  let p;
  if (t < 3.7) { const w = walk(t); p = w.k > 0 && w.k < 1 ? walkPose(STAND(), w.ph, { stride: w.stride }) : STAND();
    const b = smooth((t - 3.45) / .25); if (b > 0) p = { ...lerpPose(p, STAND(), b), legs: p.legs }; }
  else p = STAND();
  if (t >= 3.7) p = idle(p, t, 1, t > NS ? 1.1 : .8, { weightShift: t > 4.6 });
  p = gestAt(p, [
    [JS + .3, JS + 4.6, () => withArms(STAND(), G.pocket(1), G.pocket(-1))],
    [NS - .15, NS + .75, () => withArms(STAND(), null, G.wave(-1))],
    [NS + 1.1, NS + 2.45, () => withArms(STAND(), null, G.pointSelf(-1))],
    [NS + 3.0, NS + 4.05, () => withArms(STAND(), G.talkLow(1), G.talkLow(-1))],
    [NS + 4.5, NS + 6.4, () => ({ ...withArms(STAND(), G.shrug(1), G.shrug(-1)), tilt: .12 })],
    [NS + 6.6, 17.5, () => withArms(STAND(), G.hip(1), G.hip(-1))],
  ], t);
  const r = t - NS;
  if (r > -.05 && r < .75) p.arms.R = { ...p.arms.R, t: p.arms.R.t.clone().add(V(Math.sin(t * 13) * .06, 0, 0)) };
  if (r > 0 && r < 6.1) p.nod = (p.nod || 0) + envelopeAt(LINES[34].env, NS, t) * .05; // head beats on loud syllables
  return p;
};
const nevPose = smoothPose(nev, nevRaw);
const nevLook = smoothVec(t => t < 3.5 ? V(3, 1.5, 0) : V(.85, 1.55, 0), 2.2, .85);

// ---------- Jake ----------
const jakeRaw = t => {
  let p = idle(STAND(), t, 5, 1); const r = t - JS;
  p = gestAt(p, [
    [JS - .1, JS + .95, () => withArms(STAND(), G.talkLow(1), G.talkLow(-1))],
    [JS + 1.0, JS + 2.45, () => ({ ...withArms(STAND(), G.talkHigh(1), G.talkHigh(-1)), lean: -.06 })],
    [JS + 2.5, JS + 4.55, () => ({ ...withArms(STAND(), G.hold(1), G.hold(-1)), lean: -.08 })],
    [NS + 1.6, NS + 6.2, () => withArms(STAND(), G.cross(1), G.chin(-1))],
    [NS + 6.5, 17.5, () => withArms(STAND(), null, G.thumb(-1))],
  ], t);
  const L = laugh(t)[0];
  if (L > .01) { p.nod = (p.nod || 0) - .1 * L + Math.abs(Math.sin(t * 15)) * .09 * L; p.hipsOff = p.hipsOff.clone().add(V(0, Math.abs(Math.sin(t * 15)) * .014 * L, 0)); p.lean = (p.lean || 0) - .06 * L; }
  if (r > 0 && r < 2.5) p.nod = (p.nod || 0) + envelopeAt(LINES[17].env, JS, t) * .06;
  if (t > NS + 1.5 && t < NS + 6.2) p.tilt = (p.tilt || 0) + .15 * smooth((t - NS - 1.5) / .5) * smooth((NS + 6.2 - t) / .4);
  return p;
};
const jakePose = smoothPose(jake, jakeRaw);
const jakeLook = smoothVec(t => t < 3.2 ? V(0, 1.4, 6) : (t < 3.7 ? nevPlace(t).pos.clone().add(V(0, 1.55, 0)) : V(-.72, 1.55, 0)), 2.2, .85);

function frameNev(t) {
  const pl = nevPlace(t); let p = nevPose(t); if (pl.legs) p = { ...p, legs: pl.legs };
  const lookT = nevLook(t); applyPose(nev, p, { pos: pl.pos, yaw: pl.yaw, look: lookT });
  const ex = exprAt([[0, EXPR.neutral], [3.8, EXPR.happy], [NS + 4.4, EXPR.smug], [NS + 6.5, EXPR.happy]], t);
  const eyeT = t < 3.5 ? V(3, 1.5, 0) : jake.headCenter(); const g = nev.gazeAt(eyeT), sc = saccade(t, 2);
  nev.setFace({ expr: ex, mouth: lipN(t), blink: blinkN(t, [3.7, NS + 2.5]), gaze: [g[0] + sc[0] * .5, g[1] + sc[1] * .5] });
}
function frameJake(t) {
  applyPose(jake, jakePose(t), { pos: JP, yaw: JYAW, look: jakeLook(t) });
  const think = t > NS + 1.6 && t < NS + 6.2;
  const ex = exprAt([[0, EXPR.happy], [NS + 1.6, EXPR.think], [NS + 6.3, EXPR.happy]], t);
  const lm = lipJ(t), L = laugh(t)[0]; if (L > .02) { lm.h = Math.max(lm.h, (.35 + Math.abs(Math.sin(t * 15)) * .5) * L); lm.w = Math.max(lm.w, 1.05); }
  const g = think ? [.5, .45] : jake.gazeAt(nev.headCenter()), sc = saccade(t, 9);
  jake.setFace({ expr: ex, mouth: lm, blink: blinkJ(t, [JS + 2.48]), gaze: [g[0] + sc[0] * .5, g[1] + sc[1] * .5] });
}
function camera(t) {
  if (t < 4.5) { const k = ease(t / 4.5); look(V(-1.6 + 1.5 * k, 1.25, 5.4), V(-1.2 + 1.2 * k, 1.0, 0), 32); }
  else if (t < 9.25) { const k = ease((t - 4.5) / 4.75); look(V(-2.15 + .1 * k, 1.75, 2.45 - .1 * k), V(.75, 1.3, 0), 28); }   // over Nev's shoulder (small, soft foreground)
  else if (t < 14.2) { const k = ease((t - 9.25) / 4.95); look(V(2.05 - .1 * k, 1.68, 2.75 - .15 * k), V(-.6, 1.2, 0), 28); }
  else { const k = ease((t - 14.2) / 2.8); look(V(.05, 1.2, 4.6 - .3 * k), V(.05, 1.0, 0), 32); }
}
window.frame = (t, q = .92) => { frameNev(t); frameJake(t); camera(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', q); };
window.shot = v => window.frame(+v);
window.ready = true;
window.dbg = t => { const r = jakeRaw(t), s = jakePose(t); return JSON.stringify({ raw: r.arms.R.t, rawShape: r.arms.R.shape, sm: s.arms.R.t, smShape: s.arms.R.shape, hs: s.arms.R.handState && s.arms.R.handState.c[0] }); };
window.side = t => { frameNev(t); frameJake(t); look(V(-1.6, .55, 3.2), V(-1.6, .45, 0), 40); composer.render(); return renderer.domElement.toDataURL('image/jpeg', .85); };
window.nev = nev; window.jake = jake;
window.walk = walk;
