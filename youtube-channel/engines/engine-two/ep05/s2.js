// Ep5 scene 2 — SCHOOL YARD, morning assembly. Dr. Lane announces the Fun Day Bike Race; a sheet flies off the prize bike
// (the shiny red Thunderbolt X). Jake + Mia react, Rex claims it (Brock + Dash agree), Nev thinks he has never won anything.
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, makeBike, auditLines, clearView } from './ep.js';
import { awardStage } from '../props.js';
import { shot, blendShot } from '../camera.js';
import { ease, smooth, STAND, G, withArms } from '../anim.js';
import * as THREE from 'three';
const D = await loadScene('2'), { L, TL } = D;
const ST = V(0, 0, -6.6);
const kids = { nev: V(-1.5, 0, -2.0), jake: V(-2.6, 0, -1.6), mia: V(-.45, 0, -1.75), rex: V(1.9, 0, -2.0), brock: V(3.05, 0, -1.6), dash: V(.95, 0, -1.45) };
const extras = []; for (let i = 0; i < 14; i++) { const x = -4.6 + (i % 7) * 1.45 + (Math.floor(i / 7) % 2) * .6, z = -.2 + Math.floor(i / 7) * 1.25; extras.push({ kind: 'spot', pos: V(x, 0, z), yaw: Math.PI + (((i * 5) % 7) - 3) * .06, act: t => (t > 14 && t < 17.5 && i % 2 ? 'clap' : i % 5 === 0 ? 'talk' : 'idle') }); }
const S = setupScene({ loc: 'schoolyard', cast: ['judge', ...Object.keys(kids)], crowd: extras, focus: ST }); const { cast: C, scene } = S;
const stage = awardStage(scene, ST, { title: 'FUN DAY' }); stage.trophy.visible = false;
const LP = stage.podium.clone().setY(.6), BP = ST.clone().add(V(1.1, .6, .1));
const prize = makeBike({ frame: '#d62d2d' }); scene.add(prize.root); prize.place(BP, Math.PI / 2 - .35, 0, { speed: 0 });
// lightning decals on the frame
{ const m = new THREE.MeshStandardMaterial({ color: '#f2d24a', emissive: '#f2d24a', emissiveIntensity: .3 }); for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.06, .1); sh.lineTo(.03, .1); sh.lineTo(.08, .2); sh.lineTo(-.01, .08); sh.lineTo(.02, .08); sh.lineTo(-.03, 0);
  const d = new THREE.Mesh(new THREE.ShapeGeometry(sh), m); d.position.set(s * .03, .5, .12); d.rotation.y = s * Math.PI / 2; d.scale.setScalar(1.2); prize.root.add(d); } }
const cloth = new THREE.Mesh((() => { const g = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 1.9); g.scale(.45, .78, .9); return g; })(), new THREE.MeshStandardMaterial({ color: '#1f3b5c', roughness: .9, side: THREE.DoubleSide })); cloth.castShadow = true; scene.add(cloth);
const tRev = L(2).speechEnd + .15;
const AUD = V(0, 1.5, 6);
const A = {
  judge: actor(D, 'LANE', { seed: 21, t0: 0, t1: TL.dur, moods: { 1: 'excited', 2: 'excited' }, scriptWins: [[tRev - .2, tRev + 1.6, () => withArms(STAND(), G.point(1), null), .3, .5]] }),
  nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur }), jake: actor(D, 'JAKE', { seed: 3, t0: 0, t1: TL.dur, moods: { 3: 'excited' } }),
  mia: actor(D, 'MIA', { seed: 5, t0: 0, t1: TL.dur, moods: { 4: 'excited' } }), rex: actor(D, 'REX', { seed: 7, t0: 0, t1: TL.dur, scriptWins: [[L(5).speechEnd + .2, TL.dur, () => withArms(STAND(), G.cross(1), G.cross(-1)), .5, .5]] }),
  brock: actor(D, 'BROCK', { seed: 9, t0: 0, t1: TL.dur }), dash: actor(D, 'DASH', { seed: 11, t0: 0, t1: TL.dur }),
};
const hd = n => C[n].headCenter();
const lookOf = n => lookTrack(t => { const p = kids[n] || LP;
  if (n === 'judge') return t < tRev - .3 ? AUD : t < tRev + 1.2 ? BP.clone().add(V(0, .6, 0)) : AUD.clone().lerp(V(0, 1.4, -1.8), .5);
  if (t > L(5).start - .3 && t < L(7).speechEnd + .3 && ['nev', 'jake', 'mia'].includes(n)) return kids.rex.clone().add(V(0, 1.5, 0));
  if (['brock', 'dash'].includes(n) && t > L(5).start) return kids.rex.clone().add(V(0, 1.5, 0));
  if (n === 'rex' && t > L(5).start - .3) return V(-.6, 1.45, -4.2);
  if (n === 'jake' && t > L(3).start - .3 && t < L(3).speechEnd) return V(-2.2, 1.45, -4.8);
  return t > tRev - .2 && t < L(8).start ? BP.clone().add(V(0, .7, 0)) : LP.clone().add(V(0, 1.6, 0)); });
const LK = Object.fromEntries(['judge', ...Object.keys(kids)].map(n => [n, lookOf(n)]));
const E = { judge: [[0, EXPR.happy]], nev: [[0, EXPR.neutral], [tRev, EXPR.shock], [tRev + 1.4, EXPR.happy], [L(5).start + .3, EXPR.worried], [L(8).start, EXPR.sad], [L(8).speechEnd, EXPR.think]],
  jake: [[0, EXPR.neutral], [tRev, EXPR.shock], [tRev + 1, EXPR.happy], [L(5).speechEnd, EXPR.angry]], mia: [[0, EXPR.neutral], [tRev, EXPR.shock], [tRev + 1.2, EXPR.happy], [L(5).speechEnd, EXPR.think]],
  rex: [[0, EXPR.smug]], brock: [[0, EXPR.neutral], [L(5).start, EXPR.smug]], dash: [[0, EXPR.neutral], [L(5).start, EXPR.happy]] };
const Pd = (pos, tgt, fov) => ({ pos, tgt, fov }), push = (a, b, k) => blendShot(a, b, ease(k));
const l1 = L(1).start, l3 = L(3).start, l4 = L(4).start, l5 = L(5).start, l6 = L(6).start, l8 = L(8).start;
const SH = [
  [0, l1 + 1.2, 'est', k => push(Pd(V(5.5, 3.6, 6.5), V(0, 1.3, -4.5), 44), Pd(V(4.2, 3.0, 4.8), V(0, 1.4, -4.6), 40), k)],
  [l1 + 1.2, tRev - .3, 'lane', k => { const h = hd('judge'); return push(Pd(h.clone().add(V(1.6, -.25, 3.4)), h.clone().add(V(0, -.2, 0)), 30), Pd(h.clone().add(V(1.2, -.2, 2.7)), h.clone().add(V(0, -.15, 0)), 29), k); }],
  [tRev - .3, tRev + 2.2, 'reveal', k => push(Pd(BP.clone().add(V(-.6, .9, 2.8)), BP.clone().add(V(0, .45, 0)), 34), Pd(BP.clone().add(V(-.4, .75, 2.0)), BP.clone().add(V(0, .45, 0)), 32), k)],
  [tRev + 2.2, l4 - .2, 'jake', k => { const h = hd('jake'); return push(Pd(h.clone().add(V(-.8, .05, -2.5)), h.clone().add(V(0, -.1, 0)), 27), Pd(h.clone().add(V(-.7, .05, -2.1)), h.clone().add(V(0, -.08, 0)), 27), k); }],
  [l4 - .2, l5 - .2, 'mia', k => { const h = hd('mia'); return push(Pd(h.clone().add(V(-.6, .05, -2.6)), h.clone().add(V(0, -.1, 0)), 28), Pd(h.clone().add(V(-.5, .05, -2.2)), h.clone().add(V(0, -.08, 0)), 27), k); }],
  [l5 - .2, l6 - .15, 'rex', k => { const h = hd('rex'); return push(Pd(h.clone().add(V(-.9, -.05, -2.9)), h.clone().add(V(0, -.2, 0)), 30), Pd(h.clone().add(V(-.7, -.04, -2.4)), h.clone().add(V(0, -.15, 0)), 29), k); }],
  [l6 - .15, l8 - .3, 'gang', k => { const m = hd('brock').lerp(hd('dash'), .5); return push(Pd(m.clone().add(V(-.6, .1, -4.6)), m.clone().add(V(0, -.3, 0)), 36), Pd(m.clone().add(V(-.5, .1, -3.9)), m.clone().add(V(0, -.25, 0)), 33), k); }],
  [l8 - .3, TL.dur - 1.0, 'nev', k => { const h = hd('nev'); return push(Pd(h.clone().add(V(-.15, .02, -2.5)), h.clone().add(V(0, -.08, 0)), 28), Pd(h.clone().add(V(-.12, .02, -1.75)), h.clone().add(V(0, -.05, 0)), 26), k); }],
  [TL.dur - 1.0, TL.dur + 1, 'out', k => push(Pd(V(-3.5, 2.2, 3.5), V(-1, 1.3, -3), 42), Pd(V(-3.9, 2.4, 4.2), V(-1, 1.3, -3), 43), k)],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
clearView(S, [S.crowd]);
window.frame = (t, q) => {
  perform(C.judge, A.judge, t, { pos: LP, yaw: .25, look: LK.judge(t), gaze: LK.judge(t), expr: exprTrack(E.judge, t) });
  for (const n of Object.keys(kids)) { const p = kids[n], lk = LK[n](t), yaw = Math.atan2(lk.x - p.x, lk.z - p.z) * .5 + Math.PI * .5 * (lk.z < p.z ? 1 : 0) + (lk.z < p.z ? Math.PI * .5 : 0);
    const face = Math.atan2(LP.x - p.x, LP.z - p.z); perform(C[n], A[n], t, { pos: p, yaw: face, look: lk, gaze: lk, expr: exprTrack(E[n], t) }); }
  const k = smooth((t - tRev) / .7); cloth.position.copy(BP).add(V(-.1 + k * 1.6, .02 + Math.sin(k * Math.PI) * 1.4 + k * .3, k * -.8)); cloth.rotation.set(k * 1.2, k * 2, k * .8); cloth.visible = k < .98; cloth.scale.setScalar(1 - k * .3);
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov);
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true; window.DUR = TL.dur;
window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame));
