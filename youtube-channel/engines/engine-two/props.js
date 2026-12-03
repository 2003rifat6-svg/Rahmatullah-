// Engine Two — reusable STORY PROPS + NIGHT MODE. All procedural, all reusable in any episode.
//   ghostMask(rig)            white theatre-style mask strapped on a character's face (eye holes, painted brows), .visible toggles
//   echoBox()                 shoebox with a phone taped inside + red "recording" LED (setLed(on)), lid, sticker
//   flashlight(scene)         handheld torch (body + lens glow) with a real SpotLight + volumetric-looking cone; aim(pos, target)
//   awardStage(scene, at)     outdoor stage: platform, steps, podium with mic, "SCIENCE FAIR" banner, trophy, judges' table
//   trophy()                  gold cup on a base
//   nightMode(st, scene, opts) dark-blue moonlight, ceiling panels off (emissive dimmed), windows dark blue, fog; restore() back
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (c, r = .6, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
const mesh = (geo, m, p, parent, cast = true) => { const o = new THREE.Mesh(geo, m); if (p) o.position.copy(p); o.castShadow = cast; o.receiveShadow = true; if (parent) parent.add(o); return o; };
const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ---- ghost mask: a curved shell in front of the face (head radius R .38, face +z) ----
export function ghostMask(rig, { color = '#dfe6f2' } = {}) {   // cool porcelain white: must read as a MASK, not as the white head
  const g = new THREE.Group(); rig.head.add(g);
  const tex = ctex(512, 512, (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h);
    c.fillStyle = '#0c0a12'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + sd * 96, 225, 62, 82, sd * .2, 0, 7); c.fill(); }          // big hollow eye holes
    c.strokeStyle = '#3a3a52'; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16);                                                                // dark rim at the mask edge
    c.strokeStyle = '#5a5668'; c.lineWidth = 9; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(w / 2 + sd * 40, 140); c.quadraticCurveTo(w / 2 + sd * 95, 110, w / 2 + sd * 150, 150); c.stroke(); } // painted brows
    c.strokeStyle = '#8a8698'; c.lineWidth = 6; c.beginPath(); c.moveTo(w / 2 - 50, 390); c.quadraticCurveTo(w / 2, 372, w / 2 + 50, 390); c.stroke();      // thin closed mouth
    for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * .03})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } });
  const shell = mesh(new THREE.SphereGeometry(.43, 48, 32, Math.PI * .5 - 1.05, 2.1, .55, 1.75), new THREE.MeshPhysicalMaterial({ map: tex, roughness: .35, clearcoat: .6, side: THREE.DoubleSide }), V(0, -.01, .015), g);
  shell.userData.noOutline = true;
  // the hero's own eyes/brows/mouth would poke through: hide them while the mask is on (g.visible drives it)
  const faceParts = []; rig.head.traverse(o => { if (o !== rig.head && o.isMesh && o.position.z > .2 && !g.children.includes(o) && o.parent !== g) faceParts.push(o); });
  g.onBeforeRender = () => {}; g.setOn = on => { g.visible = on; faceParts.forEach(o => { o.visible = !on; }); }; g.setOn(true);
  const strap = mesh(new THREE.TorusGeometry(.398, .012, 6, 48), std('#2b2b33', .7), V(0, .05, 0), g); strap.rotation.x = Math.PI / 2 - .12;
  return g;
}
// ---- echo box ----
export function echoBox() {
  const g = new THREE.Group(), card = std('#c98f5a', .85), lidM = std('#b67c4a', .85);
  mesh(new RoundedBoxGeometry(.34, .16, .22, 2, .01), card, V(0, .08, 0), g);
  const lid = mesh(new RoundedBoxGeometry(.36, .04, .24, 2, .01), lidM, V(0, .175, -.06), g); lid.rotation.x = -.5;
  const phone = mesh(new RoundedBoxGeometry(.075, .14, .012, 2, .006), std('#1d1f24', .3), V(.03, .16, .02), g); phone.rotation.x = -.25;
  mesh(new THREE.PlaneGeometry(.065, .12), new THREE.MeshStandardMaterial({ color: '#7fd0ff', emissive: '#3aa0e0', emissiveIntensity: .7 }), V(.03, .162, .028), g, false).rotation.x = -.25;
  for (const y of [.12, .19]) mesh(new THREE.BoxGeometry(.11, .02, .004), std('#d9d2b8', .9), V(.03, y, .03), g, false).rotation.x = -.25;   // tape strips
  const led = mesh(new THREE.SphereGeometry(.012, 12, 8), new THREE.MeshStandardMaterial({ color: '#ff3030', emissive: '#ff2020', emissiveIntensity: 0 }), V(-.12, .11, .112), g, false);
  const ledLight = new THREE.PointLight('#ff3030', 0, .8, 2); ledLight.position.set(-.12, .12, .14); g.add(ledLight);
  const label = ctex(256, 96, (c, w, h) => { c.fillStyle = '#fff6d6'; c.fillRect(0, 0, w, h); c.fillStyle = '#c0392b'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.fillText('ECHO BOX', w / 2, 62); });
  mesh(new THREE.PlaneGeometry(.16, .06), new THREE.MeshStandardMaterial({ map: label, roughness: .8 }), V(.06, .07, .111), g, false);
  g.setLed = on => { led.material.emissiveIntensity = on ? 3 : 0; ledLight.intensity = on ? .6 : 0; };
  return g;
}
// ---- flashlight with a real spot light + soft visible cone ----
export function flashlight(scene, { color = '#fff1c8', intensity = 40, angle = .32 } = {}) {
  const g = new THREE.Group(); scene.add(g);
  mesh(new THREE.CylinderGeometry(.025, .02, .2, 14), std('#2a2c33', .4, { metalness: .5 }), V(0, 0, -.06), g).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.038, .026, .06, 16), std('#2a2c33', .4, { metalness: .5 }), V(0, 0, .06), g).rotation.x = Math.PI / 2;
  mesh(new THREE.CircleGeometry(.034, 16), new THREE.MeshBasicMaterial({ color: '#fffbe8' }), V(0, 0, .091), g, false);
  const spot = new THREE.SpotLight(color, intensity, 18, angle, .45, 1.6); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.0008; g.add(spot); scene.add(spot.target);
  const coneM = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const cone = mesh(new THREE.ConeGeometry(Math.tan(angle) * 6, 6, 32, 1, true), coneM, V(0, 0, 3.1), g, false); cone.rotation.x = -Math.PI / 2;
  g.aim = (pos, target) => { g.position.copy(pos); g.lookAt(target); spot.position.set(0, 0, .1); spot.target.position.copy(target); };
  g.spot = spot; g.cone = cone; return g;
}
// ---- trophy ----
export function trophy(scale = 1) {
  const g = new THREE.Group(), gold = std('#e6b422', .25, { metalness: 1 }); g.scale.setScalar(scale);
  mesh(new THREE.BoxGeometry(.18, .06, .18), std('#3a2a1a', .5), V(0, .03, 0), g); mesh(new THREE.CylinderGeometry(.025, .04, .14, 16), gold, V(0, .13, 0), g);
  mesh(new THREE.CylinderGeometry(.1, .04, .16, 24, 1, true), gold, V(0, .28, 0), g); for (const sd of [-1, 1]) mesh(new THREE.TorusGeometry(.045, .01, 8, 16, Math.PI), gold, V(sd * .1, .3, 0), g).rotation.z = sd * Math.PI / 2;
  return g;
}
// ---- outdoor award stage (faces +z: audience in front, i.e. toward the bleachers when rotated) ----
export function awardStage(scene, at, { yaw = 0, title = 'SCIENCE FAIR' } = {}) {
  const g = new THREE.Group(); g.position.copy(at); g.rotation.y = yaw; scene.add(g);
  const wood = std('#8a5a3a', .6), cloth = std('#1f3b5c', .8), gold = std('#f2d24a', .5);
  mesh(new RoundedBoxGeometry(7, .6, 3.2, 2, .03), wood, V(0, .3, 0), g); mesh(new THREE.BoxGeometry(7.05, .45, .05), cloth, V(0, .3, 1.62), g);   // platform + skirt
  for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(1.6, .2, .3), wood, V(2.4, .1 + i * .2, 1.75 + (2 - i) * .3 - .3), g);                  // steps
  mesh(new RoundedBoxGeometry(.7, 1.1, .5, 2, .04), cloth, V(-1.6, 1.15, .6), g); mesh(new THREE.CylinderGeometry(.01, .01, .35, 8), std('#222', .4), V(-1.6, 1.85, .78), g).rotation.x = -.5;
  mesh(new THREE.SphereGeometry(.035, 12, 8), std('#1a1a1a', .5), V(-1.6, 2.0, .88), g);                                                         // mic
  for (const x of [-3.2, 3.2]) mesh(new THREE.CylinderGeometry(.05, .05, 3.4, 10), std('#5b6170', .5, { metalness: .5 }), V(x, 2.3, -1.4), g);
  const ban = ctex(1024, 220, (c, w, h) => { c.fillStyle = '#1f3b5c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f2d24a'; c.lineWidth = 10; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#fff'; c.font = 'bold 110px sans-serif'; c.textAlign = 'center'; c.fillText(title, w / 2, 150); });
  mesh(new THREE.PlaneGeometry(6.3, 1.35), new THREE.MeshStandardMaterial({ map: ban, roughness: .8, side: THREE.DoubleSide }), V(0, 3.3, -1.4), g, false);
  const tbl = mesh(new RoundedBoxGeometry(1.6, .06, .6, 2, .02), std('#f4f1ea', .6), V(1.2, 1.35, -.3), g); for (const x of [.5, 1.9]) mesh(new THREE.BoxGeometry(.05, .75, .5), std('#5b6170', .5), V(x, .97, -.3), g);
  const tr = trophy(1.3); tr.position.set(.8, 1.38, -.3); g.add(tr);
  const boxSpot = V(1.5, 1.38, -.3);   // where the Echo Box sits (local)
  // bunting
  for (let i = 0; i < 14; i++) { const f = mesh(new THREE.ConeGeometry(.13, .3, 3), std(['#e25d5d', '#f2d24a', '#3c6ed2', '#6cc07a'][i % 4], .6), V(-3.05 + i * .47, 3.95 - Math.sin(i / 13 * Math.PI) * .25, -1.4), g, false); f.rotation.x = Math.PI; }
  return { g, top: .6, boxSpot: g.localToWorld(boxSpot.clone()), podium: g.localToWorld(V(-1.6, .6, .3)), trophy: tr };
}
// ---- night mode for any location: dims emissive panels, deep-blue moonlight, dark windows/sky, fog ----
export function nightMode(st, scene, { moon = V(-8, 7, 4), level = 1 } = {}) {
  const saved = [];
  scene.traverse(o => { const m = o.material; if (!m || Array.isArray(m)) return;
    if (m.emissive && m.emissiveIntensity > .3 && !/ff20|ff30|2bd46a/.test(m.emissive.getHexString())) { saved.push([m, 'emissiveIntensity', m.emissiveIntensity]); m.emissiveIntensity *= .04; }
    if (m.isMeshBasicMaterial && m.map && m.toneMapped === false) { saved.push([m, 'color', m.color.clone()]); m.color.set('#1a2a55'); } });       // daylight windows -> night sky
  saved.push([scene, 'background', scene.background], [scene, 'fog', scene.fog], [scene, 'environmentIntensity', scene.environmentIntensity]);
  scene.background = new THREE.Color('#0b1024'); scene.fog = new THREE.Fog('#0b1024', 6, 22); scene.environmentIntensity = .08 * level;
  const L = st.lights; saved.push([st.key, 'intensity', st.key.intensity], [L.r1, 'intensity', L.r1.intensity], [L.r2, 'intensity', L.r2.intensity], [L.fl, 'intensity', L.fl.intensity]);
  st.key.color.set('#7f9cff'); st.key.intensity = .55 * level; st.key.position.copy(moon);
  L.r1.color.set('#3a4a9a'); L.r1.intensity = .35 * level; L.r2.color.set('#5a3a8a'); L.r2.intensity = .25 * level; L.fl.intensity = 0;
  scene.traverse(o => { if (o.isHemisphereLight) { saved.push([o, 'intensity', o.intensity]); o.intensity = .08 * level; } });
  return { restore: () => saved.reverse().forEach(([o, k, v]) => { o[k] = v; }) };
}
