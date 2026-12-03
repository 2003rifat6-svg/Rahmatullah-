// Ep5 scene 6 — RACE DAY at the park start line. Families line the road, tents + balloons. Twelve riders on the grid.
// Coach Bo (megaphone) welcomes everyone and introduces Rex, Mia, Jake (snacks) and Nev ("a bike older than me!").
// Mom waves a GO NEV! sign. Jake: "Hey. Noodle legs. We got this." Dr. Lane: "Riders ready… GO!" — horn, the pack bursts off.
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, giveBikes, performRide, rideTrack, onRoad, PROPS, inHand, auditLines, straddlePose, clearView } from './ep.js';
import { LOCATIONS } from '../locations.js';
import { makeCrowd } from '../crowd.js';
import { mixFace } from '../rig.js';
import { blendShot } from '../camera.js';
import { ease, smooth, STAND, G, withArms, applyPose } from '../anim.js';
import * as THREE from 'three';
const D = await loadScene('6'), { L, TL, W } = D;
const GRID = [['rex', -3, -2.2], ['brock', -3, -.75], ['dash', -3, .75], ['kai', -3, 2.2], ['mia', -6, -2.2], ['zoe', -6, -.75], ['leo', -6, .75], ['ty', -6, 2.2], ['sam', -9, -2.2], ['ruby', -9, -.75], ['jake', -9, .75], ['nev', -9, 2.2]];
const RID = GRID.map(g => g[0]);
const S = setupScene({ loc: 'park', cast: [...RID, 'bo', 'judge', 'mom'], crowd: null }); const { cast: C, scene, set } = S, R = set.road;
const BK = giveBikes(scene, C, RID);
const at = (s, lane) => R.at(s, lane);
const BOP = at(-1.5, -6.6), LNP = at(1.2, 5.6), MOMP = at(-7.5, 5.4);
const crowd = makeCrowd(scene, LOCATIONS.park.crowds.race(set).filter(a => ![BOP.p, LNP.p, MOMP.p].some(p => p.distanceTo(a.pos) < 1.3)), { seed: 6 });
clearView(S, [crowd]);
const mega = PROPS.megaphone(); mega.position.set(-.06, -.16, .3); C.bo.head.add(mega); mega.traverse(o => { if (o.isMesh) o.castShadow = true; }); const sign = inHand(C.mom, 'R', PROPS.sign('GO NEV!'), { pos: V(-.25, .15, .1), rot: [0, 0, 0] });
const sandwich = inHand(C.jake, 'R', PROPS.sandwich(), { pos: V(0, -.03, .08) });
// decoration: tents, balloons, bunting near the start
{ const m = c => new THREE.MeshStandardMaterial({ color: c, roughness: .7 });
  for (const [s, lane, c] of [[-16, -10, '#e2483c'], [-4, -11, '#3c6ed2'], [10, -10.5, '#f2d24a'], [-12, 10.5, '#6cc07a'], [4, 11, '#e86aa0']]) { const q = at(s, lane), g = new THREE.Group(); g.position.copy(q.p).setY(0); g.rotation.y = q.yaw; scene.add(g);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.1, 4), m(c)); roof.position.y = 2.75; roof.rotation.y = Math.PI / 4; g.add(roof); for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.2, 8), m('#d9dde3')); p.position.set(x, 1.1, z); g.add(p); }
    const tb = new THREE.Mesh(new THREE.BoxGeometry(2.2, .08, .8), m('#f4f1ea')); tb.position.set(0, .8, .6); g.add(tb); g.traverse(o => o.castShadow = true); }
  for (let i = 0; i < 14; i++) { const q = at(-14 + i * 2.2, (i % 2 ? 1 : -1) * (6.3 + (i % 3) * .5)), b = new THREE.Mesh(new THREE.SphereGeometry(.28, 16, 12), new THREE.MeshPhysicalMaterial({ color: ['#e2483c', '#f2d24a', '#3c6ed2', '#6cc07a', '#e86aa0'][i % 5], roughness: .25, clearcoat: 1 }));
    b.position.copy(q.p).setY(3.2 + (i % 3) * .4); b.scale.y = 1.2; scene.add(b); b.userData.ph = i; const st = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, 2.6, 4), m('#ffffff')); st.position.copy(q.p).setY(1.9 + (i % 3) * .4); scene.add(st); b.userData.base = b.position.clone(); scene.userData.balloons = [...(scene.userData.balloons || []), b]; }
  const box = new THREE.Mesh(new THREE.BoxGeometry(.9, .35, .7), m('#5b6170')); box.position.copy(BOP.p).setY(.175); box.castShadow = true; scene.add(box);
  const flag = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .7, 8), m('#2b2b33')); pole.position.y = .3; flag.add(pole);
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(.4, .3, 4, 3), new THREE.MeshStandardMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(i * 16, j * 16, 16, 16); } return new THREE.CanvasTexture(c); })(), side: THREE.DoubleSide }));
  cl.position.set(.2, .52, 0); flag.add(cl); inHand(C.judge, 'R', flag, { pos: V(0, -.05, .04), rot: [0, 0, 0] }); }
const tGo = L(35).speechEnd + .15;
const A = {
  bo: actor(D, 'BO', { seed: 31, t0: 0, t1: TL.dur, moods: { 32: 'excited', 33: 'excited' } }),
  judge: actor(D, 'LANE', { seed: 21, t0: 0, t1: TL.dur, moods: { 35: 'excited' } }),
  jake: actor(D, 'JAKE', { seed: 3, t0: 0, t1: TL.dur }), nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur }), mom: actor(D, 'MOM', { seed: 13, t0: 0, t1: TL.dur }),
};
// Coach Bo always holds the megaphone up at his mouth; Lane raises the flag on "ready", drops it on "go"
A.bo.pose = (raw => t => { const p = raw(t); return { ...p, arms: { ...p.arms, R: { t: V(-.1, 1.12, .46), pole: V(-1, .2, -.4), f: V(0, .2, 1), b: V(0, 1, 0), shape: 'fist' } } }; })(A.bo.pose);
const wReady = W('35', 'ready');
A.judge.pose = (raw => t => { const p = raw(t), up = smooth((t - (L(35).start - .3)) / .4), down = smooth((t - (tGo - .25)) / .2), y = .95 + up * .85 - down * .55;
  return up > 0 ? { ...p, arms: { ...p.arms, R: { t: V(-.3, y, .25 + down * .2), pole: V(-1, .4, -.3), f: V(0, 1, .2), b: V(0, 0, 1), shape: 'fist' } } } : p; })(A.judge.pose);
A.mom.pose = (raw => t => { const p = raw(t), w = Math.sin(t * 5) * .08; return { ...p, arms: { ...p.arms, R: { t: V(-.3 + w, 1.55, .25), pole: V(-1, .4, -.4), f: V(0, 1, 0), b: V(0, 0, 1), shape: 'fist' } } }; })(A.mom.pose);
// intro beats inside Bo's long line
const tRex = W('33', 'lane') - .2, tMia = W('33', 'four') - .3, tJake = W('33', 'six') - .3, tNev = W('33', 'twelve') - .3, tSnack = W('33', 'brought') - .1;
const hd = n => C[n].headCenter(), gridPos = n => { const g = GRID.find(x => x[0] === n); return at(g[1], g[2]); };
// riding after "GO": everyone accelerates (Nev's chain slip is in scene 7)
const TR = Object.fromEntries(GRID.map(([n, s0], i) => [n, rideTrack([[tGo, 0, 1.4], [tGo + .25 + (i % 4) * .08, 0, 1.4], [tGo + 2.4, 5.8 - (i % 3) * .4, 2.2], [TL.dur + 1, 6.4 - (i % 3) * .4, 2.6]], { s0, t0: tGo, t1: TL.dur + 1.2 })]));
const look5 = (p, yaw) => p.clone().add(V(Math.sin(yaw) * 5, 1.2, Math.cos(yaw) * 5));
const crowdLook = (n, t) => { const tg = t > tNev ? 'nev' : t > tJake ? 'jake' : t > tMia ? 'mia' : t > tRex ? 'rex' : null; if (t > L(34).start - .3 && t < L(34).speechEnd + .3) return n === 'nev' ? hd('jake') : n === 'jake' ? hd('nev') : null;
  if (t > L(35).start - .2) return null; if (tg && t < L(33).speechEnd + 1 && tg === n) { const g = gridPos(n); return g.p.clone().add(V(Math.sin(g.yaw) * 5, 1.5, Math.cos(g.yaw) * 5)); }
  if (tg && t < L(33).speechEnd + 1 && tg !== n) return hd(tg); if (t > L(32).start - .5 && t < L(33).speechEnd) return hd('bo'); return null; };
const E = { rex: [[0, EXPR.smug]], mia: [[0, EXPR.happy]], jake: [[0, EXPR.happy], [L(34).start, mixFace(EXPR.happy, EXPR.angry, .3)]], nev: [[0, EXPR.worried], [tNev + 1.2, EXPR.sad], [L(34).speechEnd - .5, EXPR.happy], [L(35).start, mixFace(EXPR.angry, EXPR.neutral, .5)]],
  bo: [[0, EXPR.happy]], judge: [[0, EXPR.happy]], mom: [[0, EXPR.happy]] };
const exprOf = (n, t) => E[n] ? exprTrack(E[n], t) : (t > tGo ? mixFace(EXPR.angry, EXPR.neutral, .4) : EXPR.happy);
const oneHand = (n, t) => { if (n === 'rex' && t > tRex && t < tMia) return { k: 'R', arm: G.wave(-1) }; if (n === 'mia' && t > tMia && t < tJake) return { k: 'R', arm: G.thumb(-1) }; if (n === 'jake' && t > tSnack && t < tNev) return { k: 'R', arm: { ...G.wave(-1), shape: 'hold' } }; return null; };
const Pd = (pos, tgt, fov) => ({ pos, tgt, fov }), push = (a, b, k) => blendShot(a, b, ease(k));
const front = (n, k, d = 2.6, sd = -.5, up = .1) => { const h = hd(n), q = gridPos(n), f = V(Math.sin(q.yaw), 0, Math.cos(q.yaw)); return push(Pd(h.clone().addScaledVector(f, d).addScaledVector(q.left, sd).add(V(0, up, 0)), h.clone().add(V(0, -.12, 0)), 28), Pd(h.clone().addScaledVector(f, d * .85).addScaledVector(q.left, sd).add(V(0, up, 0)), h.clone().add(V(0, -.1, 0)), 27), k); };
const S0 = at(-5, 0);
const SH = [
  [0, L(32).start + .2, 'crane', k => push(Pd(at(14, -9).p.add(V(0, 9, 0)), S0.p.clone().add(V(0, .8, 0)), 46), Pd(at(9, -7).p.add(V(0, 4.2, 0)), S0.p.clone().add(V(0, .9, 0)), 44), k)],
  [L(32).start + .2, L(32).start + 4.2, 'bo', k => { const h = hd('bo'), f = S0.p.clone().sub(BOP.p).setY(0).normalize(), sd = V(-f.z, 0, f.x); return push(Pd(h.clone().addScaledVector(f, 3.0).addScaledVector(sd, .9).add(V(0, -.25, 0)), h.clone().add(V(0, -.2, 0)), 32), Pd(h.clone().addScaledVector(f, 2.5).addScaledVector(sd, .8).add(V(0, -.25, 0)), h.clone().add(V(0, -.15, 0)), 31), k); }],
  [L(32).start + 4.2, tRex, 'fans', k => push(Pd(at(5, 1.5).p.add(V(0, 2.8, 0)), at(-9, 6.5).p.add(V(0, 1.0, 0)), 46), Pd(at(5, -1.5).p.add(V(0, 2.8, 0)), at(-9, -6.5).p.add(V(0, 1.0, 0)), 46), k)],
  [tRex, tMia, 'rex', k => front('rex', k, 2.6, .5)],
  [tMia, tJake, 'mia', k => front('mia', k, 2.6, .5)],
  [tJake, tNev, 'jake', k => front('jake', k, 2.6, -.4)],
  [tNev, tNev + 1.7, 'nev', k => front('nev', k, 2.4, -.5)],
  [tNev + 1.7, L(34).start - .1, 'mom', k => { const h = hd('mom'), f = MOMP.left.clone().multiplyScalar(-1); const sd = V(-f.z, 0, f.x); return push(Pd(h.clone().addScaledVector(f, 3.4).addScaledVector(sd, -.6).add(V(0, .1, 0)), h.clone().add(V(0, .1, 0)).addScaledVector(sd, .35), 40), Pd(h.clone().addScaledVector(f, 3.0).addScaledVector(sd, -.6).add(V(0, .1, 0)), h.clone().add(V(0, .1, 0)).addScaledVector(sd, .35), 38), k); }],
  [L(34).start - .1, L(35).start - .1, 'two', k => { const m = hd('jake').lerp(hd('nev'), .5), q = gridPos('nev'), f = V(Math.sin(q.yaw), 0, Math.cos(q.yaw)); return push(Pd(m.clone().addScaledVector(f, 3.2).add(V(0, .1, 0)), m.clone().add(V(0, -.25, 0)), 34), Pd(m.clone().addScaledVector(f, 2.8).add(V(0, .1, 0)), m.clone().add(V(0, -.25, 0)), 33), k); }],
  [L(35).start - .1, tGo - .05, 'lane', k => { const h = hd('judge'), f = LNP.left.clone().multiplyScalar(-1); return push(Pd(h.clone().addScaledVector(f, 2.8).add(V(Math.sin(LNP.yaw) * -1.2, -.25, Math.cos(LNP.yaw) * -1.2)), h.clone().add(V(0, .05, 0)), 34), Pd(h.clone().addScaledVector(f, 2.3).add(V(Math.sin(LNP.yaw) * -1, -.3, Math.cos(LNP.yaw) * -1)), h.clone().add(V(0, .1, 0)), 32), k); }],
  [tGo - .05, TL.dur + 1, 'burst', k => push(Pd(at(4, 3.4).p.add(V(0, .7, 0)), at(-6, 0).p.add(V(0, .9, 0)), 50), Pd(at(5, 3.8).p.add(V(0, .8, 0)), at(0, 0).p.add(V(0, .9, 0)), 50), k)],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
const faceOnly = (rig, Aa, t, gaze, expr) => { const s = Aa ? Aa.sac(t) : [0, 0], g = rig.gazeAt(gaze); rig.setFace({ expr, mouth: Aa ? Aa.lip(t) : undefined, blink: Aa ? Aa.blink(t) : 0, gaze: [g[0] + s[0] * .35, g[1] + s[1] * .35] }); };
window.frame = (t, q) => {
  for (const n of RID) { const g = gridPos(n);
    if (t < tGo) { BK[n].place(g.p, g.yaw, 0, { speed: 0 }); const lk = crowdLook(n, t) || look5(g.p, g.yaw).add(V(0, .2, 0)), oh = oneHand(n, t);
      applyPose(C[n], { ...straddlePose({ oneHand: oh }), nod: Math.sin(t * 1.3 + n.length) * .02 }, { pos: g.p, yaw: g.yaw, look: lk }); faceOnly(C[n], A[n], t, lk, exprOf(n, t)); }
    else { const s = onRoad(R, TR[n], t, GRID.find(x => x[0] === n)[2]); performRide(C[n], BK[n], A[n] || null, t, { ...s, look: look5(s.pos, s.yaw), expr: exprOf(n, t), lean: .3, stand: smooth((t - tGo) / .4) * .8, effort: 1.6 }); } }
  sandwich.visible = t > tSnack - .2;
  perform(C.bo, A.bo, t, { pos: BOP.p.clone().setY(.35), yaw: Math.atan2(S0.p.x - BOP.p.x, S0.p.z - BOP.p.z), look: t < tRex ? at(-6, 0).p.add(V(0, 1.3, 0)) : at(-5, 0).p.add(V(0, 1.2, 0)), gaze: at(-5, 0).p.add(V(0, 1.2, 0)), expr: EXPR.happy });
  perform(C.judge, A.judge, t, { pos: LNP.p, yaw: Math.atan2(at(-5, 0).p.x - LNP.p.x, at(-5, 0).p.z - LNP.p.z), look: at(-6, 0).p.add(V(0, 1.2, 0)), gaze: at(-6, 0).p.add(V(0, 1.2, 0)), expr: EXPR.happy });
  perform(C.mom, A.mom, t, { pos: MOMP.p, yaw: Math.atan2(at(-8, 0).p.x - MOMP.p.x, at(-8, 0).p.z - MOMP.p.z), look: hd('nev'), gaze: hd('nev'), expr: EXPR.happy });
  for (const b of scene.userData.balloons) b.position.copy(b.userData.base).add(V(Math.sin(t * .9 + b.userData.ph) * .08, Math.sin(t * 1.3 + b.userData.ph * 2) * .06, 0));
  crowd.update(t, { heroes: [] });
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov);
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true; window.DUR = TL.dur;
window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame));
