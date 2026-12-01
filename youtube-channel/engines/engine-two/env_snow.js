// Engine Two — WINTER world (Ep6): snowy hill, frozen pond, pine trees, falling snow, props (sled+basket, blanket, snowman, igloo, campfire).
// Hill peak (-3,-11) falls to flat snow near z=3; pond centre (0,14) radius 7.2. Snow is mid-tone blue-white so white heads still read.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
export const POND = V(0, 0, 14), PR = 7.2;
export const H = (x, z) => 3.8 * Math.exp(-(((x + 3) ** 2) / 90 + ((z + 11) ** 2) / 55));
export function lightWinter(st, scene, focus, storm = 0) {
  st.key.color.set('#e3ecff'); st.key.intensity = 2.7 - 1.2 * storm; st.key.position.copy(focus).add(V(-12, 20, 14)); st.key.target.position.copy(focus); scene.add(st.key.target);
  Object.assign(st.key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 70 }); st.key.shadow.camera.updateProjectionMatrix(); st.key.shadow.bias = -.0006;
  st.lights.r1.color.set('#b8d0ff'); st.lights.r1.intensity = 1.0; st.lights.r1.position.copy(focus).add(V(12, 8, -10));
  st.lights.r2.color.set('#dbe8ff'); st.lights.r2.intensity = .5; st.lights.r2.position.copy(focus).add(V(0, -4, 6));
  st.lights.fl.intensity = 0; scene.environmentIntensity = .85 - .35 * storm; st.renderer.toneMappingExposure = 1.0 - .1 * storm;
}
export function snowWorld(scene) {
  seed = 11; const g = new THREE.Group(); scene.add(g);
  const std = (c, r = .9, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
  const add = (geo, m, x, y, z, cast = true, parent = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  const sky = tex(64, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6f86ad'); gr.addColorStop(.6, '#a9bbd6'); gr.addColorStop(1, '#d8e2f0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(170, 32, 16), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, fog: false, toneMapped: false })); dome.position.y = -20; g.add(dome);
  const snowT = tex(512, 512, (c, w, h) => { c.fillStyle = '#9db4d6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 7000; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '235,243,255' : '120,145,185'},${.12 + rnd() * .2})`; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 2); } }, [50, 50]);
  const gg = new THREE.PlaneGeometry(260, 260, 220, 220); gg.rotateX(-Math.PI / 2); { const a = gg.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, H(a.getX(i), a.getZ(i))); gg.computeVertexNormals(); }
  add(gg, std('#ffffff', 1, { map: snowT }), 0, 0, 0, false);
  const ice = add(new THREE.CircleGeometry(PR, 64), new THREE.MeshPhysicalMaterial({ color: '#8fd0f0', roughness: .12, clearcoat: 1 }), POND.x, .05, POND.z, false); ice.rotation.x = -Math.PI / 2;
  const rim = add(new THREE.RingGeometry(PR, PR + .5, 64), std('#6f93bd', .9), POND.x, .045, POND.z, false); rim.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 9; i++) { const a = rnd() * 6.28, r = rnd() * PR * .8, ln = add(new THREE.PlaneGeometry(.04, 1.2 + rnd() * 2), std('#e6f6ff', .3), POND.x + Math.cos(a) * r, .06, POND.z + Math.sin(a) * r, false); ln.rotation.x = -Math.PI / 2; ln.rotation.z = rnd() * 3; }
  const pine = (x, z, s) => { const y = H(x, z); add(new THREE.CylinderGeometry(.15 * s, .22 * s, 1.2 * s, 8), std('#5a3d26'), x, y + .6 * s, z);
    for (let i = 0; i < 3; i++) { const r = (1.35 - i * .35) * s; add(new THREE.ConeGeometry(r, 1.5 * s, 9), std('#2f6f55', .85), x, y + (1.5 + i * 1.0) * s, z); add(new THREE.ConeGeometry(r * .72, .8 * s, 9), std('#eef4ff', .95), x, y + (1.95 + i * 1.0) * s, z); } };
  let n = 0; while (n < 70) { const x = (rnd() - .5) * 120, z = -34 + rnd() * 70; if (Math.hypot(x - POND.x, z - POND.z) < PR + 3 || (x > -10 && x < 12 && z > -3 && z < 9) || (Math.abs(x) < 16 && z > -3 && z < 8)) continue; pine(x, z, .9 + rnd() * .8); n++; }
  // props
  const sled = new THREE.Group(); g.add(sled); add(new THREE.BoxGeometry(.5, .06, 1.2), std('#b5651d', .7), 0, .13, 0, true, sled); for (const x of [-.22, .22]) { add(new THREE.CylinderGeometry(.02, .02, 1.3, 8), std('#444', .4, { metalness: .6 }), x, .06, 0, true, sled).rotation.x = Math.PI / 2; }
  const basket = new THREE.Group(); sled.add(basket); basket.position.set(0, .3, -.1); add(new THREE.BoxGeometry(.48, .3, .34), std('#c9a36a', .9), 0, 0, 0, true, basket); add(new THREE.BoxGeometry(.5, .04, .36), std('#d64545', .8), 0, .17, 0, true, basket);
  add(new THREE.TorusGeometry(.2, .018, 8, 20, Math.PI), std('#8b5a2b'), 0, .15, 0, true, basket);
  const blanket = add(new THREE.PlaneGeometry(2.6, 1.9), new THREE.MeshStandardMaterial({ map: tex(64, 64, (c) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#d64545' : '#f6f2ea'; c.fillRect(i * 16, j * 16, 16, 16); } }), roughness: .95 }), -2, H(-2, 2.8) + .03, 2.8, false); blanket.rotation.x = -Math.PI / 2;
  const snowman = new THREE.Group(); g.add(snowman); const sm = std('#f4f8ff', .9); add(new THREE.SphereGeometry(.62, 24, 16), sm, 0, .58, 0, true, snowman); add(new THREE.SphereGeometry(.46, 24, 16), sm, 0, 1.45, 0, true, snowman); add(new THREE.SphereGeometry(.34, 24, 16), sm, 0, 2.1, 0, true, snowman);
  add(new THREE.ConeGeometry(.06, .3, 8), std('#f28a24'), 0, 2.1, .38, true, snowman).rotation.x = Math.PI / 2; for (const x of [-.12, .12]) add(new THREE.SphereGeometry(.04, 8, 8), std('#111'), x, 2.2, .3, true, snowman);
  add(new THREE.CylinderGeometry(.22, .22, .3, 16), std('#222'), 0, 2.5, 0, true, snowman);
  const igloo = new THREE.Group(); g.add(igloo); const dm = new THREE.Mesh(new THREE.SphereGeometry(1.8, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), std('#e6eefc', .95)); dm.castShadow = true; igloo.add(dm); dm.scale.y = .85;
  const door = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 1.0, 20, 1, false, 0, Math.PI), std('#1b2433', .9)); door.rotation.set(Math.PI / 2, 0, Math.PI / 2); door.rotation.order = 'ZXY'; door.position.set(0, 0, 1.5); igloo.add(door);
  for (let i = 1; i < 5; i++) { const rr = 1.8 * Math.cos(i * .3), t = new THREE.Mesh(new THREE.TorusGeometry(rr, .02, 6, 40), std('#9db4d6')); t.rotation.x = Math.PI / 2; t.position.y = 1.8 * .85 * Math.sin(i * .3); igloo.add(t); }
  const fire = new THREE.Group(); g.add(fire); for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(.06, .06, .8, 8), std('#4a3220'), 0, .1, 0, true, fire).rotation.set(1.3, i * 2.1, 0);
  const flame = add(new THREE.ConeGeometry(.3, .8, 10), new THREE.MeshBasicMaterial({ color: '#ff9a2e', toneMapped: false }), 0, .45, 0, false, fire); const fl = new THREE.PointLight('#ff9a4a', 0, 9, 2); fl.position.set(0, .8, 0); fire.add(fl);
  // falling snow
  const N = 1800, base = new Float32Array(N * 3), pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { base[i * 3] = rnd(); base[i * 3 + 1] = rnd(); base[i * 3 + 2] = rnd(); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const flakes = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#ffffff', size: .13, transparent: true, opacity: .9, depthWrite: false })); flakes.frustumCulled = false; scene.add(flakes);
  const snowfall = (t, cam, k) => { const cnt = Math.floor(N * (.12 + .88 * k)), wind = 1 + 7 * k, fall = 1.2 + 1.6 * k; for (let i = 0; i < cnt; i++) { const bx = base[i * 3], by = base[i * 3 + 1], bz = base[i * 3 + 2];
      pos[i * 3] = cam.x + ((((bx * 40 + t * wind * (.6 + bz * .5)) % 40) + 40) % 40) - 20; pos[i * 3 + 1] = cam.y - 4 + ((((by * 18 - t * fall * (.7 + bx * .6)) % 18) + 18) % 18); pos[i * 3 + 2] = cam.z + bz * 40 - 20 + Math.sin(t * .8 + i) * .3; }
    pg.setDrawRange(0, cnt); pg.attributes.position.needsUpdate = true; };
  return { group: g, dome, sled, basket, blanket, snowman, igloo, fire, flame, fireLight: fl, snowfall };
}
