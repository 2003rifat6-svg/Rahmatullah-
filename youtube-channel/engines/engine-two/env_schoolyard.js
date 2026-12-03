// Engine Two location kit: SCHOOLYARD — the outside of the school as one connected world (procedural, no downloads).
//   school building: 2 floors, brick + windows, entrance with steps/doors/canopy, school sign, clock, flagpole
//   front plaza (z -14..-4): sidewalk, benches, bike rack, bushes, lamp posts, bus stop
//   SPORTS FIELD (centre x 37, z 2; track x 15..59): grass pitch with lines, two goals, running track around it, bleachers
//   PLAYGROUND + BASKETBALL COURT (x -30..-8): swings, slide, climbing frame, sandbox, court with hoops
//   around: fence, trees (instanced), distant houses + hills, sky dome with clouds
// Acting zones (named): entrance (0,-9.5), plaza (-3,-6), field (37,2), track (37,-10.2), bleachers (37,16.2),
// playground (-18,-2), court (-17,9). Units metres, y up, building front faces +z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
let seed = 91; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export function schoolyard(scene, { schoolName = 'MAPLE RIDGE MIDDLE SCHOOL', brick = '#b5654a', trim = '#efe6d6', time = 'day' } = {}) {
  seed = 91; const g = new THREE.Group(); scene.add(g);
  const std = (c, r = .8, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
  const add = (geo, m, x, y, z, parent = g, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  const box = (w, h, d, m, x, y, z, parent, cast) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent, cast);
  const plane = (w, d, m, x, y, z, parent) => { const p = add(new THREE.PlaneGeometry(w, d), m, x, y, z, parent, false); p.rotation.x = -Math.PI / 2; return p; };
  // ---------- sky dome + distant hills ----------
  const sky = ctex(64, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5fa8f0'); gr.addColorStop(.55, '#a9d6ff'); gr.addColorStop(.75, '#e6f4ff'); gr.addColorStop(1, '#f6efe0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(160, 32, 16), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, fog: false, toneMapped: false })); dome.position.y = -20; g.add(dome);
  const cloudT = ctex(256, 128, (c, w, h) => { c.fillStyle = 'rgba(255,255,255,.95)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(40 + i * 22 + rnd() * 10, 70 - Math.sin(i / 8 * Math.PI) * 30, 26 + rnd() * 14, 0, 7); c.fill(); } });
  for (let i = 0; i < 14; i++) { const a = rnd() * Math.PI * 2, r = 90 + rnd() * 40, cl = new THREE.Mesh(new THREE.PlaneGeometry(26 + rnd() * 20, 10 + rnd() * 6), new THREE.MeshBasicMaterial({ map: cloudT, transparent: true, depthWrite: false, fog: false }));
    cl.position.set(Math.cos(a) * r, 28 + rnd() * 22, Math.sin(a) * r); cl.lookAt(0, cl.position.y, 0); g.add(cl); }
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = 110, hill = add(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), std(['#7fb36a', '#6fa45d', '#8cbf75'][i % 3], 1), Math.cos(a) * r, -1, Math.sin(a) * r, g, false); hill.scale.set(22 + rnd() * 14, 8 + rnd() * 8, 16); }
  // ---------- ground: grass, paths, plaza ----------
  const grassT = ctex(512, 512, (c, w, h) => { c.fillStyle = '#6aa84f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '40,90,30' : '150,200,110'},${.15 + rnd() * .25})`; c.fillRect(rnd() * w, rnd() * h, 2, 3 + rnd() * 3); } }, [60, 60]);
  plane(260, 260, std('#ffffff', 1, { map: grassT }), 0, 0, 0);
  const paveT = ctex(256, 256, (c, w, h) => { c.fillStyle = '#c9c2b6'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,80,70,.35)'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); }
    for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(0,0,0,${rnd() * .06})`; c.fillRect(rnd() * w, rnd() * h, 2, 2); } }, [1, 1]);
  const pave = (w, d, x, z) => { const t = paveT.clone(); t.needsUpdate = true; t.repeat.set(w / 2.5, d / 2.5); const p = plane(w, d, std('#ffffff', .85, { map: t }), x, .01, z); return p; };
  pave(32, 10, 0, -9); pave(5, 30, 0, 10); pave(4, 4, 0, -2.5);                       // plaza, path to the street, cross path
  const road = plane(260, 8, std('#4a4a52', .9), 0, .008, 30); for (let x = -120; x < 120; x += 6) plane(3, .2, std('#f2d24a', .6), x, .012, 30);
  // ---------- school building ----------
  const BW = 44, BH = 8.4, BZ = -14, bT = ctex(512, 512, (c, w, h) => { c.fillStyle = brick; c.fillRect(0, 0, w, h); const bw = 64, bh = 24;
      for (let y = 0; y < h; y += bh) for (let x = -((y / bh) % 2) * bw / 2; x < w; x += bw) { const v = (rnd() - .5) * 30, col = new THREE.Color(brick); c.fillStyle = `rgb(${col.r * 255 + v},${col.g * 255 + v * .6},${col.b * 255 + v * .5})`; c.fillRect(x + 2, y + 2, bw - 4, bh - 4); } }, [BW / 3, BH / 3]);
  const bld = new THREE.Group(); bld.position.set(0, 0, BZ); g.add(bld);
  box(BW, BH, 12, std('#ffffff', .9, { map: bT }), 0, BH / 2, -6, bld);
  box(BW + .4, .5, 12.4, std(trim, .7), 0, BH + .25, -6, bld); box(BW + .2, .35, .3, std(trim, .7), 0, 4.2, .1, bld);      // roof cap + floor band
  box(BW + .1, .5, .3, std('#7a6a5a', .8), 0, .25, .1, bld);                                                                 // plinth
  // windows: 2 floors, frames + glass + blinds, skip the entrance bay
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#9fc6e0', roughness: .08, metalness: .1, clearcoat: 1, emissive: '#2a4a66', emissiveIntensity: .25 }), frameM = std(trim, .6);
  for (const fy of [2.2, 6.1]) for (let x = -19.5; x <= 19.5; x += 3) { if (Math.abs(x) < 4) continue;
    box(2.0, 1.9, .08, frameM, x, fy, .06, bld); box(1.8, 1.7, .06, glassM, x, fy, .1, bld, false); box(.06, 1.7, .09, frameM, x, fy, .12, bld, false); box(2.2, .12, .3, frameM, x, fy - 1.0, .15, bld);
    if (rnd() < .5) box(1.78, .5 + rnd() * .8, .02, std('#efe6d2', .7), x, fy + .6, .13, bld, false); }
  // entrance: canopy, columns, double glass doors, steps, sign, clock
  const ent = new THREE.Group(); ent.position.set(0, 0, 0); bld.add(ent);
  box(7, 4.1, .2, std(trim, .7), 0, 2.05, .05, ent); box(8.4, .35, 3.4, std('#5a6470', .6), 0, 4.1, 1.6, ent);
  for (const x of [-3.8, 3.8]) add(new THREE.CylinderGeometry(.18, .18, 4, 16), std(trim, .5), x, 2, 3.1, ent);
  for (const x of [-1.3, 0, 1.3]) { box(1.2, 2.6, .08, std('#3d4b5a', .3, { metalness: .5 }), x, 1.6, .2, ent); box(1.0, 2.3, .06, glassM, x, 1.6, .25, ent, false); box(.05, .4, .05, std('#d9dde3', .2, { metalness: .9 }), x + .4, 1.4, .3, ent); }
  for (let i = 0; i < 3; i++) box(7.6 - i * .3, .16, 1.3 - i * .35, std('#bdb6aa', .8), 0, .08 + i * .16, 1.0 - i * .17, ent);
  const signT = ctex(1024, 160, (c, w, h) => { c.fillStyle = '#1f3b5c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f2d24a'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#fff'; c.font = 'bold 66px sans-serif'; c.textAlign = 'center'; c.fillText(schoolName, w / 2, 104); });
  add(new THREE.PlaneGeometry(8, 1.25), new THREE.MeshStandardMaterial({ map: signT, roughness: .7 }), 0, 4.95, 3.31, ent, false);
  const clk = new THREE.Group(); clk.position.set(0, 7.2, .2); bld.add(clk); add(new THREE.CylinderGeometry(.8, .8, .15, 32), std('#2b2b33', .4), 0, 0, 0, clk).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(.7, .7, .16, 32), std('#fbfbf5', .6), 0, 0, .01, clk).rotation.x = Math.PI / 2;
  for (const [l, a, w] of [[.42, 2.6, .06], [.6, .5, .04]]) { const m = add(new THREE.BoxGeometry(w, l, .02), std('#111', .5), Math.sin(a) * l / 2, Math.cos(a) * l / 2, .1, clk, false); m.rotation.z = -a; }
  // flagpole (plain banner with the school colours, no real flag)
  add(new THREE.CylinderGeometry(.07, .09, 10, 12), std('#d9dde3', .25, { metalness: .9 }), -9, 5, -6.2); const fl = add(new THREE.PlaneGeometry(2.4, 1.4, 8, 4), new THREE.MeshStandardMaterial({ color: '#1f3b5c', side: THREE.DoubleSide, roughness: .8 }), -7.75, 9.1, -6.2, g, false);
  { const p = fl.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 1.2) * 2.2) * .12 * (p.getX(i) + 1.2) / 2.4); p.needsUpdate = true; fl.geometry.computeVertexNormals(); }
  // ---------- plaza furniture ----------
  const wood = std('#a8743f', .6), metal = std('#3f4652', .5, { metalness: .5 });
  const bench = (x, z, ry) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); add(new RoundedBoxGeometry(1.8, .07, .45, 2, .02), wood, 0, .46, 0, b); add(new RoundedBoxGeometry(1.8, .4, .06, 2, .02), wood, 0, .75, -.22, b);
    for (const lx of [-.75, .75]) box(.07, .46, .4, metal, lx, .23, 0, b); };
  bench(-7, -6, 0); bench(7, -6, 0); bench(-12.5, -6.5, .2); bench(12.5, -6.5, -.2);
  const bush = (x, z, s = 1) => { const m = std(['#4f8f3f', '#5c9c48', '#467f38'][Math.floor(rnd() * 3)], .9); for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(.55 * s, 12, 10), m, x + (i - 1) * .55 * s, .45 * s, z + (rnd() - .5) * .3, g); };
  for (let x = -21; x <= 21; x += 3.5) if (Math.abs(x) > 5) bush(x, BZ + 1.1, .9);
  const lamp = (x, z) => { add(new THREE.CylinderGeometry(.06, .08, 4, 10), metal, x, 2, z); add(new THREE.SphereGeometry(.22, 14, 10), new THREE.MeshStandardMaterial({ color: '#fff7e0', emissive: '#ffe8b0', emissiveIntensity: .6 }), x, 4.1, z, g, false); };
  for (const x of [-10, 10, -15.5, 15.5]) lamp(x, -4.5);
  const rack = new THREE.Group(); rack.position.set(-18, 0, -9); g.add(rack); for (let i = 0; i < 6; i++) add(new THREE.TorusGeometry(.35, .03, 6, 16, Math.PI), metal, i * .5, 0, 0, rack);
  for (let i = 0; i < 3; i++) { const bk = new THREE.Group(); bk.position.set(i * .5 + .25, 0, .1); rack.add(bk); for (const z of [-.45, .45]) { const wh = add(new THREE.TorusGeometry(.3, .03, 6, 18), std('#222', .6), 0, .3, z, bk); wh.rotation.y = Math.PI / 2; }
    box(.04, .04, .9, std(['#e25d5d', '#2b6cd9', '#f0c04a'][i], .4), 0, .55, 0, bk); }
  // ---------- sports field: grass pitch + lines + goals, running track, bleachers ----------
  const FX = 37, FZ = 2, FW = 30, FD = 18;
  const trackT = ctex(64, 64, (c, w, h) => { c.fillStyle = '#b5553f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(0,0,0,${rnd() * .12})`; c.fillRect(rnd() * w, rnd() * h, 1, 1); } }, [20, 20]);
  const track = add(new THREE.RingGeometry(10.8, 14.4, 64, 1), std('#ffffff', .9, { map: trackT }), FX, .012, FZ, g, false); track.rotation.x = -Math.PI / 2; track.scale.set(1.55, 1, 1);
  for (let i = 1; i < 6; i++) { const l = add(new THREE.RingGeometry(10.8 + i * .6, 10.83 + i * .6, 64), std('#f6f2ea', .7), FX, .016, FZ, g, false); l.rotation.x = -Math.PI / 2; l.scale.set(1.55, 1, 1); }
  const pitchT = ctex(512, 512, (c, w, h) => { for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#5f9e46' : '#6aaa50'; c.fillRect(i * w / 10, 0, w / 10, h); } }, [1, 1]);
  plane(FW, FD, std('#ffffff', .95, { map: pitchT }), FX, .014, FZ);
  const lineM = std('#f8f6f0', .7); const ln = (w, d, x, z) => plane(w, d, lineM, x, .018, z);
  ln(FW, .1, FX, FZ - FD / 2); ln(FW, .1, FX, FZ + FD / 2); ln(.1, FD, FX - FW / 2, FZ); ln(.1, FD, FX + FW / 2, FZ); ln(.1, FD, FX, FZ);
  const circ = add(new THREE.RingGeometry(2.9, 3.0, 48), lineM, FX, .018, FZ, g, false); circ.rotation.x = -Math.PI / 2;
  for (const sd of [-1, 1]) { const gx = FX + sd * (FW / 2 - .2), gm = std('#f4f4f0', .4); for (const z of [-1.8, 1.8]) add(new THREE.CylinderGeometry(.06, .06, 2.1, 10), gm, gx, 1.05, FZ + z);
    const cb = add(new THREE.CylinderGeometry(.06, .06, 3.6, 10), gm, gx, 2.1, FZ); cb.rotation.x = Math.PI / 2;
    const net = add(new THREE.PlaneGeometry(3.6, 2.1), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .35, side: THREE.DoubleSide }), gx + sd * .8, 1.05, FZ, g, false); net.rotation.y = Math.PI / 2;
    ln(.1, 7, FX + sd * (FW / 2 - 4), FZ); ln(4, .1, FX + sd * (FW / 2 - 2), FZ - 3.5); ln(4, .1, FX + sd * (FW / 2 - 2), FZ + 3.5); }
  const ball = add(new THREE.SphereGeometry(.11, 16, 12), std('#f7f7f2', .5), FX + 2, .11, FZ + 1.5);
  // bleachers along the far side of the track
  const BZ2 = FZ + 17.2, bl = new THREE.Group(); bl.position.set(FX, 0, BZ2); g.add(bl); const seatM = std('#c9ced6', .35, { metalness: .6 }), frameB = std('#5b6170', .5, { metalness: .5 });
  for (let i = 0; i < 6; i++) { box(16, .08, .5, seatM, 0, .45 + i * .42, i * .55, bl); box(16, .42, .04, frameB, 0, .22 + i * .42, i * .55 - .25, bl); }
  for (let x = -7.5; x <= 7.5; x += 2.5) box(.08, 2.9, .08, frameB, x, 1.45, 2.9, bl);
  const bleacherSeats = []; for (let i = 0; i < 6; i++) for (let x = -7; x <= 7; x += .75) bleacherSeats.push({ pos: V(FX + x, .45 + i * .42 - .45, BZ2 + i * .55 + .05), yaw: Math.PI });
  // ---------- playground + basketball court ----------
  const PX = -18, PZ = -1;
  const sandT = ctex(128, 128, (c, w, h) => { c.fillStyle = '#e2c98f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 800; i++) { c.fillStyle = `rgba(120,90,40,${rnd() * .2})`; c.fillRect(rnd() * w, rnd() * h, 1, 1); } }, [4, 4]);
  plane(16, 10, std('#ffffff', 1, { map: sandT }), PX, .011, PZ);
  const red = std('#e25d5d', .5), blue = std('#3c6ed2', .5), yel = std('#f0c04a', .5);
  // swings
  const sw = new THREE.Group(); sw.position.set(PX - 4, 0, PZ - 2); g.add(sw); for (const x of [-2, 2]) for (const z of [-.7, .7]) { const l = add(new THREE.CylinderGeometry(.06, .06, 2.7, 8), blue, x, 1.3, z * .9, sw); l.rotation.x = z * .25; }
  const top = add(new THREE.CylinderGeometry(.07, .07, 4.2, 8), blue, 0, 2.6, 0, sw); top.rotation.z = Math.PI / 2;
  for (const x of [-1, 1]) { for (const dx of [-.22, .22]) add(new THREE.CylinderGeometry(.01, .01, 2.0, 6), metal, x + dx, 1.6, 0, sw); box(.55, .05, .22, red, x, .6, 0, sw); }
  // slide + climbing tower
  const tw = new THREE.Group(); tw.position.set(PX + 3, 0, PZ - 1); g.add(tw); for (const x of [-.8, .8]) for (const z of [-.8, .8]) add(new THREE.CylinderGeometry(.07, .07, 2.6, 8), yel, x, 1.3, z, tw);
  box(1.8, .1, 1.8, blue, 0, 1.5, 0, tw); add(new THREE.ConeGeometry(1.4, .9, 4), red, 0, 3.0, 0, tw).rotation.y = Math.PI / 4;
  const sl = box(.7, .06, 3.2, red, 0, .8, 2.3, tw); sl.rotation.x = .46; for (const x of [-.36, .36]) { const s = box(.05, .2, 3.2, red, x, .9, 2.3, tw); s.rotation.x = .46; }
  for (let i = 0; i < 5; i++) box(.9, .05, .1, blue, 0, .25 + i * .28, -.95, tw);
  const mg = add(new THREE.CylinderGeometry(1.1, 1.1, .12, 24), yel, PX - 1, .3, PZ + 2.8); add(new THREE.CylinderGeometry(.05, .05, .9, 8), metal, PX - 1, .7, PZ + 2.8); // merry-go-round
  // basketball court
  const CX = -17, CZ = 10; plane(15, 9, std('#3f7f6b', .7), CX, .012, CZ);
  const cl = (w, d, x, z) => plane(w, d, lineM, CX + x, .016, CZ + z); cl(15, .08, 0, -4.5); cl(15, .08, 0, 4.5); cl(.08, 9, -7.5, 0); cl(.08, 9, 7.5, 0); cl(.08, 9, 0, 0);
  const cc = add(new THREE.RingGeometry(1.75, 1.83, 40), lineM, CX, .016, CZ, g, false); cc.rotation.x = -Math.PI / 2;
  for (const sd of [-1, 1]) { const hx = CX + sd * 7.0; add(new THREE.CylinderGeometry(.08, .1, 3.2, 10), metal, hx + sd * .6, 1.6, CZ); box(.06, 1.05, 1.8, std('#f4f4f0', .4), hx, 3.3, CZ);
    const rim = add(new THREE.TorusGeometry(.23, .02, 6, 20), std('#e8742e', .4), hx - sd * .3, 3.05, CZ); rim.rotation.x = Math.PI / 2; }
  const bball = add(new THREE.SphereGeometry(.12, 16, 12), std('#e8742e', .6), CX + 2, .12, CZ + 1);
  // ---------- fence, trees (instanced), distant houses ----------
  const fenceM = std('#7b8794', .5, { metalness: .5 }); for (let x = -40; x <= 64; x += 3) { add(new THREE.CylinderGeometry(.04, .04, 1.6, 6), fenceM, x, .8, 25); }
  box(104, .04, .04, fenceM, 12, 1.55, 25); box(104, .04, .04, fenceM, 12, .8, 25); add(new THREE.PlaneGeometry(104, 1.5), new THREE.MeshStandardMaterial({ color: '#9aa4ae', transparent: true, opacity: .18, side: THREE.DoubleSide }), 12, .8, 25, g, false);
  const treeSpots = []; for (let i = 0; i < 46; i++) { let x, z; do { x = (rnd() - .5) * 150; z = -28 + rnd() * 75; } while ((Math.abs(x) < 26 && z > -22 && z < 22) || (x > 10 && x < 62 && z > -16 && z < 23) || (Math.abs(z - 30) < 6)); treeSpots.push([x, z, .8 + rnd() * .7]); }
  for (const [x, z] of [[-12.5, -3.5], [12.5, -3.5], [-27, -8], [7, 10], [-7, 10], [60, -10], [18, -12]]) treeSpots.push([x, z, 1]);
  const trunkG = new THREE.CylinderGeometry(.16, .24, 2.6, 8), leafG = new THREE.IcosahedronGeometry(1.5, 1);
  const trunks = new THREE.InstancedMesh(trunkG, std('#6b4a32', .9), treeSpots.length), leaves = new THREE.InstancedMesh(leafG, std('#4f9a45', .85, { flatShading: true }), treeSpots.length * 3);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let li = 0;
  treeSpots.forEach(([x, z, s], i) => { m4.compose(V(x, 1.3 * s, z), q, V(s, s, s)); trunks.setMatrixAt(i, m4);
    for (const [dx, dy, dz, k] of [[0, 3.2, 0, 1.1], [.7, 2.6, .3, .8], [-.6, 2.7, -.4, .85]]) { m4.compose(V(x + dx * s, dy * s, z + dz * s), q, V(k * s, k * s * .9, k * s)); leaves.setMatrixAt(li++, m4); } });
  for (const im of [trunks, leaves]) { im.castShadow = true; im.receiveShadow = true; g.add(im); }
  leaves.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(li * 3).map((_, i) => [.31, .6, .27][i % 3] * (.85 + ((i / 3 | 0) % 5) * .06)), 3);
  for (let i = 0; i < 9; i++) { const hx = -60 + i * 15, hz = 38 + (i % 2) * 3, h = new THREE.Group(); h.position.set(hx, 0, hz); h.rotation.y = Math.PI; g.add(h);
    box(7, 4, 6, std(['#e8d6b8', '#cfe0ef', '#f0c9b0', '#d9e8c9'][i % 4], .85), 0, 2, 0, h); const roof = add(new THREE.ConeGeometry(5.2, 2.2, 4), std(['#8a3a2a', '#3a4a6a', '#5a4a3a'][i % 3], .8), 0, 5.1, 0, h); roof.rotation.y = Math.PI / 4; roof.scale.z = .9;
    box(1, 2, .1, std('#6b4a32', .7), 0, 1, 3.02, h); for (const x of [-2, 2]) box(1.1, 1, .1, glassM, x, 2.4, 3.02, h, false); }
  scene.background = new THREE.Color('#a9d6ff'); scene.fog = new THREE.Fog('#cfe3f2', 45, 150);
  const zones = { entrance: V(0, 0, -9.5), plaza: V(-3, 0, -6), field: V(FX, 0, FZ), track: V(FX, 0, FZ - 12.2), bleachers: V(FX, 0, FZ + 14.2), playground: V(PX, 0, PZ + 1), court: V(CX, 0, CZ) };
  return { g, zones, bleacherSeats, ball, bball, building: bld, lightPreset: 'outdoorDay' };
}

// outdoor sun: warm key with soft shadows over the action area (shadow box follows the zone), sky fill, bounce from grass
export function lightOutdoorDay(st, scene, focus = V(0, 0, 0), { size = 14 } = {}) {
  st.key.color.set('#fff0d6'); st.key.intensity = 3.0; st.key.position.copy(focus).add(V(-14, 22, 16)); st.key.target.position.copy(focus); scene.add(st.key.target);
  Object.assign(st.key.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 70 }); st.key.shadow.camera.updateProjectionMatrix(); st.key.shadow.bias = -.0006;
  st.lights.r1.color.set('#bcd8ff'); st.lights.r1.intensity = 1.0; st.lights.r1.position.copy(focus).add(V(12, 8, -10));   // sky fill from the other side
  st.lights.r2.color.set('#c9e6a8'); st.lights.r2.intensity = .45; st.lights.r2.position.copy(focus).add(V(0, -4, 6));     // green bounce from the grass
  st.lights.fl.intensity = 0; scene.environmentIntensity = .6; st.renderer.toneMappingExposure = .95;
}

// golden-hour sunset: low warm key from the side, orange sky dome + fog, cool fill — works with any focus point
export function lightOutdoorSunset(st, scene, focus = V(0, 0, 0), { size = 14 } = {}) {
  st.key.color.set('#ff9248'); st.key.intensity = 3.6; st.key.position.copy(focus).add(V(-20, 7, 9)); st.key.target.position.copy(focus); scene.add(st.key.target);
  Object.assign(st.key.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 80 }); st.key.shadow.camera.updateProjectionMatrix(); st.key.shadow.bias = -.0006;
  st.lights.r1.color.set('#6f86ff'); st.lights.r1.intensity = .55; st.lights.r1.position.copy(focus).add(V(12, 8, -8));
  st.lights.r2.color.set('#ff9560'); st.lights.r2.intensity = .6; st.lights.r2.position.copy(focus).add(V(0, 2, 8));
  st.lights.fl.intensity = 0; scene.environmentIntensity = .22; st.renderer.toneMappingExposure = .8;
  scene.traverse(o => { if (o.isHemisphereLight) { o.color.set('#ffb48a'); o.groundColor.set('#6a4a5a'); o.intensity = .28; } });
  const sky = ctex(64, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3b4a86'); gr.addColorStop(.45, '#c8708a'); gr.addColorStop(.7, '#ff9a62'); gr.addColorStop(.9, '#ffd08a'); gr.addColorStop(1, '#ffe2b0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  scene.traverse(o => { const m = o.material; if (m && !Array.isArray(m) && m.side === THREE.BackSide && m.map) m.map = sky; });
  scene.background = new THREE.Color('#f0b080'); scene.fog = new THREE.Fog('#f2b78e', 35, 130);
}
