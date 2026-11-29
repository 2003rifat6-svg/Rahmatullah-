// Engine Two location kit: SCHOOL CAFETERIA (reusable, procedural). Room x -7..7, z -4..5, ceiling 3.4.
// Back wall z=-4: serving counter with trays, food pans, sneeze guard, menu board; big windows on the right wall (x=7);
// left wall: vending machines, trash/recycle bins, posters. Floor: speckled vinyl tiles. 3 rows x 2 long tables with
// attached benches (seat height .45, table top .75). Returns seat positions for the crowd (sitting/eating extras).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
let seed = 57; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function cafeteria(scene, { wall = '#e0b36a', accent = '#3f7fc7' } = {}) {
  seed = 57; const g = new THREE.Group(); scene.add(g);
  const std = (c, r = .7, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
  const add = (geo, m, x, y, z, parent = g, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  const box = (w, h, d, m, x, y, z, parent) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent);
  const rbox = (w, h, d, m, x, y, z, parent, r = .02) => add(new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z, parent);
  const X0 = -7, X1 = 7, Z0 = -4, Z1 = 5, H = 3.4, W = X1 - X0, D = Z1 - Z0;
  const ft = ctex(512, 512, (c, w, h) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? '#d9d2c2' : '#bfc9cf'; c.fillRect(i * s, j * s, s, s);
      for (let k = 0; k < 160; k++) { c.fillStyle = `rgba(${rnd() < .5 ? '60,60,70' : '255,255,255'},${.15 + rnd() * .2})`; c.fillRect(i * s + rnd() * s, j * s + rnd() * s, 2, 2); } }
    c.strokeStyle = 'rgba(80,80,80,.3)'; c.lineWidth = 2; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.stroke(); c.beginPath(); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); } }, [W / 2.4, D / 2.4]);
  const floor = add(new THREE.PlaneGeometry(W, D), new THREE.MeshPhysicalMaterial({ map: ft, roughness: .35, clearcoat: .4 }), 0, 0, (Z0 + Z1) / 2, g, false); floor.rotation.x = -Math.PI / 2;
  const wallM = std(wall, .92), low = std(new THREE.Color(wall).multiplyScalar(.75), .85);
  const wallP = (w, x, z, ry) => { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; g.add(p); box(w, H, .1, wallM, 0, H / 2, -.05, p); box(w, 1.1, .04, low, 0, .55, .02, p); box(w, .06, .05, std(accent, .5), 0, 1.12, .03, p); return p; };
  wallP(W, 0, Z0, 0); wallP(W, 0, Z1, Math.PI); wallP(D, X0, (Z0 + Z1) / 2, Math.PI / 2);
  // right wall with 3 tall windows (daylight)
  const rw = new THREE.Group(); rw.position.set(X1, 0, 0); rw.rotation.y = -Math.PI / 2; g.add(rw);
  const sky = ctex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8cc8ff'); gr.addColorStop(.75, '#e2f2ff'); gr.addColorStop(1, '#9fd08a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#6fae5f'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(i * 40, h - 8, 26 + rnd() * 14, 0, 7); c.fill(); } });
  let cur = -Z1; for (const wz of [-3, .5, 4]) { const a = -wz - .9, b = -wz + .9; box(a - cur, H, .1, wallM, (a + cur) / 2, H / 2, -.05, rw); box(1.8, .9, .1, wallM, -wz, .45, -.05, rw); box(1.8, H - 2.7, .1, wallM, -wz, (H + 2.7) / 2, -.05, rw);
    add(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ map: sky, toneMapped: false }), -wz, 1.8, -.12, rw, false);
    for (const [w2, h2, x2, y2] of [[1.9, .07, -wz, .9], [1.9, .07, -wz, 2.7], [.07, 1.8, a, 1.8], [.07, 1.8, b, 1.8], [.05, 1.8, -wz, 1.8], [1.8, .05, -wz, 1.8]]) box(w2, h2, .09, std('#f3efe6', .5), x2, y2, 0, rw); cur = b; }
  box(-Z0 - cur, H, .1, wallM, (cur - Z0) / 2, H / 2, -.05, rw);
  const ceil = add(new THREE.PlaneGeometry(W, D), std('#f2ede4', .95), 0, H, (Z0 + Z1) / 2, g, false); ceil.rotation.x = Math.PI / 2;
  for (let x = -5; x <= 5; x += 2.5) for (const z of [-2, 1, 4]) add(new THREE.BoxGeometry(1.2, .04, .6), new THREE.MeshStandardMaterial({ color: '#fffdf5', emissive: '#fff4dc', emissiveIntensity: 1.3 }), x, H - .03, z, g, false);
  // serving counter + sneeze guard + food pans + trays + menu board
  const steel = std('#c9ced6', .25, { metalness: .85 });
  rbox(7, .95, .8, std('#5f8fb3', .55), -1, .475, Z0 + .6); rbox(7.1, .05, .9, steel, -1, .97, Z0 + .6);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#e6f6ff', roughness: .05, transparent: true, opacity: .25 }); box(6.8, .02, .5, glass, -1, 1.42, Z0 + .55); for (let x = -4.3; x <= 2.3; x += 1.65) box(.03, .45, .03, steel, x, 1.2, Z0 + .8);
  const foods = ['#e8b04a', '#d9543b', '#6aa84f', '#f3e3b0', '#8b5a2b', '#f5d76e'];
  for (let i = 0; i < 6; i++) { box(.9, .06, .45, steel, -3.9 + i * 1.15, 1.0, Z0 + .5); const f = add(new THREE.BoxGeometry(.84, .04, .4), std(foods[i], .6), -3.9 + i * 1.15, 1.03, Z0 + .5); }
  for (let i = 0; i < 6; i++) rbox(.45, .02, .32, std(['#e25d5d', '#5d8de8', '#f0c04a'][i % 3], .5), 2.6 + (i % 2) * .05, 1.0 + i * .025, Z0 + .7, g, .01);  // tray stack
  const menu = ctex(1024, 320, (c, w, h) => { c.fillStyle = '#2b3a4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd166'; c.font = 'bold 72px sans-serif'; c.fillText("TODAY'S MENU", 40, 90);
    c.fillStyle = '#fff'; c.font = '44px sans-serif'; ['Pizza Friday', 'Mac & Cheese', 'Garden Salad', 'Apple Crumble'].forEach((s, i) => c.fillText('• ' + s, 60 + (i % 2) * 480, 180 + Math.floor(i / 2) * 80)); });
  add(new THREE.PlaneGeometry(3.6, 1.1), new THREE.MeshStandardMaterial({ map: menu, roughness: .8 }), -1, 2.45, Z0 + .03, g, false);
  // long tables with benches (3 rows x 2), each returns seat spots facing the table
  const seats = [], tableM = std('#d9b98a', .45), benchM = std('#4a76c9', .55), legM = std('#5b6170', .4, { metalness: .6 });
  for (const tz of [-1.2, 1.2, 3.4]) for (const tx of [-3.6, 2.4]) { const tg = new THREE.Group(); tg.position.set(tx, 0, tz); g.add(tg);
    rbox(3.4, .05, .9, tableM, 0, .75, 0, tg, .015); for (const lx of [-1.5, 1.5]) box(.06, .72, .7, legM, lx, .37, 0, tg);
    for (const sz of [-.75, .75]) { rbox(3.4, .05, .32, benchM, 0, .45, sz, tg, .012); for (const lx of [-1.5, 1.5]) box(.05, .43, .05, legM, lx, .22, sz, tg);
      for (let k = 0; k < 4; k++) seats.push({ pos: V(tx - 1.2 + k * .8, 0, tz + sz * .8), yaw: sz < 0 ? 0 : Math.PI, table: V(tx - 1.2 + k * .8, .78, tz + sz * .4) }); }
    for (let k = 0; k < 5; k++) if (rnd() < .7) { const tr = rbox(.42, .02, .3, std(['#e25d5d', '#5d8de8', '#f0c04a', '#6cc07a'][k % 4], .5), -1.5 + k * .75 + rnd() * .2, .785, (rnd() - .5) * .4, tg, .008);
      add(new THREE.CylinderGeometry(.09, .08, .02, 16), std('#f7f7f2', .3), tr.position.x, .8, tr.position.z, tg); add(new THREE.SphereGeometry(.05, 10, 8), std(foods[k % 6], .6), tr.position.x, .83, tr.position.z, tg);
      add(new THREE.CylinderGeometry(.03, .028, .1, 12), std(['#e8442e', '#ffffff', '#4caf50'][k % 3], .4), tr.position.x + .14, .84, tr.position.z + .06, tg); } }
  // vending machines + bins + posters on the left wall
  for (const [z, c] of [[-2.6, '#c0392b'], [-1.6, '#2b6cd9']]) { const vm = new THREE.Group(); vm.position.set(X0 + .45, 0, z); g.add(vm); rbox(.8, 1.9, .75, std(c, .4), 0, .95, 0, vm, .03);
    add(new THREE.PlaneGeometry(.5, 1.1), new THREE.MeshStandardMaterial({ color: '#dff3ff', emissive: '#bfe6ff', emissiveIntensity: .45 }), .41, 1.15, 0, vm, false).rotation.y = Math.PI / 2; }
  for (const [z, c] of [[1.8, '#3d4f6b'], [2.4, '#4caf7d']]) add(new THREE.CylinderGeometry(.22, .19, .7, 20), std(c, .5), X0 + .35, .35, z);
  const poster = (txt, bg, x, z, ry) => { const t = ctex(256, 360, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, 140, 70, 0, 7); c.fill(); c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.fillText(txt, w / 2, 300); });
    const p = add(new THREE.PlaneGeometry(.6, .84), new THREE.MeshStandardMaterial({ map: t, roughness: .85 }), x, 1.9, z, g, false); p.rotation.y = ry; };
  poster('EAT GREEN', '#4caf7d', X0 + .02, .6, Math.PI / 2); poster('SCIENCE FAIR', '#3b4b9b', X0 + .02, 3.4, Math.PI / 2); poster('GO TEAM!', '#e25d5d', 4.6, Z0 + .02, 0);
  scene.background = new THREE.Color('#e3c08a'); scene.fog = new THREE.Fog('#e8cfa0', 14, 30);
  return { g, seats, X0, X1, Z0, Z1, H, actZone: { x: -.6, z: .1 } };
}
export function lightCafeteria(st, scene) {
  st.key.color.set('#fff2da'); st.key.intensity = 2.3; st.key.position.set(10, 6, 2); st.key.target.position.set(0, .5, .5); scene.add(st.key.target);
  Object.assign(st.key.shadow.camera, { left: -9, right: 9, top: 7, bottom: -5, near: .5, far: 30 }); st.key.shadow.camera.updateProjectionMatrix();
  st.lights.r1.color.set('#ffe2b0'); st.lights.r1.intensity = .8; st.lights.r1.position.set(-6, 3, 3);
  st.lights.r2.color.set('#cfe0ff'); st.lights.r2.intensity = .8; st.lights.r2.position.set(6, 3, -3);
  st.lights.fl.intensity = 2.2; st.lights.fl.color.set('#fff3e0'); st.lights.fl.position.set(0, 3.1, 1);
  scene.environmentIntensity = .5;
}
