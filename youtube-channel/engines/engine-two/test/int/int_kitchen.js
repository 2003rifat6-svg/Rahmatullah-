// Integrated test, scene B — KITCHEN. The pancake volcano: Jake asks how it works, Nev explains, it starts shaking,
// erupts batter everywhere (one blob lands on Jake's cap), Jake laughs (real laugh audio drives his body), a pancake flips
// out of the pan and Nev catches it on a plate. Insert shot of the shaking volcano, two-shot, singles, final wide.
import { setupInt, actor, exprTrack, browUp, EXPR } from './int_common.js';
import { STAND, G, withArms, lerpPose, smooth, ease, applyPose, clamp } from '../../anim.js';
import { smoothPose, smoothVec, springTrack, envelopeAt } from '../../motion.js';
import { shot, blendShot, frameCheck } from '../../camera.js';
const S = await setupInt('kitchen'); const { THREE, V, nev, jake, TL, LN, camera, scene, set } = S;
const L = k => TL.lines[k], W = (k, word) => L(k).start + LN[k].words.find(w => w[0].startsWith(word))[1];
const lines = ['D07', 'D08', 'D09'].map(k => [k]);
const JP = V(-.5, 0, -1.15), JY = Math.PI / 2 - .5, NP = V(1.15, 0, -1.1), NY = -Math.PI / 2 + .5;
const { SHAKE, ERUPT, LAUGH, LAUGH_SRC, CATCH, END, B0 } = TL;
// ---- story props: the pancake volcano on the counter, batter blobs, flipping pancake, Nev's plate ----
const CH = set.CH, VZ = set.counterZ + .02, VX = .42, VTOP = CH + .05 + .34;
set.bowl.position.x = -.75;   // move the mixing bowl clear of the volcano
const vol = new THREE.Group(); vol.position.set(VX, CH + .05, VZ); scene.add(vol);
const std = (c, r = .6, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...x });
const cone = new THREE.Mesh(new THREE.CylinderGeometry(.05, .2, .34, 28, 4, true), std('#8a5a3c', .85, { side: THREE.DoubleSide })); cone.position.y = .17; cone.castShadow = true; vol.add(cone);
const base = new THREE.Mesh(new THREE.CylinderGeometry(.24, .26, .03, 28), std('#5e9e4e', .8)); base.position.y = .015; base.receiveShadow = true; vol.add(base);
const lava = new THREE.Mesh(new THREE.CircleGeometry(.05, 20), std('#f1d79a', .5)); lava.rotation.x = -Math.PI / 2; lava.position.y = .335; vol.add(lava);
for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8), std('#f1d79a', .5)); const a = i * 1.7; d.position.set(Math.cos(a) * .07, .26 - i * .03, Math.sin(a) * .07); d.scale.set(.8, 1.6, .5); vol.add(d); } // drips
const label = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff6d6'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#c0392b'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText('PANCAKE-O-MATIC', 128, 43);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(.26, .065), new THREE.MeshStandardMaterial({ map: t, roughness: .8 })); m.position.set(0, .12, .16); m.rotation.x = -.42; return m; })(); vol.add(label);
const batterM = std('#f3d98f', .45);
const rnd = (() => { let s = 77; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const blobs = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.045 + rnd() * .045, 12, 8), batterM); m.castShadow = true; scene.add(m);
  const a = rnd() * Math.PI * 2, sp = .9 + rnd() * 1.6, up = 2.3 + rnd() * 1.3; blobs.push({ m, v: V(Math.cos(a) * sp * .55, up, Math.sin(a) * sp * .4 + .45), d: rnd() * .35 }); }
// blob 0 is scripted to land on Jake's cap (comedy beat): solved for its flight time
const capHit = { m: blobs[0].m, t1: .62 };
const splats = blobs.map(() => { const s = new THREE.Mesh(new THREE.CircleGeometry(.08 + rnd() * .06, 16), batterM); s.rotation.x = -Math.PI / 2; s.visible = false; scene.add(s); return s; });
const capSplat = new THREE.Mesh(new THREE.SphereGeometry(.08, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), batterM); capSplat.scale.set(1.2, .35, 1); capSplat.visible = false; jake.head.add(capSplat); capSplat.position.set(.02, .385, .03);
const pancake = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .018, 24), std('#d9a55a', .6)); pancake.castShadow = true; scene.add(pancake);
const panTop = set.pan.position.clone().add(V(0, .03, 0));
const plate = new THREE.Group(); scene.add(plate);
{ const p = new THREE.Mesh(new THREE.CylinderGeometry(.15, .11, .02, 28), std('#f7f7f2', .3)); p.castShadow = true; plate.add(p); const r = new THREE.Mesh(new THREE.TorusGeometry(.14, .008, 6, 28), std('#5f8fb3', .4)); r.rotation.x = Math.PI / 2; r.position.y = .01; plate.add(r); }
const G0 = 9.8;
function props(t) {
  // shake: from "wait" to the eruption, growing
  const sk = clamp((t - SHAKE) / (ERUPT - SHAKE)), sh = t > SHAKE && t < ERUPT + .4 ? (t < ERUPT ? sk * sk : 1 - (t - ERUPT) / .4) : 0;
  vol.rotation.set(Math.sin(t * 61) * .09 * sh, 0, Math.cos(t * 53) * .09 * sh); vol.position.x = VX + Math.sin(t * 71) * .02 * sh; vol.position.y = CH + .05 + Math.abs(Math.sin(t * 37)) * .015 * sh; vol.scale.y = 1 + (t > ERUPT && t < ERUPT + .3 ? Math.sin((t - ERUPT) / .3 * Math.PI) * .12 : 0);
  const top = V(VX, VTOP, VZ);
  blobs.forEach((b, i) => { const dt = t - ERUPT - b.d; let p = null, landed = false;
    if (i === 0) { const tgt = jake.head.localToWorld(V(.02, .4, .03)), T1 = capHit.t1, v = tgt.clone().sub(top).add(V(0, .5 * G0 * T1 * T1, 0)).divideScalar(T1);
      if (dt > 0 && dt < T1) p = top.clone().add(v.clone().multiplyScalar(dt)).add(V(0, -.5 * G0 * dt * dt, 0)); capSplat.visible = dt >= T1; b.m.visible = !!p; if (p) b.m.position.copy(p); return; }
    if (dt > 0) { p = top.clone().add(b.v.clone().multiplyScalar(dt)).add(V(0, -.5 * G0 * dt * dt, 0)); const floorY = Math.abs(p.z - VZ) < .33 && Math.abs(p.x) < 2.6 && p.z < VZ + .33 ? CH + .055 : .01;
      if (p.y < floorY && b.v.y - G0 * dt < 0) { landed = true; splats[i].position.set(p.x, floorY + .001 + i * .0002, p.z); } }
    b.m.visible = !!p && !landed && dt > 0; if (b.m.visible) b.m.position.copy(p); splats[i].visible = landed; });
  lava.scale.setScalar(t > ERUPT ? 1.5 : 1);
  // pancake: sits in the pan, flips up and lands on Nev's plate at CATCH
  const T0 = CATCH - .85, platePos = plate.position.clone().add(V(0, .02, 0));
  if (t < T0) { pancake.position.copy(panTop); pancake.rotation.set(0, 0, 0); pancake.visible = t > ERUPT + .2; }
  else if (t < CATCH) { const k = (t - T0) / (CATCH - T0), p = panTop.clone().lerp(platePos, k); p.y += Math.sin(Math.PI * k) * .75; pancake.position.copy(p); pancake.rotation.set(k * Math.PI * 2, 0, k * .6); pancake.visible = true; }
  else { pancake.position.copy(platePos); pancake.rotation.set(0, 0, 0); }
}
// ---- acting ----
const laughK = springTrack(t => [t > LAUGH && t < LAUGH + 1.5 ? Math.min(1, envelopeAt(LN.L17.env, LAUGH - LAUGH_SRC, t) * 2.4 + .25) : (t > LAUGH + 1.5 && t < LAUGH + 2.4 ? .35 : 0)], 3, .9);
const SURPRISE = s => ({ t: V(s * .36, 1.22, .3), pole: V(s, .4, -.3), f: V(s * .15, 1, .2), b: V(0, 0, -1), shape: 'open' });
const BELLY = s => ({ t: V(s * .14, .86, .34), pole: V(s * .6, .8, .7), f: V(-s, -.1, .15), b: V(0, 0, 1), shape: 'open' });
const pointVolcano = s => ({ t: V(s * .3, 1.0, .5), pole: V(s, .3, -.3), f: V(s * -.35, -.35, .9), b: V(0, 1, 0), shape: 'point' });
const holdPlate = () => ({ ...withArms(STAND(), { t: V(.12, .98, .36), pole: V(1, .1, -.4), f: V(-.2, .1, 1), b: V(0, 1, 0), shape: 'hold' }, { t: V(-.12, .98, .36), pole: V(-1, .1, -.4), f: V(.2, .1, 1), b: V(0, 1, 0), shape: 'hold' }) });
const jakeWins = [
  [L('D07').start + .4, L('D07').speechEnd + .2, () => withArms(STAND(), null, pointVolcano(-1)), .35, .35],              // "the batter goes in the top?"
  [W('D09', 'wait') - .1, ERUPT, () => ({ ...withArms(STAND(), G.cheek(1), G.cheek(-1)), lean: -.05 }), .25, .15],           // "wait... why is it shaking?"
  [ERUPT, LAUGH, () => ({ ...withArms(STAND(), SURPRISE(1), SURPRISE(-1)), lean: -.1, hipsOff: V(0, -.03, -.05) }), .12, .3],    // flinch: hands up, palms out
  [LAUGH, END, () => ({ ...withArms(STAND(), BELLY(1), BELLY(-1)), lean: .04 }), .3, .3],                                  // laughing, open hands on the belly
];
const nevWins = [
  [W('D08', 'erupts') - .2, L('D08').speechEnd + .3, () => ({ ...withArms(STAND(), G.talkHigh(1), null), twist: .1 }), .3, .35], // erupts!
  [W('D08', 'pan') - .35, L('D08').speechEnd + .6, () => withArms(STAND(), null, pointVolcano(-1)), .3, .35],
  [ERUPT, LAUGH + .3, () => ({ ...withArms(STAND(), SURPRISE(1), SURPRISE(-1)), lean: -.1, hipsOff: V(0, -.03, -.06) }), .12, .3],
  [CATCH - 1.4, END, holdPlate, .4, .3],
];
const nA = actor(S, 'NEV', { t0: B0, t1: TL.SHAKE - .3, seed: 2, lines, moods: { D08: 'excited' }, scriptWins: nevWins, skipBeats: [] });
const jA = actor(S, 'JAKE', { t0: B0, t1: TL.SHAKE - .3, seed: 6, lines, moods: { D07: 'calm', D09: 'excited' }, scriptWins: jakeWins, skipBeats: ['D07'] });
const jakeRaw = t => { const p = jA.pose(t), Lk = laughK(t)[0]; if (Lk > .01) { p.nod = (p.nod || 0) - .07 * Lk + Math.abs(Math.sin(t * 15)) * .07 * Lk; p.lean = (p.lean || 0) + .05 * Lk; } return p; };
window.fid = [nA.fid, jA.fid].map(l => l.map(x => [+x[0].toFixed(1), +x[1].toFixed(1), x[5]]));
const nevRaw = t => { const p = nA.pose(t), Lk = laughK(t)[0]; if (Lk > .01 && t < CATCH - 1.2) p.nod = (p.nod || 0) + Math.abs(Math.sin(t * 13 + 1)) * .05 * Lk; return p; };
const jakePose = smoothPose(jake, jakeRaw), nevPose = smoothPose(nev, nevRaw);
const nevExpr = [[0, EXPR.happy], [L('D07').start, EXPR.smug], [L('D08').start, EXPR.happy], [W('D09', 'wait'), EXPR.worried], [ERUPT, EXPR.shock], [LAUGH + .3, EXPR.happy], [CATCH - 1.2, EXPR.shock], [CATCH + .2, EXPR.smug]];
const jakeExpr = [[0, EXPR.neutral], [L('D07').start, EXPR.think], [L('D08').start + .5, EXPR.neutral], [L('D09').start, EXPR.happy], [W('D09', 'wait'), EXPR.worried], [ERUPT, EXPR.shock], [LAUGH, EXPR.happy]];
// ---- shot program ----
const VOLC = V(VX, VTOP - .1, VZ);
const SH = [[B0, L('D07').start + .9, 'WIDE'], [L('D07').start + .9, L('D08').start, 'TWO'], [L('D08').start, L('D09').start, 'MED_NEV'], [L('D09').start, SHAKE + .25, 'CU_JAKE'],
  [SHAKE + .25, ERUPT - .15, 'INSERT'], [ERUPT - .15, LAUGH + .9, 'TWO_WIDE'], [LAUGH + .9, CATCH - 1.3, 'REACT_JAKE'], [CATCH - 1.3, CATCH + 1.3, 'TWO_CATCH'], [CATCH + 1.3, END + .1, 'END_WIDE']];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
const camRaw = t => { const [a, b, name] = shotAt(t), k = ease((t - a) / (b - a)), o = { side: 1 }, push = (type, A, B, amt, extra = {}) => blendShot(shot(type, A, B, { ...o, ...extra }), shot(type, A, B, { ...o, ...extra, push: amt }), k);
  switch (name) {
    case 'WIDE': return { pos: V(2.75, 1.85, 2.75).lerp(V(2.1, 1.6, 2.15), k), tgt: V(-.2, 1.15, -1.6).lerp(V(.25, 1.12, -1.5), k), fov: 40 };
    case 'TWO': return push('two', jake, nev, .3, { height: .12 });
    case 'MED_NEV': return push('medium', nev, jake, .25);
    case 'CU_JAKE': return push('closeup', jake, nev, .15);
    case 'INSERT': return { pos: VOLC.clone().add(V(-.05, .24, .95 - .2 * k)), tgt: VOLC.clone().add(V(0, -.05, 0)), fov: 38 - 6 * k };   // between the two boys, whole volcano in frame, slow push-in   // whole volcano in frame, slow push-in
    case 'TWO_WIDE': return push('two', jake, nev, .25, { push: -.7, height: .35 });
    case 'REACT_JAKE': return push('reaction', jake, nev, .15);
    case 'TWO_CATCH': return push('two', jake, nev, .35, { push: -.2, height: .15 });
    default: return { pos: V(.6, 1.75, 2.6).lerp(V(.9, 2.0, 3.3), k), tgt: V(.3, 1.05, -1.5), fov: 36 }; } };
// HEAD LOOK — pure + spring-smoothed (no snapping); cheat toward a fixed audience point, never the per-frame camera
const AUD = V(.3, 1.5, 4.2), HN = NP.clone().add(V(0, 1.55, 0)), HJ = JP.clone().add(V(0, 1.55, 0)), PLATE = V(NP.x - .25, 1.0, NP.z + .3);
const lookVolAt = t => (t > L('D07').start + .3 && t < L('D07').speechEnd) || (t > SHAKE - .2 && t < ERUPT + .5);
const nevVolAt = t => (t > W('D08', 'pan') - .3 && t < L('D08').speechEnd + .3) || (t > SHAKE && t < ERUPT + .5) ? VOLC : t > CATCH - 1.1 && t < CATCH + .4 ? panTop.clone().lerp(PLATE, clamp((t - CATCH + .85) / .85)) : null;
const lookN = smoothVec(t => { const v = nevVolAt(t); return v ? v.clone().lerp(AUD, .42) : HJ.clone().lerp(AUD, .28); }, 1.8, .9);
const lookJ = smoothVec(t => lookVolAt(t) ? VOLC.clone().lerp(AUD, .42) : HN.clone().lerp(AUD, .28), 1.8, .9);
window.checks = [];
window.frame = (t, q) => {
  const lookVol = lookVolAt(t), nevLookVol = nevVolAt(t);
  applyPose(nev, nevPose(t), { pos: NP, yaw: NY, look: lookN(t) });
  applyPose(jake, jakePose(t), { pos: JP, yaw: JY, look: lookJ(t) });
  // plate follows Nev's hands
  const hl = nev.B.handL.getWorldPosition(V(0, 0, 0)), hr = nev.B.handR.getWorldPosition(V(0, 0, 0)); plate.position.copy(hl.lerp(hr, .5)).add(V(0, .05, 0)); plate.visible = t > CATCH - 1.3;
  props(t);
  const [, , name] = shotAt(t), c0 = camRaw(t), cam = c0; S.lookShot(cam);
  const Lk = laughK(t)[0], sn = nA.sac(t), gn = nev.gazeAt(nevLookVol || jake.headCenter()), sj = jA.sac(t), gj = jake.gazeAt(lookVol ? VOLC : nev.headCenter());
  let nm = nA.lip(t); if (t > ERUPT && t < LAUGH + .3) nm = { w: .75, h: .45, round: .9, teeth: 0 }; else if (Lk > .05 && t < CATCH - 1.2) nm = { w: 1.05, h: (.18 + Math.abs(Math.sin(t * 13 + 1)) * .35) * Lk, round: 0, teeth: .6 };
  nev.setFace({ expr: browUp(exprTrack(nevExpr, t), nA.brow(t)), mouth: nm, blink: nA.blink(t, jA.ends), gaze: [gn[0] + sn[0] * .35, gn[1] + sn[1] * .35] });
  let jm = jA.lip(t); if (t > ERUPT && t < LAUGH) jm = { w: .75, h: .5, round: .9, teeth: 0 }; if (Lk > .02 && t >= LAUGH) jm = { ...jm, w: 1.05, h: Math.max(jm.h, (.35 + Math.abs(Math.sin(t * 15)) * .5) * Lk), round: 0, teeth: .6 };
  jake.setFace({ expr: browUp(exprTrack(jakeExpr, t), jA.brow(t)), mouth: jm, blink: jA.blink(t, nA.ends), gaze: [gj[0] + sj[0] * .35, gj[1] + sj[1] * .35] });
  if (name !== 'INSERT') { const subj = name.includes('JAKE') ? [jake, nev] : [nev, jake]; window.checks.push({ t: +t.toFixed(2), shot: name, ...frameCheck(camera, ...subj) }); }
  return S.render(q); };
window.shot = v => window.frame(+v); window.rigs = { nev, jake }; window.mouthAt = t => [nA.lip(t).h, jA.lip(t).h]; window.ready = true;
window.checkAll = () => JSON.stringify(SH.filter(s => s[2] !== 'INSERT').map(([a, b, n]) => { window.frame(a + (b - a) * .15, .2); const c1 = window.checks.at(-1); window.frame(a + (b - a) * .85, .2); const c2 = window.checks.at(-1); return [n, c1, c2]; }));
