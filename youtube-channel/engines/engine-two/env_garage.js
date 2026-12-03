// Engine Two location kit: HOME GARAGE (Ep5). Floor y=0, room x -4..4, z -3..3.4, ceiling 2.8.
//   back wall z=-3   : pegboard with tools, long workbench (vice, oil can, rags), shelves with boxes + paint cans
//   left wall x=-4   : storage shelves, old sled, boxes; right wall x=4: bikes hooks, garden tools, small window
//   front z=3.4      : wide open roll-up door -> sunny driveway, grass, street and houses outside
// Acting zone: open floor x -1.6..1.6, z -1.2..1.4 (the old bike stands at OLDBIKE). Returns { zones, sheet, oilCan }.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
let seed = 53; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export function garage(scene, { wall = '#8fa7b8', trim = '#5f7f96' } = {}) {
  seed = 53; const g = new THREE.Group(); scene.add(g);
  const std = (c, r = .75, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
  const add = (geo, m, x, y, z, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; };
  const box = (w, h, d, m, x, y, z, cast) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, cast);
  const rbox = (w, h, d, m, x, y, z, r = .02) => add(new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z);
  const cyl = (rt, rb, h, m, x, y, z, seg = 20) => add(new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z);
  const X0 = -4, X1 = 4, Z0 = -3, Z1 = 3.4, H = 2.8;
  // outside world seen through the door: sky, grass, driveway, street, houses
  const sky = ctex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5fa8f0'); gr.addColorStop(.7, '#bfe2ff'); gr.addColorStop(1, '#f2ead8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(80, 24, 12), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, fog: false, toneMapped: false })); g.add(dome);
  box(120, .02, 120, std('#6aa84f', 1), 0, -.011, 30, false);
  box(6.2, .02, 14, std('#b9b2a6', .9), 0, -.005, Z1 + 7, false);                                   // driveway
  box(120, .02, 6, std('#4a4a52', .9), 0, -.004, Z1 + 16, false);                                   // street
  for (let i = -3; i <= 3; i++) { if (!i) continue; const x = i * 9, c = ['#e2a66e', '#9fb7d6', '#d68f8f', '#a6c99a', '#e8d08a', '#b49ad6'][(i + 3) % 6];
    box(6, 3.4, 5, std(c, .8), x, 1.7, Z1 + 24); const roof = add(new THREE.ConeGeometry(4.6, 2, 4), std('#6b4a3a', .8), x, 4.4, Z1 + 24); roof.rotation.y = Math.PI / 4; roof.scale.z = .8; }
  for (const x of [-6, 6.5]) { cyl(.18, .24, 2.2, std('#7a4e2d', .9), x, 1.1, Z1 + 5); add(new THREE.IcosahedronGeometry(1.5, 1), std('#3f8f3a', .85, { flatShading: true }), x, 3, Z1 + 5); }
  // floor: concrete with seams + an old oil stain
  const fl = ctex(512, 512, (c, w, h) => { c.fillStyle = '#9d9a94'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},${rnd() * .07})`; c.fillRect(rnd() * w, rnd() * h, 2, 2); }
    c.strokeStyle = 'rgba(60,55,50,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
    c.fillStyle = 'rgba(40,35,30,.25)'; c.beginPath(); c.ellipse(w * .62, h * .4, 60, 38, .3, 0, 7); c.fill(); }, [2, 2]);
  box(X1 - X0, .02, Z1 - Z0, std('#ffffff', .9, { map: fl }), 0, 0, (Z0 + Z1) / 2, false).receiveShadow = true;
  // walls (mid-tone, contrast rule) + ceiling + front wall above the door
  const wm = std(wall, .85), tm = std(trim, .7);
  box(X1 - X0, H, .12, wm, 0, H / 2, Z0 - .06); box(.12, H, Z1 - Z0, wm, X0 - .06, H / 2, (Z0 + Z1) / 2); box(.12, H, Z1 - Z0, wm, X1 + .06, H / 2, (Z0 + Z1) / 2);
  box(X1 - X0 + .24, .1, Z1 - Z0 + .2, std('#7f8f9c', .9), 0, H + .05, (Z0 + Z1) / 2, false);
  box(X1 - X0 + .24, .55, .14, wm, 0, H - .27, Z1); box(.5, H, .14, wm, X0 + .25, H / 2, Z1); box(.5, H, .14, wm, X1 - .25, H / 2, Z1);
  box(X1 - X0 - 1, .35, .1, tm, 0, H - .7, Z1 - .05);                                                 // rolled-up door
  for (const x of [X0 + .5, X1 - .5]) box(.06, H - .4, .06, std('#c9ced6', .4, { metalness: .6 }), x, (H - .4) / 2, Z1 - .12);
  // back wall: pegboard + tools + workbench
  const peg = ctex(512, 256, (c, w, h) => { c.fillStyle = '#c9a36a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(70,50,30,.55)'; for (let x = 8; x < w; x += 16) for (let y = 8; y < h; y += 16) { c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); } });
  add(new THREE.PlaneGeometry(3.4, 1.3), std('#ffffff', .8, { map: peg }), -.3, 1.75, Z0 + .01, false);
  const toolM = [std('#d64545', .5), std('#2f6fd6', .5), std('#f2d24a', .5), std('#2b2b33', .4, { metalness: .5 })];
  for (let i = 0; i < 9; i++) { const x = -1.8 + i * .36, m = toolM[i % 4]; rbox(.05, .32 + rnd() * .15, .03, m, x, 1.8 + rnd() * .2, Z0 + .04); rbox(.12, .06, .04, toolM[3], x, 2.0 + rnd() * .2, Z0 + .05); }
  { const wr = add(new THREE.TorusGeometry(.09, .018, 8, 20, Math.PI * 1.6), toolM[3], 1.2, 1.5, Z0 + .05); wr.rotation.z = .5; }
  rbox(3.6, .08, .75, std('#9c6b3f', .75), -.2, .9, Z0 + .42); for (const x of [-1.9, 1.5]) for (const z of [Z0 + .1, Z0 + .74]) box(.08, .9, .08, std('#6b4a2b'), x, .45, z);
  rbox(3.4, .04, .6, std('#9c6b3f', .8), -.2, .3, Z0 + .42);
  rbox(.22, .18, .16, toolM[1], -1.5, 1.03, Z0 + .3); box(.05, .12, .3, toolM[3], -1.5, 1.15, Z0 + .3);                        // vice
  const oilCan = new THREE.Group(); oilCan.position.set(.9, .94, Z0 + .4); g.add(oilCan);
  { const m = std('#d64545', .4, { metalness: .3 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .12, 16), m); b.position.y = .06; oilCan.add(b);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(.008, .014, .18, 8), std('#c9ced6', .3, { metalness: .7 })); sp.position.set(0, .17, .05); sp.rotation.x = .7; oilCan.add(sp); oilCan.traverse(o => o.castShadow = true); }
  for (let i = 0; i < 4; i++) cyl(.09, .09, .14, std(['#2f6fd6', '#f2d24a', '#6aa84f', '#e86aa0'][i], .5), -.9 + i * .22, 1.01, Z0 + .55);
  box(.35, .04, .25, std('#d8c59a', .95), .3, .95, Z0 + .5);                                                                   // rag
  // left wall shelves with boxes, right wall: bikes hooks + garden tools + window
  for (let k = 0; k < 3; k++) { box(.5, .04, 2.4, std('#8a6a4a'), X0 + .3, .5 + k * .7, -.6); for (let i = 0; i < 4; i++) rbox(.4, .3 + rnd() * .15, .45, std(['#c9a36a', '#b58a5a', '#d6b88a'][i % 3], .9), X0 + .3, .7 + k * .7, -1.5 + i * .6); }
  for (const z of [-1.8, 1.8]) for (let y = 0; y <= 1; y++) box(.04, 2.1, .04, std('#6b4a2b'), X0 + .55, 1.05, z);
  const sled = rbox(.5, .06, 1.4, std('#d64545', .5), X1 - .15, 1.2, -1.6); sled.rotation.x = .1;
  for (let i = 0; i < 3; i++) { const t = cyl(.02, .02, 1.6, std('#7a4e2d'), X1 - .2, .9, .2 + i * .3); t.rotation.z = .12; rbox(.2, .25, .04, toolM[3], X1 - .25, 1.68, .2 + i * .3); }
  const win = add(new THREE.PlaneGeometry(1.1, .7), new THREE.MeshBasicMaterial({ color: '#cfe8ff', toneMapped: false }), X1 - .001, 1.9, 1.6, false); win.rotation.y = -Math.PI / 2;
  box(.06, .8, 1.2, tm, X1 - .02, 1.9, 1.6); box(.07, .04, 1.2, std('#f2ead8'), X1 - .03, 1.9, 1.6);
  // ceiling bulb
  cyl(.01, .01, .4, std('#2b2b33'), 0, H - .2, 0); add(new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff3c9', toneMapped: false }), 0, H - .45, 0, false);
  // dust sheet (for the reveal): a draped shape over the old bike; scenes animate .position/.rotation/.visible
  const sheet = new THREE.Group(); g.add(sheet);
  { const geo = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 1.9); geo.scale(.42, .72, 1.0); const m = new THREE.Mesh(geo, std('#d8d2c4', .95, { side: THREE.DoubleSide }));
    const a = geo.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, a.getY(i) + Math.sin(a.getX(i) * 9 + a.getZ(i) * 7) * .025); geo.computeVertexNormals(); m.castShadow = true; sheet.add(m); }
  const OLDBIKE = V(.3, 0, -.6);
  sheet.position.copy(OLDBIKE);
  return { group: g, zones: { center: V(0, 0, .4), bike: OLDBIKE, bench: V(-.2, 0, Z0 + .9), door: V(0, 0, Z1) }, sheet, oilCan };
}
export function lightGarage(st, scene) {
  st.key.color.set('#fff0d6'); st.key.intensity = 2.6; st.key.position.set(2.5, 6, 14); st.key.target.position.set(0, .5, -.5); scene.add(st.key.target);   // sun through the open door
  Object.assign(st.key.shadow.camera, { left: -6, right: 6, top: 5, bottom: -3, near: 1, far: 30 }); st.key.shadow.camera.updateProjectionMatrix();
  st.lights.r1.color.set('#ffd9a8'); st.lights.r1.intensity = .9; st.lights.r1.position.set(0, 2.5, 0);       // ceiling bulb
  st.lights.r2.color.set('#bcd8ff'); st.lights.r2.intensity = .6; st.lights.r2.position.set(3, 2, 2);          // window fill
  st.lights.fl.intensity = 1.6; st.lights.fl.color.set('#fff0dc'); st.lights.fl.position.set(0, 2.2, 2.6);
  scene.environmentIntensity = .5; st.renderer.toneMappingExposure = .95;
}
