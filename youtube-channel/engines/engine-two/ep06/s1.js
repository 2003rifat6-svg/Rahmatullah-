// Ep6 — "What If Your Winter Picnic Got Snowed In?" ONE continuous scene. Nev, Jake, Mia, Rex picnic in the snow; storm; the food sled
// slides onto the frozen pond; Jake wants to run onto the ice, Mia stops him; rope + scarves pull the sled in; they build a snow shelter.
import * as THREE from 'three';
import { studio } from '../studio.js';
import { makeCast } from '../cast.js';
import { loadScene, actor, perform, exprTrack, lookTrack, EXPR, V, auditLines } from './ep.js';
import { snowWorld, H, POND, lightWinter } from '../env_snow.js';
import { blendShot } from '../camera.js';
import { ease, smooth, STAND, SIT, G, withArms, walkPose, makeWalk } from '../anim.js';
const D = await loadScene('1'), { L, TL } = D;
const st = studio(1920, 1080, { set: 'none' }); const { scene } = st; st.camera.far = 400; st.camera.updateProjectionMatrix();
const W = snowWorld(scene), NAMES = ['nev', 'jake', 'mia', 'rex'], C = makeCast(scene, NAMES);
const BEANIE = { nev: '#d64545', jake: '#2f9e5b', mia: '#f2c14e', rex: '#3a5fd6' };
for (const n of NAMES) { const r = C[n], m = new THREE.MeshStandardMaterial({ color: BEANIE[n], roughness: .9 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(.405, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.15), m); b.position.set(0, .02, -.01); r.head.add(b);
  const p = new THREE.Mesh(new THREE.SphereGeometry(.085, 16, 12), new THREE.MeshStandardMaterial({ color: '#ffffff' })); p.position.set(0, .405, 0); r.head.add(p);
  const s = new THREE.Mesh(new THREE.TorusGeometry(.2, .075, 12, 28), new THREE.MeshStandardMaterial({ color: n === 'mia' ? '#c0392b' : '#f2f2f2', roughness: .95 })); s.rotation.x = Math.PI / 2; s.position.set(0, 0, .02); r.B.neck.add(s); [b, p, s].forEach(o => o.castShadow = true); }
const AN = []; for (const k of D.ids) { const a = D.LN[k].anchor; if (a != null) AN[a] = k; }
const T = k => L(AN[k]).speechStart, E = k => L(AN[k]).speechEnd, S0 = k => L(AN[k]).start;
const IG = V(4.6, 0, 1.6), FP = V(3.6, 0, 6.5), PE = V(.4, 0, 12.4), SB0 = V(-.9, 0, 3.4), SP0 = V(-3.5, 0, -9.5), SHORE = V(0, 0, 5.4);
const tS0 = E(1) + .15, tS1 = tS0 + 3.0, tB0 = E(4) + .05, tB1 = tB0 + .9, tStorm = S0(5) - 2, tSL0 = T(6) + .8, tSL1 = tSL0 + 4.4;
const tRun0 = S0(9) - .3, tPull0 = T(15), tPull1 = S0(17) - .3, tBuild0 = T(18), tBuild1 = E(19), tSit = S0(21) - .2, tEnd = E(23) + .3, tSafe = E(17);
const P0 = { jake: V(-3.0, 0, 3.6), mia: V(-1.4, 0, 3.6), nev: V(.2, 0, 3.6), rex: V(1.8, 0, 3.6) }, EDGE = V(.3, 0, 5.9);
const F = { nev: V(-1.5, 0, 4.3), jake: V(-.5, 0, 4.2), mia: V(.6, 0, 4.3), rex: V(1.7, 0, 4.2) };
const BP = { nev: V(2.2, 0, 3.4), mia: V(3.6, 0, 4.7), jake: V(6.0, 0, 3.2), rex: V(5.4, 0, .9) }, SIT_P = { nev: V(1.8, 0, 5.1), mia: V(3.0, 0, 5.1), rex: V(4.2, 0, 5.1), jake: V(5.4, 0, 5.1) };
const mover = (init, segs) => { const ws = segs.map(([a, b, f, to]) => ({ a, b, f, to, w: makeWalk(f, to, a, b, { stride: .42 }) }));
  return t => { let pos = init.clone(), yaw = null, walking = false, w = null; for (const s of ws) { if (t >= s.b) pos = s.to.clone(); else if (t >= s.a) { w = s.w(t); pos = w.pos; yaw = w.yaw; walking = w.k > 0 && w.k < 1; break; } } return { pos, yaw, walking, w }; }; };
const MV = { nev: mover(P0.nev, [[E(8) + .2, E(8) + 2.0, P0.nev, V(-.9, 0, 4.4)], [E(11) + .1, E(11) + 2.6, V(-.9, 0, 4.4), F.nev], [E(17) + .2, E(17) + 2.8, F.nev, BP.nev], [E(20) + .1, E(20) + 2.6, BP.nev, SIT_P.nev]]),
  jake: mover(P0.jake, [[tRun0, tRun0 + 1.5, P0.jake, EDGE], [E(11) + .1, E(11) + 2.6, EDGE, F.jake], [E(17) + .2, E(17) + 2.8, F.jake, BP.jake], [E(20) + .1, E(20) + 2.6, BP.jake, SIT_P.jake]]),
  mia: mover(P0.mia, [[E(11) + .1, E(11) + 2.6, P0.mia, F.mia], [E(17) + .2, E(17) + 2.8, F.mia, BP.mia], [E(20) + .1, E(20) + 2.6, BP.mia, SIT_P.mia]]),
  rex: mover(P0.rex, [[E(11) + .1, E(11) + 2.6, P0.rex, F.rex], [E(17) + .2, E(17) + 2.8, F.rex, BP.rex], [E(20) + .1, E(20) + 2.6, BP.rex, SIT_P.rex]]) };
const speaker = t => { const k = D.ids.find(k => t >= L(k).start - .1 && t <= L(k).speechEnd + .25); return k ? { NEV: 'nev', JAKE: 'jake', MIA: 'mia', REX: 'rex' }[D.LN[k].who] : null; };
const posNow = n => C[n].root.position;
const pos0x = 3.6; const focus = (n, t) => { const sp = speaker(t); if (t > tSit) return V(pos0x, 0, 9); if (t > E(17) + 1 && t < tBuild1 + 1) return IG; if (t > T(15) - .6 && t < S0(17)) return V(0, 0, 13); if (t > tSL0 && t < tSL1 + 1) return sledPos(t);
  if (sp && sp !== n) return posNow(sp); return n === 'jake' ? posNow('nev') : posNow('mia'); };
function sledPos(t) { if (t < tS0) return SP0; if (t < tS1) { const u = smooth((t - tS0) / (tS1 - tS0)); return SP0.clone().lerp(SB0, Math.pow(u, 1.25)); } if (t < tSL0) return SB0;
  if (t < tSL1) { const k = (t - tSL0) / (tSL1 - tSL0); return SB0.clone().lerp(PE, k * k); } if (t < tPull0) return PE;
  if (t < tPull1) { const k = (t - tPull0) / (tPull1 - tPull0); return PE.clone().lerp(SHORE, smooth(k) + Math.sin(k * 30) * .025 * k * (1 - k)); } return SHORE; }
const throwPose = (t, p) => { const a = smooth((t - (S0(4) + .2)) / .6), b = smooth((t - (tB0 - .15)) / .15); return { ...p, lean: (p.lean || 0) - .1 * a + .25 * b, arms: { ...p.arms, R: { t: V(-.3 + .1 * b, 1.4 - .35 * b, .1 + .5 * b), pole: V(-1, .5, -.5), f: V(0, 1, 0), b: V(0, 0, 1), shape: 'fist' } } }; };
const pullPose = p => ({ ...p, lean: -.22, arms: { L: { t: V(.2, .95, .5), pole: V(1, .4, -.3), f: V(0, 0, 1), b: V(0, 1, 0), shape: 'fist' }, R: { t: V(-.2, .95, .5), pole: V(-1, .4, -.3), f: V(0, 0, 1), b: V(0, 1, 0), shape: 'fist' } } });
const buildPose = p => ({ ...p, lean: .32, arms: { L: { t: V(.3, .5, .5), pole: V(1, .3, -.2), f: V(0, -1, .3), b: V(0, 0, 1), shape: 'open' }, R: { t: V(-.3, .5, .5), pole: V(-1, .3, -.2), f: V(0, -1, .3), b: V(0, 0, 1), shape: 'open' } } });
const stopPose = p => ({ ...p, arms: { ...p.arms, R: { t: V(-.3, 1.25, .45), pole: V(-1, .5, -.3), f: V(0, 1, .3), b: V(0, 0, 1), shape: 'open' } } });
const sitPose = p => { const s = SIT(.14); s.arms = { L: { t: V(.32, .22, -.1), pole: V(1, .6, -.6), f: V(0, -1, -.2), b: V(0, 0, -1), shape: 'open' }, R: { t: V(-.32, .22, -.1), pole: V(-1, .6, -.6), f: V(0, -1, -.2), b: V(0, 0, -1), shape: 'open' } }; return { ...s, nod: p.nod, tilt: p.tilt, breath: p.breath, headYaw: p.headYaw }; };
const A = {}; for (const [i, n] of NAMES.entries()) A[n] = actor(D, n.toUpperCase(), { seed: [1, 3, 5, 7][i], t0: 0, t1: TL.dur });
const PF = {}; for (const n of NAMES) PF[n] = tt => { const m = MV[n](tt); if (m.walking) return walkPose(STAND(), m.w.ph, { stride: m.w.stride });
  const p = A[n].pose(tt); if (tt > tSit) return sitPose(p); if (n === 'jake' && tt > S0(4) && tt < tB1 + .3) return throwPose(tt, p); if (n === 'mia' && tt > S0(10) - .1 && tt < E(10) + .5) return stopPose(p);
  if (tt > T(15) - .6 && tt < tPull1 + .8) return pullPose(p); if ((tt > tBuild0 - .3 && tt < tBuild1) || (n === 'rex' && tt > S0(2) + .3 && tt < S0(2) + 6.8)) return buildPose(p); return p; };
const EX = { nev: [[0, EXPR.happy], [tStorm + 1, EXPR.worried], [tSafe, EXPR.happy]], jake: [[0, EXPR.happy], [S0(7), EXPR.shock], [S0(11), EXPR.worried], [S0(15), EXPR.angry], [tSafe, EXPR.happy]],
  mia: [[0, EXPR.happy], [T(3), EXPR.worried], [S0(10), EXPR.angry], [S0(13), EXPR.think], [tSafe, EXPR.happy]], rex: [[0, EXPR.smug], [tStorm + 1, EXPR.worried], [S0(14), EXPR.happy], [tSafe, EXPR.happy]] };
const LKT = Object.fromEntries(NAMES.map(n => [n, lookTrack(t => { if (t > tB0 - .6 && t < tB1 + .3 && n !== 'jake') return posNow('jake').clone().add(V(0, 1.5, 0)); return focus(n, t).clone().add(V(0, speaker(t) ? 1.3 : 1.0, 0)); })]));
const hd = n => C[n].headCenter();
const cu = (n, dx = .7, d = 4.4, up = 0) => k => { const h = hd(n), sg = dx >= 0 ? 1 : -1, tg = h.clone().add(V(0, -.1, 0));   // camera always on the +z side (the way everyone half-faces), long lens
  return blendShot({ pos: h.clone().add(V(-sg * 1.1, up + .1, 4.4)), tgt: tg, fov: 20 }, { pos: h.clone().add(V(-sg * .9, up + .1, 3.8)), tgt: tg, fov: 19 }, ease(k)); };
const Pd = (pos, tgt, fov) => ({ pos, tgt, fov }), push = (a, b, k) => blendShot(a, b, ease(k)), GC = () => V(0, 0, 0).add(posNow('nev')).add(posNow('jake')).add(posNow('mia')).add(posNow('rex')).multiplyScalar(.25);
const LA = D.ids.map(k => ({ n: { NEV: 'nev', JAKE: 'jake', MIA: 'mia', REX: 'rex' }[D.LN[k].who], a: L(k).start - .05, b: L(k).speechEnd + .45 })).sort((x, y) => x.a - y.a);
const talkShot = t => { let i = 0; while (i + 1 < LA.length && LA[i + 1].a <= t) i++; const l = LA[i]; return cu(l.n, i % 2 ? .7 : -.7)(Math.min(1, Math.max(0, (t - l.a) / (l.b - l.a)))); };
const mid = (a, b) => posNow(a).clone().lerp(posNow(b), .5);
const EV = [[0, T(0) - .1, k => push(Pd(V(-6.5, 2.6, 10.5), V(-1.8, 1.1, 3.4), 44), Pd(V(-5.5, 2.3, 9.2), V(-1.8, 1.1, 3.4), 42), k)],
  [tS0 - .2, tS1 + .6, (k, t) => Pd(V(2.6, 1.5, -2.2), sledPos(t).clone().add(V(0, .9, 0)), 40)],
  [E(2) + .1, E(2) + 3.3, k => Pd(V(5.5, 1.6, 7.4), V(2.6, 1.2, 2.8), 40)],
  [E(4) + .1, E(4) + 1.6, k => { const m = mid('jake', 'nev'); return Pd(V(m.x + .5, 1.6, m.z + 5.8), m.clone().add(V(0, 1.4, 0)), 36); }],
  [tSL0, tSL0 + 2.2, (k, t) => Pd(V(-2.5, 1.9, 2.4), sledPos(t).clone().add(V(0, .6, 0)), 38)], [tSL0 + 2.2, tSL0 + 4.6, k => Pd(V(-5, 1.8, 5.2), V(0, .5, 12), 40)],
  [tRun0, tRun0 + 2.2, k => Pd(V(-2.6, 1.4, 2.8), posNow('jake').clone().add(V(0, 1.2, 0)), 36)],
  [tPull0 + 1.0, tPull0 + 4.5, k => Pd(V(.5, 1.1, 9.4), V(-.3, 1.2, 4.4), 40)], [tPull1 - 3.5, tPull1 + 1.0, k => Pd(V(1.8, 1.2, 8), SHORE.clone().add(V(0, .5, 0)), 38)],
  [T(18) + 2.5, T(18) + 5.5, k => Pd(V(9.5, 2.2, 9.5), IG.clone().add(V(0, .8, 0)), 42)], [E(19) + .3, E(19) + 3.0, k => Pd(V(8, 1.8, 8.4), IG.clone().add(V(0, .8, 0)), 38)],
  [tSit - .2, tSit + 3.0, k => Pd(V(FP.x + .6, 1.5, FP.z + 5.2), V(3.5, 1.0, 5.4), 34)],
  [tEnd, TL.dur + 1, k => { const kk = smooth(k), c = FP.clone(); return Pd(c.clone().add(V(1.0 + 1.2 * kk, 2.4, 8.5)).lerp(c.clone().add(V(.6, 2.6, 9.4)), .5), c.clone().add(V(3.4 * kk, 1.0, 0)), 36 + 6 * kk); }]];
const rope = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 1, 6), new THREE.MeshStandardMaterial({ color: '#8b5a2b', roughness: .9 })); scene.add(rope);
const ball = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 10), new THREE.MeshStandardMaterial({ color: '#ffffff' })); scene.add(ball);
window.frame = (t, q) => {
  const sj = t >= tS0 && t < tS1, stormK = smooth((t - tStorm) / 4) * (t > tSafe ? 1 - .55 * smooth((t - tSafe) / 5) : 1);
  for (const n of NAMES) { const m = MV[n](t); let pos = m.pos.clone(), yaw; if (n === 'jake' && sj) { pos = sledPos(t).clone(); yaw = 0; }
    pos.y = H(pos.x, pos.z) + (n === 'jake' && sj ? .05 : 0); const f = focus(n, t); yaw = yaw ?? (m.walking ? m.yaw : ((t > tSit || (t > E(17) + 1 && t < tBuild1 + 1)) ? 0 : Math.atan2(f.x - pos.x, f.z - pos.z) * .22));
    const lk = LKT[n](t); if (n === 'jake' && sj) { pos.y += 0; }
    perform(C[n], A[n], t, { pos, yaw, look: lk, gaze: lk, expr: exprTrack(EX[n], t), poseFn: n === 'jake' && sj ? (() => { const s = SIT(.16); s.arms = { L: { t: V(.38, 1.5, .1), pole: V(1, .5, -.2), f: V(0, 1, 0), b: V(0, 0, -1), shape: 'open' }, R: { t: V(-.38, 1.5, .1), pole: V(-1, .5, -.2), f: V(0, 1, 0), b: V(0, 0, -1), shape: 'open' } }; return s; }) : PF[n] }); }
  const sp = sledPos(t); W.sled.position.set(sp.x, H(sp.x, sp.z) + (sp.z > 6.8 ? .05 : .02), sp.z); W.sled.rotation.y = t > tSL0 && t < tSL1 ? .6 * ((t - tSL0) / (tSL1 - tSL0)) ** 2 : 0; W.basket.visible = t > tS1;
  const sk = smooth((t - S0(2) - .3) / 6.5); W.snowman.position.set(3.6, H(3.6, 2.2), 2.2); W.snowman.scale.setScalar(Math.max(.001, t < S0(2) + .3 ? .001 : sk)); W.snowman.visible = t > S0(2) + .3;
  const ik = smooth((t - tBuild0) / (tBuild1 - tBuild0)); W.igloo.position.copy(IG).setY(H(IG.x, IG.z)); W.igloo.scale.setScalar(Math.max(.001, ik)); W.igloo.visible = t > tBuild0;
  W.fire.position.copy(FP).setY(H(FP.x, FP.z)); const fo = t > tBuild1 + .3; W.fire.visible = fo; W.fireLight.intensity = fo ? 6 + Math.sin(t * 17) * 1.2 + Math.sin(t * 29) * .8 : 0; W.flame.scale.set(1 + Math.sin(t * 13) * .08, 1 + Math.sin(t * 21) * .15, 1);
  const hb = t > S0(14) + .5 && t < S0(18) + .3, a = V(0, 0, 0).add(posNow('jake')).add(posNow('mia')).multiplyScalar(.5).add(V(0, 1.0, .5)), b = sp.clone().add(V(0, .15, -.6)), dir = b.clone().sub(a);
  rope.visible = hb; rope.position.copy(a).lerp(b, .5); rope.scale.set(1, dir.length(), 1); rope.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  const bu = (t - tB0) / (tB1 - tB0); ball.visible = bu > 0 && bu < 1; if (ball.visible) { const j = posNow('jake').clone().add(V(-.3, 1.4, .3)), nn = posNow('nev').clone().add(V(0, 1.3, 0)); ball.position.copy(j.lerp(nn, bu)).add(V(0, Math.sin(Math.PI * bu) * .7, 0)); }
  W.dome.material.color.setScalar(1 - .45 * stormK); lightWinter(st, scene, V(0, 0, 4), stormK);
  const ev = EV.find(e => t >= e[0] && t < e[1]), cam = ev ? ev[2](Math.min(1, Math.max(0, (t - ev[0]) / (ev[1] - ev[0]))), t) : talkShot(t); st.look(cam.pos, cam.tgt, cam.fov); W.snowfall(t, cam.pos, Math.min(1, stormK + .02));
  st.composer.render(); return st.renderer.domElement.toDataURL('image/jpeg', q); };
window.shot = v => window.frame(+v, .9); window.ready = true; window.DUR = TL.dur;
window.audit = () => JSON.stringify(auditLines(D, C, st.camera, t => window.frame(t, .2)));
