// TEST G — environment & lighting: school hallway kit, daylight preset, shadows, depth; slow dolly + two characters idling.
import { studio } from '../studio.js';
import { hallway, lightSchoolDay } from '../env_hallway.js';
import { makeRig, EXPR } from '../rig.js';
import { STAND, idle, applyPose, ease } from '../anim.js';
import { makeBlink } from '../lipsync.js';
const st = studio(1920, 1080, { set: 'none' }); const { THREE, scene, composer, look, renderer } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z);
hallway(scene); lightSchoolDay(st, scene);
// contact shadows
const blob = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.42)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
for (const p of [[-.75, -.8], [.75, -.85]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(.75, .55), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false })); b.rotation.x = -Math.PI / 2; b.position.set(p[0], .004, p[1]); scene.add(b); }
const nev = makeRig({ hoodie: '#D2512E' }), jake = makeRig({ hoodie: '#3fae6a', shoe: '#3fae6a', curl: false }); scene.add(nev.root, jake.root);
const bN = makeBlink(2), bJ = makeBlink(7); window.DUR = 8;
window.frame = (t, q = .95) => {
  // staging cheated toward camera; slow crane/dolly that reveals the depth of the hallway (end wall, doors, window light)
  applyPose(nev, idle(STAND(), t, 1, 1), { pos: V(-.75, 0, -.8), yaw: .6, look: V(.7, 1.55, -.6) }); nev.setFace({ expr: EXPR.happy, blink: bN(t), gaze: nev.gazeAt(jake.headCenter()) });
  applyPose(jake, idle(STAND(), t, 4, 1), { pos: V(.75, 0, -.85), yaw: -.6, look: V(-.7, 1.55, -.6) }); jake.setFace({ expr: EXPR.neutral, blink: bJ(t), gaze: jake.gazeAt(nev.headCenter()) });
  const k = ease(t / 8); look(V(3.4 - 1.6 * k, 1.9 - .45 * k, 3.4 - .4 * k), V(-2.6 + 2.4 * k, 1.15, -1.0), 36);
  composer.render(); return renderer.domElement.toDataURL('image/jpeg', q); };
window.shot = v => window.frame(+v); window.ready = true;
