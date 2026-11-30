// Ep5 scene 4b — SUNSET on the hill top after training. Nev, Jake and Mia sit on the grass, bikes lying behind them.
// Nev: "What if I come in last?" Mia: "...on a bike you fixed yourself. That's still cool." Jake: "...one ride on the spaceship."
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, makeBike, BIKECOL, auditLines } from './ep.js';
import { lightOutdoorSunset } from '../env_schoolyard.js';
import { blendShot } from '../camera.js';
import { ease, SIT, withArms } from '../anim.js';
import * as THREE from 'three';
const D = await loadScene('4b'), { L, TL } = D;
const S = setupScene({ loc: 'park', cast: ['nev', 'mia', 'jake'], crowd: null }); const { cast: C, scene, set } = S;
const TOP = set.zones.crest.clone().add(V(5.5, 0, -1)); TOP.y = set.H(TOP.x, TOP.z);
const SUN = V(1, 0, -.25).normalize();                          // they face the setting sun
const FY = Math.atan2(SUN.x, SUN.z), right = V(-SUN.z, 0, SUN.x);
lightOutdoorSunset(S.st, scene, TOP, { size: 10 }); S.st.key.position.copy(TOP).addScaledVector(SUN, 20).add(V(0, 6, 0));
// sunset sky + sun disc
{ const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#3d3f8f'); gr.addColorStop(.45, '#c46a8a'); gr.addColorStop(.66, '#ff9a5a'); gr.addColorStop(.8, '#ffd08a'); gr.addColorStop(1, '#ffe7b8'); g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; set.group.userData.dome.material.map = t; set.group.userData.dome.material.needsUpdate = true;
  const sun = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshBasicMaterial({ color: '#fff1c8', fog: false, toneMapped: false })); sun.position.copy(TOP).add(SUN.clone().setY(0).normalize().multiplyScalar(95)).add(V(0, 13, 0)); sun.lookAt(TOP); scene.add(sun); }
const seat = (off) => { const p = TOP.clone().addScaledVector(right, off); p.y = set.H(p.x, p.z); return p; };
const P = { jake: seat(-1.35), nev: seat(0), mia: seat(1.35) };
for (const [n, off, rot] of [['nev', -.6, .4], ['mia', 1.9, -.3], ['jake', -2.4, .9]]) { const b = makeBike({ frame: BIKECOL[n], old: n === 'nev' }); scene.add(b.root); const p = TOP.clone().addScaledVector(right, off).addScaledVector(SUN.clone().setY(0).normalize(), -1.8); p.y = set.H(p.x, p.z);
  b.place(p.add(V(0, .05, 0)), FY + rot, 0, { roll: 1.45 }); }
// sitting on the grass: hips low, knees up, hands behind on the grass (relaxed) — Jake leans back on his hands
const sitG = (lean = -.05) => { const p = SIT(.14); p.lean = lean; p.legs.L.t = V(.14, .12, .45); p.legs.R.t = V(-.14, .12, .45);
  p.arms.L = { t: V(.32, .22, -.18), pole: V(1, .6, -.6), f: V(0, -1, -.2), b: V(0, 0, -1), shape: 'open' }; p.arms.R = { t: V(-.32, .22, -.18), pole: V(-1, .6, -.6), f: V(0, -1, -.2), b: V(0, 0, -1), shape: 'open' }; return p; };
const base = n => t => sitG(n === 'jake' ? -.15 : -.02);
const A = { nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur, moods: { 25: 'unsure' } }), mia: actor(D, 'MIA', { seed: 5, t0: 0, t1: TL.dur }), jake: actor(D, 'JAKE', { seed: 3, t0: 0, t1: TL.dur, moods: { 27: 'excited' } }) };
// keep the seated base under the automatic gestures (gestures only move the arms that are free)
for (const n of Object.keys(A)) { const raw = A[n].pose, b = base(n); A[n].pose = t => { const p = raw(t), q = b(t); return { ...p, hipsOff: q.hipsOff, legs: q.legs, lean: q.lean + (p.lean || 0) * .5, arms: { L: p.arms.L.t.z > .2 ? p.arms.L : q.arms.L, R: p.arms.R.t.z > .2 ? p.arms.R : q.arms.R } }; }; }
const hd = n => C[n].headCenter(), far = TOP.clone().add(SUN.clone().multiplyScalar(40)).add(V(0, 1, 0));
const lookOf = n => lookTrack(t => { const sp = D.ids.find(k => t >= D.L(k).start - .2 && t <= D.L(k).speechEnd + .3), who = sp ? { NEV: 'nev', MIA: 'mia', JAKE: 'jake' }[D.LN[sp].who] : null;
  if (t < 2) return far; if (who && who !== n) return hd(who); if (who === n) return n === 'nev' ? far : hd('nev'); return far; });
const LK = Object.fromEntries(Object.keys(P).map(n => [n, lookOf(n)]));
const E = { nev: [[0, EXPR.think], [L(25).start, EXPR.worried], [L(26).speechEnd - .5, EXPR.happy], [L(27).start + .8, EXPR.happy]], mia: [[0, EXPR.happy]], jake: [[0, EXPR.happy]] };
const Pd = (pos, tgt, fov) => ({ pos, tgt, fov }), push = (a, b, k) => blendShot(a, b, ease(k)), fw = SUN.clone().setY(0).normalize();
const front = (n, k, d = 2.4, sd = .4) => { const h = hd(n); return push(Pd(h.clone().addScaledVector(fw, d).addScaledVector(right, sd).add(V(0, .1, 0)), h.clone().add(V(0, -.1, 0)), 28), Pd(h.clone().addScaledVector(fw, d * .85).addScaledVector(right, sd).add(V(0, .1, 0)), h.clone().add(V(0, -.08, 0)), 27), k); };
const SH = [
  [0, L(25).start + .4, 'silhouette', k => push(Pd(TOP.clone().addScaledVector(fw, -5.5).add(V(.5, 1.3, 0)), TOP.clone().addScaledVector(fw, 8).add(V(0, 2.2, 0)), 50), Pd(TOP.clone().addScaledVector(fw, -4.6).add(V(.4, 1.2, 0)), TOP.clone().addScaledVector(fw, 8).add(V(0, 2.2, 0)), 48), k)],
  [L(25).start + .4, L(26).start - .1, 'nev', k => front('nev', k, 2.6, .3)],
  [L(26).start - .1, L(27).start - .1, 'mia', k => front('mia', k, 2.6, -.3)],
  [L(27).start - .1, TL.dur - 1.6, 'jake', k => front('jake', k, 2.6, .3)],
  [TL.dur - 1.6, TL.dur + 1, 'three', k => push(Pd(TOP.clone().addScaledVector(fw, 4.8).add(V(0, 1.2, 0)), TOP.clone().add(V(0, .7, 0)), 40), Pd(TOP.clone().addScaledVector(fw, 5.4).add(V(0, 1.4, 0)), TOP.clone().add(V(0, .7, 0)), 42), k)],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.frame = (t, q) => {
  for (const n of Object.keys(P)) perform(C[n], A[n], t, { pos: P[n], yaw: FY + (n === 'jake' ? .25 : n === 'mia' ? -.25 : 0), look: LK[n](t), gaze: LK[n](t), expr: exprTrack(E[n], t) });
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov);
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true; window.DUR = TL.dur;
window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame));
