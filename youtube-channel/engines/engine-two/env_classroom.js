// Engine Two location kit: CLASSROOM (reusable, procedural, no downloads).
// Layout (metres): floor y=0, room x -5..5, z -3.2..4.2, ceiling 3.2.
//   front wall z=-3.2: green chalkboard (chalk writing), clock, alphabet strip, flag-free pennant banner, projector screen roll
//   left wall  x=-5  : three big daylight windows with frames, blinds, sill plants (key light comes from here)
//   right wall x=5   : door with glass panel, bulletin board, cubbies with backpacks, coat hooks
//   back wall  z=4.2 : bookshelf, posters, world map
// Acting zone: open floor in front of the board, x -1.5..1.5, z -2.0..-.3 (characters stand here).
// Student desks (desk + chair, books/pencils) in a 2+2 grid with a wide centre aisle, z .5 .. 3, so cameras looking at
// the board get desks as foreground depth; teacher desk front-right with globe, apple, papers, mug.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
let seed = 23; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export function classroom(scene, { wall = '#8fb9a8', accent = '#e8a85a', board = '#2f5d4a', text = ['SCIENCE FAIR', 'FRIDAY!', 'What if...?'] } = {}) {
  seed = 23; const g = new THREE.Group(); scene.add(g);
  const std = (c, r = .7, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
  const add = (geo, m, x, y, z, parent = g, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  const box = (w, h, d, m, x, y, z, parent) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent);
  const rbox = (w, h, d, m, x, y, z, parent, r = .015) => add(new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z, parent);
  const X0 = -5, X1 = 5, Z0 = -3.2, Z1 = 4.2, H = 3.2, W = X1 - X0, D = Z1 - Z0;
  // floor: warm wood planks (canvas texture, per-plank tone + grain lines)
  const floorTex = ctex(1024, 1024, (c, w, h) => { const n = 8, s = h / n; for (let j = 0; j < n; j++) { let x = -rnd() * 300; while (x < w) { const L = 260 + rnd() * 300, v = 150 + rnd() * 30;
        c.fillStyle = `rgb(${v + 40},${v - 5},${v - 55})`; c.fillRect(x, j * s, L, s); c.strokeStyle = 'rgba(70,40,20,.18)'; c.lineWidth = 1.5;
        for (let k = 0; k < 5; k++) { c.beginPath(); const y = j * s + 8 + rnd() * (s - 16); c.moveTo(x, y); c.bezierCurveTo(x + L * .3, y + (rnd() - .5) * 10, x + L * .6, y + (rnd() - .5) * 10, x + L, y); c.stroke(); }
        c.fillStyle = 'rgba(60,35,20,.55)'; c.fillRect(x, j * s, 3, s); x += L; } c.fillStyle = 'rgba(60,35,20,.5)'; c.fillRect(0, j * s, w, 3); } }, [W / 4, D / 4]);
  const floor = add(new THREE.PlaneGeometry(W, D), new THREE.MeshPhysicalMaterial({ map: floorTex, roughness: .45, clearcoat: .35, clearcoatRoughness: .3 }), 0, 0, (Z0 + Z1) / 2, g, false); floor.rotation.x = -Math.PI / 2;
  // walls (two-tone: wainscot + painted upper), skirting, ceiling with light panels
  const wallM = std(wall, .92), lowM = std(new THREE.Color(wall).multiplyScalar(.78), .85), skirt = std('#6b4b35', .6), rail = std(accent, .55);
  const wallPanel = (w, x, z, ry) => { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; g.add(p);
    box(w, H, .1, wallM, 0, H / 2, -.05, p); box(w, 1.0, .04, lowM, 0, .5, .02, p); box(w, .05, .06, rail, 0, 1.02, .03, p); box(w, .12, .05, skirt, 0, .06, .03, p); return p; };
  wallPanel(W, 0, Z0, 0); wallPanel(W, 0, Z1, Math.PI); wallPanel(D, X1, (Z0 + Z1) / 2, -Math.PI / 2);
  // left wall with window openings: built from pieces around 3 windows
  const lw = new THREE.Group(); lw.position.set(X0, 0, 0); lw.rotation.y = Math.PI / 2; g.add(lw);   // local x runs along -z..+z? (rotation maps local x -> world -z)
  const winC = [-1.9, .5, 2.9], winW = 1.6, wy0 = 1.0, wy1 = 2.55;
  // local x = -world z (after rotation y=+90°, local +x -> world -z). Build wall segments in local coords.
  const zToL = z => -z, segs = []; let cur = zToL(Z1); const holes = winC.map(z => [zToL(z) - winW / 2, zToL(z) + winW / 2]).sort((a, b) => a[0] - b[0]);
  for (const [a, b] of holes) { segs.push([cur, a]); cur = b; } segs.push([cur, zToL(Z0)]);
  for (const [a, b] of segs) if (b - a > .01) box(b - a, H, .1, wallM, (a + b) / 2, H / 2, -.05, lw);
  for (const [a, b] of holes) { box(b - a, wy0, .1, wallM, (a + b) / 2, wy0 / 2, -.05, lw); box(b - a, H - wy1, .1, wallM, (a + b) / 2, (H + wy1) / 2, -.05, lw); }
  box(D, 1.0, .04, lowM, (zToL(Z0) + zToL(Z1)) / 2, .5, .02, lw); box(D, .12, .05, skirt, (zToL(Z0) + zToL(Z1)) / 2, .06, .03, lw);
  const frameM = std('#f4efe6', .5), sky = ctex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fc7ff'); gr.addColorStop(.7, '#d9eeff'); gr.addColorStop(1, '#bfe3b0'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 5; i++) { const x = rnd() * w, y = 30 + rnd() * 90; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x + k * 14, y + (k % 2) * 6, 16, 0, 7); c.fill(); } }
    c.fillStyle = '#6fae5f'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(i * 32, h - 10, 30 + rnd() * 16, 0, 7); c.fill(); } });
  for (const [a, b] of holes) { const cx = (a + b) / 2, cy = (wy0 + wy1) / 2, ww = b - a, hh = wy1 - wy0;
    add(new THREE.PlaneGeometry(ww, hh), new THREE.MeshBasicMaterial({ map: sky, toneMapped: false, color: '#e8f2ff' }), cx, cy, -.12, lw, false);
    for (const [w2, h2, x2, y2] of [[ww + .08, .07, cx, wy0], [ww + .08, .07, cx, wy1], [.07, hh, a, cy], [.07, hh, b, cy], [.04, hh, cx, cy], [ww, .04, cx, cy + .15]]) box(w2, h2, .09, frameM, x2, y2, 0, lw);
    box(ww + .2, .05, .26, frameM, cx, wy0 - .03, .1, lw);   // sill
    // half-lowered blinds (slats) on the middle window only
    if (Math.abs(cx - zToL(.5)) < .1) for (let i = 0; i < 9; i++) box(ww - .05, .012, .05, std('#efe6d2', .6), cx, wy1 - .05 - i * .05, .06, lw);
    // sill plant
    const pot = new THREE.Group(); pot.position.set(cx + (rnd() - .5) * .6, wy0, .12); lw.add(pot);
    add(new THREE.CylinderGeometry(.08, .06, .13, 14), std(['#d9774a', '#5c88c4', '#e0c34a'][holes.indexOf(holes.find(h => h[0] === a)) % 3], .6), 0, .065, 0, pot);
    for (let i = 0; i < 7; i++) { const l = add(new THREE.SphereGeometry(1, 8, 6), std('#3f9a52', .6), Math.cos(i * 2.4) * .04, .17 + (i % 3) * .04, Math.sin(i * 2.4) * .04, pot); l.scale.set(.03, .09, .015); l.rotation.set(Math.sin(i) * .7, i * 2.4, Math.cos(i) * .7); } }
  const ceil = add(new THREE.PlaneGeometry(W, D), std('#f3eee4', .95), 0, H, (Z0 + Z1) / 2, g, false); ceil.rotation.x = Math.PI / 2;
  for (const x of [-2.5, 2.5]) for (const z of [-1.8, .8, 3.2]) add(new THREE.BoxGeometry(1.2, .04, .6), new THREE.MeshStandardMaterial({ color: '#fffdf5', emissive: '#fff4dc', emissiveIntensity: 1.3 }), x, H - .03, z, g, false);
  // chalkboard with wooden frame, chalk tray, chalk writing + doodles (canvas)
  const chalk = ctex(1600, 640, (c, w, h) => { c.fillStyle = board; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(255,255,255,${rnd() * .035})`; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 30, 1 + rnd() * 4); }   // smudges
    c.fillStyle = 'rgba(245,245,235,.92)'; c.font = 'bold 112px "Comic Sans MS", cursive, sans-serif'; c.textAlign = 'left'; c.fillText(text[0], 90, 170);
    c.font = 'bold 92px "Comic Sans MS", cursive, sans-serif'; c.fillStyle = 'rgba(255,214,120,.95)'; c.fillText(text[1], 120, 300);
    c.fillStyle = 'rgba(160,220,255,.92)'; c.font = 'italic bold 84px "Comic Sans MS", cursive, sans-serif'; c.fillText(text[2], 150, 470);
    // volcano doodle + arrows + equation
    c.strokeStyle = 'rgba(245,245,235,.9)'; c.lineWidth = 7; c.beginPath(); c.moveTo(1050, 520); c.lineTo(1200, 260); c.lineTo(1260, 260); c.lineTo(1410, 520); c.closePath(); c.stroke();
    c.strokeStyle = 'rgba(255,140,120,.9)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(1230, 250); c.quadraticCurveTo(1150 + i * 40, 120, 1100 + i * 65, 200); c.stroke(); }
    c.fillStyle = 'rgba(245,245,235,.85)'; c.font = '56px sans-serif'; c.fillText('H2O + CO2 = ?', 1000, 600); });
  const bd = new THREE.Group(); bd.position.set(-.6, 1.72, Z0 + .03); g.add(bd);
  box(4.2, 1.7, .04, std('#6e4a2f', .55), 0, 0, 0, bd); add(new THREE.PlaneGeometry(4.0, 1.6), new THREE.MeshStandardMaterial({ map: chalk, roughness: .95 }), 0, 0, .025, bd, false);
  box(4.0, .05, .12, std('#6e4a2f', .55), 0, -.84, .06, bd); for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(.008, .008, .08, 8), std(['#fff', '#ffe08a', '#9fd8ff', '#ffb0c0'][i], .8), -1.6 + i * .12, -.8, .08, bd).rotation.z = Math.PI / 2;
  add(new RoundedBoxGeometry(.18, .06, .06, 2, .015), std('#3a3a44', .8), .4, -.8, .08, bd);   // eraser
  // alphabet strip above the board, pennant banner, clock, flagless decorations
  const abc = ctex(2048, 96, (c, w, h) => { const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; for (let i = 0; i < 26; i++) { c.fillStyle = ['#ff8a65', '#ffd54f', '#81c784', '#64b5f6', '#ba68c8'][i % 5]; c.fillRect(i * w / 26 + 3, 4, w / 26 - 6, h - 8);
    c.fillStyle = '#fff'; c.font = 'bold 64px sans-serif'; c.textAlign = 'center'; c.fillText(L[i] + L[i].toLowerCase(), i * w / 26 + w / 52, 72); } });
  add(new THREE.PlaneGeometry(6.4, .3), new THREE.MeshStandardMaterial({ map: abc, roughness: .9 }), -.4, 2.88, Z0 + .02, g, false);
  const clock = new THREE.Group(); clock.position.set(2.6, 2.45, Z0 + .04); g.add(clock);
  add(new THREE.CylinderGeometry(.23, .23, .05, 32), std('#2b2b33', .4), 0, 0, 0, clock).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(.2, .2, .052, 32), std('#fbfbf5', .6), 0, 0, .004, clock).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) add(new THREE.BoxGeometry(.012, i % 3 ? .02 : .04, .01), std('#222', .5), Math.sin(i / 12 * 6.283) * .17, Math.cos(i / 12 * 6.283) * .17, .035, clock, false).rotation.z = -i / 12 * 6.283;
  const hand = (len, a, w) => { const m = add(new THREE.BoxGeometry(w, len, .01), std('#111', .5), Math.sin(a) * len / 2, Math.cos(a) * len / 2, .045, clock, false); m.rotation.z = -a; return m; };
  const hourH = hand(.11, 2.9, .016), minH = hand(.16, 1.1, .01);
  // world map + posters on the back/right walls; bulletin board with papers on the right wall
  const map = ctex(1024, 560, (c, w, h) => { c.fillStyle = '#7fc4e8'; c.fillRect(0, 0, w, h); c.fillStyle = '#8bc56a';
    for (const [x, y, rx, ry] of [[220, 170, 140, 90], [300, 380, 70, 120], [520, 150, 70, 60], [560, 330, 90, 130], [760, 180, 190, 100], [850, 420, 70, 50]]) { c.beginPath(); c.ellipse(x, y, rx, ry, rnd(), 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, i * h / 6); c.lineTo(w, i * h / 6); c.stroke(); c.beginPath(); c.moveTo(i * w / 6, 0); c.lineTo(i * w / 6, h); c.stroke(); } });
  const mp = add(new THREE.PlaneGeometry(2.2, 1.2), new THREE.MeshStandardMaterial({ map, roughness: .85 }), -1.2, 1.9, Z1 - .02, g, false); mp.rotation.y = Math.PI;
  const poster = (txt, bg, fg, x, y, z, ry, sym = 'circle') => { const t = ctex(256, 360, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.beginPath();
      if (sym === 'circle') c.arc(w / 2, 140, 70, 0, 7); else if (sym === 'star') { for (let i = 0; i < 10; i++) { const r = i % 2 ? 35 : 80, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(w / 2 + Math.cos(a) * r, 140 + Math.sin(a) * r); } } else { c.moveTo(w / 2, 60); c.lineTo(w / 2 + 80, 210); c.lineTo(w / 2 - 80, 210); } c.fill();
      c.font = 'bold 36px sans-serif'; c.textAlign = 'center'; c.fillText(txt, w / 2, 300); });
    const p = add(new THREE.PlaneGeometry(.55, .77), new THREE.MeshStandardMaterial({ map: t, roughness: .85 }), x, y, z, g, false); p.rotation.y = ry; };
  poster('READ!', '#ff7a59', '#fff3c4', -3.8, 2.0, Z0 + .02, 0, 'circle'); poster('SPACE', '#3b4b9b', '#ffd166', 1.95, 1.95, Z0 + .02, 0, 'star'); poster('MATH', '#4caf7d', '#ffffff', 3.5, 1.95, Z0 + .02, 0, 'tri');
  poster('KIND', '#ffb84f', '#ffffff', 1.3, 2.0, Z1 - .02, Math.PI, 'star');
  const bb = new THREE.Group(); bb.position.set(X1 - .03, 1.75, .4); bb.rotation.y = -Math.PI / 2; g.add(bb);
  box(2.0, 1.1, .04, std('#c08a52', .9), 0, 0, 0, bb); box(2.1, 1.2, .02, std('#7a5236', .6), 0, 0, -.01, bb);
  for (let i = 0; i < 8; i++) { const p = add(new THREE.PlaneGeometry(.28 + rnd() * .15, .32 + rnd() * .12), std(['#ffffff', '#ffe27a', '#9fd3ff', '#ffb3c7', '#b9f2b0'][i % 5], .9), -.75 + (i % 4) * .5, i < 4 ? .23 : -.25, .025, bb, false); p.rotation.z = (rnd() - .5) * .3;
    add(new THREE.SphereGeometry(.014, 8, 6), std('#d33', .4), p.position.x, p.position.y + .15, .04, bb, false); }
  // door (right wall, near the front) with glass panel + handle
  const dr = new THREE.Group(); dr.position.set(X1 - .04, 0, -1.9); dr.rotation.y = -Math.PI / 2; g.add(dr);
  rbox(1.0, 2.15, .06, std('#9a6a42', .55), 0, 1.075, 0, dr); box(1.12, 2.25, .04, frameM, 0, 1.12, -.02, dr);
  add(new THREE.PlaneGeometry(.35, .6), new THREE.MeshStandardMaterial({ color: '#cfe8f5', emissive: '#bfe0ef', emissiveIntensity: .35, roughness: .1 }), .2, 1.55, .035, dr, false);
  add(new THREE.SphereGeometry(.04, 12, 8), std('#d9dde3', .25, { metalness: .9 }), -.38, 1.0, .07, dr);
  // cubbies with backpacks along the right wall (back half)
  const cb = new THREE.Group(); cb.position.set(X1 - .25, 0, 2.6); cb.rotation.y = -Math.PI / 2; g.add(cb);
  const cubM = std('#d7b48a', .6); box(2.4, 1.0, .45, cubM, 0, .5, 0, cb);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { box(.5, .38, .05, std('#8a6a4a', .8), -.9 + i * .6, .3 + j * .45, .2, cb);
    if (rnd() < .7) { const bp = rbox(.32, .3, .2, std(['#e85d5d', '#5d8de8', '#f0c04a', '#6cc07a', '#b06ad9'][(i + j * 4) % 5], .75), -.9 + i * .6, .3 + j * .45, .2, cb, .05); bp.rotation.y = (rnd() - .5) * .3; } }
  // bookshelf on back wall
  const bs = new THREE.Group(); bs.position.set(2.8, 0, Z1 - .25); bs.rotation.y = Math.PI; g.add(bs); box(1.8, 1.7, .35, std('#8a5a3a', .6), 0, .85, 0, bs);
  for (let s = 0; s < 4; s++) { let x = -.8; while (x < .78) { const bw = .04 + rnd() * .05, bh = .22 + rnd() * .12; box(bw, bh, .24, std(`hsl(${Math.floor(rnd() * 360)},55%,55%)`, .7), x + bw / 2, .12 + s * .4 + bh / 2, .07, bs); x += bw + .005; } }
  // teacher desk (front right) + chair + props
  const td = new THREE.Group(); td.position.set(2.7, 0, -2.2); td.rotation.y = -.25; g.add(td);
  const wood = std('#9b6a45', .5), dark = std('#5a3d2a', .6);
  rbox(1.6, .06, .8, wood, 0, .76, 0, td); box(1.55, .7, .05, dark, 0, .38, -.36, td); for (const x of [-.74, .74]) box(.06, .73, .76, dark, x, .37, 0, td);
  box(.45, .55, .7, wood, -.5, .4, 0, td);
  const globe = new THREE.Group(); globe.position.set(.5, .79, -.05); td.add(globe);
  add(new THREE.CylinderGeometry(.07, .09, .03, 16), std('#3a2a1a', .5), 0, .015, 0, globe); add(new THREE.CylinderGeometry(.01, .01, .14, 8), std('#c9a54a', .3, { metalness: .8 }), 0, .09, 0, globe);
  const gTex = ctex(512, 256, (c, w, h) => { c.fillStyle = '#4a9be0'; c.fillRect(0, 0, w, h); c.fillStyle = '#7fbf5a'; for (let i = 0; i < 12; i++) { c.beginPath(); c.ellipse(rnd() * w, 40 + rnd() * 170, 20 + rnd() * 50, 15 + rnd() * 40, rnd() * 3, 0, 7); c.fill(); } });
  const gs = add(new THREE.SphereGeometry(.13, 32, 20), std('#ffffff', .45, { map: gTex }), 0, .27, 0, globe); gs.rotation.z = .4;
  add(new THREE.SphereGeometry(.045, 16, 12), std('#d62f2f', .35), -.3, .82, .15, td); add(new THREE.CylinderGeometry(.005, .005, .03, 6), std('#4a3', .6), -.3, .87, .15, td);   // apple
  for (let i = 0; i < 3; i++) { const p = box(.3, .01, .4, std('#fbfaf4', .9), -.05 + i * .02, .795 + i * .011, .1, td); p.rotation.y = (rnd() - .5) * .3; }
  add(new THREE.CylinderGeometry(.04, .035, .1, 16), std('#3d7bd9', .4), .2, .84, .22, td);   // mug
  // student desks + chairs (2 + 2 per row, wide centre aisle), each with a book / pencil
  const deskTop = std('#d9b98a', .45), steel = std('#5b6170', .4, { metalness: .6 }), seatM = std('#4a76c9', .55);
  const desk = (x, z, ry) => { const d = new THREE.Group(); d.position.set(x, 0, z); d.rotation.y = ry; g.add(d);
    rbox(.75, .04, .5, deskTop, 0, .72, 0, d, .01); for (const [lx, lz] of [[-.33, -.21], [.33, -.21], [-.33, .21], [.33, .21]]) add(new THREE.CylinderGeometry(.016, .016, .7, 8), steel, lx, .35, lz, d);
    box(.7, .12, .4, steel, 0, .62, -.02, d);
    const ch = new THREE.Group(); ch.position.set(0, 0, .45 + rnd() * .1); ch.rotation.y = (rnd() - .5) * .3; d.add(ch);
    rbox(.42, .04, .4, seatM, 0, .44, 0, ch, .015); rbox(.42, .3, .03, seatM, 0, .66, .2, ch, .012); for (const [lx, lz] of [[-.18, -.17], [.18, -.17], [-.18, .17], [.18, .17]]) add(new THREE.CylinderGeometry(.013, .013, .44, 8), steel, lx, .22, lz, ch);
    if (rnd() < .75) { const b = box(.22, .03, .28, std(`hsl(${Math.floor(rnd() * 360)},60%,52%)`, .7), (rnd() - .5) * .3, .755, (rnd() - .5) * .1, d); b.rotation.y = (rnd() - .5) * .6; }
    if (rnd() < .6) { const p = add(new THREE.CylinderGeometry(.005, .005, .16, 6), std('#f2c230', .5), (rnd() - .5) * .4, .748, .12, d); p.rotation.set(0, rnd() * 3, Math.PI / 2); } };
  for (const z of [.6, 1.85, 3.1]) for (const x of [-3.3, -2.15, 2.15, 3.3]) desk(x + (rnd() - .5) * .08, z + (rnd() - .5) * .08, (rnd() - .5) * .06);
  // trash bin + rug in the acting zone (reads as "front of class"), soft AO strips at wall bases
  add(new THREE.CylinderGeometry(.17, .14, .42, 20, 1, true), std('#3d4f6b', .5, { side: THREE.DoubleSide }), -3.3, .21, -2.75);
  const rugT = ctex(512, 256, (c, w, h) => { c.fillStyle = '#c85b4a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f2c98a'; c.lineWidth = 10; c.strokeRect(18, 18, w - 36, h - 36); c.strokeStyle = 'rgba(255,230,190,.5)'; c.lineWidth = 4; c.strokeRect(40, 40, w - 80, h - 80); });
  const rug = add(new THREE.PlaneGeometry(3.0, 1.6), new THREE.MeshStandardMaterial({ map: rugT, roughness: 1 }), 0, .003, -1.25, g, false); rug.rotation.x = -Math.PI / 2;
  const ao = ctex(16, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  for (const [w, x, z, ry] of [[W, 0, Z0 + .3, 0], [W, 0, Z1 - .3, Math.PI], [D, X0 + .3, (Z0 + Z1) / 2, -Math.PI / 2], [D, X1 - .3, (Z0 + Z1) / 2, Math.PI / 2]]) {
    const a = add(new THREE.PlaneGeometry(w, .6), new THREE.MeshBasicMaterial({ map: ao, transparent: true, depthWrite: false }), x, .002, z, g, false); a.rotation.set(-Math.PI / 2, 0, ry); }
  scene.background = new THREE.Color('#9fc7b8'); scene.fog = new THREE.Fog('#b7d3c6', 12, 26);
  return { g, Z0, Z1, X0, X1, H, clock: { hour: hourH, min: minH }, actZone: { x: 0, z: -1.2 }, lightPreset: 'classroomDay' };
}

// daylight through the left windows (warm-white key + soft cool bounce), ceiling panels as top fill
export function lightClassroomDay(st, scene) {
  st.key.color.set('#fff1d6'); st.key.intensity = 2.4; st.key.position.set(-9, 5.5, 1.5); st.key.target.position.set(0, .5, -.5); scene.add(st.key.target);
  Object.assign(st.key.shadow.camera, { left: -6, right: 6, top: 5, bottom: -3, near: .5, far: 25 }); st.key.shadow.camera.updateProjectionMatrix();
  st.lights.r1.color.set('#ffe0b0'); st.lights.r1.intensity = .8; st.lights.r1.position.set(-4, 2.5, 3);    // window bounce
  st.lights.r2.color.set('#c6dcff'); st.lights.r2.intensity = .7; st.lights.r2.position.set(5, 3, 2);       // cool fill from the right
  st.lights.fl.intensity = 2.0; st.lights.fl.color.set('#fff4e2'); st.lights.fl.position.set(0, 2.9, .4);
  scene.environmentIntensity = .5;
}
