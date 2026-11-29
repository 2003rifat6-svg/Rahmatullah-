// Engine Two — CROWD system (background students). Light characters in the same style as the heroes (white ball head,
// hoodie, dark pants, sneakers, ink outline) but cheap: no skinning, no fingers, simple face (eyes, brows, mouth),
// rigid limbs on pivots. Every extra is different (hoodie colour, height, build, hair/cap/hood/bun/glasses, backpack)
// and acts on its own seeded timeline (walk, idle, talk, laugh, phone, clap, cheer, sit, eat, lean on locker).
// Everything is a pure function of t, so parallel rendering gives identical frames. Shadows: a soft blob per extra
// (they do not cast shadow-map shadows — that keeps 40–60 extras affordable on CPU).
import * as THREE from 'three';
import { outlineMat } from './rig.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = k => (k = clamp(k), k * k * (3 - 2 * k));
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (hash(i) * (1 - u) + hash(i + 1) * u) * 2 - 1; };

// palette: clearly different from the heroes (Nev orange-red #D2512E, Jake green #3fae6a) and from each other
export const HOODIES = ['#4a78c9', '#e3b23c', '#8e5cc9', '#d9577f', '#3bb3b0', '#6d7a8c', '#8d6e63', '#78909c', '#2f4f8f', '#5c6bc0', '#e08fb0', '#5ac2e0', '#a3a83a', '#f0f0ec', '#c9a0dc', '#9a6bd6'];   // no orange-red or green: those are Nev's and Jake's colours
const PANTS = ['#4a6a9a', '#5b7bb0', '#b8a07a', '#8a8f98', '#6a7a5a', '#a07a6a'];   // jeans / khaki / grey — never the heroes' black
const SHOES = ['#f4f4f0', '#222', '#d23c3c', '#3c6ed2', '#e8c23c', '#5a5a5a'];
const HAIR = ['#2a1d14', '#4a2f1d', '#7a4b26', '#c9a050', '#1a1a1a', '#8a3a24'];

let GEO = null;
const geo = () => GEO || (GEO = {
  head: new THREE.SphereGeometry(1, 28, 20), body: new THREE.CapsuleGeometry(1, 1, 6, 16), limb: new THREE.CapsuleGeometry(1, 1, 4, 10),
  ball: new THREE.SphereGeometry(1, 12, 10), shoe: new THREE.SphereGeometry(1, 14, 10), eye: new THREE.SphereGeometry(1, 14, 10),
  brow: new THREE.CapsuleGeometry(.5, 1, 3, 6), mouth: new THREE.TorusGeometry(1, .28, 6, 14, Math.PI), box: new THREE.BoxGeometry(1, 1, 1),
  cap: new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2.4), disc: new THREE.CircleGeometry(1, 20), cyl: new THREE.CylinderGeometry(1, 1, 1, 14) });
const MATS = new Map();
const mat = (c, r = .8, x = {}) => { const k = c + r + JSON.stringify(x); if (!MATS.has(k)) MATS.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x })); return MATS.get(k); };
let OL = null, BLOB = null;

// one background student. seed -> look. Returns { root, set(state) } where state = { pos, yaw, act, t, phase, look }
export function makeExtra(seed, { scale } = {}) {
  const r = i => hash(seed * 13.17 + i * 7.31), G = geo(); OL = OL || outlineMat('#4e4862', .005);   // lighter, thinner ink than the heroes, so heroes stay on top visually
  const s = scale ?? (.86 + r(1) * .22), hoodie = HOODIES[Math.floor(r(2) * HOODIES.length)], build = .9 + r(3) * .25;
  const root = new THREE.Group(); root.userData.char = true; root.scale.setScalar(s);
  const M = { hood: mat(hoodie, .9), hood2: mat(new THREE.Color(hoodie).multiplyScalar(.85).getStyle(), .9), pants: mat(PANTS[Math.floor(r(4) * PANTS.length)], .9),
    shoe: mat(SHOES[Math.floor(r(5) * SHOES.length)], .6), skin: new THREE.MeshPhysicalMaterial({ color: '#f5f2ee', roughness: .4, clearcoat: .3 }), glove: mat('#f3f1ee', .55),
    ink: mat('#1b1622', .5), white: mat('#ffffff', .3), hair: mat(HAIR[Math.floor(r(6) * HAIR.length)], .7) };
  const add = (g, m, p, parent, sc, ol = false) => { const o = new THREE.Mesh(g, m); if (p) o.position.copy(p); if (sc) o.scale.set(...sc); parent.add(o); if (ol) { const q = new THREE.Mesh(g, OL); o.add(q); } return o; };
  const hips = new THREE.Group(); hips.position.y = .66; root.add(hips);
  const torso = new THREE.Group(); hips.add(torso);
  add(G.body, M.hood, V(0, .24, 0), torso, [.27 * build, .2, .22 * build], true);                 // hoodie body
  add(G.cyl, M.hood2, V(0, -.02, 0), torso, [.265 * build, .06, .215 * build]);                     // waistband
  add(G.ball, M.hood, V(0, .5, -.03), torso, [.2, .07, .16]);                                       // collar / hood rim
  if (r(7) < .45) add(G.ball, M.hood2, V(0, .52, -.17), torso, [.2, .16, .1]);                     // hood (down) at the back
  const neck = new THREE.Group(); neck.position.y = .52; torso.add(neck);
  const head = new THREE.Group(); head.position.y = .38; neck.add(head); const HR = .33 + r(8) * .05;
  add(G.head, M.skin, null, head, [HR, HR * .98, HR], true);
  // face: eyes (white + pupil + highlight), brows, mouth
  const eyes = [], eyeY = .02 + r(9) * .04, eyeX = .11 + r(10) * .02;
  for (const sd of [-1, 1]) { const e = new THREE.Group(); e.position.set(sd * eyeX, eyeY, HR * .9); head.add(e);
    add(G.eye, M.white, null, e, [.075, .085, .045]); add(G.eye, M.ink, V(0, 0, .03), e, [.045, .052, .025]); add(G.eye, M.white, V(.015, .02, .052), e, [.012, .012, .008]); eyes.push(e);
    const b = add(G.brow, M.ink, V(sd * eyeX, eyeY + .12, HR * .88), head, [.018, .045, .012]); b.rotation.z = Math.PI / 2 + sd * (r(11) - .5) * .4; }
  const mouth = add(G.mouth, M.ink, V(0, eyeY - .15, HR * .93), head, [.045, .035, .02]); mouth.rotation.z = Math.PI;
  // hair / headwear variety
  const style = Math.floor(r(12) * 7);
  if (style === 0) { const c = add(G.cap, mat(HOODIES[Math.floor(r(13) * HOODIES.length)], .7), V(0, .03, 0), head, [HR * 1.03, HR * 1.03, HR * 1.03]); add(G.ball, c.material, V(0, .15, HR * .7), head, [.17, .025, .14]).rotation.x = .35; }
  else if (style === 1) add(G.cap, M.hair, V(0, .04, -.02), head, [HR * 1.04, HR * .9, HR * 1.04]);                                   // short hair
  else if (style === 2) { add(G.cap, M.hair, V(0, .04, -.02), head, [HR * 1.04, HR * .9, HR * 1.04]); add(G.ball, M.hair, V(0, .05, -HR * .95), head, [.1, .13, .09]); } // ponytail / bun
  else if (style === 3) { const h = add(G.cap, M.hood, V(0, -.02, -.03), head, [HR * 1.12, HR * 1.08, HR * 1.12]); h.rotation.x = -.25; }   // hood up
  else if (style === 4) add(G.ball, M.hair, V(0, HR * .92, 0), head, [.08, .06, .08]);                                                    // little tuft
  if (r(14) < .2) for (const sd of [-1, 1]) { const g = add(new THREE.TorusGeometry(.05, .008, 6, 16), M.ink, V(sd * eyeX, eyeY, HR * .97), head); }  // glasses
  // arms: shoulder -> upper (pivot) -> elbow -> fore (pivot) -> hand
  const arm = sd => { const sh = new THREE.Group(); sh.position.set(sd * .29 * build, .44, 0); torso.add(sh);
    add(G.ball, M.hood, V(0, 0, 0), sh, [.085, .085, .085]); add(G.limb, M.hood, V(0, -.12, 0), sh, [.072, .085, .072], true); const el = new THREE.Group(); el.position.y = -.24; sh.add(el);
    add(G.ball, M.hood, null, el, [.068, .068, .068]); add(G.limb, M.hood, V(0, -.1, 0), el, [.064, .075, .064], true); add(G.ball, M.hood2, V(0, -.2, 0), el, [.06, .03, .06]);
    const hand = add(G.ball, M.glove, V(0, -.26, 0), el, [.06, .07, .05], true); return { sh, el, hand }; };
  const A = { L: arm(1), R: arm(-1) };
  add(G.body, M.pants, V(0, -.02, 0), hips, [.22 * build, .06, .17 * build]);                                    // pelvis joins the legs to the body
  const leg = sd => { const hp = new THREE.Group(); hp.position.set(sd * .12, 0, 0); hips.add(hp);
    add(G.ball, M.pants, null, hp, [.1, .1, .1]); add(G.limb, M.pants, V(0, -.15, 0), hp, [.098, .09, .098], true); const kn = new THREE.Group(); kn.position.y = -.31; hp.add(kn);
    add(G.ball, M.pants, null, kn, [.088, .088, .088]); add(G.limb, M.pants, V(0, -.13, 0), kn, [.085, .085, .085], true); const ft = new THREE.Group(); ft.position.y = -.31; kn.add(ft);
    add(G.shoe, M.shoe, V(0, -.02, .05), ft, [.075, .055, .13], true); return { hp, kn, ft }; };
  const Lg = { L: leg(1), R: leg(-1) };
  if (r(15) < .55) add(G.box, mat(HOODIES[Math.floor(r(16) * HOODIES.length)], .8), V(0, .25, -.27 * build), torso, [.34, .38, .14], true);   // backpack
  const prop = new THREE.Group(); A.R.el.add(prop); prop.position.set(0, -.3, .03); prop.visible = false;
  add(G.box, mat('#22252b', .3), null, prop, [.07, .13, .012]); add(G.box, mat('#9fd8ff', .2, { emissive: '#4a90c0', emissiveIntensity: .6 }), V(0, 0, .007), prop, [.06, .11, .002]);
  // contact shadow blob (added by the crowd manager to the scene)
  return { root, s, HR, seed, head, eyes, mouth, A, Lg, hips, torso, neck, prop, r };
}

// pose one extra at time t. act: 'walk' | 'idle' | 'talk' | 'laugh' | 'phone' | 'clap' | 'cheer' | 'sit' | 'eat' | 'lean'
export function poseExtra(x, { pos, yaw = 0, act: act0 = 'idle', t = 0, speed = 1.1, look = null, energy = 1 }) {
  // seated variants: 'sit-talk', 'sit-eat', 'sit-laugh', 'sit-whisper', 'sit-phone' (legs seated + the upper-body action)
  const seated = act0.startsWith('sit'), act = seated ? (act0.split('-')[1] || 'idle') : act0;
  const ph = x.r(20) * 10, tt = t + ph, { A, Lg, hips, torso, neck, head } = x;
  x.root.position.copy(pos); x.root.rotation.set(0, yaw, 0);
  // reset
  for (const k of ['L', 'R']) { A[k].sh.rotation.set(0, 0, k === 'L' ? .1 : -.1); A[k].el.rotation.set(-.15, 0, 0); Lg[k].hp.rotation.set(0, 0, 0); Lg[k].kn.rotation.set(0, 0, 0); Lg[k].ft.rotation.set(0, 0, 0); }
  hips.position.set(0, .66, 0); hips.rotation.set(0, 0, 0); torso.rotation.set(0, 0, 0); neck.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); x.prop.visible = false;
  const sway = noise(tt * .4) * .05 * energy, breath = Math.sin(tt * 1.7) * .015;
  torso.rotation.set(breath, sway, noise(tt * .3 + 3) * .03); head.rotation.set(noise(tt * .5 + 5) * .06, noise(tt * .35 + 7) * .25 * energy, noise(tt * .3 + 9) * .06);
  let mouthOpen = 0;
  if (act === 'walk') { const f = speed / 1.1 * 1.75, w = tt * f * Math.PI * 2, st = .42;
    for (const [k, sd] of [['L', 1], ['R', -1]]) { const p = Math.sin(w + (sd > 0 ? 0 : Math.PI)); Lg[k].hp.rotation.x = -p * st; Lg[k].kn.rotation.x = Math.max(0, Math.cos(w + (sd > 0 ? 0 : Math.PI))) * .7; Lg[k].ft.rotation.x = p * .15;
      A[k].sh.rotation.x = p * .4; A[k].el.rotation.x = -.25 - Math.max(0, p) * .25; }
    hips.position.y = .66 + Math.abs(Math.cos(w)) * .025 - .01; torso.rotation.y += Math.sin(w) * .08; torso.rotation.x += .05; }
  if (seated) { hips.position.set(0, .47, -.02); for (const k of ['L', 'R']) { Lg[k].hp.rotation.x = -1.5; Lg[k].kn.rotation.x = 1.5; } }
  if (act === 'talk' || act === 'laugh' || act === 'eat') { const g = Math.max(0, noise(tt * .8)) ; A.R.sh.rotation.x = -.35 - g * .5; A.R.el.rotation.x = -.9 - g * .3; A.R.sh.rotation.z = -.15;
    if (noise(tt * .5 + 2) > .2) { A.L.sh.rotation.x = -.3; A.L.el.rotation.x = -.8; }
    mouthOpen = act === 'eat' ? (Math.sin(tt * 6) > .3 ? .5 : 0) : Math.max(0, Math.sin(tt * 9) * noise(tt * 1.3)) * 1.2; }
  if (act === 'whisper') { const sd = x.r(41) < .5 ? -1 : 1; torso.rotation.z += sd * .18; torso.rotation.x += .1; head.rotation.z += sd * .15; A.R.sh.rotation.set(-.9, 0, -.3); A.R.el.rotation.set(-1.6, 0, .2); mouthOpen = Math.max(0, Math.sin(tt * 11)) * .5; }
  if (act === 'laugh') { const L = .5 + .5 * Math.abs(Math.sin(tt * 7)); torso.rotation.x -= .08 * L; head.rotation.x -= .15 * L; mouthOpen = .6 + .4 * L; }
  if (act === 'eat') { A.R.sh.rotation.x = -.55 - Math.max(0, Math.sin(tt * 1.3)) * .5; A.R.el.rotation.x = -1.5; }
  if (act === 'phone') { x.prop.visible = true; A.R.sh.rotation.set(-.4, 0, -.2); A.R.el.rotation.set(-1.45, 0, .3); A.L.sh.rotation.set(-.35, 0, .2); A.L.el.rotation.set(-1.3, 0, -.4);
    head.rotation.x = .35; x.prop.rotation.x = -.8; }
  if (act === 'clap') { const c = Math.abs(Math.sin(tt * 7)); for (const [k, sd] of [['L', 1], ['R', -1]]) { A[k].sh.rotation.set(-.9, 0, -sd * (.35 + c * .25)); A[k].el.rotation.set(-.6, 0, 0); } mouthOpen = .5; }
  if (act === 'cheer') { const c = Math.sin(tt * 5); for (const [k, sd] of [['L', 1], ['R', -1]]) { A[k].sh.rotation.set(-2.6 - c * .2, 0, sd * .3); A[k].el.rotation.set(-.2, 0, 0); } hips.position.y += Math.max(0, Math.sin(tt * 5)) * .04; mouthOpen = .8; }
  if (act === 'lean') { torso.rotation.z += .08; A.L.sh.rotation.set(.1, 0, .25); A.R.sh.rotation.set(-.2, 0, -.3); A.R.el.rotation.x = -1.2; Lg.R.hp.rotation.set(-.1, 0, .15); Lg.R.kn.rotation.x = .3; }
  if (act === 'idle' && noise(tt * .2 + 11) > .4) { A.L.sh.rotation.set(-.2, 0, .45); A.L.el.rotation.set(-1.4, .3, 0); A.R.sh.rotation.set(-.2, 0, -.45); A.R.el.rotation.set(-1.4, -.3, 0); } // hands in pocket
  if (look) { const lp = x.root.worldToLocal(look.clone()), hp = V(0, 1.55, 0); const d = lp.sub(hp); neck.rotation.y = clamp(Math.atan2(d.x, d.z), -1, 1) * .5; head.rotation.y += clamp(Math.atan2(d.x, d.z), -1, 1) * .5; }
  // blink + mouth
  const b = ((tt * .37) % 1) < .035 ? .15 : 1; x.eyes.forEach(e => e.scale.y = b);
  x.mouth.scale.set(.045 * (1 - mouthOpen * .2), .035 + mouthOpen * .05, .02); x.mouth.rotation.z = mouthOpen > .1 ? 0 : Math.PI; x.mouth.position.y = (mouthOpen > .1 ? -.12 : -.13) + (x.eyes[0].position.y);
}

// ---------- crowd manager ----------
// layout entries: { kind: 'walker', from, to, speed, t0 } (walks back and forth along a lane, turning at the ends),
//                 { kind: 'group', at, n, act } (2–4 students facing each other, talking/laughing in turns),
//                 { kind: 'spot', pos, yaw, act } (one student doing one thing: sit, eat, phone, lean, clap, cheer)
export function makeCrowd(scene, layout, { seed = 1, avoid = [] } = {}) {
  BLOB = BLOB || (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.38)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const blobM = new THREE.MeshBasicMaterial({ map: BLOB, transparent: true, depthWrite: false });
  const agents = []; let n = 0;
  const mk = () => { const x = makeExtra(seed * 1000 + n++); scene.add(x.root); const b = new THREE.Mesh(new THREE.PlaneGeometry(.6, .45), blobM); b.rotation.x = -Math.PI / 2; scene.add(b); x.blob = b; return x; };
  for (const L of layout) {
    if (L.kind === 'walker') { const x = mk(); agents.push({ x, f: t => { const len = L.from.distanceTo(L.to), sp = L.speed ?? (1 + x.r(30) * .35), per = len / sp, u = ((t + (L.t0 ?? 0) + x.r(31) * per * 2) % (2 * per)) / per;
        const k = u < 1 ? u : 2 - u, dir = u < 1 ? L.to.clone().sub(L.from) : L.from.clone().sub(L.to), turn = Math.min(u % 1, 1 - u % 1) < .03;
        return { pos: L.from.clone().lerp(L.to, k), yaw: Math.atan2(dir.x, dir.z), act: turn ? 'idle' : 'walk', speed: sp, lane: { a: L.from, b: L.to } }; } }); }
    if (L.kind === 'group') { const m = L.n ?? 3; for (let i = 0; i < m; i++) { const x = mk(), a = i / m * Math.PI * 2 + (L.rot ?? 0), p = L.at.clone().add(V(Math.cos(a) * .55, 0, Math.sin(a) * .55));
        agents.push({ x, f: t => { const turn = Math.floor((t + i * 1.7) / 3.2) % m === i, act = L.act === 'laugh' && turn ? 'laugh' : turn ? 'talk' : (x.r(40) < .3 ? 'phone' : 'idle');
          return { pos: p, yaw: Math.atan2(L.at.x - p.x, L.at.z - p.z), act, look: L.at.clone().add(V(0, 1.4, 0)) }; } }); } }
    if (L.kind === 'spot') { const x = mk(); agents.push({ x, f: t => ({ pos: L.pos, yaw: L.yaw ?? 0, act: typeof L.act === 'function' ? L.act(t, x) : (L.act ?? 'idle'), look: typeof L.look === 'function' ? L.look(t) : L.look }) }); }   // act/look may change over time
  }
  // heroes: [{ pos: Vector3 }...] — walkers bow around them (clearance `clear` m) so no extra brushes right behind or
  // in front of a hero. The side is fixed per hero/lane (no jumps); the detour fades in and out smoothly.
  const detour = (s, heroes, clear) => { if (!heroes || !heroes.length || s.act !== 'walk' && s.act !== 'idle' || !s.lane) return s;
    const { a, b } = s.lane, dir = b.clone().sub(a).setY(0).normalize(), nrm = V(-dir.z, 0, dir.x); let off = 0;
    for (const h of heroes) { const rel = h.clone().sub(s.pos).setY(0), along = rel.dot(dir), side = h.clone().sub(a).setY(0).dot(nrm), sd = side >= 0 ? -1 : 1;
      const need = clear - Math.abs(side), w = Math.exp(-Math.pow(along / (clear * 1.4), 2)); if (need > 0) off += sd * need * w; }
    return { ...s, pos: s.pos.clone().add(nrm.multiplyScalar(off)) }; };
  return { agents, update: (t, { heroes = null, clear = 1.3 } = {}) => { for (const a of agents) { const s = detour(a.f(t), heroes, clear); poseExtra(a.x, { ...s, t }); a.x.blob.position.set(s.pos.x, .005, s.pos.z); a.x.blob.visible = !String(s.act).startsWith('sit'); } } };
}
