// Ep5 bike proof v2: Nev + Jake ride AROUND the schoolyard track (ellipse, follows the curve). Stills: shot('side@1'); clip: frame(t)
import { setupScene } from '../scene.js';
import { makeBike, ridePose } from '../bike.js';
import { applyPose } from '../anim.js';
import { EXPR } from '../rig.js';
const S = setupScene({ loc: 'schoolyard', cast: ['nev', 'jake'] }); const { V, scene, cast, THREE } = S;
const F = S.zones.field; const bn = makeBike({ frame: '#4f7fb0', old: true }), bj = makeBike({ frame: '#e0b030' }); scene.add(bn.root, bj.root);
// arc-length table along the track ellipse (x stretched 1.55), lane radius R
const lane = R => { const N = 2000, pts = [], acc = [0]; for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 - .9 + i / N * Math.PI * 2; pts.push(V(F.x + 1.55 * R * Math.cos(a), 0, F.z + R * Math.sin(a))); if (i) acc.push(acc[i - 1] + pts[i].distanceTo(pts[i - 1])); }
  return s => { let i = acc.findIndex(v => v >= s); if (i < 1) i = 1; const k = (s - acc[i - 1]) / (acc[i] - acc[i - 1]), p = pts[i - 1].clone().lerp(pts[i], k), d = pts[i].clone().sub(pts[i - 1]); return { p, yaw: Math.atan2(d.x, d.z) }; }; };
const LN = lane(12.0), LJ = lane(13.1);
const ride = (rig, bike, L, s0, speed, t) => { const d = speed * t, q = L(s0 + d), r = bike.place(q.p, q.yaw, d);
  applyPose(rig, ridePose(r.crank, { lean: .05 }), { pos: r.pos, yaw: r.yaw, look: r.pos.clone().add(V(Math.sin(r.yaw) * 4, 1.2, Math.cos(r.yaw) * 4)) }); return r; };
const local = (r, x, y, z) => r.pos.clone().add(V(x, y, z).applyAxisAngle(V(0, 1, 0), r.yaw));
const pose = t => { const rn = ride(cast.nev, bn, LN, 6, 3.4, t), rj = ride(cast.jake, bj, LJ, 4.6, 3.4, t);
  cast.nev.setFace({ expr: EXPR.happy, gaze: cast.nev.gazeAt(local(rn, 0, 1.2, 4)) }); cast.jake.setFace({ expr: EXPR.happy, gaze: cast.jake.gazeAt(cast.nev.headCenter()) }); return rn; };
const CAM = { side: r => [local(r, -4.4, 1.0, .9), local(r, -.3, .8, .3), 40], front: r => [local(r, -1.6, 1.0, 3.8), local(r, .4, .85, 0), 38], close: r => [local(r, -2.2, 1.45, 2.8), local(r, 0, 1.2, 0), 34] };
const go = (t, view) => { const r = pose(t); const [c, g, f] = CAM[view](r); S.look(c, g, f); };
window.shot = v => { const [view, ts] = v.split('@'); go(+ts || 1, view); return S.render(.9, +ts || 1); };
window.frame = (t, q) => { go(t, t < 3.5 ? 'side' : t < 6.5 ? 'front' : 'close'); return S.render(q, t); };
window.ready = true;
