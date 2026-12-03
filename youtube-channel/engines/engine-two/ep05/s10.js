// Ep5 scene 10 — THE AWARD at the finish line, golden afternoon. Dr. Lane gives Nev the Thunderbolt X. Rex limps up (bandaged
// ankle) with Brock + Dash and admits the shortcut. Lane: "two winners". Rex: "Thanks. For real." Nev: "Next year, no
// shortcuts." Rex: "...I'm learning about gears." Mia: "I give lessons. Five dollars." Jake asks for his ride — "Go for it." —
// and rides the new bike straight into a hedge. Everyone laughs.
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, makeBike, giveBikes, performRide, rideTrack, auditLines, clearView } from './ep.js';
import { LOCATIONS } from '../locations.js';
import { makeCrowd } from '../crowd.js';
import { lightOutdoorSunset } from '../env_schoolyard.js';
import { mixFace } from '../rig.js';
import { blendShot } from '../camera.js';
import { ease, smooth, STAND, G, withArms, walkPose, makeWalk, lerpPose } from '../anim.js';
import * as THREE from 'three';
const D = await loadScene('10'), { L, TL } = D;
const CAST = ['judge', 'nev', 'mia', 'jake', 'rex', 'brock', 'dash'];
const S = setupScene({ loc: 'park', cast: CAST, crowd: null }); const { cast: C, scene, set } = S, R = set.road;
const Q = R.at(R.length - 1.5, 0), F = V(Math.sin(Q.yaw), 0, Math.cos(Q.yaw)), Lf = Q.left.clone(), O = Q.p.clone().setY(0);
const P = (l, f) => O.clone().addScaledVector(Lf, l).addScaledVector(F, f);
lightOutdoorSunset(S.st, scene, O, { size: 14 });
{ const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#5a6fc0'); gr.addColorStop(.5, '#e59a8a'); gr.addColorStop(.72, '#ffc07a'); gr.addColorStop(1, '#ffe7b8'); g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; set.group.userData.dome.material.map = t; set.group.userData.dome.material.needsUpdate = true; }
const crowd = makeCrowd(scene, LOCATIONS.park.crowds.race(set).filter(a => a.pos.distanceTo(O) > 6.5).map((a, i) => ({ ...a, act: t => (t > 6.9 && t < 10) || t > 41.4 ? (i % 3 ? 'clap' : 'laugh') : (i % 4 ? 'idle' : 'talk') })), { seed: 10 }); clearView(S, [crowd]);
// staging (l = across the road, f = along it). The group faces -F (towards the camera side of the finish straight)
const POS = { judge: P(-1.5, .3), nev: P(.6, .1), mia: P(1.9, .7), jake: P(2.9, 1.3), rex: P(-.4, -1.3), brock: P(-2.7, -.9), dash: P(-3.5, -.1) };
const prize = makeBike({ frame: '#d62d2d' }); scene.add(prize.root); const PRZ = P(-.4, .9);
const BKJ = giveBikes(scene, C, [], { helmets: false });
// Rex: bandaged ankle, limps in from the side
{ const b = new THREE.Mesh(new THREE.CylinderGeometry(.105, .1, .16, 16), new THREE.MeshStandardMaterial({ color: '#f6f2ea', roughness: .9 })); b.position.set(0, -.2, 0); C.rex.B.lowLegR.add(b); }
const rexW = makeWalk(P(-4.6, -2.2), POS.rex, L(55).start - 2.6, L(55).start - .2, { stride: .32 }), gW = [makeWalk(P(-6.4, -2.2), POS.brock, L(55).start - 2.4, L(55).start + .2, { stride: .36 }), makeWalk(P(-6.6, -1.2), POS.dash, L(55).start - 2.2, L(55).start + .4, { stride: .36 })];
// Jake's ride into the hedge
const T_RIDE = L(62).speechEnd + .25, T_HIT = T_RIDE + 1.55, hedge = new THREE.Group(); scene.add(hedge); const HP = P(3.4, 3.6); hedge.position.copy(HP);
{ const m = new THREE.MeshStandardMaterial({ color: '#4c9c42', roughness: .9 }); for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.6 + (i % 3) * .1, 14, 10), m); b.position.set(Math.cos(i * 2.4) * .6, .5 + (i % 2) * .2, Math.sin(i * 2.4) * .6); b.castShadow = true; hedge.add(b); } }
const jr0 = PRZ.clone(), jrDir = HP.clone().sub(jr0).setY(0).normalize(), jrYaw = Math.atan2(jrDir.x, jrDir.z), jTr = rideTrack([[T_RIDE, .8, 1.6], [T_RIDE + .5, 3.6, 1.6], [T_HIT - .1, 3.6, 1.6], [T_HIT + .15, 0, 1.6]], { s0: 0, t0: T_RIDE, t1: TL.dur + .1 });
const AUD = O.clone().addScaledVector(F, -6).add(V(0, 1.4, 0));
const A = {
  judge: actor(D, 'LANE', { seed: 21, t0: 0, t1: TL.dur, moods: { 54: 'excited' }, scriptWins: [[L(54).start + 2.2, L(54).speechEnd + .4, () => withArms(STAND(), G.point(1), null), .3, .4]] }),
  nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur, moods: { 58: 'calm', 62: 'excited' } }), mia: actor(D, 'MIA', { seed: 5, t0: 0, t1: TL.dur, moods: { 60: 'excited' } }),
  jake: actor(D, 'JAKE', { seed: 3, t0: 0, t1: TL.dur }), rex: actor(D, 'REX', { seed: 7, t0: 0, t1: TL.dur, moods: { 55: 'unsure', 57: 'calm' } }),
  brock: actor(D, 'BROCK', { seed: 9, t0: 0, t1: TL.dur }), dash: actor(D, 'DASH', { seed: 11, t0: 0, t1: TL.dur }),
};
const hd = n => C[n].headCenter();
const speaker = t => { const k = D.ids.find(k => t >= D.L(k).start - .2 && t <= D.L(k).speechEnd + .3); return k ? { LANE: 'judge', NEV: 'nev', MIA: 'mia', JAKE: 'jake', REX: 'rex' }[D.LN[k].who] : null; };
const LKF = n => lookTrack(t => { if (t > T_RIDE + .2 && n !== 'jake') return C.jake.root.position.clone().add(V(0, 1, 0)); const sp = speaker(t);
  if (t > L(55).start - 2.8 && t < L(55).start + .4 && n !== 'rex') return C.rex.root.position.clone().add(V(0, 1.4, 0));
  if (sp && sp !== n) return hd(sp); if (sp === n) { if (n === 'judge') return t < L(55).start ? hd('nev').lerp(AUD, .4) : AUD; if (n === 'rex') return hd(t > L(55).start + 4.5 && t < L(56).start ? 'nev' : t < L(56).start ? 'judge' : 'nev'); if (n === 'jake') return hd('nev'); if (n === 'mia') return hd('rex'); return hd(t > L(62).start - .3 ? 'jake' : 'rex'); }
  return n === 'judge' ? hd('nev') : AUD; });
const LK = Object.fromEntries(CAST.map(n => [n, LKF(n)]));
const E = { judge: [[0, EXPR.happy], [L(56).start, mixFace(EXPR.happy, EXPR.think, .4)], [L(56).start + 3, EXPR.happy]], nev: [[0, EXPR.happy], [L(55).start, EXPR.think], [L(55).start + 5.2, EXPR.shock], [L(56).speechEnd - .5, EXPR.happy], [T_HIT, EXPR.happy]],
  mia: [[0, EXPR.happy], [L(55).start, EXPR.think], [L(56).speechEnd, EXPR.happy]], jake: [[0, EXPR.happy], [L(55).start, EXPR.angry], [L(56).speechEnd, EXPR.happy], [T_RIDE, EXPR.shock], [T_HIT + .5, EXPR.happy]],
  rex: [[0, EXPR.sad], [L(55).start + 4.5, mixFace(EXPR.sad, EXPR.happy, .3)], [L(57).start, mixFace(EXPR.happy, EXPR.sad, .3)], [L(59).start, EXPR.happy]], brock: [[0, EXPR.worried], [L(56).speechEnd, EXPR.happy]], dash: [[0, EXPR.worried], [L(56).speechEnd, EXPR.happy]] };
const Pd = (pos, tgt, fov) => ({ pos, tgt, fov }), push = (a, b, k) => blendShot(a, b, ease(k));
const cu = (n, k, sd = .4, d = 2.6) => { const h = hd(n), tg = LK[n](D.TL.dur * 0 + (window.__t || 0)), dir = tg.clone().sub(h).setY(0).normalize(), f = dir.clone().multiplyScalar(.55).addScaledVector(F, -.7).normalize(), s2 = V(-f.z, 0, f.x);
  return push(Pd(h.clone().addScaledVector(f, d).addScaledVector(s2, sd).add(V(0, .02, 0)), h.clone().add(V(0, -.1, 0)), 27), Pd(h.clone().addScaledVector(f, d * .85).addScaledVector(s2, sd).add(V(0, .02, 0)), h.clone().add(V(0, -.08, 0)), 26), k); };
const SH = [
  [0, L(54).start + .4, 'est', k => push(Pd(P(1, -9).add(V(0, 2.8, 0)), P(.3, .2).add(V(0, 1.1, 0)), 44), Pd(P(.8, -7.5).add(V(0, 2.2, 0)), P(.3, .2).add(V(0, 1.1, 0)), 42), k)],
  [L(54).start + .4, L(54).speechEnd + .3, 'lane', k => cu('judge', k, .6)],
  [L(54).speechEnd + .3, L(55).start + .3, 'cheer', k => push(Pd(P(-2.5, -6).add(V(0, 1.8, 0)), P(-.5, -.4).add(V(0, 1.0, 0)), 46), Pd(P(-2.8, -5.5).add(V(0, 1.7, 0)), P(-1.0, -.8).add(V(0, 1.0, 0)), 44), k)],
  [L(55).start + .3, L(55).start + 4.2, 'rex', k => cu('rex', k, -.5)],
  [L(55).start + 4.2, L(55).start + 5.6, 'nevReact', k => cu('nev', k, .4)],
  [L(55).start + 5.6, L(56).start - .1, 'rex2', k => push(Pd(P(-1.0, -4.6).add(V(0, 1.5, 0)), hd('rex').add(V(0, -.3, 0)).lerp(hd('judge'), .3), 36), Pd(P(-.9, -4.1).add(V(0, 1.45, 0)), hd('rex').add(V(0, -.3, 0)).lerp(hd('judge'), .3), 34), k)],
  [L(56).start - .1, L(56).start + 3.4, 'lane2', k => push(Pd(P(-1.5, -2.7).add(V(0, 1.75, 0)), hd('judge').add(V(0, -.12, 0)), 30), Pd(P(-1.45, -2.4).add(V(0, 1.75, 0)), hd('judge').add(V(0, -.1, 0)), 29), k)],
  [L(56).start + 3.4, L(57).start - .1, 'group', k => push(Pd(P(.2, -6.2).add(V(0, 1.7, 0)), P(.1, -.4).add(V(0, 1.1, 0)), 40), Pd(P(.2, -5.6).add(V(0, 1.6, 0)), P(.1, -.4).add(V(0, 1.1, 0)), 38), k)],
  [L(57).start - .1, L(58).start - .1, 'rex3', k => cu('rex', k, -.4)],
  [L(58).start - .1, L(59).start - .1, 'nev', k => cu('nev', k, .5)],
  [L(59).start - .1, L(60).start - .1, 'rex4', k => cu('rex', k, -.5)],
  [L(60).start - .1, L(61).start - .1, 'mia', k => cu('mia', k, .4)],
  [L(61).start - .1, L(62).start - .1, 'jake', k => cu('jake', k, .4)],
  [L(62).start - .1, T_RIDE, 'nev2', k => cu('nev', k, .3, 2.3)],
  [T_RIDE, TL.dur + 1, 'ride', k => push(Pd(P(8.6, 1.6).add(V(0, 2.0, 0)), P(2.6, 2.6).add(V(0, .7, 0)), 46), Pd(P(8.2, 2.0).add(V(0, 1.9, 0)), P(2.8, 2.9).add(V(0, .7, 0)), 44), k)],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.frame = (t, q) => { window.__t = t;
  for (const n of CAST) { if (n === 'jake' && t > T_RIDE) continue; let pos = POS[n], yaw = Math.atan2(-F.x, -F.z) + (n === 'judge' ? .7 : n === 'rex' ? -.3 : n === 'mia' || n === 'jake' ? -.5 : 0), poseFn;
    if (n === 'rex' && t < L(55).start - .2) { const w = rexW(t); pos = w.pos; yaw = w.k < 1 ? w.yaw : yaw; poseFn = tt => { const ww = rexW(tt); const p = ww.k > 0 && ww.k < 1 ? walkPose(STAND(), ww.ph, { stride: ww.stride, bounce: .05 }) : A.rex.pose(tt); return { ...p, side: (p.side || 0) + (ww.k > 0 && ww.k < 1 ? Math.sin(ww.ph * Math.PI * 2) * .06 : 0) }; }; }
    if (n === 'brock' || n === 'dash') { const w = gW[n === 'brock' ? 0 : 1](t); pos = w.pos; if (w.k < 1) { yaw = w.yaw; poseFn = tt => { const ww = gW[n === 'brock' ? 0 : 1](tt); return ww.k > 0 && ww.k < 1 ? walkPose(STAND(), ww.ph, { stride: ww.stride }) : A[n].pose(tt); }; } }
    perform(C[n], A[n], t, { pos, yaw, look: LK[n](t), gaze: LK[n](t), expr: exprTrack(E[n], t), poseFn: n === 'rex' ? (poseFn || ((tt) => { const ww = rexW(tt); return ww.k > 0 && ww.k < 1 ? walkPose(STAND(), ww.ph, { stride: ww.stride, bounce: .05 }) : A.rex.pose(tt); })) : (n === 'brock' || n === 'dash') ? (tt => { const ww = gW[n === 'brock' ? 0 : 1](tt); return ww.k > 0 && ww.k < 1 ? walkPose(STAND(), ww.ph, { stride: ww.stride }) : A[n].pose(tt); }) : undefined }); }
  if (t > T_RIDE) { const r = jTr(t), hit = smooth((t - T_HIT) / .25), pos = jr0.clone().addScaledVector(jrDir, r.s); pos.y = 0;
    performRide(C.jake, prize, A.jake, t, { pos, yaw: jrYaw + Math.sin(t * 7) * .12 * (1 - hit), dist: r.s, speed: r.v, crankA: r.crank, roll: Math.sin(t * 5) * .1 - hit * 1.2, look: HP.clone().add(V(0, .8, 0)), expr: exprTrack(E.jake, t), lean: .1 - hit * .3 }); }
  else prize.place(PRZ, Math.atan2(Lf.x, Lf.z) + .3, 0, { speed: 0 });
  crowd.update(t, { heroes: [] });
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov);
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true; window.DUR = TL.dur;
window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame));
