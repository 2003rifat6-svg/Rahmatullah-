// TEST G — environment & lighting: school hallway kit, daylight preset, shadows, depth; slow dolly + two characters idling.
import { setup, EXPR } from './common.js';
import { STAND, idle, applyPose, ease } from '../anim.js';
import { makeBlink } from '../lipsync.js';
const S = setup(); const { V, nev, jake, look } = S;
const bN = makeBlink(2), bJ = makeBlink(7); window.DUR = 8;
let lastCam = V(2.2, 1.7, 3.6);
window.frame = (t, q = .95) => {
  // staging cheated toward camera: bodies 3/4 to camera, each head looks at the other with 30% blended toward the lens,
  // so both faces read (no back-of-head). Slow dolly from the front-right reveals hallway depth (end wall, doors, window).
  const k = ease(t / 8), camPos = V(2.2 - 1.9 * k, 1.75 - .3 * k, 3.8 - .5 * k), camTgt = V(-1.1 + 1.25 * k, 1.1, -1.0);
  const cheat = c => c.headCenter().lerp(lastCam, .3);
  applyPose(nev, idle(STAND(), t, 1, 1), { pos: V(-.75, 0, -.8), yaw: .55, look: cheat(jake) }); nev.setFace({ expr: EXPR.happy, blink: bN(t), gaze: nev.gazeAt(jake.headCenter()) });
  applyPose(jake, idle(STAND(), t, 4, 1), { pos: V(.75, 0, -.85), yaw: -.55, look: cheat(nev) }); jake.setFace({ expr: EXPR.happy, blink: bJ(t), gaze: jake.gazeAt(nev.headCenter()) });
  look(camPos, camTgt, 36); lastCam = camPos.clone();
  return S.render(q); };
window.shot = v => window.frame(+v); window.ready = true;
