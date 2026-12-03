// TEST C — facial acting: blink, gaze left/right/up (eyes lead, head follows), happy, surprised, worried, angry, back to
// neutral. Brows, lids, eyes, mouth and head move together for each emotion (not just the mouth).
import { setup, EXPR, exprTrack } from './common.js';
import { STAND, idle, applyPose, ease } from '../anim.js';
import { springTrack, smoothVec } from '../motion.js';
import { VISEME } from '../rig.js';
const S = setup({ jake: false }); const { THREE, V, nev } = S; window.DUR = 9;
const P = V(0, 0, -.6), CAM = V(.12, 1.58, 1.4);
// gaze targets (world) — eyes jump, head follows through a spring
const gazeRaw = t => t < 1.2 ? CAM : t < 1.9 ? V(-.75, 1.5, .9) : t < 2.6 ? V(.85, 1.5, .9) : t < 3.2 ? V(.15, 2.3, .9) : CAM;
const headLook = smoothVec(gazeRaw, 1.8, .85);
const E = [[0, EXPR.neutral], [3.3, EXPR.happy], [4.5, EXPR.shock], [5.7, EXPR.worried], [6.9, EXPR.angry], [8.1, EXPR.neutral]];
// body/head accents per emotion: [time, lean, nod(+down), tilt]
const acc = springTrack(t => t < 3.3 ? [0, 0, 0] : t < 4.5 ? [-.02, -.05, .12] : t < 5.7 ? [-.08, -.12, 0] : t < 6.9 ? [.04, .1, -.1] : t < 8.1 ? [.07, .08, 0] : [0, 0, 0], 2.4, .75);
const mouth = t => t >= 3.3 && t < 4.5 ? { ...VISEME.C, h: .35 } : t >= 4.5 && t < 5.7 ? { ...VISEME.F, h: .55 } : t >= 6.9 && t < 8.1 ? { ...VISEME.B, h: .1 } : VISEME.X;
const blinkAt = [.6, 1.25, 1.95, 3.35, 5.75, 8.15];
const blink = t => { let v = 0; for (const b of blinkAt) { const d = t - b; if (d > -.06 && d < .12) v = Math.max(v, d < 0 ? 1 + d / .06 : 1 - d / .12); } return v; };
window.frame = (t, q) => {
  const [lean, nod, tilt] = acc(t); const p = idle(STAND(), t, 6, .5, { weightShift: false }); p.lean = lean; p.nod = nod; p.tilt = tilt;
  applyPose(nev, p, { pos: P, yaw: 0, look: headLook(t) });
  nev.setFace({ expr: exprTrack(E, t, .3), mouth: mouth(t), blink: blink(t), gaze: nev.gazeAt(gazeRaw(t)) });
  S.look(CAM, V(0, 1.5, -.6), 26); return S.render(q); };
window.shot = v => window.frame(+v); window.ready = true;
