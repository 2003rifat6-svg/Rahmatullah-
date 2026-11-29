// Engine Two location kit: HOME KITCHEN (reusable, procedural, no downloads).
// Layout (metres): floor y=0, room x -4.5..4.5, z -2.6..3.6, ceiling 2.9.
//   back wall z=-2.6 : base cabinets + countertop run, sink under a daylight window, stove + oven + range hood,
//                      tall fridge (magnets, drawings) at the left end, upper cabinets, tiled backsplash, open shelf with jars
//   left wall x=-4.5 : doorway to the hall + door frame with HEIGHT MARKS (story continuity with Ep3), calendar, light switch
//   right side       : dining table with 4 chairs, fruit bowl, pendant lamps; plant in the corner; window light
// Acting zone: open floor in front of the counter, x -1.2..1.6, z -1.4..-.2. Counter top height .92 (props: pan, bowl,
// cutting board, kettle, toaster, fruit). Returns handles to the stove pan + counter positions for story props.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
let seed = 41; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export function kitchen(scene, { wall = '#e2a66e', cab = '#5f8fb3', top = '#efe6d8', floorA = '#c9b79a', floorB = '#a88f72' } = {}) {
  seed = 41; const g = new THREE.Group(); scene.add(g);
  const std = (c, r = .7, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
  const add = (geo, m, x, y, z, parent = g, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  const box = (w, h, d, m, x, y, z, parent) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent);
  const rbox = (w, h, d, m, x, y, z, parent, r = .015) => add(new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z, parent);
  const cyl = (rt, rb, h, m, x, y, z, parent, seg = 24) => add(new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, parent);
  const X0 = -4.5, X1 = 4.5, Z0 = -2.6, Z1 = 3.6, H = 2.9, W = X1 - X0, D = Z1 - Z0;
  // floor: large warm checker tiles with grout
  const ft = ctex(1024, 1024, (c, w, h) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const d = (rnd() - .5) * 12, col = new THREE.Color((i + j) % 2 ? floorA : floorB);
      c.fillStyle = `rgb(${col.r * 255 + d},${col.g * 255 + d},${col.b * 255 + d})`; c.fillRect(i * s, j * s, s, s); }
    c.strokeStyle = 'rgba(90,70,50,.45)'; c.lineWidth = 5; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.stroke(); c.beginPath(); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); } }, [W / 2.4, D / 2.4]);
  const floor = add(new THREE.PlaneGeometry(W, D), new THREE.MeshPhysicalMaterial({ map: ft, roughness: .4, clearcoat: .4, clearcoatRoughness: .3 }), 0, 0, (Z0 + Z1) / 2, g, false); floor.rotation.x = -Math.PI / 2;
  // walls + ceiling
  const wallM = std(wall, .92), skirt = std('#7a5638', .6), white = std('#f6f1e8', .5);
  const wallPanel = (w, x, z, ry) => { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; g.add(p); box(w, H, .1, wallM, 0, H / 2, -.05, p); box(w, .1, .04, skirt, 0, .05, .02, p); return p; };
  wallPanel(D, X1, (Z0 + Z1) / 2, -Math.PI / 2); wallPanel(W, 0, Z1, Math.PI);
  // back wall with a window opening above the sink (x -1.0..0.2, y 1.35..2.3)
  const wx0 = -1.05, wx1 = .25, wy0 = 1.4, wy1 = 2.35;
  box(wx0 - X0, H, .1, wallM, (X0 + wx0) / 2, H / 2, Z0 - .05); box(X1 - wx1, H, .1, wallM, (X1 + wx1) / 2, H / 2, Z0 - .05);
  box(wx1 - wx0, wy0, .1, wallM, (wx0 + wx1) / 2, wy0 / 2, Z0 - .05); box(wx1 - wx0, H - wy1, .1, wallM, (wx0 + wx1) / 2, (H + wy1) / 2, Z0 - .05);
  const sky = ctex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffd9a0'); gr.addColorStop(.6, '#ffe9c9'); gr.addColorStop(1, '#a9cf8e'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#7fb36a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(i * 50 + 10, h - 30, 34 + rnd() * 20, 0, 7); c.fill(); } c.fillStyle = '#8a6a4a'; c.fillRect(0, h - 22, w, 22); });
  add(new THREE.PlaneGeometry(wx1 - wx0, wy1 - wy0), new THREE.MeshBasicMaterial({ map: sky, toneMapped: false }), (wx0 + wx1) / 2, (wy0 + wy1) / 2, Z0 - .1, g, false);
  for (const [w2, h2, x2, y2] of [[wx1 - wx0 + .08, .07, (wx0 + wx1) / 2, wy0], [wx1 - wx0 + .08, .07, (wx0 + wx1) / 2, wy1], [.07, wy1 - wy0, wx0, (wy0 + wy1) / 2], [.07, wy1 - wy0, wx1, (wy0 + wy1) / 2], [.04, wy1 - wy0, (wx0 + wx1) / 2, (wy0 + wy1) / 2]]) box(w2, h2, .09, white, x2, y2, Z0 - .02);
  // curtain valance
  const cur = ctex(256, 64, (c, w, h) => { c.fillStyle = '#f7f3ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#e25d5d'; for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) c.fillRect(i * 16, j * 16, 16, 16); });
  const val = add(new THREE.CylinderGeometry(.06, .06, wx1 - wx0 + .3, 16, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ map: cur, roughness: .9, side: THREE.DoubleSide }), (wx0 + wx1) / 2, wy1 + .02, Z0 + .07, g, false); val.rotation.z = Math.PI / 2;
  // left wall with a doorway (z .4..1.4) and the height-mark door frame
  const dz0 = .3, dz1 = 1.3, dh = 2.15;
  const lw = (z0, z1) => { const p = add(new THREE.BoxGeometry(.1, H, z1 - z0), wallM, X0 - .05, H / 2, (z0 + z1) / 2); return p; };
  lw(Z0, dz0); lw(dz1, Z1); box(.1, H - dh, dz1 - dz0, wallM, X0 - .05, (H + dh) / 2, (dz0 + dz1) / 2);
  for (const [h2, z2, d2] of [[dh, dz0 - .04, .08], [dh, dz1 + .04, .08]]) box(.14, h2, d2, white, X0 + .02, h2 / 2, z2); box(.14, .08, dz1 - dz0 + .16, white, X0 + .02, dh + .04, (dz0 + dz1) / 2);
  add(new THREE.PlaneGeometry(4, 3), std('#b98a5e', .9), X0 - 1.5, H / 2, (dz0 + dz1) / 2, g, false).rotation.y = Math.PI / 2;   // hall wall seen through the doorway
  const marks = ctex(64, 512, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#3a3a8a'; c.fillStyle = '#3a3a8a'; c.lineWidth = 3; c.font = 'bold 12px sans-serif';
    [[.62, '6'], [.56, '7'], [.5, '8'], [.44, '9'], [.39, '10'], [.35, '11'], [.31, 'SEP']].forEach(([y, t]) => { c.beginPath(); c.moveTo(4, y * h); c.lineTo(40, y * h); c.stroke(); c.fillText(t, 42, y * h + 4); }); });
  const mk = add(new THREE.PlaneGeometry(.1, 1.6), new THREE.MeshBasicMaterial({ map: marks, transparent: true }), X0 + .095, .8 + .35, dz1 + .04, g, false); mk.rotation.y = Math.PI / 2;
  const calT = ctex(256, 320, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e25d5d'; c.fillRect(0, 0, w, 70); c.fillStyle = '#fff'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.fillText('NOVEMBER', w / 2, 50);
    c.strokeStyle = '#999'; for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) c.strokeRect(10 + i * 34, 90 + j * 44, 34, 44); c.fillStyle = '#e25d5d'; c.beginPath(); c.arc(10 + 4 * 34 + 17, 90 + 3 * 44 + 22, 14, 0, 7); c.lineWidth = 3; c.strokeStyle = '#e25d5d'; c.stroke(); });
  const cal = add(new THREE.PlaneGeometry(.34, .42), new THREE.MeshStandardMaterial({ map: calT, roughness: .9 }), X0 + .01, 1.6, -1.2, g, false); cal.rotation.y = Math.PI / 2;
  const ceil = add(new THREE.PlaneGeometry(W, D), std('#f5efe4', .95), 0, H, (Z0 + Z1) / 2, g, false); ceil.rotation.x = Math.PI / 2;
  // ---- counter run along the back wall ----
  const cabM = std(cab, .55), topM = new THREE.MeshPhysicalMaterial({ color: top, roughness: .25, clearcoat: .6 }), knob = std('#d9c28a', .3, { metalness: .8 }), steel = std('#c9ced6', .25, { metalness: .85 });
  const CX0 = -2.6, CX1 = 2.6, CD = .62, CZ = Z0 + CD / 2, CH = .9;
  for (let x = CX0; x < CX1 - .01; x += .6) { const w = Math.min(.6, CX1 - x); if (x > .95 && x < 1.6) continue;   // stove slot at x 1.0..1.6
    rbox(w - .015, CH - .1, CD - .04, cabM, x + w / 2, .1 + (CH - .1) / 2, CZ + .02, g, .01); box(.1, .02, .02, knob, x + w / 2, CH - .16, Z0 + CD + .005);
    box(w - .1, .015, .01, std(new THREE.Color(cab).multiplyScalar(.8), .6), x + w / 2, .5, Z0 + CD + .005); }
  box(CX1 - CX0, .1, CD - .1, std('#3a2a20', .8), 0, .05, CZ - .03);   // toe kick
  const ctop = rbox(CX1 - CX0 + .04, .05, CD + .04, topM, 0, CH + .025, CZ, g, .01);
  // backsplash tiles
  const bsT = ctex(512, 256, (c, w, h) => { c.fillStyle = '#d8d3c6'; c.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) { const off = (j % 2) * 28;
      c.fillStyle = ['#f7f4ec', '#eef6f6', '#f5efe6'][(i + j) % 3]; c.fillRect(i * 58 - off + 3, j * 32 + 3, 52, 26); } }, [(CX1 - CX0) / 1.4, 1]);
  add(new THREE.PlaneGeometry(CX1 - CX0, .5), new THREE.MeshStandardMaterial({ map: bsT, roughness: .35 }), 0, CH + .3, Z0 + .005, g, false);
  // sink + faucet under the window
  const sx = (wx0 + wx1) / 2; box(.7, .02, .42, steel, sx, CH + .052, CZ + .02); box(.62, .15, .36, std('#8a9099', .3, { metalness: .8 }), sx, CH - .03, CZ + .02);
  const fct = new THREE.Group(); fct.position.set(sx, CH + .05, Z0 + .1); g.add(fct); cyl(.02, .025, .3, steel, 0, .15, 0, fct, 12);
  const sp = add(new THREE.TorusGeometry(.1, .015, 8, 16, Math.PI), steel, 0, .3, .1, fct); sp.rotation.y = Math.PI / 2;
  // stove + oven
  const stv = new THREE.Group(); stv.position.set(1.3, 0, CZ + .02); g.add(stv);
  rbox(.6, CH, CD - .02, std('#e8e6e2', .35), 0, CH / 2, 0, stv, .01); rbox(.5, .42, .02, std('#2a2a30', .15), 0, .42, CD / 2, stv, .01); box(.4, .02, .03, steel, 0, .68, CD / 2 + .02, stv);
  box(.6, .02, CD - .02, std('#1f1f24', .3), 0, CH + .01, 0, stv);
  for (const [bx, bz] of [[-.14, -.13], [.14, -.13], [-.14, .13], [.14, .13]]) { const b = add(new THREE.TorusGeometry(.07, .012, 8, 24), std('#555', .5, { metalness: .5 }), bx, CH + .03, bz, stv); b.rotation.x = Math.PI / 2; }
  for (let i = 0; i < 4; i++) cyl(.02, .02, .03, std('#ddd', .4), -.21 + i * .14, CH - .05, CD / 2 + .01, stv, 12).rotation.x = Math.PI / 2;
  const pan = new THREE.Group(); pan.position.set(1.3 - .14, CH + .05, CZ + .02 + .13); g.add(pan);
  cyl(.13, .11, .04, std('#2e2e33', .35, { metalness: .4 }), 0, 0, 0, pan); box(.22, .02, .03, std('#2a2a2a', .5), .23, .015, 0, pan);
  // range hood
  const hood = new THREE.Group(); hood.position.set(1.3, 0, Z0 + .25); g.add(hood); add(new THREE.CylinderGeometry(.18, .38, .32, 4, 1), steel, 0, 2.05, 0, hood).rotation.y = Math.PI / 4;
  box(.24, .55, .24, steel, 0, 2.5, -.07, hood);
  // upper cabinets (gap above window and hood)
  for (let x = CX0; x < CX1 - .01; x += .6) { const cx = x + .3; if ((cx > wx0 - .2 && cx < wx1 + .2) || (cx > .95 && cx < 1.65)) continue;
    rbox(.58, .7, .34, cabM, cx, 2.05, Z0 + .17, g, .01); box(.1, .02, .02, knob, cx + .18, 1.78, Z0 + .345); }
  // open shelf with jars + plant
  const shelf = rbox(.9, .04, .22, std('#8a5a3a', .6), -2.15, 1.55, Z0 + .11, g, .008);
  for (let i = 0; i < 4; i++) { const j = cyl(.05, .05, .14 + i % 2 * .04, new THREE.MeshPhysicalMaterial({ color: ['#f4d06f', '#e07a5f', '#81b29a', '#f2cc8f'][i], roughness: .2, clearcoat: .8 }), -2.5 + i * .2, 1.64 + i % 2 * .02, Z0 + .11, g, 16);
    cyl(.052, .052, .03, std('#c0392b', .5), -2.5 + i * .2, 1.72 + (i % 2) * .04, Z0 + .11, g, 16); }
  // counter props: cutting board + knife-free veggies, fruit bowl, kettle, toaster, mixing bowl (for the story), plant
  rbox(.4, .02, .28, std('#c59a6a', .6), -.1 + 1.0, CH + .06, CZ + .05, g, .006);
  for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(.035, 12, 8), std(['#e8442e', '#f5a623', '#7ed321'][i], .45), .8 + i * .09, CH + .1, CZ + .03 + (i % 2) * .05);
  const kettle = new THREE.Group(); kettle.position.set(-1.8, CH + .05, CZ + .03); g.add(kettle); add(new THREE.SphereGeometry(.1, 20, 14), std('#e25d5d', .3), 0, .09, 0, kettle).scale.y = 1.1;
  add(new THREE.TorusGeometry(.06, .012, 8, 16, Math.PI), std('#333', .5), 0, .2, 0, kettle); cyl(.015, .025, .1, std('#e25d5d', .3), .1, .1, 0, kettle, 10).rotation.z = -.9;
  rbox(.26, .16, .15, std('#d0d4da', .2, { metalness: .7 }), -2.3, CH + .13, CZ + .05, g, .03);
  const bowl = new THREE.Group(); bowl.position.set(.35, CH + .05, CZ + .07); g.add(bowl);
  add(new THREE.SphereGeometry(.13, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std('#f2f2ee', .3, { side: THREE.DoubleSide }), 0, .12, 0, bowl);
  const batter = add(new THREE.CircleGeometry(.12, 24), std('#f1d79a', .6), 0, .07, 0, bowl, false); batter.rotation.x = -Math.PI / 2;
  // fridge (left end) with magnets + drawings
  const fr = new THREE.Group(); fr.position.set(-3.25, 0, Z0 + .37); g.add(fr);
  rbox(.85, 2.0, .7, std('#eef0f2', .3, { metalness: .15 }), 0, 1.0, 0, fr, .04); box(.84, .01, .01, std('#bbb', .4), 0, 1.3, .355, fr);
  for (const y of [.75, 1.65]) box(.03, .35, .04, steel, .36, y, .37, fr);
  const draw = ctex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2b6cd9'; c.lineWidth = 6; c.beginPath(); c.arc(128, 90, 40, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(128, 130); c.lineTo(128, 200); c.moveTo(80, 160); c.lineTo(176, 160); c.moveTo(128, 200); c.lineTo(90, 245); c.moveTo(128, 200); c.lineTo(166, 245); c.stroke(); c.fillStyle = '#f5a623'; c.beginPath(); c.arc(215, 40, 26, 0, 7); c.fill(); });
  for (const [x, y, r] of [[-.15, 1.55, .1], [.15, 1.0, -.08]]) { const p = add(new THREE.PlaneGeometry(.26, .26), new THREE.MeshStandardMaterial({ map: draw, roughness: .9 }), x, y, .357, fr, false); p.rotation.z = r; }
  for (let i = 0; i < 6; i++) cyl(.022, .022, .015, std(['#e25d5d', '#f5c542', '#4caf50', '#2b6cd9', '#a05cd5', '#ff8a65'][i], .4), -.3 + rnd() * .6, .5 + rnd() * 1.3, .36, fr, 12).rotation.x = Math.PI / 2;
  // dining table + chairs + fruit bowl + pendant lamps (right side)
  const tb = new THREE.Group(); tb.position.set(2.9, 0, 1.3); g.add(tb);
  const tw = std('#a8714a', .45); rbox(1.4, .05, .9, tw, 0, .75, 0, tb, .015); for (const [lx, lz] of [[-.6, -.36], [.6, -.36], [-.6, .36], [.6, .36]]) box(.06, .73, .06, tw, lx, .365, lz, tb);
  const chairM = std('#e8d7b9', .6);
  for (const [cx, cz, ry] of [[-.35, -.6, 0], [.35, -.6, 0], [-.35, .6, Math.PI], [.35, .6, Math.PI]]) { const ch = new THREE.Group(); ch.position.set(cx, 0, cz); ch.rotation.y = ry; tb.add(ch);
    rbox(.42, .04, .42, chairM, 0, .46, 0, ch, .012); for (let k = 0; k < 4; k++) box(.03, .5, .03, chairM, -.15 + k * .1, .72, -.19, ch); box(.44, .04, .04, chairM, 0, .97, -.19, ch);
    for (const [lx, lz] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) box(.035, .46, .035, chairM, lx, .23, lz, ch); }
  const fb = new THREE.Group(); fb.position.set(0, .78, 0); tb.add(fb); add(new THREE.SphereGeometry(.15, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std('#4a90c2', .35, { side: THREE.DoubleSide }), 0, .13, 0, fb);
  for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(.05, 12, 8), std(['#e8442e', '#f5a623', '#7ed321', '#e8442e', '#ffd23f'][i], .45), Math.cos(i * 1.3) * .07, .1 + (i % 2) * .04, Math.sin(i * 1.3) * .07, fb);
  for (const x of [2.55, 3.25]) { cyl(.004, .004, .7, std('#222', .5), x, H - .35, 1.3, g, 6); const sh = add(new THREE.ConeGeometry(.16, .18, 24, 1, true), std('#2f4f6f', .45, { side: THREE.DoubleSide }), x, H - .78, 1.3, g, false);
    add(new THREE.SphereGeometry(.05, 12, 8), new THREE.MeshStandardMaterial({ color: '#fff3d0', emissive: '#ffd890', emissiveIntensity: 2.2 }), x, H - .84, 1.3, g, false); }
  // corner plant + rug under the table
  const plant = new THREE.Group(); plant.position.set(4.0, 0, -2.1); g.add(plant); cyl(.24, .18, .5, std('#c0643a', .6), 0, .25, 0, plant);
  for (let i = 0; i < 18; i++) { const a = i * 2.4, l = add(new THREE.SphereGeometry(1, 10, 8), std('#3f8f4a', .6), Math.cos(a) * .15, .8 + (i % 5) * .13, Math.sin(a) * .15, plant); l.scale.set(.08, .33, .025); l.rotation.set(Math.sin(a) * .7, a, Math.cos(a) * .7); }
  const rugT = ctex(512, 256, (c, w, h) => { c.fillStyle = '#3f6e8c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f0d9a8'; c.lineWidth = 8; c.strokeRect(16, 16, w - 32, h - 32); for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(240,217,168,.5)'; c.fillRect(40 + i * 36, h / 2 - 4, 18, 8); } });
  const rug = add(new THREE.PlaneGeometry(2.4, 1.9), new THREE.MeshStandardMaterial({ map: rugT, roughness: 1 }), 2.9, .003, 1.3, g, false); rug.rotation.x = -Math.PI / 2;
  // wall clock + framed picture on the right wall
  const clock = new THREE.Group(); clock.position.set(X1 - .04, 2.1, -.6); clock.rotation.y = -Math.PI / 2; g.add(clock);
  cyl(.2, .2, .04, std('#e25d5d', .4), 0, 0, 0, clock, 32).rotation.x = Math.PI / 2; cyl(.17, .17, .042, std('#fffaf0', .6), 0, 0, .004, clock, 32).rotation.x = Math.PI / 2;
  const hand = (len, a, w) => { const m = add(new THREE.BoxGeometry(w, len, .01), std('#222', .5), Math.sin(a) * len / 2, Math.cos(a) * len / 2, .03, clock, false); m.rotation.z = -a; };
  hand(.1, 5.2, .014); hand(.14, 2.0, .01);
  const pic = ctex(320, 240, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffb86b'); gr.addColorStop(1, '#ff6f91'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(160, 150, 50, 0, 7); c.fill(); c.fillStyle = '#4a7a8c'; c.fillRect(0, 170, w, 70); });
  const pf = new THREE.Group(); pf.position.set(X1 - .03, 1.65, 1.3); pf.rotation.y = -Math.PI / 2; g.add(pf); box(.74, .56, .03, std('#5a3d2a', .5), 0, 0, 0, pf); add(new THREE.PlaneGeometry(.64, .46), new THREE.MeshStandardMaterial({ map: pic, roughness: .7 }), 0, 0, .02, pf, false);
  // AO strips at wall/counter bases
  const ao = ctex(16, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  for (const [w, x, z, ry] of [[CX1 - CX0, 0, Z0 + CD + .25, 0], [D, X0 + .3, (Z0 + Z1) / 2, -Math.PI / 2], [D, X1 - .3, (Z0 + Z1) / 2, Math.PI / 2]]) {
    const a = add(new THREE.PlaneGeometry(w, .5), new THREE.MeshBasicMaterial({ map: ao, transparent: true, depthWrite: false }), x, .002, z, g, false); a.rotation.set(-Math.PI / 2, 0, ry); }
  scene.background = new THREE.Color('#e0b48a'); scene.fog = new THREE.Fog('#e8c4a0', 10, 22);
  return { g, Z0, Z1, X0, X1, H, CH, counterZ: CZ, pan, bowl, batter, stove: stv, actZone: { x: .2, z: -.85 }, lightPreset: 'kitchenWarm' };
}

// warm late-afternoon light through the sink window + pendant glow + soft fill
export function lightKitchen(st, scene) {
  st.key.color.set('#ffe2b8'); st.key.intensity = 2.3; st.key.position.set(-2.5, 5, 6); st.key.target.position.set(0, .6, -1); scene.add(st.key.target);
  Object.assign(st.key.shadow.camera, { left: -6, right: 6, top: 5, bottom: -3, near: .5, far: 25 }); st.key.shadow.camera.updateProjectionMatrix();
  st.lights.r1.color.set('#ffc98a'); st.lights.r1.intensity = 1.0; st.lights.r1.position.set(-.4, 2.2, -4);   // window glow from behind (rim)
  st.lights.r2.color.set('#ffd9a8'); st.lights.r2.intensity = .7; st.lights.r2.position.set(4, 2.6, 2);     // pendants side
  st.lights.fl.intensity = 2.1; st.lights.fl.color.set('#fff0dc'); st.lights.fl.position.set(.3, 2.6, 1.2);
  scene.environmentIntensity = .5;
}
