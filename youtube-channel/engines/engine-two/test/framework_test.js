// Framework check: the SAME cast in different locations, each set up with one setupScene() call.
import { setupScene } from '../scene.js';
import { STAND, idle, applyPose } from '../anim.js';
import { EXPR } from '../rig.js';
const P = {
  lineup: { loc: 'schoolyard', cast: ['nev', 'jake', 'rex', 'mom', 'teacher', 'judge'], crowd: 'morning', zone: 'entrance', cam: [3.2, 1.8, 7.2], tgt: [0, 1.3, 0], fov: 46 },
  cafeteria: { loc: 'cafeteria', cast: ['nev', 'jake', 'rex'], crowd: 'lunch', zone: 'aisle', cam: [.5, 2.5, 4.6], tgt: [0, 1.1, -.8], fov: 44 },
  classroom: { loc: 'classroom', cast: ['teacher', 'nev', 'rex'], crowd: 'class', zone: 'front', cam: [.3, 1.9, 4.0], tgt: [0, 1.25, -1.5], fov: 44 },
  kitchen: { loc: 'kitchen', cast: ['mom', 'nev'], crowd: null, zone: 'counter', cam: [.6, 1.65, 3.2], tgt: [0, 1.25, -1.2], fov: 40 },
  field: { loc: 'schoolyard', cast: ['nev', 'jake'], crowd: 'game', zone: 'bleachers', cam: [-6, 1.7, -7], tgt: [2, 1.6, 6], fov: 42 },
}[window.SC];
const zones0 = await import('../locations.js');
const tmp = { loc: P.loc, cast: P.cast, crowd: P.crowd };
const first = setupScene(tmp); const Z = first.zones[P.zone], { V, cast } = first;
first.st.key && (await import('../locations.js')).LOCATIONS[P.loc].light(first.st, first.scene, Z);
const names = P.cast, n = names.length, C = Z.clone().add(V(...P.cam));
window.shot = () => { const t = 2;
  names.forEach((k, i) => { const r = cast[k], x = (i - (n - 1) / 2) * (n > 3 ? 1.05 : 1.35), pos = Z.clone().add(V(x, 0, Math.abs(x) * .12));
    const other = cast[names[i === 0 ? 1 : 0]];
    applyPose(r, idle(STAND(), t, i * 3 + 1, 1), { pos, yaw: Math.atan2(C.x - pos.x, C.z - pos.z) * .7 + (x < 0 ? .35 : -.35), look: C.clone().lerp(other.headCenter(), .3) });
    r.setFace({ expr: [EXPR.happy, EXPR.neutral, EXPR.smug, EXPR.happy, EXPR.think, EXPR.neutral][i % 6], gaze: r.gazeAt(C) }); });
  first.look(C, Z.clone().add(V(...P.tgt)), P.fov); return first.render(.92, t); };
window.ready = true;
