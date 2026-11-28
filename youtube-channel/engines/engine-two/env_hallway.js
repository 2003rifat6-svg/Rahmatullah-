// Engine Two location kit: SCHOOL HALLWAY (reusable). Hallway runs along x; lockers on the back wall (z = -2.3);
// end wall with double doors + daylight window at x = -8; bulletin board, posters, trophy case, bench, fountain, plant,
// bin, clock, exit sign, ceiling light panels. Polished tile floor. Everything procedural (no downloads, no licences).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export function hallway(scene, { lockerColor = '#3f7fc7', wall = '#e9dcc6', trim = '#7a5b8f' } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const std = (c, r = .7, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
  const add = (geo, m, x, y, z, parent = g, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  const box = (w, h, d, m, x, y, z, parent) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent);
  const L = 18, Z0 = -2.3, H = 3.3;
  // floor: polished checker tiles with slight colour variation + soft sheen
  const floorTex = ctex(1024, 1024, (c, w, h) => { const n = 8, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = (i + j) % 2 ? 228 : 196, d = (rnd() - .5) * 10;
      c.fillStyle = (i + j) % 2 ? `rgb(${v + d},${v + d - 4},${v + d - 10})` : `rgb(${v - 70 + d},${v - 60 + d},${v - 30 + d})`; c.fillRect(i * s, j * s, s, s); }
    c.strokeStyle = 'rgba(80,70,60,.35)'; c.lineWidth = 3; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.stroke(); c.beginPath(); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); } }, [L / 2.4, 6 / 2.4]);
  const floor = add(new THREE.PlaneGeometry(L, 6), new THREE.MeshPhysicalMaterial({ map: floorTex, roughness: .32, clearcoat: .5, clearcoatRoughness: .25 }), 0, 0, 0.7, g, false); floor.rotation.x = -Math.PI / 2;
  // back wall: two-tone with trim rail
  box(L, H, .1, std(wall, .9), 0, H / 2, Z0 - .4);
  box(L, 1.05, .12, std('#cdbfa8', .8), 0, .525, Z0 - .34);
  box(L, .06, .14, std(trim, .5), 0, 1.07, Z0 - .33);
  box(L, .12, .16, std('#8d7a66', .7), 0, .06, Z0 - .32);
  // ceiling + light panels (emissive) + side wall at the far end
  const ceil = add(new THREE.PlaneGeometry(L, 6), std('#f1ece3', .95), 0, H, .7, g, false); ceil.rotation.x = Math.PI / 2;
  for (let x = -7.5; x <= 7.5; x += 3) { add(new THREE.BoxGeometry(1.2, .04, .6), new THREE.MeshStandardMaterial({ color: '#fffdf5', emissive: '#fff6e0', emissiveIntensity: 1.4 }), x, H - .03, -.6, g, false); }
  // lockers (two-high), each with vents, handle, number plate
  const lockM = std(lockerColor, .45, { metalness: .25 }), lockDark = std(new THREE.Color(lockerColor).multiplyScalar(.55), .5, { metalness: .3 }), chrome = std('#d9dde3', .25, { metalness: .9 });
  const ventTex = ctex(128, 256, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) c.fillRect(20, 20 + i * 18, w - 40, 7); });
  const lockers = new THREE.Group(); g.add(lockers);
  const LW = .42, startX = -6.6;
  for (let i = 0; i < 26; i++) { const x = startX + i * LW; if (x > 4.2) break;
    for (const [y, hh] of [[.98, .9], [1.98 + .02, 1.0]]) {
      const door = add(new RoundedBoxGeometry(LW - .02, hh - .03, .06, 2, .01), lockM, x, y, Z0 - .18, lockers);
      const vent = add(new THREE.PlaneGeometry(.22, .13), new THREE.MeshStandardMaterial({ color: '#0d1a2a', alphaMap: ventTex, transparent: true, roughness: .8 }), x, y + hh / 2 - .15, Z0 - .148, lockers, false);
      add(new RoundedBoxGeometry(.03, .14, .03, 2, .01), chrome, x + LW / 2 - .07, y - .02, Z0 - .135, lockers);
      if (rnd() < .3) add(new THREE.PlaneGeometry(.12, .16), std(['#ffe066', '#ff8fab', '#a0e7a0', '#ffffff'][Math.floor(rnd() * 4)], .9), x - .06, y + .1, Z0 - .147, lockers, false).rotation.z = (rnd() - .5) * .3; // stickers / notes
    }
    box(LW, .5, .5, lockDark, x, .27, Z0 - .2, lockers);
  }
  box(4.2 - startX + LW, .06, .52, lockDark, (startX + 4.2) / 2 - LW / 2, 2.53, Z0 - .2, lockers);
  // bulletin board with papers
  const bb = new THREE.Group(); bb.position.set(5.6, 1.6, Z0 - .33); g.add(bb);
  add(new THREE.BoxGeometry(2.2, 1.2, .05), std('#c08a52', .9), 0, 0, 0, bb); add(new THREE.BoxGeometry(2.3, 1.3, .03), std('#6a4a32', .6), 0, 0, -.01, bb);
  const colors = ['#ffffff', '#ffe27a', '#9fd3ff', '#ffb3c7', '#b9f2b0'];
  for (let i = 0; i < 9; i++) { const p = add(new THREE.PlaneGeometry(.3 + rnd() * .2, .35 + rnd() * .15), std(colors[i % 5], .9), -.85 + (i % 5) * .42, (i < 5 ? .25 : -.25) + (rnd() - .5) * .1, .03, bb, false); p.rotation.z = (rnd() - .5) * .25;
    add(new THREE.SphereGeometry(.015, 8, 6), std('#d33', .4), p.position.x, p.position.y + .17, .05, bb, false); }
  const title = ctex(512, 96, (c, w, h) => { c.fillStyle = '#2b2b6b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 60px sans-serif'; c.textAlign = 'center'; c.fillText('SCHOOL NEWS', w / 2, 70); });
  add(new THREE.PlaneGeometry(1.2, .22), new THREE.MeshStandardMaterial({ map: title, roughness: .8 }), 0, .72, .03, bb, false);
  // posters
  const poster = (txt, bg, fg, x, y) => { const t = ctex(256, 360, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.beginPath(); c.arc(w / 2, 140, 70, 0, 7); c.fill(); c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.fillText(txt, w / 2, 290); });
    add(new THREE.PlaneGeometry(.55, .77), new THREE.MeshStandardMaterial({ map: t, roughness: .85 }), x, y, Z0 - .335, g, false); };
  poster('READ!', '#ff7a59', '#fff3c4', 7.4, 1.75); poster('SCIENCE', '#4b6cb7', '#ffd166', -7.4, 1.8);
  // trophy case: frame + glass + gold cups
  const tc = new THREE.Group(); tc.position.set(-7.4, 0, Z0 + .05); g.add(tc);
  add(new THREE.BoxGeometry(1.2, 1.9, .45), std('#6b4a35', .6), 0, .95, 0, tc);
  const glass = add(new THREE.BoxGeometry(1.1, 1.1, .02), new THREE.MeshPhysicalMaterial({ color: '#dff3ff', roughness: .05, transmission: .0, transparent: true, opacity: .18 }), 0, 1.25, .23, tc, false);
  const gold = std('#e6b422', .25, { metalness: 1 });
  for (const [x, y, s] of [[-.32, .82, 1], [0, .82, 1.3], [.32, .82, .9], [-.2, 1.32, .8], [.22, 1.32, 1]]) { const cup = new THREE.Group(); cup.position.set(x, y, 0); cup.scale.setScalar(s * .9); tc.add(cup);
    add(new THREE.CylinderGeometry(.07, .03, .12, 16), gold, 0, .14, 0, cup); add(new THREE.CylinderGeometry(.02, .02, .06, 8), gold, 0, .05, 0, cup); add(new THREE.CylinderGeometry(.05, .05, .03, 16), gold, 0, .015, 0, cup); }
  // end wall (x=-8) with double doors and a daylight window
  box(.1, H, 6, std(wall, .9), -8.2, H / 2, .7);
  for (const dz of [-.45, .45]) { add(new RoundedBoxGeometry(.06, 2.1, .88, 2, .02), std('#9a6a42', .6), -8.12, 1.05, dz + .3, g);
    add(new THREE.PlaneGeometry(.3, .5), new THREE.MeshStandardMaterial({ color: '#cfefff', emissive: '#bfe6ff', emissiveIntensity: .6 }), -8.08, 1.5, dz + .3, g, false).rotation.y = Math.PI / 2; }
  add(new THREE.PlaneGeometry(1.6, .9), new THREE.MeshStandardMaterial({ color: '#e7f6ff', emissive: '#dff2ff', emissiveIntensity: 1.1 }), -8.14, 2.55, .3, g, false).rotation.y = Math.PI / 2;
  // exit sign + wall clock + fountain + bench + plant + bin
  const exitT = ctex(256, 96, (c, w, h) => { c.fillStyle = '#0f7a3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9fff0'; c.font = 'bold 64px sans-serif'; c.textAlign = 'center'; c.fillText('EXIT', w / 2, 72); });
  add(new THREE.BoxGeometry(.06, .2, .5), new THREE.MeshStandardMaterial({ map: exitT, emissive: '#2bd46a', emissiveIntensity: .5, emissiveMap: exitT }), -8.1, 2.95, .3, g, false);
  const clock = new THREE.Group(); clock.position.set(1.0, 2.85, Z0 - .33); g.add(clock);
  add(new THREE.CylinderGeometry(.22, .22, .05, 32), std('#222', .4), 0, 0, 0, clock).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(.19, .19, .052, 32), std('#fbfbf7', .6), 0, 0, .005, clock).rotation.x = Math.PI / 2;
  const hand = (len, a, w) => { const m = add(new THREE.BoxGeometry(w, len, .01), std('#111', .5), Math.sin(a) * len / 2, Math.cos(a) * len / 2, .04, clock, false); m.rotation.z = -a; };
  hand(.12, 2.6, .014); hand(.16, .4, .01);
  const fountain = new THREE.Group(); fountain.position.set(4.75, 0, Z0 - .1); g.add(fountain);
  add(new RoundedBoxGeometry(.5, .25, .4, 3, .04), std('#c9ced6', .3, { metalness: .6 }), 0, .85, 0, fountain); add(new THREE.BoxGeometry(.12, .85, .12), std('#9aa1ab', .5), 0, .42, -.08, fountain);
  const bench = new THREE.Group(); bench.position.set(2.8, 0, Z0 + .35); g.add(bench);
  add(new RoundedBoxGeometry(1.6, .07, .42, 2, .02), std('#a8743f', .6), 0, .45, 0, bench); for (const x of [-.65, .65]) add(new THREE.BoxGeometry(.08, .44, .36), std('#444a55', .5, { metalness: .5 }), x, .22, 0, bench);
  const plant = new THREE.Group(); plant.position.set(-5.2, 0, Z0 + .2); g.add(plant);
  add(new THREE.CylinderGeometry(.22, .17, .45, 20), std('#d8d2c8', .5), 0, .225, 0, plant); const leaf = std('#2f8a4a', .6);
  for (let i = 0; i < 16; i++) { const a = i * 2.4, l = add(new THREE.SphereGeometry(1, 10, 8), leaf, Math.cos(a) * .14, .7 + (i % 4) * .14, Math.sin(a) * .14, plant); l.scale.set(.07, .32, .025); l.rotation.set(Math.sin(a) * .6, a, Math.cos(a) * .6); }
  const bin = add(new THREE.CylinderGeometry(.18, .15, .5, 20, 1, true), std('#3d4f6b', .5, { side: THREE.DoubleSide }), 4.2, .25, Z0 + .25);
  // soft contact shadow strips at wall base (cheap AO)
  const ao = ctex(16, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const aoP = add(new THREE.PlaneGeometry(L, .6), new THREE.MeshBasicMaterial({ map: ao, transparent: true, depthWrite: false }), 0, .002, Z0 + .26, g, false); aoP.rotation.x = -Math.PI / 2;
  scene.fog = new THREE.Fog('#d9cdbb', 9, 22); scene.background = new THREE.Color('#d9cdbb');
  return { g, Z0, H, lightPreset: 'schoolDay' };
}

// lighting preset for this location (works with studio(): key = sun through the end window, fills = ceiling panels)
export function lightSchoolDay(st, scene) {
  st.key.color.set('#fff2dc'); st.key.intensity = 2.2; st.key.position.set(-6, 5, 4); st.key.target.position.set(0, 0, -1); scene.add(st.key.target);
  st.key.shadow.camera.left = -6; st.key.shadow.camera.right = 6; st.key.shadow.camera.top = 4; st.key.shadow.camera.bottom = -2; st.key.shadow.camera.updateProjectionMatrix();
  st.lights.r1.color.set('#ffd9a8'); st.lights.r1.intensity = .9; st.lights.r1.position.set(-8, 2.5, 0);   // warm bounce from the window end
  st.lights.r2.color.set('#bcd7ff'); st.lights.r2.intensity = .8; st.lights.r2.position.set(6, 3, 3);       // cool fill from the other end
  st.lights.fl.intensity = 2.2; st.lights.fl.color.set('#fff3e0'); st.lights.fl.position.set(0, 2.9, 1.2);  // ceiling bounce on faces
  scene.environmentIntensity = .45;
}
