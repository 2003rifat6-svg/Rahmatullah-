// Brevane Engine Two — rigged HQ character.
// Real skeleton (THREE.Bone) + skinned sleeves/pants/torso (joints bend smoothly), rigid parts parented to bones
// (head, hands with 2-segment fingers, shoes). Two-bone IK for arms/legs, look-at for head+eyes,
// dynamic face: 3D eyes + lids + brows, procedural 3D mouth driven by viseme params (for lip-sync).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = k => (k = clamp(k), k * k * (3 - 2 * k));

// ---------- procedural fabric normal maps (shared, built once) ----------
function normalMap(size, hfn, strength, rep) {
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) h[y * size + x] = hfn(x / size, y / size);
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), img = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const hx = h[y * size + (x + 1) % size] - h[y * size + (x - 1 + size) % size], hy = h[((y + 1) % size) * size + x] - h[((y - 1 + size) % size) * size + x];
    const nx = -hx * strength, ny = -hy * strength, l = Math.hypot(nx, ny, 1), i = (y * size + x) * 4;
    img.data[i] = (nx / l * .5 + .5) * 255; img.data[i + 1] = (ny / l * .5 + .5) * 255; img.data[i + 2] = (1 / l * .5 + .5) * 255; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t;
}
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const noise = (() => { const n = 64, a = new Float32Array(n * n); for (let i = 0; i < n * n; i++) a[i] = rnd(); return (u, v, f) => { const x = u * f, y = v * f, xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const s = (i, j) => a[((((yi + j) % n) + n) % n) * n + ((((xi + i) % n) + n) % n)], sx = xf * xf * (3 - 2 * xf), sy = yf * yf * (3 - 2 * yf);
  return lerp(lerp(s(0, 0), s(1, 0), sx), lerp(s(0, 1), s(1, 1), sx), sy); }; })();
let TEX = null;
const tex = () => TEX || (TEX = {
  knit: normalMap(512, (u, v) => .5 * Math.abs(Math.sin(u * Math.PI * 96)) + .1 * Math.sin(v * Math.PI * 128) + noise(u, v, 32) * .5 + noise(u, v, 8) * .8, 3.5, [4, 4]),
  rib: normalMap(256, (u, v) => Math.abs(Math.sin(u * Math.PI * 24)) + noise(u, v, 16) * .15, 5, [2, 1]),
  twill: normalMap(512, (u, v) => .35 * Math.sin((u + v) * Math.PI * 120) + noise(u, v, 32) * .6 + noise(u, v, 6) * 1.2, 3, [3, 3]),
  shoe: normalMap(256, (u, v) => noise(u, v, 48) * .5, 2, [2, 2]),
});

// ---------- outline (ink) material: pushes vertices along the (skinned) normal ----------
export function outlineMat(color = '#2a2342', w = .007) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifndef USE_SKINNING\ntransformed += normalize(normal) * ${w.toFixed(4)};\n#endif`)
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>\n#ifdef USE_SKINNING\ntransformed += normalize(objectNormal) * ${w.toFixed(4)};\n#endif`);
  };
  return m;
}

// ---------- skeleton layout (rest pose, character faces +z, right side = -x) ----------
const REST = {
  hips: [0, .68, 0], spine: [0, .8, 0], chest: [0, .96, 0], neck: [0, 1.13, 0], head: [0, 1.19, 0],
  clav: [.1, 1.07, 0], upperArm: [.27, 1.07, -.01], foreArm: [.31, .835, 0], hand: [.33, .615, .01],
  upLeg: [.115, .64, 0], lowLeg: [.12, .4, .01], foot: [.125, .14, -.01],
};
const PARENT = { spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', clav: 'chest', upperArm: 'clav', foreArm: 'upperArm', hand: 'foreArm', upLeg: 'hips', lowLeg: 'upLeg', foot: 'lowLeg' };
const SIDED = new Set(['clav', 'upperArm', 'foreArm', 'hand', 'upLeg', 'lowLeg', 'foot']);
const restPos = (name, s) => { const p = REST[name]; return V(SIDED.has(name) ? p[0] * s : p[0], p[1], p[2]); };

// Skinned tube through joints J (rest), segment i weighted to bones[i], smooth blend around joints.
function skinnedTube(J, boneIdx, radius, { rs = 24, perSeg = 16, blend = .045, puff = 0 } = {}) {
  const lens = J.slice(1).map((p, i) => p.distanceTo(J[i])), total = lens.reduce((a, b) => a + b, 0);
  const rings = lens.length * perSeg, pos = [], nrm = [], uv = [], si = [], sw = [], idx = [];
  const up = V(0, 0, 1);
  for (let k = 0; k <= rings; k++) {
    const t = k / rings; let d = t * total, i = 0; while (i < lens.length - 1 && d > lens[i]) { d -= lens[i]; i++; }
    const u = d / lens[i], c = J[i].clone().lerp(J[i + 1], u), dir = J[i + 1].clone().sub(J[i]).normalize();
    const side = new THREE.Vector3().crossVectors(dir, Math.abs(dir.dot(up)) > .9 ? V(1, 0, 0) : up).normalize(), fwd = new THREE.Vector3().crossVectors(side, dir);
    // weights: blend with previous/next bone near joints
    let w = { [boneIdx[i]]: 1 };
    const dStart = d, dEnd = lens[i] - d;
    if (i > 0 && dStart < blend) { const k2 = smooth(.5 + dStart / (2 * blend)); w = { [boneIdx[i]]: k2, [boneIdx[i - 1]]: 1 - k2 }; }
    if (i < lens.length - 1 && dEnd < blend) { const k2 = smooth(.5 + dEnd / (2 * blend)); w = { [boneIdx[i]]: k2, [boneIdx[i + 1]]: 1 - k2 }; }
    const ent = Object.entries(w).map(([b, v]) => [+b, v]).concat([[0, 0], [0, 0], [0, 0]]).slice(0, 4);
    const r = radius(t) * (1 + puff * Math.sin(t * Math.PI * 9));
    for (let j = 0; j <= rs; j++) { const a = j / rs * Math.PI * 2, n = side.clone().multiplyScalar(Math.cos(a)).add(fwd.clone().multiplyScalar(Math.sin(a)));
      pos.push(...c.clone().add(n.clone().multiplyScalar(r)).toArray()); nrm.push(...n.toArray()); uv.push(j / rs * 3, t * 3);
      si.push(...ent.map(e => e[0])); sw.push(...ent.map(e => e[1])); }
  }
  for (let k = 0; k < rings; k++) for (let j = 0; j < rs; j++) { const a = k * (rs + 1) + j, b = a + rs + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setIndex(idx);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  return g;
}

// ---------- visemes (Rhubarb-style A..H, X) and phoneme map ----------
export const VISEME = {
  X: { w: 1, h: 0, round: 0, teeth: 0 }, A: { w: .92, h: 0, round: 0, teeth: 0 }, B: { w: 1.08, h: .22, round: 0, teeth: 1 },
  C: { w: 1.1, h: .5, round: 0, teeth: .6 }, D: { w: 1.12, h: .95, round: 0, teeth: .5 }, E: { w: .85, h: .6, round: .5, teeth: .3 },
  F: { w: .6, h: .38, round: 1, teeth: 0 }, G: { w: 1.02, h: .12, round: 0, teeth: 1 }, H: { w: 1.05, h: .45, round: 0, teeth: .7 },
};
export const PHONE2VIS = { P: 'A', B: 'A', M: 'A', F: 'G', V: 'G', EH: 'C', AE: 'C', AH: 'C', EY: 'C', AA: 'D', AY: 'D', AW: 'D', AO: 'E', ER: 'E', OY: 'E',
  UW: 'F', UH: 'F', OW: 'F', W: 'F', R: 'F', L: 'H', SIL: 'X', '+SPN+': 'X', '+NSN+': 'X' }; // everything else -> B

// ---------- expressions (face targets) ----------
export const EXPR = {
  neutral: { brow: [[.42, .41, .03], [.42, .41, .03]], lid: [.12, .12], slant: 0, smile: .3, blush: .15 },
  happy: { brow: [[.44, .42, .05], [.44, .42, .05]], lid: [.06, .06], slant: 0, smile: 1, blush: .35, squint: .25 },
  sad: { brow: [[.47, .36, .02], [.47, .36, .02]], lid: [.32, .32], slant: -.25, smile: -.8, blush: .1 },
  angry: { brow: [[.29, .45, -.01], [.29, .45, -.01]], lid: [.4, .4], slant: .38, smile: -.6, blush: 0 },
  shock: { brow: [[.5, .48, .05], [.5, .48, .05]], lid: [0, 0], slant: 0, smile: 0, blush: .3, big: 1.08 },
  fear: { brow: [[.5, .42, .02], [.5, .42, .02]], lid: [0, 0], slant: -.2, smile: -.5, blush: 0, big: 1.06 },
  think: { brow: [[.37, .38, 0], [.47, .44, .05]], lid: [.22, .14], slant: 0, smile: -.2, blush: .12 },
  smug: { brow: [[.36, .42, .02], [.44, .43, .04]], lid: [.3, .25], slant: 0, smile: .7, blush: .15 },
  worried: { brow: [[.48, .38, .02], [.48, .38, .02]], lid: [.15, .15], slant: -.15, smile: -.4, blush: .1 },
};
export function mixFace(a, b, k) { // blend two expressions (for transitions)
  const L = (x, y) => lerp(x ?? 0, y ?? 0, k);
  return { brow: a.brow.map((s, i) => s.map((v, j) => L(v, b.brow[i][j]))), lid: a.lid.map((v, i) => L(v, b.lid[i])), slant: L(a.slant, b.slant),
    smile: L(a.smile, b.smile), blush: L(a.blush, b.blush), squint: L(a.squint, b.squint), big: lerp(a.big ?? 1, b.big ?? 1, k) };
}

// =====================================================================================
export function makeRig(o = {}) {
  const T = tex(), col = o.hoodie || '#D2512E', R = .38;
  const root = new THREE.Group(); root.userData.char = true;
  const mat = {
    skin: new THREE.MeshPhysicalMaterial({ color: o.skin || '#f7f4f1', roughness: .38, clearcoat: .45, clearcoatRoughness: .3, sheen: .5, sheenColor: new THREE.Color('#ffe1d8'), sheenRoughness: .5 }),
    hood: new THREE.MeshPhysicalMaterial({ color: col, roughness: .88, normalMap: T.knit, normalScale: new THREE.Vector2(.35, .35), sheen: .5, sheenColor: new THREE.Color(col).lerp(new THREE.Color('#fff'), .25), sheenRoughness: .8 }),
    pants: new THREE.MeshPhysicalMaterial({ color: o.pants || '#1e1e24', roughness: .9, normalMap: T.twill, sheen: .6, sheenColor: new THREE.Color('#5a5a6a'), sheenRoughness: .8 }),
    black: new THREE.MeshStandardMaterial({ color: '#030202', roughness: .7, envMapIntensity: .08 }),
    white: new THREE.MeshPhysicalMaterial({ color: '#f7f7f5', roughness: .45, clearcoat: .3 }),
  };
  // gloves: soft satin, not glassy (less clearcoat/sheen than the head)
  mat.glove = new THREE.MeshPhysicalMaterial({ color: '#f6f4f2', roughness: .55, clearcoat: .08, clearcoatRoughness: .6, sheen: .2, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: .8 });
  mat.rib = mat.hood.clone(); mat.rib.normalMap = T.rib; mat.rib.normalScale = new THREE.Vector2(1.4, 1.4);
  // sleeves: ~14% darker than the body (same hue) so an arm in front of the chest never melts into it
  mat.sleeve = mat.hood.clone(); mat.sleeve.color = new THREE.Color(col).multiplyScalar(o.sleeveShade ?? .86); mat.sleeve.sheenColor = new THREE.Color(col).lerp(new THREE.Color('#fff'), .15);
  mat.cuff = mat.rib.clone(); mat.cuff.color = new THREE.Color(col).multiplyScalar(.72);
  const OL = o.outline === false ? null : outlineMat(o.outlineColor, o.outlineW ?? .006);
  const add = (geo, m, p, parent, ol = true) => { const x = new THREE.Mesh(geo, m); if (p) x.position.copy(p); x.castShadow = x.receiveShadow = true; parent.add(x);
    if (OL && ol) { const q = new THREE.Mesh(geo, OL); q.raycast = () => {}; x.add(q); } return x; };

  // ---- bones ----
  const B = {}, bones = [];
  const mk = (name, s = 1) => { const key = SIDED.has(name) ? name + (s > 0 ? 'L' : 'R') : name; const b = new THREE.Bone(); b.name = key;
    const pn = PARENT[name], parent = pn ? B[SIDED.has(pn) ? pn + (s > 0 ? 'L' : 'R') : pn] : root;
    const pw = pn ? restPos(pn, s) : V(0, 0, 0); b.position.copy(restPos(name, s).sub(pw)); parent.add(b); B[key] = b; bones.push(b); return b; };
  ['hips', 'spine', 'chest', 'neck', 'head'].forEach(n => mk(n));
  for (const s of [1, -1]) ['clav', 'upperArm', 'foreArm', 'hand', 'upLeg', 'lowLeg', 'foot'].forEach(n => mk(n, s));
  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones), bi = n => bones.indexOf(B[n]);
  const OLarm = o.outline === false ? null : outlineMat(o.outlineColor, o.armOutlineW ?? .011);   // thicker ink around sleeves
  const skinned = (geo, m, ol = OL) => { const x = new THREE.SkinnedMesh(geo, m); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; root.add(x); x.bind(skeleton);
    if (ol) { const q = new THREE.SkinnedMesh(geo, ol); q.frustumCulled = false; root.add(q); q.bind(skeleton); } return x; };

  // ---- torso (skinned lathe: hips / spine / chest) ----
  { const prof = [[.255, .64], [.285, .72], [.3, .84], [.3, .97], [.285, 1.05], [.24, 1.11], [.14, 1.16], [.001, 1.17]].map(([r, y]) => new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(prof, 48), p = g.attributes.position, n = p.count, si = [], sw = [];
    for (let i = 0; i < n; i++) { p.setZ(i, p.getZ(i) * .8); const y = p.getY(i); const a = smooth((y - .7) / .1), b = smooth((y - .88) / .1);
      // hips->spine->chest
      const wh = 1 - a, wc = b, ws = 1 - wh - wc; si.push(bi('hips'), bi('spine'), bi('chest'), 0); sw.push(wh, Math.max(0, ws), wc, 0); }
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.computeVertexNormals();
    skinned(g, mat.hood); }
  // waistband + pocket + hood + strings (rigid on hips / chest)
  { const hipsW = restPos('hips', 1), chestW = restPos('chest', 1);
    const wb = add(new THREE.CylinderGeometry(.262, .255, .085, 48, 1, true), mat.rib, V(0, .655, 0).sub(hipsW), B.hips); wb.scale.z = .8;
    const pk = [[.288, .7], [.302, .71], [.312, .79], [.31, .85], [.296, .862]].map(([r, y]) => new THREE.Vector2(r, y - .76));
    const pocket = add(new THREE.LatheGeometry(pk, 32, -.62, 1.24), mat.hood, V(0, .76, 0).sub(V(0, .8, 0)), B.spine, false); pocket.scale.z = .8;
    const hb = add(new THREE.TorusGeometry(.19, .07, 20, 48), mat.hood, V(0, 1.15, -.02).sub(chestW), B.chest); hb.rotation.x = Math.PI / 2 - .12; hb.scale.set(1.08, 1, .9);
    add(new THREE.SphereGeometry(1, 24, 18), mat.hood, V(0, 1.2, -.19).sub(chestW), B.chest).scale.set(.21, .14, .1);
    const strM = new THREE.MeshPhysicalMaterial({ color: o.string || '#f4f4f0', roughness: .5 }), tipM = new THREE.MeshStandardMaterial({ color: '#e8e8ec', roughness: .25, metalness: .3 });
    for (const s of [-1, 1]) { const pts = [V(s * .055, 1.13, .2), V(s * .06, 1.05, .243), V(s * .065, .97, .25), V(s * .07, .91, .248)].map(p => p.sub(chestW));
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .0095, 8, false), strM, null, B.chest, false);
      add(new THREE.CylinderGeometry(.011, .011, .035, 10), tipM, V(s * .071, .89, .248).sub(chestW), B.chest, false); } }

  // ---- arms (skinned sleeves) + cuffs + hands ----
  const hands = {};
  for (const s of [1, -1]) { const k = s > 0 ? 'L' : 'R';
    const J = [V(s * .17, 1.07, 0), restPos('upperArm', s), restPos('foreArm', s), restPos('hand', s).add(V(0, .012, 0))];
    skinned(skinnedTube(J, [bi('clav' + k), bi('upperArm' + k), bi('foreArm' + k)], t => lerp(.088, .066, t) * (t < .15 ? 1 : 1), { puff: .04 }), mat.sleeve, OLarm);
    const cuff = add(new THREE.CylinderGeometry(.056, .06, .06, 24), mat.cuff, restPos('hand', s).add(V(0, .036, 0)).sub(restPos('foreArm', s)), B['foreArm' + k]);
    hands[k] = makeHand(s);
    B['hand' + k].add(hands[k].g);
  }
  // glove hand: model is a LEFT hand (+y fingers, +x thumb, +z back); right side mirrored
  function makeHand(s) {
    const g = new THREE.Group(), v = new THREE.Group(); g.add(v); v.scale.set(s > 0 ? 1.25 : -1.25, 1.25, 1.25);
    add(new THREE.CylinderGeometry(.03, .034, .06, 16), mat.glove, V(0, -.004, 0), v, false); // wrist: glove runs into the cuff (no gap)
    add(new THREE.SphereGeometry(1, 24, 18), mat.glove, V(0, .05, 0), v).scale.set(.052, .058, .03);
    const sk = s > 0 ? 'L' : 'R'; const fingers = [.03, .01, -.01, -.029].map((x, i) => { const f1 = new THREE.Group(); f1.name = `${sk}_f${i}_1`; f1.position.set(x, .095, 0); v.add(f1); const l1 = [.036, .04, .038, .03][i];
      add(new THREE.CapsuleGeometry(.0155, l1, 4, 10), mat.glove, V(0, l1 / 2, 0), f1);
      const f2 = new THREE.Group(); f2.name = `${sk}_f${i}_2`; f2.position.y = l1; f1.add(f2); add(new THREE.CapsuleGeometry(.0145, l1 * .8, 4, 10), mat.glove, V(0, l1 * .4, 0), f2); return { f1, f2, x }; });
    const t1 = new THREE.Group(); t1.name = `${sk}_t1`; t1.position.set(.042, .03, -.008); v.add(t1); add(new THREE.CapsuleGeometry(.018, .035, 4, 10), mat.glove, V(0, .028, 0), t1);
    const t2 = new THREE.Group(); t2.name = `${sk}_t2`; t2.position.y = .05; t1.add(t2); add(new THREE.CapsuleGeometry(.017, .028, 4, 10), mat.glove, V(0, .02, 0), t2);
    return { g, fingers, t1, t2 };
  }
  const HAND = { // finger curls [base, tip], spread, thumb [rx, rz, tip]
    relax: { c: [[.45, .35], [.55, .45], [.6, .5], [.65, .55]], spread: .2, th: [-.25, -.55, -.25] },
    open: { c: [[.08, .05], [.06, .04], [.08, .05], [.1, .06]], spread: .8, th: [-.15, -.8, 0] },
    fist: { c: [[1.6, 1.7], [1.6, 1.7], [1.6, 1.7], [1.6, 1.7]], spread: 0, th: [-1.35, .05, -.55] },
    point: { c: [[.05, .05], [1.6, 1.7], [1.6, 1.7], [1.6, 1.7]], spread: 0, th: [-1.35, .05, -.55] },
    thumb: { c: [[1.6, 1.7], [1.6, 1.7], [1.6, 1.7], [1.6, 1.7]], spread: 0, th: [.15, -1.45, .05] },
    wave: { c: [[.02, .02], [0, 0], [.02, .02], [.05, .03]], spread: .5, th: [-.1, -.7, 0] },
    hold: { c: [[1.0, .9], [1.1, 1.0], [1.15, 1.0], [1.2, 1.05]], spread: 0, th: [-.6, -.4, -.3] },
    flat: { c: [[0, 0], [0, 0], [0, 0], [0, 0]], spread: .05, th: [-.05, -.35, 0] },
  };
  const lerpHand = (a, b, k) => ({ c: a.c.map((f, i) => f.map((v, j) => lerp(v, b.c[i][j], k))), spread: lerp(a.spread, b.spread, k), th: a.th.map((v, i) => lerp(v, b.th[i], k)) });
  function setHandShape(k, shape) { const h = hands[k]; h.g.visible = shape !== 'pocket'; if (shape === 'pocket') return; const S = typeof shape === 'string' ? HAND[shape] : shape;
    h.fingers.forEach((f, i) => { f.f1.rotation.set(-S.c[i][0], 0, -f.x * S.spread * 2.2); f.f2.rotation.set(-S.c[i][1], 0, 0); });
    h.t1.rotation.set(S.th[0], 0, S.th[1]); h.t2.rotation.set(S.th[2], 0, 0); }

  // ---- legs (skinned pants) + pockets + shoes ----
  for (const s of [1, -1]) { const k = s > 0 ? 'L' : 'R';
    const J = [V(s * .07, .72, 0), restPos('upLeg', s), restPos('lowLeg', s), restPos('foot', s).add(V(0, .02, 0))];
    skinned(skinnedTube(J, [bi('hips'), bi('upLeg' + k), bi('lowLeg' + k)], t => lerp(.108, .09, t), { blend: .05, puff: .02 }), mat.pants);
    add(new THREE.TorusGeometry(.088, .022, 10, 32), mat.pants, V(0, .025, 0), B['foot' + k]).rotation.x = Math.PI / 2;
    const lw = restPos('upLeg', s);
    add(new RoundedBoxGeometry(.045, .15, .13, 3, .015), mat.pants, V(s * .215, .44, .01).sub(lw), B['upLeg' + k]);
    add(new RoundedBoxGeometry(.05, .04, .14, 3, .012), mat.pants, V(s * .222, .52, .01).sub(lw), B['upLeg' + k]);
    // sneaker (scaled 1.22), sole at world y=0 in rest
    const sh = new THREE.Group(); sh.position.set(0, -restPos('foot', s).y, .05); sh.scale.setScalar(1.22); B['foot' + k].add(sh);
    const shoeM = new THREE.MeshPhysicalMaterial({ color: o.shoe || col, roughness: .55, normalMap: T.shoe, clearcoat: .2 });
    add(new RoundedBoxGeometry(.15, .055, .31, 4, .025), mat.white, V(0, .028, .01), sh);
    add(new THREE.SphereGeometry(1, 24, 18), shoeM, V(0, .085, -.02), sh).scale.set(.073, .075, .13);
    add(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat.white, V(0, .05, .09), sh, false).scale.set(.07, .05, .07);
    for (let i = 0; i < 4; i++) add(new RoundedBoxGeometry(.085, .012, .016, 2, .005), mat.white, V(0, .135 + i * .008, .05 - i * .035), sh, false).rotation.x = .25;
    for (const sd of [-1, 1]) add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(sd * .074, .055, .07), V(sd * .078, .09, .02), V(sd * .076, .07, -.04), V(sd * .072, .1, -.09)]), 16, .008, 6, false), mat.white, null, sh, false);
  }

  // ---- head (rigid on head bone) ----
  const head = new THREE.Group(); head.position.copy(V(0, 1.55, .02).sub(restPos('head', 1))); B.head.add(head);
  add(new THREE.SphereGeometry(R, 96, 64), mat.skin, null, head);
  const dir = (yaw, pitch) => V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  // static face shading texture (eye sockets, blush, chin)
  const PH0 = -.9, PHL = 1.8, TH0 = .45, THL = 1.45, FS = 1024;
  const fc = document.createElement('canvas'); fc.width = fc.height = FS; const fg = fc.getContext('2d'); const faceTex = new THREE.CanvasTexture(fc); faceTex.colorSpace = THREE.SRGBColorSpace;
  const at = (yaw, pitch, fn) => { fg.save(); fg.setTransform(FS / PHL / Math.cos(pitch), 0, 0, FS / THL, (yaw - PH0) / PHL * FS, (TH0 - pitch) / THL * FS); fn(); fg.restore(); };
  let blushNow = -1;
  function drawFace(blush) { if (Math.abs(blush - blushNow) < .02) return; blushNow = blush; fg.clearRect(0, 0, FS, FS);
    for (const s of [-1, 1]) at(s * .32, .05, () => { const r = fg.createRadialGradient(0, 0, .2, 0, 0, .34); r.addColorStop(0, 'rgba(150,120,135,.3)'); r.addColorStop(1, 'rgba(150,120,135,0)'); fg.fillStyle = r; fg.beginPath(); fg.ellipse(0, 0, .34, .38, 0, 0, 7); fg.fill(); });
    if (blush > .01) for (const s of [-1, 1]) at(s * .43, -.22, () => { const r = fg.createRadialGradient(0, 0, 0, 0, 0, .12); r.addColorStop(0, `rgba(255,140,150,${blush})`); r.addColorStop(1, 'rgba(255,140,150,0)'); fg.fillStyle = r; fg.beginPath(); fg.arc(0, 0, .12, 0, 7); fg.fill(); });
    at(0, -.5, () => { const r = fg.createRadialGradient(0, 0, 0, 0, 0, .25); r.addColorStop(0, 'rgba(160,130,140,.12)'); r.addColorStop(1, 'rgba(160,130,140,0)'); fg.fillStyle = r; fg.beginPath(); fg.arc(0, 0, .25, 0, 7); fg.fill(); });
    faceTex.needsUpdate = true; }
  drawFace(.15);
  const face = add(new THREE.SphereGeometry(R + .0015, 64, 64, Math.PI / 2 + PH0, PHL, Math.PI / 2 - TH0, THL), new THREE.MeshPhysicalMaterial({ map: faceTex, transparent: true, roughness: .4, clearcoat: .45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), null, head, false);
  face.castShadow = false;
  // eyes
  const sclera = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .08, clearcoat: 1, clearcoatRoughness: .02 });
  const irisM = new THREE.MeshPhysicalMaterial({ color: o.iris || '#3b2316', roughness: .15, clearcoat: 1, clearcoatRoughness: .02 });
  const glint = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const eyes = [-1, 1].map(s => {
    const n = dir(s * .32, .05), e = new THREE.Group(); e.position.copy(n.clone().multiplyScalar(R - .018)); e.lookAt(n.clone().multiplyScalar(5)); head.add(e);
    const ball = new THREE.Group(); e.add(ball);
    add(new THREE.SphereGeometry(1, 48, 32), sclera, null, ball, false).scale.set(.088, .106, .05);
    const pupilG = new THREE.Group(); ball.add(pupilG);
    add(new THREE.SphereGeometry(1, 32, 24), irisM, V(0, 0, .04), pupilG, false).scale.set(.06, .066, .018);
    add(new THREE.SphereGeometry(1, 24, 16), mat.black, V(0, 0, .047), pupilG, false).scale.set(.038, .042, .018);
    const g1 = add(new THREE.SphereGeometry(.019, 12, 10), glint, V(.022, .028, .061), ball, false), g2 = add(new THREE.SphereGeometry(.009, 10, 8), glint, V(-.02, -.026, .06), ball, false);
    g1.castShadow = g2.castShadow = false;
    const lg = new THREE.Group(); lg.scale.set(.088 * 1.07, .106 * 1.07, .05 * 1.25); ball.add(lg);
    const lid = add(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat.skin, null, lg, false); lid.rotation.order = 'ZYX';
    const low = add(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat.skin, null, lg, false); low.rotation.order = 'ZYX'; // lower lid (happy squint)
    return { s, ball, pupilG, lid, low };
  });
  // brows: rebuilt only when their params change
  const browMeshes = [null, null], browKey = ['', ''];
  function setBrow(i, [inn, out, arch]) { const key = [inn, out, arch].map(v => v.toFixed(3)).join(); if (key === browKey[i]) return; browKey[i] = key;
    const s = i === 0 ? -1 : 1, pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push(dir(s * (.12 + .4 * t), lerp(inn, out, t) + arch * Math.sin(Math.PI * t)).multiplyScalar(R + .008)); }
    const cv = new THREE.CatmullRomCurve3(pts), TS = 32, RS = 12, geo = new THREE.TubeGeometry(cv, TS, .032, RS, false), p = geo.attributes.position;
    for (let a = 0; a <= TS; a++) { const t = a / TS, c = cv.getPointAt(t), f = .3 + .7 * Math.pow(Math.sin(Math.PI * Math.min(.999, .08 + t * .95)), .5), nr = c.clone().normalize();
      for (let b = 0; b <= RS; b++) { const j = a * (RS + 1) + b, v = V(p.getX(j), p.getY(j), p.getZ(j)).sub(c); v.sub(nr.clone().multiplyScalar(v.dot(nr) * .45)).multiplyScalar(f).add(c); p.setXYZ(j, v.x, v.y, v.z); } }
    geo.computeVertexNormals();
    if (browMeshes[i]) { browMeshes[i].geometry.dispose(); browMeshes[i].geometry = geo; } else browMeshes[i] = add(geo, mat.black, null, head, false); }
  // procedural 3D mouth: polygons projected onto the head sphere, rebuilt each frame (small)
  const mouthMat = { rim: new THREE.MeshStandardMaterial({ color: '#3a1016', roughness: .5 }), cav: new THREE.MeshStandardMaterial({ color: '#4a1418', roughness: .6 }),
    tongue: new THREE.MeshStandardMaterial({ color: '#ef6f7c', roughness: .5 }), teeth: new THREE.MeshStandardMaterial({ color: '#fbfbf8', roughness: .3 }) };
  const N = 40, P0 = -.36; // mouth centre pitch on the sphere
  const mouthMesh = {}; for (const [k, r] of [['rim', .002], ['cav', .0032], ['tongue', .0042], ['teeth', .0045]]) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((N + 1) * 3), 3));
    const idx = []; for (let i = 1; i <= N; i++) idx.push(0, i % N + 1, i); g.setIndex(idx);
    const m = new THREE.Mesh(g, mouthMat[k]); m.userData.r = r; m.frustumCulled = false; head.add(m); mouthMesh[k] = m; }
  const toSphere = (x, y, r) => { const pitch = P0 + y / R, yaw = x / R / Math.cos(pitch); return dir(yaw, pitch).multiplyScalar(R + r); };
  function fillPoly(m, pts) { const a = m.geometry.attributes.position, r = m.userData.r; let cx = 0, cy = 0; pts.forEach(p => { cx += p[0]; cy += p[1]; }); cx /= pts.length; cy /= pts.length;
    a.setXYZ(0, ...toSphere(cx, cy, r).toArray()); pts.forEach((p, i) => a.setXYZ(i + 1, ...toSphere(p[0], p[1], r).toArray())); a.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); }
  function setMouth({ w = 1, h = 0, round = 0, teeth = 0, smile = 0 }) {
    const W = .068 * w * (1 + .12 * Math.max(0, smile)), Hh = .1 * h, pts = [];
    const base = x => .012 * smile * (x / W) ** 2 - .004 * smile;
    const bul = x => Math.pow(Math.max(0, 1 - (x / W) ** 2), lerp(.8, .5, round));
    for (let i = 0; i < N / 2; i++) { const x = -W + 2 * W * i / (N / 2 - 1); pts.push([x, base(x) + Hh * .28 * bul(x) + .003]); }
    for (let i = 0; i < N / 2; i++) { const x = W - 2 * W * i / (N / 2 - 1); const up = base(x) + Hh * .28 * bul(x) + .003; pts.push([x, Math.min(base(x) - Hh * .72 * bul(x) - .003 - (round > .5 ? .004 * bul(x) : 0), up - .006)]); }
    fillPoly(mouthMesh.cav, pts); fillPoly(mouthMesh.rim, pts.map(([x, y]) => [x * 1.06, y * 1.12 + (y > base(x) ? .0015 : -.0015)]));
    const top = Math.max(...pts.map(p => p[1])), bot = Math.min(...pts.map(p => p[1])), open = top - bot > .012;
    mouthMesh.tongue.visible = open && h > .25; mouthMesh.teeth.visible = open && teeth > .05;
    if (mouthMesh.tongue.visible) fillPoly(mouthMesh.tongue, pts.map(([x, y]) => [x * .8, Math.min(y, bot + (top - bot) * .38)]));
    if (mouthMesh.teeth.visible) fillPoly(mouthMesh.teeth, pts.map(([x, y]) => [x * .85, Math.max(y, top - (top - bot) * .22 * teeth - .002)]));
  }
  if (o.curl !== false) { const pts = []; for (let k = 0; k <= 24; k++) { const t = k / 24, a = t * Math.PI * 1.7; pts.push(V(.03 * Math.sin(a) - .01, R - .01 + t * .07 + .025 * (1 - Math.cos(a)), .06 + .035 * Math.cos(a) - t * .04)); }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, .014, 8, false), mat.black, null, head, false); }

  // =================== posing ===================
  const _q = new THREE.Quaternion(), _v = new THREE.Vector3();
  function aim(bone, restChild, worldDir) { bone.parent.getWorldQuaternion(_q); const local = worldDir.clone().applyQuaternion(_q.invert()).normalize();
    bone.quaternion.setFromUnitVectors(restChild.clone().normalize(), local); bone.updateMatrixWorld(true); }
  function ik(b1, b2, b3, target, pole) { const S = b1.getWorldPosition(new THREE.Vector3()), a = b2.position.length(), b = b3.position.length();
    const D = target.clone().sub(S), d = clamp(D.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3), f = D.normalize();
    const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)); const pn = pole.clone().sub(S); pn.sub(f.clone().multiplyScalar(pn.dot(f))).normalize();
    const E = S.clone().add(f.clone().multiplyScalar(x)).add(pn.multiplyScalar(h)), Wt = S.clone().add(f.clone().multiplyScalar(d));
    aim(b1, b2.position, E.clone().sub(S)); aim(b2, b3.position, Wt.sub(E)); }
  function setWorldQuat(bone, q) { bone.parent.getWorldQuaternion(_q); bone.quaternion.copy(_q.invert().multiply(q)); bone.updateMatrixWorld(true); }
  const basisQ = (F, Bk) => { const y = F.clone().normalize(), z = Bk.clone().sub(y.clone().multiplyScalar(Bk.dot(y))).normalize(), x = new THREE.Vector3().crossVectors(y, z);
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
  const faceState = { expr: EXPR.neutral, mouth: { w: 1, h: 0 }, gaze: null, blink: 0 };

  // p: { pos, yaw, hipsY, lean, side, twist, chestTwist, look, arms:{L,R}, legs:{L,R}, hand:{L,R} }
  function pose(p = {}) {
    for (const b of bones) b.quaternion.identity();
    B.hips.position.copy(restPos('hips', 1)); if (p.hipsOff) B.hips.position.add(p.hipsOff);
    root.position.copy(p.pos || V(0, 0, 0)); root.rotation.set(0, p.yaw || 0, 0);
    B.hips.rotation.set(p.hipsPitch || 0, p.hipsYaw || 0, p.hipsRoll || 0);
    B.spine.rotation.set((p.lean || 0) * .5, (p.twist || 0) * .5, (p.side || 0) * .5); B.chest.rotation.set((p.lean || 0) * .5 + (p.breath || 0), (p.twist || 0) * .5, (p.side || 0) * .5);
    root.updateMatrixWorld(true);
    // head look-at (neck 35%, head 65%), clamped
    if (p.look) { B.neck.updateMatrixWorld(true); const hp = B.head.getWorldPosition(new THREE.Vector3()).add(V(0, .36, 0)), d = p.look.clone().sub(hp);
      B.neck.parent.getWorldQuaternion(_q); d.applyQuaternion(_q.clone().invert());
      const yaw = clamp(Math.atan2(d.x, d.z), -1.2, 1.2), pitch = clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -.6, .5);
      B.neck.rotation.set(-pitch * .35, yaw * .35, 0); B.head.rotation.set(-pitch * .65 + (p.nod || 0), yaw * .65, p.tilt || 0); }
    else B.head.rotation.set(p.nod || 0, p.headYaw || 0, p.tilt || 0);
    root.updateMatrixWorld(true);
    // legs
    for (const k of ['L', 'R']) { const s = k === 'L' ? 1 : -1, L = p.legs?.[k];
      const foot = L?.target || root.localToWorld(restPos('foot', s).add(V(0, 0, 0)));
      const pole = L?.pole || root.localToWorld(restPos('lowLeg', s).add(V(0, 0, .6)));
      ik(B['upLeg' + k], B['lowLeg' + k], B['foot' + k], foot, pole);
      const fq = new THREE.Quaternion().setFromEuler(new THREE.Euler(L?.toe || 0, (p.yaw || 0) + (L?.yaw || 0), 0, 'YXZ')); setWorldQuat(B['foot' + k], fq); }
    // arms
    for (const k of ['L', 'R']) { const s = k === 'L' ? 1 : -1, A = p.arms?.[k] || {};
      const tgt = A.target || root.localToWorld(V(s * .36, .64, .04)), pole = A.pole || root.localToWorld(V(s * .9, .6, -.6));
      if (A.shrug) B['clav' + k].rotation.z = s * A.shrug;
      ik(B['upperArm' + k], B['foreArm' + k], B['hand' + k], tgt, pole);
      const fa = B['hand' + k].getWorldPosition(new THREE.Vector3()).sub(B['foreArm' + k].getWorldPosition(new THREE.Vector3())).normalize();
      const F = A.fingers ? A.fingers.clone() : fa, Bk = A.back ? A.back.clone() : root.localToWorld(V(s, 0, 0)).sub(root.position).normalize();
      setWorldQuat(B['hand' + k], basisQ(F, Bk));
      setHandShape(k, A.shape || 'relax'); }
    root.updateMatrixWorld(true);
  }
  function setFace(f = {}) { const e = f.expr || faceState.expr, m = f.mouth || {}; drawFace(e.blush ?? .15);
    setBrow(0, e.brow[0]); setBrow(1, e.brow[1]);
    const blink = clamp(f.blink || 0);
    eyes.forEach((E, i) => { const big = e.big || 1; E.ball.scale.setScalar(big); const cover = lerp(e.lid[i], 1.02, blink);
      E.lid.rotation.x = -Math.PI / 2 + cover * Math.PI; E.lid.rotation.z = E.s * (e.slant || 0);
      const sq = e.squint || 0; E.low.visible = sq > .01; E.low.rotation.x = Math.PI / 2 - sq * Math.PI * .5;
      const g = f.gaze || [0, 0]; E.pupilG.position.set(clamp(g[0], -1, 1) * .022, clamp(g[1], -1, 1) * .026, 0); });
    setMouth({ ...m, smile: (m.smile ?? 0) + (e.smile ?? 0) * (1 - clamp((m.h || 0) * 1.5)) * .9 + (e.smile ?? 0) * .1 }); }
  pose(); setFace({ expr: EXPR.neutral });
  // eye direction toward a world point, in the head's frame -> gaze params for setFace (eyes lead, head follows)
  function gazeAt(pt) { const hc = head.getWorldPosition(new THREE.Vector3()), q = head.getWorldQuaternion(new THREE.Quaternion()).invert();
    const d = pt.clone().sub(hc).applyQuaternion(q).normalize(); return [clamp(Math.atan2(d.x, d.z) * 2.2, -1, 1), clamp(Math.asin(clamp(d.y, -1, 1)) * 2.6, -1, 1)]; }
  return { root, B, bones, skeleton, pose, setFace, setHandShape, eyes, head, R, HAND, lerpHand, gazeAt,
    headCenter: () => head.getWorldPosition(new THREE.Vector3()) };
}
