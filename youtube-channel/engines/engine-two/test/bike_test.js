// Ep5 bike proof v3: Nev + Jake ride the PARK race road (smooth closed loop, follows every curve). shot('side@1'); frame(t)
import * as THREE from 'three';
import { studio } from '../studio.js';
import { park } from '../env_park.js';
import { lightOutdoorDay } from '../env_schoolyard.js';
import { makeCast } from '../cast.js';
import { makeBike, ridePose } from '../bike.js';
import { applyPose } from '../anim.js';
import { EXPR } from '../rig.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const st = studio(1920, 1080, { set: 'none' }); const { scene } = st; st.camera.far = 400; st.camera.updateProjectionMatrix();
const P = park(scene), R = P.road; const cast = makeCast(scene, ['nev', 'jake']);
const bn = makeBike({ frame: '#4f7fb0', old: true }), bj = makeBike({ frame: '#e0b030' }); scene.add(bn.root, bj.root);
const ride = (rig, bike, s0, lane, speed, t) => { const d = speed * t, q = R.at(s0 + d, lane), r = bike.place(q.p, q.yaw, d);
  applyPose(rig, ridePose(r.crank, { lean: .05 }), { pos: r.pos, yaw: r.yaw, look: R.at(s0 + d + 5, lane).p.add(V(0, 1.2, 0)) }); return r; };
const local = (r, x, y, z) => r.pos.clone().add(V(x, y, z).applyAxisAngle(V(0, 1, 0), r.yaw));
const pose = t => { const rn = ride(cast.nev, bn, 5, -.9, 3.4, t), rj = ride(cast.jake, bj, 2.2, 1.2, 3.4, t);
  cast.nev.setFace({ expr: EXPR.happy, gaze: cast.nev.gazeAt(local(rn, 0, 1.2, 5)) }); cast.jake.setFace({ expr: EXPR.happy, gaze: cast.jake.gazeAt(cast.nev.headCenter()) });
  lightOutdoorDay(st, scene, rn.pos, { size: 12 }); return rn; };
const CAM = { side: r => [local(r, -4.6, 1.1, 1.2), local(r, -.3, .8, .3), 40], front: r => [local(r, -1.6, 1.0, 3.9), local(r, .4, .85, 0), 38], close: r => [local(r, -2.2, 1.45, 2.8), local(r, 0, 1.2, 0), 34],
  wide: r => [local(r, -9, 4.5, 7), local(r, 0, .8, 2), 42] };
const go = (t, view) => { const r = pose(t); const [c, g, f] = CAM[view](r); st.look(c, g, f); };
const render = q => { st.composer.render(); return st.renderer.domElement.toDataURL('image/jpeg', q); };
window.shot = v => { const [view, ts] = v.split('@'); go(+ts || 1, view); return render(.9); };
window.frame = (t, q) => { go(t, t < 3 ? 'wide' : t < 6 ? 'side' : t < 8.5 ? 'front' : 'close'); return render(q); };
window.ready = true;
