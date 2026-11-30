// Ep4 scene 7 — SCIENCE FAIR, on the field. Dr. Lane announces Rex as the winner; Jake calls for a demo; the Judge presses play on
// the Echo Box and Rex's own recorded voice comes out. Nev steps out of the crowd. The prize goes to Nev; the crowd cheers.
// Staging: the stage faces +z; the audience stands in front of it (rows from z+3.6) facing -z. Shots from the stage side (open -z)
// see the audience's faces; shots from behind the crowd (open +z) see the stage.
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, faceDot, auditLines, clearView } from './ep.js';
import { STAND, G, withArms, walkPose, makeWalk, turnSteps, lerpPose, smooth, ease } from '../anim.js';
import { shot, blendShot, frameCheck } from '../camera.js';
import { echoBox, awardStage } from '../props.js';
import { lightOutdoorDay } from '../env_schoolyard.js';
import { makeCrowd } from '../crowd.js';
import * as THREE from 'three';
const D = await loadScene('7'), { L, W, TL } = D;
const S = setupScene({ loc: 'schoolyard', cast: ['rex', 'judge', 'nev', 'jake', 'teacher'], crowd: null, focus: V(37, 0, 11) }); const { cast: C, scene } = S, camera = S.st.camera;
const Z = S.set.zones.bleachers.clone().add(V(0, 0, -7)); const stage = awardStage(scene, Z, { yaw: 0 });
lightOutdoorDay(S.st, scene, Z.clone().add(V(0, 0, 4)), { size: 15 });
const box = echoBox(); box.position.copy(stage.boxSpot); box.rotation.y = -.3; scene.add(box);
const SY = .6, ST = (x, z) => V(Z.x + x, SY, Z.z + z), CR = (x, z) => V(Z.x + x, 0, Z.z + z);
const NEV0 = CR(-3.0, 3.0), JK = CR(-4.2, 3.3), PK = CR(2.6, 3.1), NEV1 = CR(-1.9, 1.9);
const RX = ST(-.45, .55), JD0 = ST(-1.7, .15), JD1 = ST(1.15, .45);
// ---- audience ----
const aud = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) { const x = -5.6 + i * 1.12 + (r % 2) * .55 + Math.sin(r * 7 + i * 3) * .15, z = 3.7 + r * 1.15 + Math.cos(i * 5 + r) * .15; if ([NEV0, JK, PK].some(h => Math.hypot(Z.x + x - h.x, Z.z + z - h.z) < 1.25) || Math.hypot(Z.x + x - NEV1.x, Z.z + z - NEV1.z) < 1.5) continue; aud.push([x, z, r * 10 + i]); }
const tClap1 = L(38).speechEnd + .2, tClap2 = L(47).speechEnd + .1;
const layout = aud.map(([x, z, k]) => ({ kind: 'spot', pos: CR(x, z), yaw: Math.PI + Math.sin(k) * .12, look: V(Z.x, 1.8, Z.z + .5),
  act: t => (t > tClap2 + (k % 7) * .08) ? (k % 3 ? 'cheer' : 'clap') : (t > tClap1 && t < tClap1 + 2.4) ? 'clap' : (t > L(43).start && t < L(44).start + .5 && k % 4 === 0) ? 'sit-whisper' : 'idle' }));
const crowd = makeCrowd(scene, layout.map(l => ({ ...l, act: t => { const a = l.act(t); return a === 'sit-whisper' ? 'whisper' : a; } })), { seed: 71 });
// ---- walks ----
const nWalk = makeWalk(NEV0, NEV1, L(44).start - 2.3, L(44).start - .3, { stride: .44 }), nWY = Math.atan2(NEV1.x - NEV0.x, NEV1.z - NEV0.z);
const jWalk = makeWalk(JD0, JD1, L(41).speechEnd + .2, L(42).start - .1, { stride: .42 }), jWY = Math.PI / 2;
const nevPose = t => { const t0 = L(44).start - 2.3, t1 = L(44).start - .3; if (t >= t0 && t < t1 + .3) { const w = nWalk(t); let p = w.k > 0 && w.k < 1 ? walkPose(STAND(), w.ph, { stride: w.stride }) : STAND(); const b = smooth((t - (t1 - .1)) / .25); if (b > 0) p = { ...lerpPose(p, STAND(), b), legs: p.legs }; return p; } return A.nev.pose(t); };
const nevPos = t => t < L(44).start - 2.3 ? NEV0 : t < L(44).start - .3 ? nWalk(t).pos : NEV1;
const nevYaw = t => { const t0 = L(44).start - 2.3; return t < t0 ? Math.PI - .15 : t < L(44).start - .3 ? nWY + (0) : Math.PI - .35; };
const judgePose = t => { const t0 = L(41).speechEnd + .2, t1 = L(42).start - .1; if (t >= t0 && t < t1 + .3) { const w = jWalk(t); let p = w.k > 0 && w.k < 1 ? walkPose(STAND(), w.ph, { stride: w.stride }) : STAND(); const b = smooth((t - (t1 - .1)) / .25); if (b > 0) p = { ...lerpPose(p, STAND(), b), legs: p.legs }; return p; } return A.judge.pose(t); };
const judgePos = t => t < L(41).speechEnd + .2 ? JD0 : t < L(42).start - .1 ? jWalk(t).pos : JD1;
const judgeYaw = t => t < L(41).speechEnd + .2 ? .12 : t < L(42).start - .1 ? jWY : smooth((t - (L(42).start - .1)) / .4) * -.5 + jWY * (1 - smooth((t - (L(42).start - .1)) / .4));
// ---- performances ----
const A = {
  judge: actor(D, 'LANE', { seed: 13, t0: 0, t1: TL.dur, moods: { 38: 'excited', 42: 'calm', 47: 'calm' }, scriptWins: [[L(42).start - .1, L(42).speechEnd + .6, () => withArms(STAND(), null, { t: V(-.3, 1.0, .5), pole: V(-1, .3, -.2), f: V(.5, -.2, 1), b: V(0, 1, 0), shape: 'point' }), .25, .4]] }),
  rex: actor(D, 'REX', { seed: 3, t0: 0, t1: TL.dur, moods: { 39: 'calm', 46: 'unsure' }, skipBeats: [41, 46], scriptWins: [[L(38).speechEnd, L(38).speechEnd + 2.5, () => withArms(STAND(), G.hold(1), G.hold(-1)), .3, .5], [L(41).start - .1, L(41).speechEnd + .3, () => withArms(STAND(), G.shrug(1), G.shrug(-1)), .2, .4],
    [L(43).start + 1, L(43).speechEnd + 3, () => ({ ...withArms(STAND(), G.head(1), G.head(-1)), lean: -.1 }), .4, .3], [L(46).start - .1, L(46).speechEnd + .5, () => withArms(STAND(), G.shrug(1), G.shrug(-1)), .2, .4]] }),
  nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur, skipBeats: [44], scriptWins: [[L(44).start - .2, L(44).speechEnd + .4, () => withArms(STAND(), G.talkLow(1), G.talkLow(-1)), .3, .4], [tClap2, TL.dur + 1, () => withArms(STAND(), G.talkHigh(1), null), .4, .1]] }),
  jake: actor(D, 'JAKE', { seed: 5, t0: 0, t1: TL.dur, skipBeats: [40], scriptWins: [[L(40).start - .1, L(40).speechEnd + .2, () => withArms(STAND(), null, G.wave(-1)), .2, .35], [L(43).start + 1, L(44).start, () => withArms(STAND(), G.cross(1), G.cross(-1)), .3, .3], [tClap2, TL.dur + 1, () => withArms(STAND(), G.talkHigh(1), G.talkHigh(-1)), .3, .1]] }),
  park: actor(D, 'PARK', { seed: 7, t0: 0, t1: TL.dur, energy: .8, scriptWins: [[tClap2, TL.dur + 1, () => withArms(STAND(), G.hold(1), G.hold(-1)), .4, .1]] }),
};
const l42 = L(42).start, l44 = L(44).start;
const REXP = RX, TR = V(Z.x, 1.6, Z.z + 1.0);
const look = (fn) => lookTrack(fn);
const AUD = V(Z.x - 1, 1.6, Z.z + 9);
const lookRex = look(t => t > L(41).start && t < L(44).start ? V(Z.x + 1.2, 1.2, Z.z + .6).lerp(AUD, .7) : t > L(44).start - .3 ? V(NEV1.x, 1.5, NEV1.z).lerp(AUD, .55) : AUD.clone().lerp(V(Z.x, 1.8, Z.z + 5), .5));
const lookJudge = look(t => t > L(42).start - .5 && t < L(43).start + .5 ? V(Z.x + 1.5, 1.5, Z.z - .3).lerp(AUD, .3) : t > L(44).start - .3 ? V(NEV1.x, 1.5, NEV1.z).lerp(AUD, .1) : V(Z.x, 1.6, Z.z + 6));
const lookNev = look(t => t > l44 - 2.4 && t < l44 + 4 ? V(NEV1.x + .5, 1.7, Z.z + .6) : V(NEV0.x + .6, 1.7, Z.z + .5));      // aimed at the stage point straight ahead (face stays readable from the stage side)
const lookJake = look(t => t > l42 ? V(JK.x + .9, 1.5, Z.z + .6) : V(JK.x + .7, 1.7, Z.z + .5));
const lookPark = look(t => t > l44 - .3 ? V(NEV1.x, 1.5, NEV1.z).lerp(V(PK.x - .7, 1.6, Z.z + .6), .5) : V(PK.x - .6, 1.7, Z.z + .5));
const E = { rex: [[0, EXPR.smug], [L(39).start, EXPR.happy], [L(40).start, EXPR.neutral], [L(41).start, EXPR.fear], [L(43).start, EXPR.shock], [L(46).start, EXPR.worried]],
  judge: [[0, EXPR.happy], [L(42).start, EXPR.neutral], [L(43).speechEnd + 1.5, EXPR.shock], [L(47).start, EXPR.neutral], [L(47).start + 3.5, EXPR.happy]],
  nev: [[0, EXPR.neutral], [L(43).start, EXPR.think], [L(44).start - .6, EXPR.smug], [L(47).start + 3.6, EXPR.happy]], jake: [[0, EXPR.smug], [L(40).start, EXPR.happy], [L(43).start, EXPR.smug], [tClap2, EXPR.happy]], park: [[0, EXPR.neutral], [L(44).start, EXPR.shock], [L(45).start, EXPR.worried], [tClap2, EXPR.happy]] };
// echo-box sound rings while the recording plays
const rings = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.TorusGeometry(.1, .006, 6, 36), new THREE.MeshBasicMaterial({ color: '#7fd0ff', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = Math.PI / 2; scene.add(m); return m; });
const BX = stage.boxSpot.clone().add(V(0, .16, 0));
const Pd = (p, t, f) => ({ pos: p, tgt: t, fov: f }), push = (a, b, k) => blendShot(a, b, ease(k));
const FR = { open: V(0, 0, -1) };   // shots from the stage side
const hd = r => r.headCenter();
const l38 = L(38).start, l39 = L(39).start, l40 = L(40).start, l41 = L(41).start, l43 = L(43).start, l45 = L(45).start, l46 = L(46).start, l47 = L(47).start;
const SH = [
  [0, l38 - .1, 'est', k => push(Pd(V(Z.x - 4.5, 2.6, Z.z + 11.5), V(Z.x, 1.9, Z.z), 44), Pd(V(Z.x - 3.2, 2.4, Z.z + 10.2), V(Z.x, 1.9, Z.z), 42), k)],
  [l38 - .1, l38 + 3.6, 'judgeMed', k => push(Pd(V(Z.x - 2.6, 3.0, Z.z + 5.0), hd(C.judge).add(V(0, -.3, 0)), 30), Pd(V(Z.x - 2.2, 2.85, Z.z + 4.3), hd(C.judge).add(V(0, -.25, 0)), 27), k)],
  [l38 + 3.6, l39 + .2, 'stageWide', k => push(Pd(V(Z.x - 1.6, 2.1, Z.z + 3.5), V(Z.x - 1.0, 1.7, Z.z + .3), 36), Pd(V(Z.x - 1.2, 2.0, Z.z + 3.1), V(Z.x - 1.0, 1.7, Z.z + .3), 34), k)],
  [l39 + .2, l39 + 2.6, 'rexCu', k => push(shot('closeup', C.rex, C.judge, { side: 1, push: -1.5 }), shot('closeup', C.rex, C.judge, { side: 1, push: -1.3 }), k)],
  [l39 + 2.6, l40, 'rexMed', k => push(shot('medium', C.rex, C.judge, { side: 1 }), shot('medium', C.rex, C.judge, { side: 1, push: .25 }), k)],
  [l40, l41, 'jakeCu', k => push(shot('closeup', C.jake, C.nev, { side: 1, push: -1.2, ...FR }), shot('closeup', C.jake, C.nev, { side: 1, push: -1.0, ...FR }), k)],
  [l41, l41 + 2.0, 'rexNerv', k => push(Pd(V(Z.x - 1.3, 2.0, Z.z + 3.0), hd(C.rex).lerp(hd(C.judge), .5).add(V(0, -.12, 0)), 42), Pd(V(Z.x - 1.1, 1.95, Z.z + 2.6), hd(C.rex).lerp(hd(C.judge), .5).add(V(0, -.1, 0)), 38), k)],
  [l41 + 2.0, l43, 'judgeBox', k => push(Pd(V(Z.x + 3.6, 2.5, Z.z + 2.8), BX.clone().add(V(-.4, .1, 0)), 34), Pd(V(Z.x + 3.2, 2.4, Z.z + 2.4), BX.clone().add(V(-.3, .1, 0)), 30), k)],
  [l43, l43 + 2.4, 'boxClose', k => push(Pd(BX.clone().add(V(.35, .1, 1.1)), BX.clone().add(V(0, 0, 0)), 30), Pd(BX.clone().add(V(.25, .08, .8)), BX.clone().add(V(0, 0, 0)), 26), k)],
  [l43 + 2.4, l44 - .8, 'rexPanic', k => push(shot('closeup', C.rex, C.judge, { side: 1, push: -.9 }), shot('closeup', C.rex, C.judge, { side: 1, push: -.7 }), k)],
  [l44 - .8, l44 + .1, 'crowdFaces', k => push(Pd(V(Z.x + 1.5, 1.8, Z.z + 1.2), V(Z.x - 1.5, 1.4, Z.z + 5.5), 42), Pd(V(Z.x + 1.0, 1.8, Z.z + 1.0), V(Z.x - 1.5, 1.4, Z.z + 5.5), 40), k)],
  [l44 + .1, l45, 'nevCu', k => push(shot('closeup', C.nev, C.rex, { side: 1, ...FR }), shot('closeup', C.nev, C.rex, { side: 1, push: .12, ...FR }), k)],
  [l45, l46, 'parkCu', k => push(shot('closeup', C.teacher, C.nev, { side: 1, ...FR }), shot('closeup', C.teacher, C.nev, { side: 1, push: .1, ...FR }), k)],
  [l46, l47, 'rexOops', k => push(shot('closeup', C.rex, C.judge, { side: 1, push: -.9 }), shot('closeup', C.rex, C.judge, { side: 1, push: -.7 }), k)],
  [l47, L(47).speechEnd + .7, 'judgeVerdict', k => push(shot('medium', C.judge, C.rex, { side: 1, height: .25 }), shot('medium', C.judge, C.rex, { side: 1, push: .2, height: .25 }), k)],
  [L(47).speechEnd + .7, TL.dur + 1, 'cheer', k => push(Pd(V(Z.x - 5.5, 2.4, Z.z + 10), V(Z.x - .5, 1.7, Z.z + 1), 46), Pd(V(Z.x - 6.5, 3.4, Z.z + 12.5), V(Z.x - .5, 1.7, Z.z + 1), 50), k)],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.checks = [];
clearView(S, [S.crowd, crowd]);
window.frame = (t, q) => {
  perform(C.judge, A.judge, t, { pos: judgePos(t), yaw: judgeYaw(t), look: lookJudge(t), gaze: lookJudge(t), expr: exprTrack(E.judge, t), poseFn: judgePose });
  perform(C.rex, A.rex, t, { pos: RX, yaw: .05, look: lookRex(t), gaze: lookRex(t), expr: exprTrack(E.rex, t) });
  perform(C.nev, A.nev, t, { pos: nevPos(t), yaw: nevYaw(t), look: lookNev(t), gaze: lookNev(t), expr: exprTrack(E.nev, t), poseFn: nevPose });
  perform(C.jake, A.jake, t, { pos: JK, yaw: Math.PI - .1, look: lookJake(t), gaze: lookJake(t), expr: exprTrack(E.jake, t) });
  perform(C.teacher, A.park, t, { pos: PK, yaw: Math.PI + .1, look: lookPark(t), gaze: lookPark(t), expr: exprTrack(E.park, t) });
  crowd.update(t, { heroes: [] });
  box.setLed(t > l43 - .4 && t < l43 + 5);
  rings.forEach((r, i) => { const u = ((t - l43 - i * .55) / 1.6); const on = t > l43 && t < l43 + 4.6 && u > 0; const k = on ? u % 1 : 0; r.visible = on; r.position.copy(BX); r.scale.setScalar(1 + k * 5); r.material.opacity = on ? .5 * (1 - k) : 0; });
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov);
  const subj = { rexCu: [C.rex, C.judge], rexMed: [C.rex, C.judge], jakeCu: [C.jake, C.nev], rexNerv: [C.rex, C.judge], rexPanic: [C.rex, C.judge], nevCu: [C.nev, C.rex], parkCu: [C.teacher, C.nev], rexOops: [C.rex, C.judge], judgeVerdict: [C.judge, C.rex] }[name];
  if (subj) window.checks.push({ t: +t.toFixed(2), shot: name, ...frameCheck(camera, subj[0], subj[1]), fd: faceDot(subj[0], camera) });
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true;
window.checkAll = () => JSON.stringify(SH.map(([a, b, n]) => { window.frame(a + (b - a) * .5, .2); return [n, +a.toFixed(1), window.checks.at(-1)]; }));
window.__C = C; window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame)); window.DUR = TL.dur; window.info = () => JSON.stringify({ fwd: (() => { const q = new THREE.Quaternion(); C.nev.head.getWorldQuaternion(q); const h = new THREE.Vector3(0, 0, 1).applyQuaternion(q); C.nev.root.getWorldQuaternion(q); const b = new THREE.Vector3(0, 0, 1).applyQuaternion(q); return { head: h.toArray(), body: b.toArray() }; })(), nev: [C.nev.root.position.toArray(), C.nev.root.rotation.y], head: C.nev.headCenter().toArray(), rex: C.rex.headCenter().toArray(), cam: [camera.position.toArray(), S.st.camera.getWorldDirection(new THREE.Vector3()).toArray()] });
