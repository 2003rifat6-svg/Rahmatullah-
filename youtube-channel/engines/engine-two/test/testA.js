// TEST A — body rig & movement: walk in, stop, turn with steps, raise arm (elbow bend), stretch both arms, settle with
// weight shift. From 6.6 s the real skeleton (19 THREE.Bone, skinned meshes) is drawn on top as proof.
import { setup, EXPR } from './common.js';
import { STAND, G, withArms, idle, walkPose, makeWalk, turnSteps, applyPose, lerpPose, smooth, ease } from '../anim.js';
import { smoothPose, smoothVec } from '../motion.js';
import { makeBlink } from '../lipsync.js';
const S = setup({ jake: false }); const { THREE, V, nev, scene } = S; window.DUR = 9.5;
const P0 = V(-3.6, 0, -.6), P1 = V(-.4, 0, -.6), walk = makeWalk(P0, P1, .2, 3.6, { stride: .44 }), blink = makeBlink(4);
// visible skeleton overlay: a bright joint sphere per bone + a stick to its parent, drawn on top (no depth test)
const skel = new THREE.Group(); scene.add(skel); const jm = new THREE.MeshBasicMaterial({ color: '#00ffd0', depthTest: false, transparent: true, opacity: .95 }), bm = new THREE.MeshBasicMaterial({ color: '#ffe14d', depthTest: false, transparent: true, opacity: .9 });
const joints = nev.bones.map(b => { const j = new THREE.Mesh(new THREE.SphereGeometry(.028, 12, 8), jm); j.renderOrder = 999; skel.add(j); const st = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1, 8), bm); st.renderOrder = 998; skel.add(st); return { b, j, st }; });
const helper = { set visible(v) { skel.visible = v; if (!v) return; const a = new THREE.Vector3(), c = new THREE.Vector3();
  for (const { b, j, st } of joints) { b.getWorldPosition(a); j.position.copy(a); if (b.parent && b.parent.isBone) { b.parent.getWorldPosition(c); st.visible = true; st.position.copy(a).lerp(c, .5); st.scale.set(1, a.distanceTo(c), 1); st.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), c.clone().sub(a).normalize()); } else st.visible = false; } } };
const gestAt = (base, tr, t) => { let p = base; for (const [a, b, fn] of tr) { const k = Math.min(smooth((t - a) / .35), smooth((b - t) / .35)); if (k > 0) p = lerpPose(p, fn(), k); } return p; };
const place = t => { if (t < 3.6) return { pos: walk(t).pos, yaw: Math.PI / 2 }; const ts = turnSteps(P1, Math.PI / 2, .15, 3.6, 4.4, t); return { pos: P1.clone(), yaw: ts.yaw, legs: t < 4.4 ? ts.legs : null }; };
const raw = t => { let p;
  if (t < 3.6) { const w = walk(t); p = w.k > 0 && w.k < 1 ? walkPose(STAND(), w.ph, { stride: w.stride }) : STAND(); const b = smooth((t - 3.35) / .25); if (b > 0) p = { ...lerpPose(p, STAND(), b), legs: p.legs }; }
  else p = idle(STAND(), t, 2, 1.2, { weightShift: t > 6.5 });
  return gestAt(p, [
    [4.5, 5.6, () => withArms(STAND(), null, G.wave(-1))],                                                             // right arm up, elbow bent
    [5.6, 6.6, () => ({ ...withArms(STAND(), { ...G.wave(1), t: V(.56, 1.42, .1) }, { ...G.wave(-1), t: V(-.56, 1.42, .1) }), lean: -.06 })], // both arms up (yay)
    [6.9, 7.9, () => ({ ...withArms(STAND(), G.hip(1), G.hip(-1)) })],                                                   // hands on hips
  ], t); };
const pose = smoothPose(nev, raw), lookV = smoothVec(t => t < 3.4 ? V(2, 1.5, -.6) : V(-.2, 1.5, 4), 2.2, .85);
window.frame = (t, q) => {
  const pl = place(t); let p = pose(t); if (pl.legs) p = { ...p, legs: pl.legs };
  applyPose(nev, p, { pos: pl.pos, yaw: pl.yaw, look: lookV(t) });
  nev.setFace({ expr: t > 4.5 ? EXPR.happy : EXPR.neutral, blink: blink(t), gaze: nev.gazeAt(t < 3.4 ? V(2, 1.5, -.6) : V(-.2, 1.5, 4)) });
  helper.visible = t > 6.6;
  if (t < 3.6) { const h = nev.headCenter(); S.look(V(h.x + .3, 1.35, 3.4), V(h.x + .5, 1.0, -.6), 32); }          // tracking walk
  else { const k = ease((t - 3.6) / 1); S.look(V(-.2 + .4 * (1 - k), 1.35, 3.2 - .4 * k), V(-.4, 1.05, -.6), 32); }
  return S.render(q); };
window.shot = v => window.frame(+v); window.ready = true;
