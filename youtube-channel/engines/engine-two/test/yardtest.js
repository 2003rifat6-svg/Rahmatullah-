// Schoolyard preview: entrance, field, bleachers, playground, court, aerial — with Nev + Jake and a crowd
import { studio } from '../studio.js';
import { schoolyard, lightOutdoorDay } from '../env_schoolyard.js';
import { makeRig, EXPR } from '../rig.js';
import { STAND, idle, applyPose } from '../anim.js';
import { makeCrowd } from '../crowd.js';
const st = studio(1920, 1080, { set: 'none' }); const { THREE, scene } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z);
st.camera.far = 400; st.camera.updateProjectionMatrix();
const Y = schoolyard(scene); const Z = Y.zones;
const crowd = makeCrowd(scene, [
  { kind: 'walker', from: V(-20, 0, -7.5), to: V(20, 0, -7.5) }, { kind: 'walker', from: V(20, 0, -6), to: V(-20, 0, -6), t0: 5 }, { kind: 'walker', from: V(0, 0, 14), to: V(0, 0, -8), t0: 2 },
  { kind: 'group', at: V(-6, 0, -9.5), n: 3 }, { kind: 'group', at: V(6.5, 0, -10), n: 2, act: 'laugh' }, { kind: 'spot', pos: V(-7, 0, -6), yaw: 0, act: 'sit' }, { kind: 'spot', pos: V(7.4, 0, -6), yaw: 0, act: 'phone' },
  ...Y.bleacherSeats.filter((_, i) => i % 3 === 0).map((s, i) => ({ kind: 'spot', pos: s.pos, yaw: s.yaw, act: i % 4 === 0 ? 'cheer' : 'sit' })),
  { kind: 'walker', from: V(26, 0, -10.3), to: V(48, 0, -10.3), speed: 2.6 }, { kind: 'walker', from: V(48, 0, -11), to: V(26, 0, -11), speed: 2.4, t0: 3 },
  { kind: 'walker', from: V(30, 0, -1), to: V(44, 0, 6), speed: 2.2 }, { kind: 'walker', from: V(42, 0, -2), to: V(31, 0, 7), speed: 2.0, t0: 2 },
  { kind: 'group', at: V(-19, 0, -3), n: 3 }, { kind: 'spot', pos: V(-22, 0, -3), yaw: 0, act: 'cheer' }, { kind: 'walker', from: V(-21, 0, 9), to: V(-13, 0, 11), speed: 1.8 }, { kind: 'spot', pos: V(-14, 0, 8), yaw: -1.2, act: 'clap' }], { seed: 5 });
const nev = makeRig({ hoodie: '#D2512E' }), jake = makeRig({ hoodie: '#3fae6a', shoe: '#3fae6a', curl: false }); scene.add(nev.root, jake.root);
const VIEWS = {
  entrance: { at: Z.entrance, cam: [V(5, 2.2, 7), V(0, 2.6, -12)], fov: 42 }, field: { at: Z.field.clone().add(V(-6, 0, -2)), cam: [Z.field.clone().add(V(-13, 2.4, -14)), Z.field.clone().add(V(3, 1, 4))], fov: 40 },
  bleachers: { at: Z.bleachers.clone().add(V(-3, 0, -1)), cam: [Z.bleachers.clone().add(V(-8, 1.8, -7)), Z.bleachers.clone().add(V(0, 1.6, 6))], fov: 40 }, playground: { at: Z.playground.clone().add(V(2, 0, 2)), cam: [V(-10, 2.2, 7), V(-20, 1.2, -2)], fov: 42 },
  court: { at: Z.court.clone().add(V(1, 0, -1)), cam: [V(-9, 2.4, 2), V(-19, 1.2, 11)], fov: 42 }, aerial: { at: Z.entrance, cam: [V(2, 30, 52), V(12, 0, -2)], fov: 46 } };
window.shot = v => { const S = VIEWS[v], t = 2; lightOutdoorDay(st, scene, S.at, { size: v === 'aerial' ? 40 : 16 }); crowd.update(t);
  const NP = S.at.clone().add(V(-.8, 0, 0)), JP = S.at.clone().add(V(.8, 0, 0)), C = S.cam[0];
  applyPose(nev, idle(STAND(), t, 1, 1), { pos: NP, yaw: Math.atan2(JP.x - NP.x, JP.z - NP.z) * .6 + Math.atan2(C.x - NP.x, C.z - NP.z) * .4, look: jake.headCenter().lerp(C, .3) }); nev.setFace({ expr: EXPR.happy, gaze: nev.gazeAt(jake.headCenter()) });
  applyPose(jake, idle(STAND(), t, 4, 1), { pos: JP, yaw: Math.atan2(NP.x - JP.x, NP.z - JP.z) * .6 + Math.atan2(C.x - JP.x, C.z - JP.z) * .4, look: nev.headCenter().lerp(C, .3) }); jake.setFace({ expr: EXPR.neutral, gaze: jake.gazeAt(nev.headCenter()) });
  st.look(S.cam[0], S.cam[1], S.fov); st.composer.render(); return st.renderer.domElement.toDataURL('image/jpeg', .9); };
window.ready = true;
