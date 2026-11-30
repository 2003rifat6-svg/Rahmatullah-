// Engine Two — PARK with a smooth closed race road (Ep5 bike race). Units metres, y up.
//   const P = park(scene); P.road.at(s, lane) -> { p, yaw, curv }   (s = metres along the road, wraps; lane = metres left(+)/right(-) of centre)
// Light: lightOutdoorDay / lightOutdoorSunset from env_schoolyard.js (call per shot with the riders as focus).
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const ROAD_W = 6;
export function park(scene, { roadColor = '#8d8d96' } = {}) {
  seed = 7; const g = new THREE.Group(); scene.add(g);
  const std = (c, r = .8, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
  const add = (geo, m, x, y, z, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; };
  // sky, clouds, hills
  const sky = ctex(64, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5fa8f0'); gr.addColorStop(.55, '#a9d6ff'); gr.addColorStop(.75, '#e6f4ff'); gr.addColorStop(1, '#f6efe0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(170, 32, 16), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, fog: false, toneMapped: false })); dome.position.y = -20; g.add(dome); g.userData.dome = dome;
  const cloudT = ctex(256, 128, (c, w, h) => { c.fillStyle = 'rgba(255,255,255,.95)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(40 + i * 22 + rnd() * 10, 70 - Math.sin(i / 8 * Math.PI) * 30, 26 + rnd() * 14, 0, 7); c.fill(); } });
  for (let i = 0; i < 14; i++) { const a = rnd() * Math.PI * 2, r = 100 + rnd() * 40, cl = new THREE.Mesh(new THREE.PlaneGeometry(26 + rnd() * 20, 10 + rnd() * 6), new THREE.MeshBasicMaterial({ map: cloudT, transparent: true, depthWrite: false, fog: false }));
    cl.position.set(Math.cos(a) * r, 28 + rnd() * 22, Math.sin(a) * r); cl.lookAt(0, cl.position.y, 0); g.add(cl); }
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = 115, h = add(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), std(['#7fb36a', '#6fa45d', '#8cbf75'][i % 3], 1), Math.cos(a) * r, -1, Math.sin(a) * r, false); h.scale.set(24 + rnd() * 14, 9 + rnd() * 8, 16); }
  const grassT = ctex(512, 512, (c, w, h) => { c.fillStyle = '#6aa84f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '40,90,30' : '150,200,110'},${.15 + rnd() * .25})`; c.fillRect(rnd() * w, rnd() * h, 2, 3 + rnd() * 3); } }, [70, 70]);
  // terrain: one smooth hill on the far side of the loop (climb -> crest -> long descent to the finish straight)
  const HC = V(38, 0, -2), HA = 7, HS = 15, H = (x, z) => HA * Math.exp(-((x - HC.x) ** 2 + (z - HC.z) ** 2) / (2 * HS * HS));
  const grG = new THREE.PlaneGeometry(280, 280, 240, 240); grG.rotateX(-Math.PI / 2); { const a = grG.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, H(a.getX(i), a.getZ(i))); grG.computeVertexNormals(); }
  const gr = add(grG, std('#ffffff', 1, { map: grassT }), 0, 0, 0, false);
  // ---- the race road: closed smooth loop ----
  const ctrl = [[-34, 0], [-26, -16], [-6, -22], [16, -20], [34, -10], [38, 8], [24, 20], [2, 18], [-12, 24], [-30, 16]].map(([x, z]) => V(x, 0, z));
  const curve = new THREE.CatmullRomCurve3(ctrl, true, 'centripetal'), N = 900, P = curve.getSpacedPoints(N), L = curve.getLength();
  const T = P.map((p, i) => P[(i + 1) % N].clone().sub(P[(i - 1 + N) % N]).normalize()), Nn = T.map(t => V(t.z, 0, -t.x));   // left normal (y-up × tangent)
  const ribbon = (o0, o1, y, mat, keep = () => true) => { const pos = [], idx = [], uv = [], M = Math.max(1, Math.ceil(Math.abs(o0 - o1) / .8));   // several strips across: follows the hill's curve sideways too
    for (let i = 0; i <= N; i++) { const k = i % N; for (let j = 0; j <= M; j++) { const o = o0 + (o1 - o0) * j / M, a = P[k].clone().addScaledVector(Nn[k], o); pos.push(a.x, y + H(a.x, a.z), a.z); uv.push(j / M, i / N * L / 4); } }
    for (let i = 0; i < N; i++) if (keep(i)) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; g.add(m); return m; };
  const asphT = ctex(128, 128, (c, w, h) => { c.fillStyle = roadColor; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},${rnd() * .08})`; c.fillRect(rnd() * w, rnd() * h, 2, 2); } }, [1, 1]);
  const hw = ROAD_W / 2;
  ribbon(hw + .35, -hw - .35, .012, std('#c9b48a', .95));                        // dirt shoulder (so the road edge reads cleanly against the grass)
  ribbon(hw, -hw, .02, std('#ffffff', .85, { map: asphT }));
  ribbon(hw - .18, hw - .3, .026, std('#f6f2ea', .6)); ribbon(-hw + .3, -hw + .18, .026, std('#f6f2ea', .6));          // edge lines
  ribbon(.07, -.07, .026, std('#f2d24a', .6), i => Math.floor(i / (N / L * 2)) % 2 === 0);                          // dashed centre line (2 m)
  // start/finish line + arch
  const sf = 0, sp = P[sf], sn = Nn[sf], st = T[sf];
  const chk = ctex(256, 32, (c, w, h) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 2; y++) { c.fillStyle = (x + y) % 2 ? '#111' : '#fff'; c.fillRect(x * 16, y * 16, 16, 16); } });
  const fin = add(new THREE.PlaneGeometry(ROAD_W, .6), new THREE.MeshStandardMaterial({ map: chk, roughness: .7 }), sp.x, .03, sp.z, false); fin.rotation.order = 'YXZ'; fin.rotation.y = Math.atan2(st.x, st.z); fin.rotation.x = -Math.PI / 2;
  const archM = std('#e2483c', .5), archB = std('#f6f2ea', .6);
  for (const s of [-1, 1]) { const q = sp.clone().addScaledVector(sn, s * (hw + .6)); add(new THREE.CylinderGeometry(.16, .16, 4.2, 14), archM, q.x, 2.1, q.z); }
  const ban = ctex(1024, 160, (c, w, h) => { c.fillStyle = '#1f3b5c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f2d24a'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#fff'; c.font = 'bold 70px sans-serif'; c.textAlign = 'center'; c.fillText('FUN DAY BIKE RACE', w / 2, 106); });
  const bn = add(new THREE.BoxGeometry(ROAD_W + 1.6, 1.0, .12), [archB, archB, archB, archB, new THREE.MeshStandardMaterial({ map: ban, roughness: .7 }), new THREE.MeshStandardMaterial({ map: ban, roughness: .7 })], sp.x, 3.9, sp.z);
  bn.rotation.y = Math.atan2(st.x, st.z);
  // trees + bushes, kept well away from the road
  const near = (x, z, d) => { for (let i = 0; i < N; i += 6) { const dx = P[i].x - x, dz = P[i].z - z; if (dx * dx + dz * dz < d * d) return true; } return false; };
  // ---- Miller's Pond (inside the loop) ----
  const POND = V(-12, 0, 2), PR = 8;
  const pondRim = add(new THREE.CircleGeometry(PR + 1.2, 48), std('#d8c59a', .95), POND.x, .015, POND.z, false); pondRim.rotation.x = -Math.PI / 2;
  const water = add(new THREE.CircleGeometry(PR, 48), new THREE.MeshPhysicalMaterial({ color: '#3f8fc9', roughness: .08, clearcoat: 1, transparent: true, opacity: .92 }), POND.x, .03, POND.z, false); water.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 9; i++) { const a = rnd() * 6.28, r = PR * (.3 + rnd() * .6), lp = add(new THREE.CircleGeometry(.45 + rnd() * .3, 16, 0, 5.6), std('#4c9c42', .7), POND.x + Math.cos(a) * r, .04, POND.z + Math.sin(a) * r, false); lp.rotation.x = -Math.PI / 2; }
  const sg = ctex(512, 128, (c, w, h) => { c.fillStyle = '#6b4a2b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff3d6'; c.font = 'bold 56px sans-serif'; c.textAlign = 'center'; c.fillText("MILLER'S POND", w / 2, 82); });
  { const sp2 = POND.clone().add(V(6, 0, -9)); add(new THREE.BoxGeometry(.12, 1.4, .12), std('#6b4a2b'), sp2.x, .7, sp2.z); add(new THREE.BoxGeometry(2.2, .55, .08), [std('#6b4a2b'), std('#6b4a2b'), std('#6b4a2b'), std('#6b4a2b'), new THREE.MeshStandardMaterial({ map: sg }), new THREE.MeshStandardMaterial({ map: sg })], sp2.x, 1.5, sp2.z); }
  // ---- the woods + Rex's dirt shortcut (leaves the road near the crest, rejoins on the descent) ----
  const idxNear = (x, z) => { let bi = 0, bd = 1e9; for (let i = 0; i < N; i++) { const d = (P[i].x - x) ** 2 + (P[i].z - z) ** 2; if (d < bd) { bd = d; bi = i; } } return bi; };
  const iA = idxNear(33, -11), iB = idxNear(18, 19), A = P[iA].clone().addScaledVector(Nn[iA], hw), B = P[iB].clone().addScaledVector(Nn[iB], hw);
  const short = new THREE.CatmullRomCurve3([A, V(27, 0, -6), V(20, 0, 1), V(17, 0, 8), V(16, 0, 14), B]), SN = 200, SP = short.getSpacedPoints(SN), SL = short.getLength();
  { const pos = [], idx = []; for (let i = 0; i <= SN; i++) { const p = SP[i], t = SP[Math.min(SN, i + 1)].clone().sub(SP[Math.max(0, i - 1)]).normalize(), nn = V(t.z, 0, -t.x);
      for (const o of [.95, -.95]) { const q = p.clone().addScaledVector(nn, o); pos.push(q.x, H(q.x, q.z) + .03, q.z); } }
    for (let i = 0; i < SN; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, std('#a07a4e', .95)); m.receiveShadow = true; g.add(m); }
  const MUD = SP[Math.round(SN * .55)].clone(); MUD.y = H(MUD.x, MUD.z);
  const mud = add(new THREE.CircleGeometry(1.5, 32), new THREE.MeshPhysicalMaterial({ color: '#4a3220', roughness: .25, clearcoat: .8 }), MUD.x, MUD.y + .045, MUD.z, false); mud.rotation.x = -Math.PI / 2; mud.scale.set(1, 1.5, 1);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, q = add(new THREE.SphereGeometry(.22, 10, 8), std('#5a3d26', .9), MUD.x + Math.cos(a) * 1.4, MUD.y + .02, MUD.z + Math.sin(a) * 1.9, false); q.scale.y = .35; }
  const nearShort = (x, z, d) => SP.some(p => (p.x - x) ** 2 + (p.z - z) ** 2 < d * d);
  const tree = (x, z, s) => { const y = H(x, z); add(new THREE.CylinderGeometry(.22 * s, .3 * s, 2.4 * s, 10), std('#7a4e2d', .9), x, y + 1.2 * s, z);
    const m = std(['#3f8f3a', '#4c9c42', '#2f7f34'][Math.floor(rnd() * 3)], .85, { flatShading: true }); add(new THREE.IcosahedronGeometry(1.7 * s, 1), m, x, y + 3.3 * s, z); add(new THREE.IcosahedronGeometry(1.2 * s, 1), m, x + .9 * s, y + 2.9 * s, z + .4 * s); };
  const bush = (x, z, s) => { const y = H(x, z), m = std(['#4f8f3f', '#5c9c48', '#467f38'][Math.floor(rnd() * 3)], .9); for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(.55 * s, 12, 10), m, x + (i - 1) * .55 * s, y + .45 * s, z + (rnd() - .5) * .3); };
  const free = (x, z, dr, dp) => !near(x, z, dr) && (x - POND.x) ** 2 + (z - POND.z) ** 2 > (PR + 3) ** 2 && !nearShort(x, z, dp) && !(x < -36 && Math.abs(z) < 22);
  let n = 0; while (n < 60) { const x = (rnd() - .5) * 150, z = (rnd() - .5) * 120; if (!free(x, z, 7.5, 3)) continue; tree(x, z, .8 + rnd() * .6); n++; }
  n = 0; while (n < 55) { const x = 8 + rnd() * 24, z = -10 + rnd() * 24; if (!free(x, z, 5.5, 2.2)) continue; tree(x, z, .75 + rnd() * .5); n++; }    // the woods (dense)
  n = 0; while (n < 40) { const x = (rnd() - .5) * 110, z = (rnd() - .5) * 90; if (!free(x, z, 5, 1.8)) continue; bush(x, z, .7 + rnd() * .5); n++; }
  // road follower (arc length -> point, heading, curvature)
  const at = (s, lane = 0) => { const u = (((s / L) % 1) + 1) % 1 * N, i = Math.floor(u), f = u - i, a = i % N, b = (i + 1) % N;
    const p = P[a].clone().lerp(P[b], f), nn = Nn[a].clone().lerp(Nn[b], f).normalize(), t = T[a].clone().lerp(T[b], f).normalize(); p.addScaledVector(nn, lane);
    const t2 = T[(a + 6) % N], curv = Math.atan2(t.x * t2.z - t.z * t2.x, t.x * t2.x + t.z * t2.z) / (6 * L / N);
    p.y = H(p.x, p.z) + .02; const q = p.clone().addScaledVector(t, .5), pitch = Math.atan2(H(q.x, q.z) - H(p.x, p.z) + .02 - .02, .5);
    return { p, yaw: Math.atan2(t.x, t.z), curv, left: nn, pitch }; };
  const sAt = i => i / N * L;
  // shortcut follower: u in metres from A
  const shortAt = u => { const k = Math.max(0, Math.min(1, u / SL)), p = short.getPointAt(k), t = short.getTangentAt(k); p.y = H(p.x, p.z) + .03; const q = p.clone().addScaledVector(t, .5);
    return { p, yaw: Math.atan2(t.x, t.z), pitch: Math.atan2(H(q.x, q.z) - H(p.x, p.z), .5) }; };
  return { group: g, H, road: { at, length: L, curve, sA: sAt(iA), sB: sAt(iB) }, short: { at: shortAt, length: SL, mud: MUD, uMud: SL * .55 },
    zones: { start: sp.clone(), center: V(0, 0, 0), pond: POND.clone(), crest: HC.clone(), woods: V(20, 0, 2), mud: MUD.clone() } };
}
