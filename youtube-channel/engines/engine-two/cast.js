// Engine Two — CAST registry. The same characters in every story: their look is defined ONCE here, so Nev always looks
// like Nev, in any location and any episode. makeCast(scene, ['nev', 'jake', ...]) -> { nev: rig, jake: rig, ... }.
// Adults are taller (root scale) and get adult details; every character keeps the channel style (white ball head,
// big eyes, ink outline). New characters are added here, never inside an episode file.
import * as THREE from 'three';
import { makeRig } from './rig.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (c, r = .7, x = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, ...x });
const part = (parent, geo, mat, p, s, rot) => { const m = new THREE.Mesh(geo, mat); if (p) m.position.copy(p); if (s) m.scale.set(...s); if (rot) m.rotation.set(...rot); m.castShadow = true; parent.add(m); return m; };
// head accessories (head radius .38, face looks +z)
export const ACC = {
  ponytail: (h, c) => { const m = M(c, .55); part(h, new THREE.SphereGeometry(.398, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2.4), m, V(0, .012, -.01), [1.01, 1, 1.02]);
    part(h, new THREE.SphereGeometry(1, 24, 12), m, V(.08, .27, .26), [.24, .07, .12], [.5, 0, -.35]); part(h, new THREE.SphereGeometry(.05, 12, 8), M('#e2483c', .5), V(0, .2, -.37));
    const pt = part(h, new THREE.CapsuleGeometry(.085, .3, 6, 14), m, V(0, .04, -.46), null, [.55, 0, 0]); },
  helmet: (h, c) => { const m = M(c, .3, { clearcoat: .9 }); part(h, new THREE.SphereGeometry(.415, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2.25), m, V(0, .03, -.02), [1.02, 1.03, 1.05]);
    for (let i = -1; i <= 1; i++) part(h, new THREE.BoxGeometry(.06, .03, .5), M('#2b2b33', .5), V(i * .14, .43 - Math.abs(i) * .03, -.02), null, [0, 0, -i * .3]);
    part(h, new THREE.BoxGeometry(.5, .03, .14), m, V(0, .2, .4), null, [.3, 0, 0]); },
  whistle: (h, c = '#c9ced6') => { part(h, new THREE.TorusGeometry(.26, .008, 6, 32), M('#e2483c', .6), V(0, -.42, .02), null, [Math.PI / 2 - .3, 0, 0]); part(h, new THREE.CylinderGeometry(.025, .025, .08, 12), M(c, .3, { metalness: .7 }), V(0, -.5, .26), null, [Math.PI / 2, 0, 0]); },
  cap: (h, c) => { const m = M(c, .7, { sheen: .4 }); part(h, new THREE.SphereGeometry(.392, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2.6), m);
    part(h, new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), m, V(0, .24, .27), [.2, .03, .2], [.38, 0, 0]); part(h, new THREE.SphereGeometry(.025, 12, 8), m, V(0, .392, 0)); },
  slick: (h, c) => { const m = M(c, .45, { clearcoat: .6 }); part(h, new THREE.SphereGeometry(.395, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2.9), m, V(0, .01, -.02), [1, .95, 1.03], [-.18, 0, 0]);
    part(h, new THREE.SphereGeometry(1, 20, 10), m, V(.12, .3, .2), [.16, .05, .1], [.3, 0, -.5]); },                                   // swept fringe
  bun: (h, c) => { const m = M(c, .6); part(h, new THREE.SphereGeometry(.398, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2.3), m, V(0, .01, -.01)); part(h, new THREE.SphereGeometry(.12, 20, 14), m, V(0, .36, -.2)); },
  long: (h, c) => { const m = M(c, .55); part(h, new THREE.SphereGeometry(.4, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2.2), m, V(0, .015, -.01), [1.02, 1, 1.03]);
    part(h, new THREE.CapsuleGeometry(.3, .32, 8, 20), m, V(0, -.16, -.16), [1.2, 1, .62]);                                                   // hair falling down the back to the shoulders
    for (const sd of [-1, 1]) part(h, new THREE.CapsuleGeometry(.08, .32, 6, 12), m, V(sd * .33, -.1, -.02), [1, 1, .9], [0, 0, sd * .12]);   // side strands framing the face
    part(h, new THREE.SphereGeometry(1, 24, 12), m, V(-.1, .27, .25), [.22, .07, .12], [.5, 0, .35]); },                                     // side-swept fringe
  janitorCap: (h, c) => { const m = M(c, .75); part(h, new THREE.SphereGeometry(.395, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2.7), m, V(0, .02, 0));
    part(h, new THREE.BoxGeometry(.34, .025, .16), m, V(0, .17, .38), null, [.25, 0, 0]); },                                                  // flat work cap
  headphones: (h, c) => { const m = M(c, .4); const band = part(h, new THREE.TorusGeometry(.4, .025, 8, 32, Math.PI), m, V(0, .02, -.02)); band.rotation.y = Math.PI / 2;
    for (const sd of [-1, 1]) part(h, new THREE.CylinderGeometry(.09, .09, .06, 20), m, V(sd * .39, .0, -.02), null, [0, 0, Math.PI / 2]); },          // around the neck/head
  spiky: (h, c) => { const m = M(c, .6); part(h, new THREE.SphereGeometry(.398, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2.8), m, V(0, .02, -.01));
    for (let i = 0; i < 7; i++) { const a = (i - 3) * .22; part(h, new THREE.ConeGeometry(.06, .16, 8), m, V(Math.sin(a) * .25, .36 - Math.abs(i - 3) * .02, Math.cos(a) * .1 + .05), null, [.5, 0, -a * .8]); } },
  glasses: (h, c = '#2b2b33') => { const m = M(c, .4); for (const s of [-1, 1]) part(h, new THREE.TorusGeometry(.085, .011, 8, 24), m, V(s * .125, .06, .37)); part(h, new THREE.BoxGeometry(.07, .012, .012), m, V(0, .07, .385)); },
  mustache: (h, c) => { const m = M(c, .6); for (const s of [-1, 1]) part(h, new THREE.CapsuleGeometry(.025, .08, 4, 8), m, V(s * .05, -.1, .375), null, [0, 0, Math.PI / 2 + s * .25]).userData.noOutline = true; },
};
export const CAST = {
  nev: { rig: { hoodie: '#D2512E' }, desc: 'hero, 13, curious, orange-red hoodie, curl of hair' },
  jake: { rig: { hoodie: '#3fae6a', shoe: '#3fae6a', iris: '#2a3a20', curl: false }, acc: [['cap', '#1f6b3f']], desc: 'best friend, goofy, green hoodie + green cap' },
  rex: { rig: { hoodie: '#2c3e66', shoe: '#1b1b22', iris: '#3a2a4a', curl: false, pants: '#3a3a44' }, acc: [['slick', '#2a1d14']], desc: 'rival, smug, navy hoodie, slicked dark hair' },
  mom: { rig: { hoodie: '#c46a8a', shoe: '#7a4a5a', iris: '#5a3a2a', curl: false, pants: '#3b4a6b' }, scale: 1.16, acc: [['long', '#6b3f22']], desc: "Nev's mom, warm, pink cardigan, long brown hair" },
  teacher: { rig: { hoodie: '#5f7f5f', shoe: '#3a2a1a', iris: '#2a2a2a', curl: false, pants: '#4a4036' }, scale: 1.2, acc: [['glasses'], ['mustache', '#5a4030']], desc: 'Mr. Park, science teacher, green sweater, glasses, mustache' },
  judge: { rig: { hoodie: '#6a5a8a', shoe: '#2a2a2a', iris: '#2a2a3a', curl: false, pants: '#2f2f38' }, scale: 1.18, acc: [['bun', '#9a9a9a'], ['glasses', '#7a3a3a']], desc: 'science-fair judge, purple blazer, grey bun, red glasses' },
  ty: { rig: { hoodie: '#e8a33c', shoe: '#2b2b33', iris: '#3a2a1a', curl: false, pants: '#3f5a8a' }, acc: [['spiky', '#c9852f'], ['headphones', '#2b2b33']], desc: "Rex's friend, gossip, mustard hoodie, spiky ginger hair, headphones" },
  stranger: { rig: { hoodie: '#2a2a3e', shoe: '#111118', iris: '#222222', curl: false, pants: '#17171f', sleeveShade: .9 }, desc: 'unknown masked figure (second ghost), dark hoodie' },
  mia: { rig: { hoodie: '#8a5cc9', shoe: '#f2d24a', iris: '#3a2a1a', curl: false, pants: '#2f4a7a' }, acc: [['ponytail', '#3a2416']], desc: "Nev's friend, smart girl who fixes bikes, purple hoodie, dark ponytail, yellow sneakers" },
  brock: { rig: { hoodie: '#7a2e2e', shoe: '#1b1b22', iris: '#2a2a2a', curl: false, pants: '#3a3a44' }, scale: 1.1, acc: [['slick', '#c9a36a']], desc: "Rex's big sidekick, maroon hoodie, blond buzz" },
  dash: { rig: { hoodie: '#2f8f8a', shoe: '#e9e9e9', iris: '#2a3a3a', curl: false, pants: '#1e1e24' }, scale: .96, acc: [['spiky', '#2a1d14']], desc: "Rex's skinny sidekick, teal hoodie, spiky dark hair" },
  bo: { rig: { hoodie: '#d64545', shoe: '#f2f2f2', iris: '#2a2a2a', curl: false, pants: '#2a2a3a' }, scale: 1.2, acc: [['cap', '#1f3b5c'], ['whistle']], desc: 'Coach Bo, race announcer, red tracksuit, navy cap, whistle, megaphone' },
  marshal: { rig: { hoodie: '#f08a24', shoe: '#3a2a1a', iris: '#2a2a2a', curl: false, pants: '#3a4450' }, scale: 1.18, acc: [['cap', '#f2d24a']], desc: 'race marshal, orange safety vest, yellow cap' },
  zoe: { rig: { hoodie: '#e86aa0', shoe: '#ffffff', iris: '#3a2a1a', curl: false, pants: '#3f5a8a' }, acc: [['bun', '#2a1d14']], desc: 'racer, pink hoodie, bun' },
  leo: { rig: { hoodie: '#4f7fd6', shoe: '#2b2b33', iris: '#2a2a2a', curl: false, pants: '#2a2a3a' }, acc: [['spiky', '#e0b030']], desc: 'racer, blue hoodie, spiky blond' },
  sam: { rig: { hoodie: '#6aa84f', shoe: '#2b2b33', iris: '#2a2a2a', curl: false, pants: '#4a4036' }, acc: [['slick', '#6b3f22']], desc: 'racer, green hoodie' },
  kai: { rig: { hoodie: '#f2d24a', shoe: '#2b2b33', iris: '#2a2a2a', curl: false, pants: '#2f4a7a' }, acc: [['slick', '#111118']], desc: 'racer, yellow hoodie, black hair' },
  ruby: { rig: { hoodie: '#c9402e', shoe: '#ffffff', iris: '#3a2a1a', curl: false, pants: '#2a2a3a' }, acc: [['long', '#b5553f']], desc: 'racer, red hoodie, long auburn hair' },
  gus: { rig: { hoodie: '#5f7a8c', shoe: '#2a2a2a', iris: '#2a2a2a', curl: false, pants: '#3a4450', sleeveShade: .9 }, scale: 1.18, acc: [['janitorCap', '#3f5566'], ['mustache', '#8a8a8a']], desc: 'Gus, night janitor, blue-grey work shirt, flat cap, grey mustache' },
};
export function makeCast(scene, names) {
  const out = {};
  for (const n of names) { const C = CAST[n]; if (!C) throw new Error('unknown cast member ' + n);
    const r = makeRig({ outlineW: .0085, ...C.rig });   // heroes: bolder ink than the crowd if (C.scale) r.root.scale.setScalar(C.scale); r.R = .38 * (C.scale || 1);
    for (const [k, c] of C.acc || []) ACC[k](r.head, c);
    r.name = n; scene.add(r.root); out[n] = r; }
  return out;
}
