// Location preview: ?loc via window.LOC — renders the set from several camera views with Nev + Jake in the acting zone.
import { studio } from '../studio.js';
import { classroom, lightClassroomDay } from '../env_classroom.js';
import { kitchen, lightKitchen } from '../env_kitchen.js';
import { makeRig, EXPR } from '../rig.js';
import { STAND, idle, applyPose } from '../anim.js';
const st = studio(1920, 1080, { set: 'none' }); const { THREE, scene } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z);
const LOC = window.LOC || (await (await fetch('/test/loc.json')).json()).loc;
const S = LOC === 'kitchen' ? kitchen(scene) : classroom(scene); (LOC === 'kitchen' ? lightKitchen : lightClassroomDay)(st, scene);
const nev = makeRig({ hoodie: '#D2512E' }), jake = makeRig({ hoodie: '#3fae6a', shoe: '#3fae6a', curl: false }); scene.add(nev.root, jake.root);
const A = S.actZone, NP = V(A.x - .75, 0, A.z), JP = V(A.x + .75, 0, A.z);
const VIEWS = { a: [V(A.x + 2.2, 1.6, A.z + 5.0), V(A.x - .4, 1.3, A.z - 1)], b: [V(A.x - 3.5, 1.5, A.z + 3.5), V(A.x + .4, 1.2, A.z - .5)], c: [V(A.x + 3.6, 1.45, A.z + 2.6), V(A.x - .6, 1.3, A.z - .4)], d: [V(A.x, 2.6, A.z + 7), V(A.x, 1.2, A.z - 2)] };
window.shot = v => { const [p, t] = VIEWS[v];
  applyPose(nev, idle(STAND(), 1, 1, 1), { pos: NP, yaw: .55, look: jake.headCenter().lerp(p, .3) }); nev.setFace({ expr: EXPR.happy, gaze: nev.gazeAt(jake.headCenter()) });
  applyPose(jake, idle(STAND(), 1, 4, 1), { pos: JP, yaw: -.55, look: nev.headCenter().lerp(p, .3) }); jake.setFace({ expr: EXPR.neutral, gaze: jake.gazeAt(nev.headCenter()) });
  st.look(p, t, 36); st.composer.render(); return st.renderer.domElement.toDataURL('image/jpeg', .9); };
window.ready = true;
window.pick = (v, x, y) => { window.shot(v); const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(x, y), st.camera); const h = rc.intersectObjects(scene.children, true)[0];
  if (!h) return 'none'; let o = h.object, path = []; while (o) { path.push(o.type + ':' + (o.geometry ? o.geometry.type : '') + (o.material && o.material.color ? '#' + o.material.color.getHexString() : '')); o = o.parent; } return JSON.stringify({ p: h.point, path }); };
