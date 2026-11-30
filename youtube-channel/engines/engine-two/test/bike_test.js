// Ep5 bike proof: Nev + Jake ride along the schoolyard track. Stills: window.shot('side'|'front'|'close'); clip: window.frame(t)
import { setupScene } from '../scene.js';
import { makeBike, ridePose } from '../bike.js';
import { applyPose } from '../anim.js';
import { EXPR } from '../rig.js';
const S = setupScene({ loc: 'schoolyard', cast: ['nev', 'jake'], focus: null }); const { V, scene, cast, st } = S;
const Z = S.zones.track; const bn = makeBike({ frame: '#4f7fb0', old: true }), bj = makeBike({ frame: '#e0b030' }); scene.add(bn.root, bj.root);
const ride = (rig, bike, x0, zOff, speed, t, seed) => {
  const d = speed * t, pos = V(Z.x + x0 + d, 0, Z.z + zOff), r = bike.place(pos, Math.PI / 2, d, { roll: Math.sin(t * 1.3 + seed) * .03 });
  applyPose(rig, ridePose(r.crank, { lean: .05 }), { pos: r.pos, yaw: r.yaw, look: r.pos.clone().add(V(3, 1.2, 0)) });
  return r.pos;
};
const pose = t => {
  const pn = ride(cast.nev, bn, -8, .2, 3.2, t, 1), pj = ride(cast.jake, bj, -9.4, -1.0, 3.2, t, 4);
  cast.nev.setFace({ expr: EXPR.happy, gaze: cast.nev.gazeAt(pn.clone().add(V(4, 1.2, 0))) }); cast.jake.setFace({ expr: EXPR.happy, gaze: cast.jake.gazeAt(pn.clone().add(V(0, 1.2, 0))) });
  return { pn, pj };
};
const CAM = { side: (P, t) => [P.pn.clone().add(V(.6, 1.0, 4.2)), P.pn.clone().add(V(.3, .75, -.3)), 38],
  front: (P, t) => [P.pn.clone().add(V(3.6, 1.0, 1.6)), P.pn.clone().add(V(0, .8, -.4)), 36],
  close: (P, t) => [P.pn.clone().add(V(2.4, 1.35, 1.9)), P.pn.clone().add(V(0, 1.05, 0)), 32] };
const go = (t, view) => { const P = pose(t); const [c, g, f] = CAM[view](P, t); S.look(c, g, f); };
window.shot = v => { const [view, ts] = v.split('@'); go(+ts || 1, view); return S.render(.9, +ts || 1); };
window.frame = (t, q) => { const view = t < 2.5 ? 'side' : t < 4.5 ? 'front' : 'close'; go(t, view); return S.render(q, t); };
window.ready = true;
