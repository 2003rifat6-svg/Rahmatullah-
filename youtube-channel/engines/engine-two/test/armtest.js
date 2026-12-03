// arm/body separation check: Jake (green) + Nev (orange) with hands in front of the chest
import { setupInt, EXPR } from './int/int_common.js';
import { STAND, G, withArms, applyPose } from '../anim.js';
const S = await setupInt('classroom'); const { V, nev, jake } = S;
const P = { cross: () => withArms(STAND(), G.cross(1), G.cross(-1)), hold: () => withArms(STAND(), G.hold(1), G.hold(-1)), talk: () => withArms(STAND(), G.talkLow(1), G.talkLow(-1)), pocket: () => withArms(STAND(), G.pocket(1), G.pocket(-1)) };
window.shot = v => { applyPose(jake, P[v](), { pos: V(-.45, 0, -1.2), yaw: .35, look: V(1, 1.5, 3) }); applyPose(nev, P[v](), { pos: V(.6, 0, -1.2), yaw: -.35, look: V(-1, 1.5, 3) });
  jake.setFace({ expr: EXPR.happy }); nev.setFace({ expr: EXPR.happy }); S.look(true ? V(1.6, 1.3, 2.0) : V(0, 1.25, 2.6), V(0, 1.05, -1.2), 30); return S.render(.9); };
window.ready = true;
