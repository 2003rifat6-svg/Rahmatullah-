// Ep5 scene 11 — CLOSING + END CARD. Golden light at the finish arch. Nev (with the new red bike) asks the viewer:
// "Would you have turned back, or kept racing?" Then a slow pull-back: Nev, Mia, Jake and Rex wave; the friends stay on the
// LEFT half of the frame so the end-screen boxes (added at assembly) sit on the empty right half. Gentle motion, no dead hold.
import { loadScene, actor, perform, exprTrack, setupScene, EXPR, V, makeBike, auditLines } from './ep.js';
import { lightOutdoorSunset } from '../env_schoolyard.js';
import { blendShot } from '../camera.js';
import { ease, smooth, STAND, G, withArms } from '../anim.js';
import * as THREE from 'three';
const D = await loadScene('11'), { L, TL } = D;
const CAST = ['nev', 'mia', 'jake', 'rex'];
const S = setupScene({ loc: 'park', cast: CAST, crowd: null }); const { cast: C, scene, set } = S, R = set.road;
const Q = R.at(R.length - 4, 0), F = V(Math.sin(Q.yaw), 0, Math.cos(Q.yaw)), Lf = Q.left.clone(), O = Q.p.clone().setY(0);
const P = (l, f) => O.clone().addScaledVector(Lf, l).addScaledVector(F, f);
lightOutdoorSunset(S.st, scene, O, { size: 12 });
{ const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#5a6fc0'); gr.addColorStop(.5, '#e59a8a'); gr.addColorStop(.72, '#ffc07a'); gr.addColorStop(1, '#ffe7b8'); g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; set.group.userData.dome.material.map = t; set.group.userData.dome.material.needsUpdate = true; }
const CAM0 = O.clone().addScaledVector(F, -3.2).add(V(0, 1.5, 0));            // camera side: -F
const POS = { nev: P(0, 0), mia: P(1.2, .5), jake: P(-1.2, .55), rex: P(-2.3, .9) };
const prize = makeBike({ frame: '#d62d2d' }); scene.add(prize.root); prize.place(P(.75, -.15), Math.atan2(F.x, F.z) + 1.2, 0, { speed: 0 });
const tEnd = L(63).speechEnd + .3;
const wave = (k, seed) => t => { const p = withArms(STAND(), null, { ...G.wave(-1), t: V(-.42, 1.42 + Math.sin(t * 6 + seed) * .06, .12) }); return p; };
const A = Object.fromEntries(CAST.map((n, i) => [n, actor(D, n.toUpperCase(), { seed: 1 + i * 4, t0: 0, t1: TL.dur, scriptWins: [[tEnd + .3 + i * .25, TL.dur, wave(n, i), .5, .5]] })]));
const Pd = (pos, tgt, fov) => ({ pos, tgt, fov });
// line: medium on Nev; then a slow, continuous pull-back that ends with the group on the left of the frame
const camAt = t => { const h = C.nev.headCenter();
  if (t < tEnd) { const k = ease(t / tEnd); return blendShot(Pd(h.clone().addScaledVector(F, -2.6).add(V(.2, -.05, 0)), h.clone().add(V(0, -.2, 0)), 24), Pd(h.clone().addScaledVector(F, -2.2).add(V(.15, -.05, 0)), h.clone().add(V(0, -.15, 0)), 23), k); }
  const k = ease(Math.min(1, (t - tEnd) / 5.5)), drift = (t - tEnd) * .04, tg = P(-.6, .4).add(V(0, 1.0, 0)).addScaledVector(Lf, -1.8 * k);
  return blendShot(Pd(h.clone().addScaledVector(F, -2.2).add(V(.15, -.05, 0)), h.clone().add(V(0, -.15, 0)), 23), Pd(O.clone().addScaledVector(F, -7.2 - drift).addScaledVector(Lf, -1.2 + drift * .5).add(V(0, 1.9, 0)), tg, 40), k); };
window.frame = (t, q) => {
  for (const n of CAST) { const lk = t < tEnd + .2 ? (n === 'nev' ? CAM0 : C.nev.headCenter()) : CAM0.clone().addScaledVector(F, -2);
    perform(C[n], A[n], t, { pos: POS[n], yaw: Math.atan2(-F.x, -F.z) + (n === 'nev' ? 0 : (POS[n].clone().sub(O).dot(Lf) > 0 ? -.25 : .25)), look: lk, gaze: lk, expr: n === 'rex' ? (t < tEnd ? EXPR.neutral : EXPR.happy) : EXPR.happy }); }
  const cam = camAt(t); S.look(cam.pos, cam.tgt, cam.fov);
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true; window.DUR = TL.dur;
window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame));
