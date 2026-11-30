// Engine Two — bicycle prop + riding pose (Ep5). Kid-size cartoon bike; bike-local frame: crank centre at origin
// (on the ground plane), forward = +z, up = +y. Everything is a pure function of the distance travelled (no state).
//   const b = makeBike({ frame: '#2f6fd6' }); scene.add(b.root);
//   const r = b.place(pathPoint, yaw, dist, { gear: 2 }) -> sets wheels/cranks, returns { crank, pos, yaw }
//   applyPose(rig, ridePose(r.crank, { lean, stand }), { pos: r.pos, yaw: r.yaw, look })
import * as THREE from 'three';
import { STAND, applyPose } from './anim.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (c, r = .5, x = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, ...x });
export const BIKE = { wheelR: .27, rearZ: -.5, frontZ: .52, axleY: .27, crankY: .22, crankL: .085, seat: V(0, .53, -.15), grip: V(.23, .9, .4) };

function tube(a, b, r, mat) {
  const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 14), mat);
  m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.castShadow = true; return m;
}
function wheel(mat, rim, spokeM) {
  const g = new THREE.Group(), R = BIKE.wheelR;
  const tyre = new THREE.Mesh(new THREE.TorusGeometry(R, .032, 12, 40), mat); tyre.rotation.y = Math.PI / 2; tyre.castShadow = true; g.add(tyre);
  const rr = new THREE.Mesh(new THREE.TorusGeometry(R - .03, .012, 8, 40), rim); rr.rotation.y = Math.PI / 2; g.add(rr);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .09, 14), rim); hub.rotation.z = Math.PI / 2; g.add(hub);
  const sp = new THREE.Group(); g.add(sp); g.userData.spin = sp;
  const blur = new THREE.Mesh(new THREE.CircleGeometry(R - .035, 32), new THREE.MeshBasicMaterial({ color: spokeM.color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  blur.rotation.y = Math.PI / 2; g.add(blur); g.userData.blur = blur;      // speed blur disc: fades in as the spokes fade out
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, s = new THREE.Mesh(new THREE.BoxGeometry(.012, R - .04, .035), spokeM);   // 5 thick cartoon spokes (read as motion, few strobe artefacts)
    s.position.set(0, Math.cos(a) * (R - .04) / 2, Math.sin(a) * (R - .04) / 2); s.rotation.x = a; sp.add(s); }
  return g;
}
export function makeBike({ frame = '#2f6fd6', tyre = '#26262c', seat = '#2b2b33', grip = '#2b2b33', old = false } = {}) {
  const root = new THREE.Group(), fm = M(frame, old ? .75 : .35, old ? {} : { clearcoat: .7 }), tm = M(tyre, .85), rim = M(old ? '#8c7f70' : '#c9ced6', .35, { metalness: .6 });
  const spM = M(frame, .4, { transparent: true }), W = { rear: wheel(tm, rim, spM), front: wheel(tm, rim, spM) };
  W.rear.position.set(0, BIKE.axleY, BIKE.rearZ); W.front.position.set(0, BIKE.axleY, BIKE.frontZ); root.add(W.rear, W.front);
  const C = V(0, BIKE.crankY, 0), S = V(0, .49, -.12), H = V(0, .64, .37), Hl = V(0, .57, .39), RA = V(0, BIKE.axleY, BIKE.rearZ), FA = V(0, BIKE.axleY, BIKE.frontZ);
  for (const s of [-1, 1]) { root.add(tube(C.clone().setX(s * .03), RA.clone().setX(s * .045), .016, fm), tube(S.clone().setX(s * .02), RA.clone().setX(s * .045), .014, fm), tube(H.clone().add(V(s * .03, -.06, .01)), FA.clone().setX(s * .045), .017, fm)); }
  root.add(tube(C, S, .024, fm), tube(S, H, .024, fm), tube(C, Hl, .027, fm), tube(V(0, .48, -.13), V(0, BIKE.seat.y - .02, BIKE.seat.z), .016, rim), tube(H, V(0, .86, .38), .02, rim));
  const sd = new THREE.Mesh(new THREE.CapsuleGeometry(.055, .14, 6, 14), M(seat, .6)); sd.rotation.x = Math.PI / 2; sd.scale.set(1, 1, .45); sd.position.copy(BIKE.seat); sd.castShadow = true; root.add(sd);
  root.add(tube(V(-BIKE.grip.x - .02, .88, .39), V(BIKE.grip.x + .02, .88, .39), .016, rim));
  for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.CapsuleGeometry(.024, .07, 4, 10), M(grip, .8)); g.rotation.z = Math.PI / 2; g.position.set(s * (BIKE.grip.x + .02), .88, .39); root.add(g); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.075, .012, 8, 28), rim); ring.rotation.y = Math.PI / 2; ring.position.set(-.05, BIKE.crankY, 0); root.add(ring);
  root.add(tube(V(-.05, BIKE.crankY + .075, 0), V(-.05, BIKE.axleY + .03, BIKE.rearZ), .006, M('#3a3a40', .5)), tube(V(-.05, BIKE.crankY - .075, 0), V(-.05, BIKE.axleY - .03, BIKE.rearZ), .006, M('#3a3a40', .5)));
  const crank = new THREE.Group(); crank.position.copy(C); root.add(crank);
  for (const s of [-1, 1]) { const arm = new THREE.Group(); arm.position.x = s * .075; arm.rotation.x = s > 0 ? 0 : Math.PI; crank.add(arm);
    const a = new THREE.Mesh(new THREE.BoxGeometry(.018, BIKE.crankL, .022), rim); a.position.y = -BIKE.crankL / 2; arm.add(a);
    const p = new THREE.Mesh(new THREE.BoxGeometry(.09, .018, .05), M('#2b2b33', .7)); p.position.set(s * .045, -BIKE.crankL, 0); arm.add(p); arm.userData.pedal = p; }
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // place along a path: dist (m) drives wheel spin and crank (gear = wheel turns per crank turn)
  // speed (m/s) only drives the motion blur; crankA overrides the crank angle (callers that change gear integrate it themselves)
  const place = (pos, yaw, dist, { gear = 2.2, roll = 0, pitch = 0, coast = false, crank0 = 0, crankA = null, speed = 3 } = {}) => {
    root.position.copy(pos); root.rotation.set(0, yaw, 0); root.rotateX(-pitch); root.rotateZ(roll);
    const wa = dist / BIKE.wheelR; W.rear.userData.spin.rotation.x = wa; W.front.userData.spin.rotation.x = wa;
    const bl = Math.min(1, Math.max(0, (speed - 3.5) / 4)); spM.opacity = 1 - .75 * bl; spM.depthWrite = bl < .5;
    for (const w of [W.rear, W.front]) w.userData.blur.material.opacity = .28 * bl;
    const ca = crankA != null ? crankA : coast ? crank0 : crank0 + wa / gear; crank.rotation.x = ca;
    return { crank: ca, pos: pos.clone(), yaw, roll };
  };
  return { root, place, wheels: W, crank };
}
// Pedal position (bike-local) for crank angle a; side s: 1 = left (+x), -1 = right.
export const pedalAt = (a, s) => { const b = s > 0 ? a : a + Math.PI; return V(s * .12, BIKE.crankY - Math.cos(b) * BIKE.crankL, -Math.sin(b) * BIKE.crankL); };   // same sense as the crank mesh: top moves forward
// Riding pose in the rig's body-local frame (root placed at the bike origin with the bike's yaw).
// stand: 0 = seated, 1 = standing on the pedals (sprint / hill); lean: extra forward lean.
export function ridePose(a, { lean = 0, stand = 0, effort = 1, oneHand = null } = {}) {
  const p = STAND(), bob = Math.sin(a * 2) * .008 * effort;
  p.hipsOff = V(0, .065 + stand * .14 + bob, -.13 + stand * .12); p.lean = .32 + lean + stand * .12; p.breath = 0;
  p.hipsRoll = Math.sin(a) * .05 * effort * (1 + stand); p.side = -Math.sin(a) * .03 * (1 + stand * 2); p.twist = Math.sin(a) * .04 * effort;
  for (const [k, s] of [['L', 1], ['R', -1]]) { const q = pedalAt(a, s), down = .5 - .5 * Math.cos(s > 0 ? a : a + Math.PI);
    p.legs[k] = { t: V(s * .125, q.y + .085, q.z - .035), toe: -.12 + down * .22 }; }
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    const g = BIKE.grip, t = V(s * g.x, g.y + .025, g.z - .02);
    p.arms[k] = { t, pole: V(s * 1.1, .7, -.5), f: V(s * .1, 0, 1), b: V(0, 1, 0), shape: 'fist' };
  }
  if (oneHand) p.arms[oneHand.k] = oneHand.arm;   // e.g. a wave or a point while riding
  return p;
}

// Speed plan -> distance + crank angle as pure functions of t. keys: [[t, speed m/s, gear], ...] (linear between keys;
// gear = wheel turns per pedal turn: ~1.1 easy/climb, ~2.2 normal, ~3.2 fast/downhill). Integrated once at 240 Hz.
export function rideTrack(keys, { s0 = 0, t0 = 0, t1 = null, crank0 = 0 } = {}) {
  const T1 = t1 ?? keys[keys.length - 1][0], dt = 1 / 240, n = Math.ceil((T1 - t0) / dt) + 2, S = new Float64Array(n), C = new Float64Array(n), Vv = new Float64Array(n);
  const at = (t, j) => { if (t <= keys[0][0]) return keys[0][j]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [a, b] = [keys[i - 1], keys[i]], k = (t - a[0]) / (b[0] - a[0] || 1), e = k * k * (3 - 2 * k); return a[j] + (b[j] - a[j]) * e; } return keys[keys.length - 1][j]; };
  S[0] = s0; C[0] = crank0; Vv[0] = at(t0, 1);
  for (let i = 1; i < n; i++) { const t = t0 + (i - .5) * dt, v = at(t, 1), g = at(t, 2); S[i] = S[i - 1] + v * dt; C[i] = C[i - 1] + (g > 0 ? v * dt / BIKE.wheelR / g : 0); Vv[i] = v; }
  return t => { const u = Math.max(0, Math.min(n - 1.001, (t - t0) / dt)), i = Math.floor(u), f = u - i; return { s: S[i] + (S[i + 1] - S[i]) * f, crank: C[i] + (C[i + 1] - C[i]) * f, v: Vv[i] }; };
}
// Put a rider on a bike in one call. pitch > 0 = nose up (climbing). Rider and bike pitch/roll together about the bike origin.
export function rideAlong(rig, bike, { pos, yaw, dist, speed = 3, crankA = null, pitch = 0, roll = 0, look = null, lean = 0, stand = 0, effort = 1, oneHand = null, headYaw = 0 }) {
  const r = bike.place(pos, yaw, dist, { speed, crankA, pitch, roll });
  applyPose(rig, ridePose(r.crank, { lean, stand, effort, oneHand }), { pos, yaw, look, headYaw });
  rig.root.rotateX(-pitch); rig.root.rotateZ(roll); return r;
}
// Standing astride the bike (start line / chatting): feet on the ground either side, hands on the grips.
export function straddlePose({ lean = .12, oneHand = null } = {}) {
  const p = STAND(); p.hipsOff = V(0, -.02, -.16); p.lean = lean;
  p.legs.L = { t: V(.24, .14, -.12), toe: 0 }; p.legs.R = { t: V(-.24, .14, -.12), toe: 0 };
  for (const [k, s] of [['L', 1], ['R', -1]]) p.arms[k] = { t: V(s * BIKE.grip.x, BIKE.grip.y + .025, BIKE.grip.z - .02), pole: V(s * 1.1, .7, -.5), f: V(s * .1, 0, 1), b: V(0, 1, 0), shape: 'fist' };
  if (oneHand) p.arms[oneHand.k] = oneHand.arm; return p;
}
