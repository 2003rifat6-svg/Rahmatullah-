// Ep5 scene 5 — BEHIND THE BLEACHERS. Rex leans in to Brock and Dash: the course goes around Miller's Pond, but a dirt
// path cuts straight through the woods. Brock: "Isn't that… cheating?" Rex: "It's called being smart." Dash: "Super smart."
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, auditLines } from './ep.js';
import { blendShot } from '../camera.js';
import { ease, STAND, G, withArms } from '../anim.js';
const D = await loadScene('5'), { L, TL } = D;
const S0 = setupScene({ loc: 'schoolyard', cast: ['rex', 'brock', 'dash'], crowd: null }); const S = S0, { cast: C, scene } = S;
const B = S.zones.bleachers, M = B.clone().add(V(-2, 0, 7.5));         // huddle spot behind the bleachers
const P = { rex: M.clone().add(V(0, 0, -.75)), brock: M.clone().add(V(.85, 0, .5)), dash: M.clone().add(V(-.85, 0, .5)) };
const huddle = n => { const p = P[n]; return Math.atan2(M.x - p.x, M.z - p.z); };
const lean = (l = .22) => () => ({ ...STAND(), lean: l });
const A = {
  rex: actor(D, 'REX', { seed: 7, t0: 0, t1: TL.dur, moods: { 30: 'excited' }, scriptWins: [[L(28).start + 2.6, L(28).speechEnd + .2, () => ({ ...withArms(STAND(), G.point(1), null), lean: .2 }), .3, .4], [L(30).speechEnd - .4, TL.dur, () => ({ ...withArms(STAND(), G.cross(1), G.cross(-1)), lean: -.05 }), .4, .4]] }),
  brock: actor(D, 'BROCK', { seed: 9, t0: 0, t1: TL.dur, scriptWins: [[0, TL.dur, lean(.12), .2, .2]] }),
  dash: actor(D, 'DASH', { seed: 11, t0: 0, t1: TL.dur, scriptWins: [[0, TL.dur, lean(.18), .2, .2]] }),
};
const hd = n => C[n].headCenter();
const lookOf = n => lookTrack(t => { const sp = D.ids.find(k => t >= D.L(k).start - .2 && t <= D.L(k).speechEnd + .3), who = sp ? { REX: 'rex', BROCK: 'brock', DASH: 'dash' }[D.LN[sp].who] : 'rex';
  if (n === 'rex') { if (t > L(28).start + 2.6 && t < L(28).speechEnd) return M.clone().add(V(6, 1.4, 7)); return who === 'rex' ? (Math.floor(t / 2.2) % 2 ? hd('brock') : hd('dash')) : hd(who); }
  return who === n ? hd('rex') : hd(who); });
const LK = Object.fromEntries(Object.keys(P).map(n => [n, lookOf(n)]));
const E = { rex: [[0, EXPR.smug], [L(29).speechEnd, EXPR.angry], [L(30).start + .6, EXPR.smug]], brock: [[0, EXPR.neutral], [L(29).start, EXPR.worried], [L(30).speechEnd, EXPR.happy]], dash: [[0, EXPR.happy]] };
const Pd = (pos, tgt, fov) => ({ pos, tgt, fov }), push = (a, b, k) => blendShot(a, b, ease(k));
const cu = (n, k, dx = .5, up = .05) => { const h = hd(n), d = h.clone().sub(M.clone().setY(h.y)).normalize(), sd = V(-d.z, 0, d.x); return push(Pd(h.clone().addScaledVector(d, -2.6).addScaledVector(sd, dx).add(V(0, up, 0)), h.clone().add(V(0, -.1, 0)), 27), Pd(h.clone().addScaledVector(d, -2.2).addScaledVector(sd, dx * .8).add(V(0, up, 0)), h.clone().add(V(0, -.08, 0)), 26), k); };
const rexCU = k => { const h = hd('rex'); return push(Pd(h.clone().add(V(.2, .05, 2.5)), h.clone().add(V(0, -.12, 0)), 28), Pd(h.clone().add(V(.15, .05, 2.05)), h.clone().add(V(0, -.1, 0)), 27), k); };
const SH = [
  [0, L(28).start + 2.6, 'est', k => push(Pd(M.clone().add(V(-3.0, 2.1, -2.6)), M.clone().add(V(0, 1.1, 0)), 42), Pd(M.clone().add(V(-2.4, 1.9, -2.0)), M.clone().add(V(0, 1.15, 0)), 40), k)],
  [L(28).start + 2.6, L(29).start - .1, 'rex', k => cu('rex', k, .2, .3)],
  [L(29).start - .1, L(30).start - .1, 'brock', k => cu('brock', k, .5, .25)],
  [L(30).start - .1, L(31).start - .1, 'rex2', k => cu('rex', k, .25, .35)],
  [L(31).start - .1, TL.dur + 1, 'dash', k => cu('dash', k, -.5, .25)],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.frame = (t, q) => {
  for (const n of Object.keys(P)) perform(C[n], A[n], t, { pos: P[n], yaw: n === 'rex' ? huddle(n) * .35 : huddle(n) * .8, look: LK[n](t), gaze: LK[n](t), expr: exprTrack(E[n], t) });
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov);
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true; window.DUR = TL.dur;
window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame));
