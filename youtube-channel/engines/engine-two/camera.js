// Engine Two — cinematic camera presets with framing rules + measurable checks.
// Every shot is computed from the characters' real head positions, so framing stays correct when characters move.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const flat = v => V(v.x, 0, v.z).normalize();

// A = main subject rig, B = other rig (or null). side: +1/-1 which side of the A–B line the camera stays on (180° rule).
export function shot(type, A, B, { side = 1, push = 0, height = 0, open = V(0, 0, 1) } = {}) {
  const hA = A.headCenter(), hB = B ? B.headCenter() : null;
  const ab = hB ? flat(hB.clone().sub(hA)) : flat(V(0, 0, 1).applyQuaternion(A.root.quaternion));   // A -> B direction
  // camera side is absolute (same side of the A–B line for every shot, whoever is the subject): the 'open' side of the set, flipped by side=-1
  const right = V(-ab.z, 0, ab.x); if (right.dot(open) < 0) right.negate(); right.multiplyScalar(side);
  const mid = hB ? hA.clone().lerp(hB, .5) : hA.clone();
  let pos, tgt, fov;
  switch (type) {
    case 'wide': { tgt = V(mid.x, .95, mid.z); pos = tgt.clone().add(right.clone().multiplyScalar(5.2 - push)).add(V(0, .55 + height, 0)); fov = 34; break; }
    case 'two': { tgt = V(mid.x, 1.15, mid.z); pos = tgt.clone().add(right.clone().multiplyScalar(3.6 - push)).add(V(0, .35 + height, 0)); fov = 32; break; }
    case 'medium': { // waist-up, 3/4 toward camera
      const face = hB ? ab : flat(V(0, 0, 1).applyQuaternion(A.root.quaternion));
      const o = (typeof window !== 'undefined' && window.MD) || {};
      tgt = hA.clone().add(V(0, o.ty ?? -.16, 0)); pos = tgt.clone().add(right.clone().multiplyScalar((o.right ?? 3.2) - push)).add(face.clone().multiplyScalar(o.face ?? .9)).add(V(0, .1 + height, 0)); fov = o.fov ?? 23; break; }
    case 'closeup': { const face = hB ? ab : flat(V(0, 0, 1).applyQuaternion(A.root.quaternion));
      const o = (typeof window !== 'undefined' && window.CU) || {};
      tgt = hA.clone().add(V(0, o.ty ?? -.06, 0)); pos = tgt.clone().add(right.clone().multiplyScalar((o.right ?? 2.6) - push * .5)).add(face.clone().multiplyScalar(o.face ?? 1.3)).add(V(0, .08 + height, 0)); fov = o.fov ?? 23; break; }
    case 'ots': { // over B's shoulder onto A: B's head stays small at the frame edge (camera well behind and to the side of B)
      const o = (typeof window !== 'undefined' && window.OTS) || {}, back = o.back ?? 1.6, rs = o.right ?? 3.4, sh = o.shift ?? .1;
      pos = hB.clone().add(ab.clone().multiplyScalar(back)).add(right.clone().multiplyScalar(rs)).add(V(0, (o.up ?? .1) + height, 0));
      tgt = hA.clone().add(V(0, o.ty ?? -.2, 0)).add(right.clone().multiplyScalar(sh)); fov = (o.fov ?? 28) - push * 10; break; }
    case 'reaction': return shot('closeup', A, B, { side, push: push - .1, height });
    default: throw new Error('unknown shot ' + type);
  }
  // singles (closeup / medium): never leave a sliver of the other character's head at the frame edge — orbit the camera
  // around the subject (small steps, away from the other head) until that head is fully outside the 16:9 frame
  if (B && (type === 'closeup' || type === 'medium')) clearOther(pos, tgt, fov, B.headCenter(), B.R * 1.15);
  return { pos, tgt, fov };
}
const hAngle = (pos, tgt, p) => { const f = flat(tgt.clone().sub(pos)), d = p.clone().sub(pos); return Math.atan2(f.x * d.z - f.z * d.x, f.x * d.x + f.z * d.z); };
export function clearOther(pos, tgt, fov, hb, r, aspect = 16 / 9) {
  const half = Math.atan(Math.tan(fov * Math.PI / 360) * aspect);
  const margin = p => { const a = Math.abs(hAngle(p, tgt, hb)), rr = Math.asin(Math.min(1, r / hb.distanceTo(p))); return a - rr - half; };   // > 0: fully outside
  const partial = p => { const m = margin(p); return m < 0 && Math.abs(hAngle(p, tgt, hb)) + Math.asin(Math.min(1, r / hb.distanceTo(p))) > half * .55; };
  if (!partial(pos)) return true;
  for (let i = 1; i <= 10; i++) for (const sg of [1, -1]) { const p = tgt.clone().add(pos.clone().sub(tgt).applyAxisAngle(V(0, 1, 0), sg * i * .05));
    if (margin(p) > .01) { pos.copy(p); return true; } }
  return false;
}
// tracking: follow a moving subject from the side, slightly ahead (lead room) — caller smooths pos/tgt
export function tracking(A, dir, { dist = 3.2, lead = .6, height = .35 } = {}) {
  const h = A.headCenter(), d = flat(dir), right = V(d.z, 0, -d.x);
  const tgt = V(h.x, 1.05, h.z).add(d.clone().multiplyScalar(lead));
  return { pos: tgt.clone().add(right.multiplyScalar(-dist)).add(V(0, height, 0)), tgt, fov: 32 };
}
export function blendShot(a, b, k) { return { pos: a.pos.clone().lerp(b.pos, k), tgt: a.tgt.clone().lerp(b.tgt, k), fov: a.fov + (b.fov - a.fov) * k }; }

// ---- measurable framing checks (logged by tests) ----
// headroom: top of subject's head must be inside the frame (ndc y < .95) with some room; face not cut at the sides;
// occlusion: fraction of sample rays from camera to the subject's face that hit the other character's head first.
export function frameCheck(camera, A, B) {
  camera.updateMatrixWorld(); const h = A.headCenter(), R = A.R;
  const top = h.clone().add(V(0, R, 0)).project(camera), chin = h.clone().add(V(0, -R * .9, 0)).project(camera), c = h.clone().project(camera);
  let occl = 0, n = 0;
  if (B) { const hb = B.headCenter(), ray = new THREE.Ray();
    for (let i = 0; i < 9; i++) { const p = h.clone().add(V(((i % 3) - 1) * R * .5, (Math.floor(i / 3) - 1) * R * .5, 0)); ray.origin.copy(camera.position); ray.direction.copy(p.clone().sub(camera.position).normalize());
      const s = new THREE.Sphere(hb, B.R); const hit = ray.intersectSphere(s, new THREE.Vector3()); if (hit && hit.distanceTo(camera.position) < p.distanceTo(camera.position) - R) occl++; n++; } }
  // foreground (other) head size on screen: fraction of frame height its head covers (OTS: should stay small, < .45)
  let otherHead = 0, otherX = 0; if (B) { const hb = B.headCenter(), a = hb.clone().add(V(0, B.R, 0)).project(camera), b = hb.clone().add(V(0, -B.R, 0)).project(camera); otherHead = +(Math.abs(a.y - b.y) / 2).toFixed(2); otherX = +hb.clone().project(camera).x.toFixed(2); }
  return { headTop: +top.y.toFixed(2), chin: +chin.y.toFixed(2), centerX: +c.x.toFixed(2), headCut: top.y > .97 || chin.y < -1 || Math.abs(c.x) > .9, faceOccluded: n ? +(occl / n).toFixed(2) : 0, otherHead, otherX };
}
