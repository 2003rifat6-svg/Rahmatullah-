// Ep5 scene helpers (copied from Ep4) (scene-local time). Loads the cut voice lines + the scene timeline, builds the automatic acting per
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
  const LN = await (await fetch('/ep06/lines.json')).json(), TL = (await (await fetch('/ep06/timeline.json')).json())[n];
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
  // listeners are never statues: while someone else speaks, extra gentle glances / leans / tilts / breaths (Ep4 correction)
  const listenWin = other.map(k => [D.L(k).speechStart, D.L(k).speechEnd]), life2 = bodyLife(seed + 17, t0, t1), life3 = bodyLife(seed + 41, t0, t1);
  const listening = t => !(typeof window !== 'undefined' && window.NOLISTEN) && listenWin.some(([a, b]) => t > a + .5 && t < b);
  const alive = fn => tt => idle(fn(tt), tt, seed, .8 * energy);
  const raw = windowed(windowed(windowed(t => idle(STAND(), t, seed, energy), fid.map(([a, b, fn, fi, fo]) => [a, b, alive(fn), fi, fo])), plan.map(([a, b, fn]) => [a, b, alive(fn), .25, .3])),
    scriptWins.map(([a, b, fn, fi, fo]) => [a, b, alive(fn), fi, fo]));
  const pose = t => { const p = raw(t), a = speakerAccent(bs, 0, t), l = listenerAccent(ends, 0, t, { strength: .9 }); p.nod = (p.nod || 0) + a.nod + l.nod; p.tilt = (p.tilt || 0) + l.tilt * .6;
    const d = life(t); p.headYaw = (p.headYaw || 0) + d.headYaw; p.lean = (p.lean || 0) + d.lean; p.nod += d.nod; p.tilt += d.tilt; p.breath = (p.breath || 0) + d.breath;
    if (d.stepZ || d.stepLift) { const Lg = p.legs[d.foot]; if (Lg && Lg.t) { p.legs = { ...p.legs, [d.foot]: { ...Lg, t: Lg.t.clone().add(V(0, d.stepLift, d.stepZ)) } }; p.hipsOff = p.hipsOff.clone().add(V(0, 0, d.hipZ)); } }
    if (listening(t)) { const e = life2(t), f = life3(t); p.headYaw += (e.headYaw + f.headYaw) * 1.1; p.lean += (e.lean + f.lean) * 1.5; p.tilt += (e.tilt + f.tilt) * 1.4; p.nod += (e.nod + f.nod) * 1.5; p.breath += e.breath + f.breath; }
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
// how much the speaker's face points at the camera (1 = straight at it, < .45 = mouth hard to see)
export const faceDot = (rig, cam) => { const q = new THREE.Quaternion(); rig.head.getWorldQuaternion(q); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(q), d = cam.position.clone().sub(rig.headCenter()).normalize(); return +f.dot(d).toFixed(2); };

// per-line audit: at the middle of every spoken line, is the speaker in frame, big enough, facing the camera and not covered by another head?
export function auditLines(D, C, camera, frame) {
  const KEY = { NEV: 'nev', JAKE: 'jake', REX: 'rex', MIA: 'mia', BROCK: 'brock', DASH: 'dash', MOM: 'mom', BO: 'bo', LANE: 'judge', MARSHAL: 'marshal' }, out = [];
  for (const k of D.ids) { const e = D.LN[k]; if (e.thought) continue; const rig = C[KEY[e.who]]; if (!rig) { out.push({ line: +k, who: e.who, note: 'no rig' }); continue; }
    const t = (D.TL.lines[k].speechStart + D.TL.lines[k].speechEnd) / 2; frame(t, .2); camera.updateMatrixWorld();
    const h = rig.headCenter(), c = h.clone().project(camera), top = h.clone().add(V(0, rig.R, 0)).project(camera), bot = h.clone().add(V(0, -rig.R, 0)).project(camera);
    let occl = 0, n = 0; const ray = new THREE.Ray();
    for (const [nm, o] of Object.entries(C)) { if (o === rig || !o.headCenter) continue; const hb = o.headCenter(), s = new THREE.Sphere(hb, o.R);
      for (let i = 0; i < 5; i++) { const p = h.clone().add(V(((i % 3) - 1) * rig.R * .5, (i > 2 ? -1 : 0) * rig.R * .5, 0)); ray.origin.copy(camera.position); ray.direction.copy(p.clone().sub(camera.position).normalize());
        const hit = ray.intersectSphere(s, new THREE.Vector3()); if (hit && hit.distanceTo(camera.position) < p.distanceTo(camera.position) - rig.R * .6) occl++; if (i === 0) n++; } }
    const hh = +(Math.abs(top.y - bot.y) / 2).toFixed(2), fd = faceDot(rig, camera), inF = Math.abs(c.x) < .85 && c.y > -.9 && c.y < .85 && c.z < 1;
    const flags = []; if (!inF) flags.push('OUT_OF_FRAME'); if (hh < .13) flags.push('TOO_SMALL'); if (hh > .72) flags.push('TOO_BIG'); if (fd < .45) flags.push('FACE_AWAY'); if (occl > 0) flags.push('BLOCKED');
    out.push({ line: +k, who: e.who, t: +t.toFixed(1), x: +c.x.toFixed(2), y: +c.y.toFixed(2), headH: hh, fd, flags: flags.join(',') || 'ok' }); }
  return out;
}

// night-scene face readability (Ep4 correction): a soft cool fill that follows the camera (faces + eyes stay readable) and a warm rim
// from behind-above (separates heads from the dark wall). Pure function of the camera, so every frame stays deterministic.
export function nightFace(S, { fill = .3, rim = .38 } = {}) {
  const scene = S.scene || S.st.scene, f = new THREE.DirectionalLight('#a9b8ff', fill), r = new THREE.DirectionalLight('#ffb98a', rim);
  scene.add(f, f.target, r, r.target); const orig = S.look;
  S.look = (pos, tgt, fov) => { orig(pos, tgt, fov); const cam = S.st.camera, fwd = cam.getWorldDirection(new THREE.Vector3()), up = V(0, 1, 0), right = new THREE.Vector3().crossVectors(fwd, up).normalize();
    f.position.copy(cam.position).addScaledVector(up, 1.2).addScaledVector(right, -.8); f.target.position.copy(cam.position).addScaledVector(fwd, 3);
    r.position.copy(cam.position).addScaledVector(fwd, 9).addScaledVector(up, 3.5).addScaledVector(right, 1.5); r.target.position.copy(cam.position).addScaledVector(fwd, 2); };
}

// keep close-ups clean: crowd extras that sit very near the lens, or between the lens and the subject, are hidden for that frame
// (camera culling). Pure function of the camera.
export function clearView(S, crowds, { near = 3.2, line = .6 } = {}) {
  const orig = S.look, hp = new THREE.Vector3(), tmp = new THREE.Vector3();
  S.look = (pos, tgt, fov) => { orig(pos, tgt, fov); const seg = new THREE.Line3(pos.clone(), tgt.clone()), close = pos.distanceTo(tgt) < 7, dT = pos.distanceTo(tgt);
    for (const c of crowds) for (const a of c.agents) { const x = a.x; x.root.visible = true; x.head.getWorldPosition(hp); const d = pos.distanceTo(hp);
      seg.closestPointToPoint(hp, true, tmp); const onLine = close && tmp.distanceTo(hp) < line && pos.distanceTo(tmp) < dT - .35;
      if ((close && d < near) || onLine) { x.root.visible = false; x.blob.visible = false; } } };
}
export { setupScene, V };

// ---------------- Ep5: bikes, racers, hand props ----------------
import { makeBike, ridePose, rideAlong, rideTrack, straddlePose, BIKE } from '../bike.js';
import { ACC } from '../cast.js';
export { makeBike, ridePose, rideAlong, rideTrack, straddlePose, BIKE };
export const BIKECOL = { nev: '#6f8fa8', jake: '#e0b030', mia: '#8a5cc9', rex: '#d62d2d', brock: '#2b2b33', dash: '#2f8f8a', zoe: '#e86aa0', leo: '#4f7fd6', sam: '#6aa84f', kai: '#f28a24', ruby: '#c9402e' };
export const HELMET = { nev: '#f2d24a', jake: '#3fae6a', mia: '#f2f2f2', rex: '#1b1b22', brock: '#7a2e2e', dash: '#2f8f8a', zoe: '#ffffff', leo: '#d64545', sam: '#2f6fd6', kai: '#2b2b33', ruby: '#f2d24a' };
export function giveBikes(scene, C, names, { helmets = true } = {}) {
  const B = {}; for (const n of names) { B[n] = makeBike({ frame: BIKECOL[n] || '#888', old: n === 'nev' }); scene.add(B[n].root); if (helmets) ACC.helmet(C[n].head, HELMET[n] || '#ddd'); } return B;
}
// a face + lip-sync on a riding character (no body acting: the bike pose drives the body)
export function performRide(rig, bike, A, t, { pos, yaw, dist, speed = 4, crankA = null, pitch = 0, roll = 0, look, gaze, expr, lean = 0, stand = 0, effort = 1, oneHand = null }) {
  rideAlong(rig, bike, { pos, yaw, dist, speed, crankA, pitch, roll, look, lean, stand, effort, oneHand });
  const s = A ? A.sac(t) : [0, 0], g = rig.gazeAt(gaze || look);
  rig.setFace({ expr: A ? browUp(expr, A.brow(t)) : expr, mouth: A ? A.lip(t) : undefined, blink: A ? A.blink(t) : 0, gaze: [g[0] + s[0] * .35, g[1] + s[1] * .35] });
}
// rider on a road: track = rideTrack(...) ; lane metres ; returns the frame state
export const onRoad = (road, tr, t, lane = 0, extra = {}) => { const r = tr(t), q = road.at(r.s, lane); return { pos: q.p, yaw: q.yaw, dist: r.s, speed: r.v, crankA: r.crank, pitch: q.pitch, roll: Math.max(-.18, Math.min(.18, -q.curv * r.v * r.v / 9.8 * .6)), ...extra }; };
// attach a small prop to a hand bone (k 'L'|'R'); returns the object
export function inHand(rig, k, obj, { pos = V(0, -.08, .04), rot = [0, 0, 0] } = {}) { obj.position.copy(pos); obj.rotation.set(...rot); rig.B['hand' + k].add(obj); obj.traverse(o => { if (o.isMesh) o.castShadow = true; }); return obj; }
const PM = (c, r = .5, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
export const PROPS = {
  megaphone: () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(.13, .05, .32, 20, 1, true), PM('#f2f2f2', .4, { side: THREE.DoubleSide })); c.rotation.x = Math.PI / 2; c.position.z = .2; g.add(c);
    const r = new THREE.Mesh(new THREE.TorusGeometry(.13, .012, 8, 24), PM('#d64545')); r.position.z = .36; g.add(r); const h = new THREE.Mesh(new THREE.BoxGeometry(.04, .1, .05), PM('#2b2b33')); h.position.set(0, -.06, .06); g.add(h); return g; },
  stopwatch: () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .025, 24), PM('#2f6fd6', .4)); b.rotation.x = Math.PI / 2; g.add(b);
    const f = new THREE.Mesh(new THREE.CircleGeometry(.048, 24), PM('#f6f2ea', .3)); f.position.z = .014; g.add(f); const k = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .03, 10), PM('#c9ced6', .3)); k.position.y = .07; g.add(k); return g; },
  sign: (text = 'GO NEV!') => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff6d6'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#d64545'; x.lineWidth = 14; x.strokeRect(7, 7, 498, 242); x.fillStyle = '#d64545'; x.font = 'bold 120px sans-serif'; x.textAlign = 'center'; x.fillText(text, 256, 170);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.BoxGeometry(.8, .4, .015), [PM('#c9a36a'), PM('#c9a36a'), PM('#c9a36a'), PM('#c9a36a'), new THREE.MeshStandardMaterial({ map: t }), PM('#c9a36a')]); g.add(p); return g; },
  sandwich: () => { const g = new THREE.Group(); for (const [y, c] of [[0, '#e8c98a'], [.022, '#6aa84f'], [.038, '#d64545'], [.058, '#e8c98a']]) { const m = new THREE.Mesh(new THREE.BoxGeometry(.13, .02, .11), PM(c, .8)); m.position.y = y; g.add(m); } return g; },
  oilCan: () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .12, 16), PM('#d64545', .4)); g.add(b); const s = new THREE.Mesh(new THREE.CylinderGeometry(.008, .014, .18, 8), PM('#c9ced6', .3)); s.position.set(0, .1, .06); s.rotation.x = .9; g.add(s); return g; },
};
