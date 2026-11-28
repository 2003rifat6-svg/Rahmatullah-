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
      tgt = hA.clone().add(V(0, -.3, 0)); pos = tgt.clone().add(right.clone().multiplyScalar(2.6 - push)).add(face.clone().multiplyScalar(1.25)).add(V(0, .1 + height, 0)); fov = 30; break; }
    case 'closeup': { const face = hB ? ab : flat(V(0, 0, 1).applyQuaternion(A.root.quaternion));
      tgt = hA.clone().add(V(0, -.16, 0)); pos = tgt.clone().add(right.clone().multiplyScalar(2.3 - push * .5)).add(face.clone().multiplyScalar(1.55)).add(V(0, .08 + height, 0)); fov = 28; break; }
    case 'ots': { // over B's shoulder onto A: B's head stays small at the frame edge (camera well behind and to the side of B)
      const back = ab.clone();                                   // from A toward B, continue past B
      pos = hB.clone().add(back.multiplyScalar(2.0)).add(right.clone().multiplyScalar(1.85)).add(V(0, .05 + height, 0));
      tgt = hA.clone().add(V(0, -.2, 0)).add(right.clone().multiplyScalar(.15)); fov = 30; break; }
    case 'reaction': return shot('closeup', A, B, { side, push: push - .1, height });
    default: throw new Error('unknown shot ' + type);
  }
  return { pos, tgt, fov };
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
  return { headTop: +top.y.toFixed(2), chin: +chin.y.toFixed(2), centerX: +c.x.toFixed(2), headCut: top.y > .97 || chin.y < -1 || Math.abs(c.x) > .9, faceOccluded: n ? +(occl / n).toFixed(2) : 0 };
}
