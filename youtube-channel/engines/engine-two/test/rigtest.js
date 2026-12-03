import { studio } from '../studio.js';
import { makeRig, EXPR, VISEME } from '../rig.js';
const { THREE, scene, composer, look, renderer } = studio(); const V = (x, y, z) => new THREE.Vector3(x, y, z);
const A = [-3.2, -1.6, 0, 1.6, 3.2].map((x, i) => { const c = makeRig({ hoodie: '#D2512E' }); scene.add(c.root); return c; });
const box = new THREE.Mesh(new THREE.BoxGeometry(.6, .45, .5), new THREE.MeshStandardMaterial({ color: '#8a6a50' })); box.position.set(1.6, .225, -.25); box.castShadow = box.receiveShadow = true; scene.add(box);
function poses() {
  // 1 idle
  A[0].pose({ pos: V(-3.2, 0, 0), yaw: .2 }); A[0].setFace({ expr: EXPR.neutral });
  // 2 wave + happy talking
  { const c = A[1], P = V(-1.6, 0, 0); c.pose({ pos: P, yaw: .1, side: -.04, arms: { R: { target: P.clone().add(V(-.42, 1.42, .12)), pole: P.clone().add(V(-.9, .7, -.3)), fingers: V(.1, 1, 0), back: V(0, 0, -1), shape: 'wave' } }, look: V(0, 1.5, 6) });
    c.setFace({ expr: EXPR.happy, mouth: VISEME.D }); }
  // 3 point + angry
  { const c = A[2], P = V(0, 0, 0); c.pose({ pos: P, yaw: 0, lean: .05, arms: { R: { target: P.clone().add(V(-.3, 1.08, .55)), pole: P.clone().add(V(-.8, .6, 0)), fingers: V(0, 0, 1), back: V(0, 1, 0), shape: 'point' }, L: { target: P.clone().add(V(.3, .78, .2)), shape: 'fist' } }, look: V(0, 1.5, 6) });
    c.setFace({ expr: EXPR.angry, mouth: VISEME.C }); }
  // 4 sitting on the box
  { const c = A[3], P = V(1.6, 0, -.25); c.pose({ pos: P, yaw: 0, hipsOff: V(0, -.2, -.02), lean: .08,
      legs: { L: { target: P.clone().add(V(.13, .14, .42)) }, R: { target: P.clone().add(V(-.13, .14, .42)) } },
      arms: { L: { target: P.clone().add(V(.24, .55, .3)), fingers: V(0, -.3, 1), back: V(0, 1, 0), shape: 'relax' }, R: { target: P.clone().add(V(-.24, .55, .3)), fingers: V(0, -.3, 1), back: V(0, 1, 0), shape: 'relax' } }, look: V(0, 1.5, 6) });
    c.setFace({ expr: EXPR.think, gaze: [.4, .5] }); }
  // 5 walk stride
  { const c = A[4], P = V(3.2, 0, 0), yaw = -.3, W = v => v.clone().applyAxisAngle(V(0, 1, 0), yaw).add(P);
    c.pose({ pos: P, yaw, hipsOff: V(0, -.025, 0), lean: .04, twist: .08,
      legs: { L: { target: W(V(.12, .14, .22)) }, R: { target: W(V(-.12, .2, -.2)), toe: .5 } },
      arms: { R: { target: W(V(-.33, .68, .22)), shape: 'relax' }, L: { target: W(V(.33, .7, -.18)), shape: 'relax' } } });
    c.setFace({ expr: EXPR.shock, mouth: VISEME.F }); }
}
poses();
window.shot = v => {
  if (v === 'line') look(V(0, 1.05, 8.2), V(0, .95, 0), 32);
  if (v === 'face') look(V(-1.5, 1.45, 2.2), V(-1.6, 1.42, 0), 22);
  if (v === 'wave') look(V(-1.2, 1.3, 2.6), V(-1.6, 1.1, 0), 30);
  composer.render(); return renderer.domElement.toDataURL('image/jpeg', .92); };
window.ready = true;
