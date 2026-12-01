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
const T = k => L(k).speechStart, E = k => L(k).speechEnd, S0 = k => L(k).start;
const IG = V(4.6, 0, 1.6), FP = V(3.2, 0, 5.2), PE = V(.4, 0, 12.4), SB0 = V(-.9, 0, 3.4), SP0 = V(-3.5, 0, -9.5), SHORE = V(0, 0, 5.4);
const tS0 = E(1) + .15, tS1 = S0(2) - .2, tSn0 = E(2) + .1, tSn1 = T(3) - .2, tB0 = E(4) + .05, tB1 = tB0 + .9, tStorm = S0(5) - 2, tSL0 = T(6) + .8, tSL1 = S0(8) - .05;
const tRun0 = S0(9) - .3, tPull0 = T(15), tPull1 = S0(17) - .3, tBuild0 = T(18), tBuild1 = E(19), tSit = S0(21) - .2, tEnd = E(23) + .3, tSafe = E(17);
const P0 = { nev: V(-1.2, 0, 3.6), jake: V(-2.9, 0, 3.2), mia: V(-2.0, 0, 4.6), rex: V(1.2, 0, 2.4) }, EDGE = V(.3, 0, 5.9);
const F = { nev: V(-1.5, 0, 4.3), jake: V(-.5, 0, 4.2), mia: V(.6, 0, 4.3), rex: V(1.7, 0, 4.2) };
const BP = { nev: V(2.2, 0, 3.4), mia: V(3.6, 0, 4.7), jake: V(6.0, 0, 3.2), rex: V(5.4, 0, .9) }, SIT_P = { nev: V(2.0, 0, 5.1), jake: V(4.5, 0, 5.4), mia: V(3.2, 0, 6.3), rex: V(3.4, 0, 4.2) };
const mover = (init, segs) => { const ws = segs.map(([a, b, f, to]) => ({ a, b, f, to, w: makeWalk(f, to, a, b, { stride: .42 }) }));
  return t => { let pos = init.clone(), yaw = null, walking = false, w = null; for (const s of ws) { if (t >= s.b) pos = s.to.clone(); else if (t >= s.a) { w = s.w(t); pos = w.pos; yaw = w.yaw; walking = w.k > 0 && w.k < 1; break; } } return { pos, yaw, walking, w }; }; };
const MV = { nev: mover(P0.nev, [[E(8) + .2, S0(9), P0.nev, V(-.9, 0, 4.4)], [E(11) + .1, S0(13) - .1, V(-.9, 0, 4.4), F.nev], [E(17) + .2, S0(18) + .6, F.nev, BP.nev], [E(20) + .1, S0(21) - .3, BP.nev, SIT_P.nev]]),
  jake: mover(P0.jake, [[tRun0, tRun0 + 1.5, P0.jake, EDGE], [E(11) + .1, S0(13) - .1, EDGE, F.jake], [E(17) + .2, S0(18) + .6, F.jake, BP.jake], [E(20) + .1, S0(21) - .3, BP.jake, SIT_P.jake]]),
  mia: mover(P0.mia, [[E(11) + .1, S0(13) - .1, P0.mia, F.mia], [E(17) + .2, S0(18) + .6, F.mia, BP.mia], [E(20) + .1, S0(21) - .3, BP.mia, SIT_P.mia]]),
  rex: mover(P0.rex, [[E(11) + .1, S0(13) - .1, P0.rex, F.rex], [E(17) + .2, S0(18) + .6, F.rex, BP.rex], [E(20) + .1, S0(21) - .3, BP.rex, SIT_P.rex]]) };
const speaker = t => { const k = D.ids.find(k => t >= S0(k) - .1 && t <= E(k) + .25); return k ? { NEV: 'nev', JAKE: 'jake', MIA: 'mia', REX: 'rex' }[D.LN[k].who] : null; };
const posNow = n => C[n].root.position;
const focus = (n, t) => { const sp = speaker(t); if (t > tSit) return FP; if (t > S0(17) && t < tBuild1 + 1) return IG; if (t > S0(13) - .3 && t < S0(17)) return V(0, 0, 13); if (t > tSL0 && t < tSL1 + 1) return sledPos(t);
  if (sp && sp !== n) return posNow(sp); return n === 'jake' ? posNow('nev') : posNow('mia'); };
function sledPos(t) { if (t < tS0) return SP0; if (t < tS1) { const u = smooth((t - tS0) / (tS1 - tS0)); return SP0.clone().lerp(SB0, Math.pow(u, 1.25)); } if (t < tSL0) return SB0;
  if (t < tSL1) { const k = (t - tSL0) / (tSL1 - tSL0); return SB0.clone().lerp(PE, k * k); } if (t < tPull0) return PE;
  if (t < tPull1) { const k = (t - tPull0) / (tPull1 - tPull0); return PE.clone().lerp(SHORE, smooth(k) + Math.sin(k * 30) * .025 * k * (1 - k)); } return SHORE; }
const throwPose = (t, p) => { const a = smooth((t - (S0(4) + .2)) / .6), b = smooth((t - (tB0 - .15)) / .15); return { ...p, lean: (p.lean || 0) - .1 * a + .25 * b, arms: { ...p.arms, R: { t: V(-.3 + .1 * b, 1.4 - .35 * b, .1 + .5 * b), pole: V(-1, .5, -.5), f: V(0, 1, 0), b: V(0, 0, 1), shape: 'fist' } } }; };
const pullPose = p => ({ ...p, lean: -.22, arms: { L: { t: V(.2, .95, .5), pole: V(1, .4, -.3), f: V(0, 0, 1), b: V(0, 1, 0), shape: 'fist' }, R: { t: V(-.2, .95, .5), pole: V(-1, .4, -.3), f: V(0, 0, 1), b: V(0, 1, 0), shape: 'fist' } } });
const buildPose = p => ({ ...p, lean: .32, arms: { L: { t: V(.3, .5, .5), pole: V(1, .3, -.2), f: V(0, -1, .3), b: V(0, 0, 1), shape: 'open' }, R: { t: V(-.3, .5, .5), pole: V(-1, .3, -.2), f: V(0, -1, .3), b: V(0, 0, 1), shape: 'open' } } });
const stopPose = p => ({ ...p, arms: { ...p.arms, R: { t: V(-.3, 1.25, .45), pole: V(-1, .5, -.3), f: V(0, 1, .3), b: V(0, 0, 1), shape: 'open' } } });
const sitPose = p => { const s = SIT(.14); s.arms = { L: { t: V(.32, .22, -.1), pole: V(1, .6, -.6), f: V(0, -1, -.2), b: V(0, 0, -1), shape: 'open' }, R: { t: V(-.32, .22, -.1), pole: V(-1, .6, -.6), f: V(0, -1, -.2), b: V(0, 0, -1), shape: 'open' } }; return { ...s, nod: p.nod, tilt: p.tilt, breath: p.breath, headYaw: p.headYaw }; };
const A = {}; for (const [i, n] of NAMES.entries()) A[n] = actor(D, n.toUpperCase(), { seed: [1, 3, 5, 7][i], t0: 0, t1: TL.dur, moods: { 4: 'excited', 7: 'excited', 9: 'excited', 15: 'excited', 21: 'excited' } });
const PF = {}; for (const n of NAMES) PF[n] = tt => { const m = MV[n](tt); if (m.walking) return walkPose(STAND(), m.w.ph, { stride: m.w.stride });
  const p = A[n].pose(tt); if (tt > tSit) return sitPose(p); if (n === 'jake' && tt > S0(4) && tt < tB1 + .3) return throwPose(tt, p); if (n === 'mia' && tt > S0(10) - .1 && tt < E(10) + .5) return stopPose(p);
  if (tt > S0(13) && tt < tPull1 + .8) return pullPose(p); if ((tt > tBuild0 - .3 && tt < tBuild1) || (n === 'rex' && tt > S0(2) + .3 && tt < tSn1 + .2)) return buildPose(p); return p; };
const EX = { nev: [[0, EXPR.happy], [tStorm + 1, EXPR.worried], [tSafe, EXPR.happy]], jake: [[0, EXPR.happy], [S0(7), EXPR.shock], [S0(11), EXPR.worried], [S0(15), EXPR.angry], [tSafe, EXPR.happy]],
  mia: [[0, EXPR.happy], [T(3), EXPR.worried], [S0(10), EXPR.angry], [S0(13), EXPR.think], [tSafe, EXPR.happy]], rex: [[0, EXPR.smug], [tStorm + 1, EXPR.worried], [S0(14), EXPR.happy], [tSafe, EXPR.happy]] };
const LKT = Object.fromEntries(NAMES.map(n => [n, lookTrack(t => { if (t > tB0 - .6 && t < tB1 + .3 && n !== 'jake') return posNow('jake').clone().add(V(0, 1.5, 0)); return focus(n, t).clone().add(V(0, speaker(t) ? 1.3 : 1.0, 0)); })]));
const hd = n => C[n].headCenter();
const cu = (n, dx = .7, d = 2.5, up = .02) => k => { const y = C[n].root.rotation.y, f = V(Math.sin(y), 0, Math.cos(y)), sd = V(f.z, 0, -f.x), h = hd(n);
  return blendShot({ pos: h.clone().addScaledVector(f, d).addScaledVector(sd, dx).add(V(0, up, 0)), tgt: h.clone().add(V(0, -.1, 0)), fov: 27 }, { pos: h.clone().addScaledVector(f, d * .86).addScaledVector(sd, dx * .85).add(V(0, up, 0)), tgt: h.clone().add(V(0, -.08, 0)), fov: 26 }, ease(k)); };
const Pd = (pos, tgt, fov) => ({ pos, tgt, fov }), push = (a, b, k) => blendShot(a, b, ease(k)), GC = () => V(0, 0, 0).add(posNow('nev')).add(posNow('jake')).add(posNow('mia')).add(posNow('rex')).multiplyScalar(.25);
const SH = [
  [0, T(0), k => push(Pd(V(-6.5, 2.6, 10.5), V(-1.8, 1.1, 3.4), 44), Pd(V(-5.5, 2.3, 9.2), V(-1.8, 1.1, 3.4), 42), k)], [T(0), S0(1) - .1, cu('jake')], [S0(1) - .1, tS0 - .2, cu('nev')],
  [tS0 - .2, tS1 + .6, k => { const s = sledPos(tS0 + k * (tS1 - tS0)); return Pd(V(2.6, 1.5, -2.2), s.clone().add(V(0, .9, 0)), 40); }],
  [tS1 + .6, S0(2) - .05, k => Pd(V(2.5, 1.3, 7), V(-1, 1, 3.5), 40)], [S0(2) - .05, tSn0 + .3, cu('rex', -.7)], [tSn0 + .3, S0(3) - .1, k => Pd(V(4.5, 1.6, 6.4), V(1.4, 1.2, 2.4), 40)],
  [S0(3) - .1, S0(4) - .1, cu('mia', .5)], [S0(4) - .1, E(4) + .1, cu('jake')], [E(4) + .1, S0(5) - .1, k => { const m = posNow('jake').clone().lerp(posNow('nev'), .5); return Pd(V(m.x + .5, 1.6, m.z + 5.8), m.clone().add(V(0, 1.4, 0)), 36); }],
  [S0(5) - .1, S0(6) - .1, cu('nev')], [S0(6) - .1, tSL0 + 1.2, cu('mia', -.6)], [tSL0 + 1.2, S0(7) - .05, k => Pd(V(-2.5, 1.9, 2.4), sledPos(tSL0 + 1.5 + k).clone().add(V(0, .6, 0)), 38)],
  [S0(7) - .05, S0(8) - .05, cu('jake')], [S0(8) - .05, S0(9) - .05, k => Pd(V(-5, 1.8, 5.2), V(0, .5, 12), 40)], [S0(9) - .05, tRun0 + 1.5, cu('jake', .6, 2.9, .3)], [tRun0 + 1.5, S0(10) - .05, k => Pd(V(-2.6, 1.4, 2.8), EDGE.clone().add(V(0, 1.3, 0)), 36)],
  [S0(10) - .05, S0(11) - .05, cu('mia', .6)], [S0(11) - .05, S0(12) - .05, cu('jake')], [S0(12) - .05, S0(13) - .05, cu('nev')], [S0(13) - .05, S0(14) - .05, cu('mia')], [S0(14) - .05, T(15) - .4, cu('rex', -.6)],
  [T(15) - .4, S0(16) - .05, cu('jake', .6)], [S0(16) - .05, tPull1 - .3, k => Pd(V(.5, 1.1, 9.4), V(-.3, 1.2, 4.4), 40)], [tPull1 - .3, S0(17) - .02, k => Pd(V(1.8, 1.2, 8), SHORE.clone().add(V(0, .5, 0)), 38)],
  [S0(17) - .02, S0(18) - .05, cu('mia', .5)], [S0(18) - .05, E(18) + .2, cu('rex', -.6)], [E(18) + .2, S0(19) - .05, k => Pd(V(9.5, 2.2, 9.5), IG.clone().add(V(0, .8, 0)), 42)], [S0(19) - .05, E(19) + .3, cu('nev', .8, 2.6)],
  [E(19) + .3, S0(20) - .05, k => Pd(V(8, 1.8, 8.4), IG.clone().add(V(0, .8, 0)), 38)], [S0(20) - .05, S0(21) - .05, cu('jake', -.6)], [S0(21) - .05, S0(22) - .05, cu('mia', .6)], [S0(22) - .05, S0(23) - .05, cu('rex', -.5)], [S0(23) - .05, tEnd, cu('nev', .6)],
  [tEnd, TL.dur + 1, k => { const kk = smooth(k), c = FP.clone(); return Pd(c.clone().add(V(1.0 + 1.2 * kk, 2.4, 8.5)).lerp(c.clone().add(V(.6, 2.6, 9.4)), .5), c.clone().add(V(3.4 * kk, 1.0, 0)), 36 + 6 * kk); }]];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
const rope = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 1, 6), new THREE.MeshStandardMaterial({ color: '#8b5a2b', roughness: .9 })); scene.add(rope);
const ball = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 10), new THREE.MeshStandardMaterial({ color: '#ffffff' })); scene.add(ball);
window.frame = (t, q) => {
  const sj = t >= tS0 && t < tS1, stormK = smooth((t - tStorm) / 4) * (t > tSafe ? 1 - .55 * smooth((t - tSafe) / 5) : 1);
  for (const n of NAMES) { const m = MV[n](t); let pos = m.pos.clone(), yaw; if (n === 'jake' && sj) { pos = sledPos(t).clone(); yaw = 0; }
    pos.y = H(pos.x, pos.z) + (n === 'jake' && sj ? .05 : 0); const f = focus(n, t); yaw = yaw ?? (m.walking ? m.yaw : Math.atan2(f.x - pos.x, f.z - pos.z));
    const lk = LKT[n](t); if (n === 'jake' && sj) { pos.y += 0; }
    perform(C[n], A[n], t, { pos, yaw, look: lk, gaze: lk, expr: exprTrack(EX[n], t), poseFn: n === 'jake' && sj ? (() => { const s = SIT(.16); s.arms = { L: { t: V(.38, 1.5, .1), pole: V(1, .5, -.2), f: V(0, 1, 0), b: V(0, 0, -1), shape: 'open' }, R: { t: V(-.38, 1.5, .1), pole: V(-1, .5, -.2), f: V(0, 1, 0), b: V(0, 0, -1), shape: 'open' } }; return s; }) : PF[n] }); }
  const sp = sledPos(t); W.sled.position.set(sp.x, H(sp.x, sp.z) + (sp.z > 6.8 ? .05 : .02), sp.z); W.sled.rotation.y = t > tSL0 && t < tSL1 ? .6 * ((t - tSL0) / (tSL1 - tSL0)) ** 2 : 0; W.basket.visible = t > tS1;
  const sk = smooth((t - tSn0 + 3.4) / (tSn1 - tSn0 + 3.4)); W.snowman.position.set(2.2, H(2.2, 1.2), 1.2); W.snowman.scale.setScalar(Math.max(.001, t < S0(2) + .3 ? .001 : sk)); W.snowman.visible = t > S0(2) + .3;
  const ik = smooth((t - tBuild0) / (tBuild1 - tBuild0)); W.igloo.position.copy(IG).setY(H(IG.x, IG.z)); W.igloo.scale.setScalar(Math.max(.001, ik)); W.igloo.visible = t > tBuild0;
  W.fire.position.copy(FP).setY(H(FP.x, FP.z)); const fo = t > tBuild1 + .3; W.fire.visible = fo; W.fireLight.intensity = fo ? 6 + Math.sin(t * 17) * 1.2 + Math.sin(t * 29) * .8 : 0; W.flame.scale.set(1 + Math.sin(t * 13) * .08, 1 + Math.sin(t * 21) * .15, 1);
  const hb = t > S0(14) + .5 && t < S0(18) + .3, a = V(0, 0, 0).add(posNow('jake')).add(posNow('mia')).multiplyScalar(.5).add(V(0, 1.0, .5)), b = sp.clone().add(V(0, .15, -.6)), dir = b.clone().sub(a);
  rope.visible = hb; rope.position.copy(a).lerp(b, .5); rope.scale.set(1, dir.length(), 1); rope.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  const bu = (t - tB0) / (tB1 - tB0); ball.visible = bu > 0 && bu < 1; if (ball.visible) { const j = posNow('jake').clone().add(V(-.3, 1.4, .3)), nn = posNow('nev').clone().add(V(0, 1.3, 0)); ball.position.copy(j.lerp(nn, bu)).add(V(0, Math.sin(Math.PI * bu) * .7, 0)); }
  W.dome.material.color.setScalar(1 - .45 * stormK); lightWinter(st, scene, V(0, 0, 4), stormK);
  const [a0, b0, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a0) / (b0 - a0)))); st.look(cam.pos, cam.tgt, cam.fov); W.snowfall(t, cam.pos, Math.min(1, stormK + .02));
  st.composer.render(); return st.renderer.domElement.toDataURL('image/jpeg', q); };
window.shot = v => window.frame(+v, .9); window.ready = true; window.DUR = TL.dur;
window.audit = () => JSON.stringify(auditLines(D, C, st.camera, t => window.frame(t, .2)));
