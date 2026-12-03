// Ep4 scene 2 — CLASSROOM, afternoon. Mr. Park explains how sound is recorded; Nev shows Jake the Echo Box; Rex watches.
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, faceDot, auditLines, clearView } from './ep.js';
import { STAND, G, withArms, smooth, ease } from '../anim.js';
import { shot, blendShot, frameCheck } from '../camera.js';
import { echoBox } from '../props.js';
import { LOCATIONS } from '../locations.js';
const D = await loadScene(2), { L, W, TL } = D;
// staging: class seated (minus the desk where the Echo Box stands), Mr. Park at the board, Nev + Jake at the front-left desk, Rex at the side
const seats = [[-3.3, .6], [-3.3, 1.85], [-2.15, 1.85], [2.15, 1.85], [-3.3, 3.1], [-2.15, 3.1], [2.15, 3.1], [3.3, 3.1]].map(([x, z]) => ({ kind: 'spot', pos: V(x, 0, z + .5), yaw: Math.PI, act: 'sit' }));
const S = setupScene({ loc: 'classroom', cast: ['teacher', 'nev', 'jake', 'rex'], crowd: seats, crowdSeed: 21 }); const { cast: C, scene } = S, camera = S.st.camera;
const BOX = V(-2.15, .78, .55), box = echoBox(); box.position.copy(BOX); box.rotation.y = .5; scene.add(box);
const PP = V(-.9, 0, -2.35), PY = .1, NP = V(-1.45, 0, .25), NY = Math.PI / 2 - .45, JP = V(.05, 0, .3), JY = -Math.PI / 2 + .45, RP = V(4.2, 0, 1.0), RY = -1.75;
const AUD = V(.3, 1.5, 4.2), head = p => p.clone().add(V(0, 1.55, 0));
// ---- performances ----
const presentBox = () => withArms(STAND(), { t: V(.34, .95, .42), pole: V(1, .3, -.2), f: V(.5, -.2, 1), b: V(0, 1, 0), shape: 'open' }, null);
const waveOver = t => withArms(STAND(), { t: V(.36 + Math.sin(t * 9) * .06, 1.02, .45), pole: V(1, .3, -.2), f: V(.3, -.6, .8), b: V(0, 1, 0), shape: 'open' }, null);
const A = {
  park: actor(D, 'PARK', { seed: 7, moods: { 3: 'excited', 10: 'calm' } }),
  nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur, moods: { 4: 'calm', 6: 'excited' }, skipBeats: [6],
    scriptWins: [[L(4).start - .3, L(4).speechEnd + .3, presentBox, .4, .4], [W(6, 'moves') - .3, W(6, 'moves') + 1.6, waveOver, .3, .4], [W(6, 'like') - .2, L(6).speechEnd + .2, () => withArms(STAND(), G.talkLow(1), G.talkLow(-1)), .3, .3],
      [L(11).start - .2, L(11).speechEnd + .3, () => ({ ...withArms(STAND(), G.chin(1), null), tilt: .08 }), .5, .5]] }),
  jake: actor(D, 'JAKE', { seed: 5, t0: 0, t1: TL.dur, moods: { 9: 'excited', 13: 'excited' }, skipBeats: [5, 13],
    scriptWins: [[L(5).start - .2, L(5).speechEnd + 1.2, () => withArms(STAND(), G.cross(1), G.cross(-1)), .4, .4], [W(9, 'genius') - .3, W(9, 'genius') + 1.2, () => withArms(STAND(), null, G.thumb(-1)), .25, .4],
      [L(13).start - .15, L(13).speechEnd + .4, () => withArms(STAND(), null, G.point(-1)), .25, .4]] }),
  rex: actor(D, 'REX', { seed: 3, t0: 0, t1: TL.dur, energy: .6, scriptWins: [[0, L(12).start - .2, () => withArms(STAND(), G.cross(1), G.cross(-1)), .1, .4], [L(12).speechEnd + .3, TL.dur + 1, () => withArms(STAND(), G.pocket(1), G.pocket(-1)), .5, .1]] }),
};
const lookN = lookTrack(t => t < L(4).start - .4 ? head(PP) : (t > L(4).start && t < L(4).speechEnd) || (t > W(6, 'moves') - .2 && t < W(6, 'like')) ? BOX : (t > L(10).start - .2 && t < L(10).speechEnd + .3) ? head(PP) : t > L(11).start && t < L(11).speechEnd ? V(1.6, 2.5, 2.6) : t > L(12).start ? head(RP) : head(JP).lerp(AUD, .28));
const lookJ = lookTrack(t => t < L(4).start - .4 ? head(PP) : (t > L(4).speechEnd && t < L(5).speechEnd) || (t > W(6, 'moves') && t < W(6, 'like')) ? BOX : (t > L(10).start - .2 && t < L(10).speechEnd + .3) ? head(PP) : t > L(12).start + .3 ? head(RP).lerp(AUD, .2) : head(NP).lerp(AUD, .28));
const lookP = lookTrack(t => t > L(4).start && t < L(10).start - .5 ? V(-1.5, 1.1, 1.5) : t > L(12).start ? head(RP) : AUD.clone().add(V(Math.sin(t * .4) * 1.5, 0, 0)));
const lookR = lookTrack(t => t > L(12).start && t < L(13).speechEnd ? head(NP).lerp(AUD, .25) : BOX.clone().add(V(0, .2, 0)));
const E = {
  nev: [[0, EXPR.neutral], [L(4).start - .3, EXPR.happy], [L(5).start + .3, EXPR.smug], [L(6).start, EXPR.happy], [L(11).start, EXPR.think], [L(11).speechEnd, EXPR.happy], [L(12).start + .4, EXPR.worried]],
  jake: [[0, EXPR.neutral], [L(5).start, EXPR.smug], [L(7).start, EXPR.think], [L(9).start, EXPR.happy], [L(12).start + .5, EXPR.angry], [L(13).speechEnd, EXPR.smug]],
  park: [[0, EXPR.happy], [L(10).start, EXPR.smug]], rex: [[0, EXPR.smug], [L(12).start, EXPR.smug], [L(13).speechEnd + .4, EXPR.happy]],
};
// ---- shots ----
const Pd = (p, t, f) => ({ pos: p, tgt: t, fov: f }), push = (a, b, k) => blendShot(a, b, ease(k));
const SH = [
  [0, 2.2, 'est', k => push(Pd(V(-4.3, 2.9, 3.7), V(-.5, 1.1, -1.6), 44), Pd(V(-4.0, 2.7, 3.3), V(-.6, 1.15, -1.7), 42), k)],
  [2.2, 7.4, 'park', k => { const h = C.teacher.headCenter(); return push(Pd(V(1.0, 1.7, .2), h.clone().add(V(0, -.22, 0)), 30), Pd(V(.85, 1.7, -.15), h.clone().add(V(0, -.2, 0)), 28), k); }],
  [7.4, 11.6, 'parkL', k => { const h = C.teacher.headCenter(); return push(Pd(V(-3.2, 1.65, .3), h.clone().add(V(0, -.3, 0)), 34), Pd(V(-3.0, 1.65, .1), h.clone().add(V(0, -.28, 0)), 32), k); }],
  [11.6, L(4).start - .2, 'boxIn', k => push(Pd(BOX.clone().add(V(.55, .32, .75)), BOX.clone().add(V(0, .1, 0)), 30), Pd(BOX.clone().add(V(.45, .27, .6)), BOX.clone().add(V(0, .1, 0)), 28), k)],
  [L(4).start - .2, L(5).start, 'two', k => push(shot('two', C.nev, C.jake, { side: 1 }), shot('two', C.nev, C.jake, { side: 1, push: .3 }), k)],
  [L(5).start, L(6).start, 'otsJ', k => { const n = C.nev.headCenter(), j = C.jake.headCenter(); return push(Pd(n.clone().add(V(-.75, .08, 1.25)), j.clone().add(V(.15, -.2, 0)), 30), Pd(n.clone().add(V(-.65, .08, 1.1)), j.clone().add(V(.15, -.18, 0)), 28), k); }],
  [L(6).start, W(6, 'moves') - .1, 'medN', k => push(shot('medium', C.nev, C.jake, { side: 1 }), shot('medium', C.nev, C.jake, { side: 1, push: .2 }), k)],
  [W(6, 'moves') - .1, W(6, 'like') + .2, 'boxWave', k => push(Pd(V(-.6, 1.55, 3.3), V(-1.7, 1.1, .4), 38), Pd(V(-.7, 1.5, 3.0), V(-1.7, 1.1, .4), 36), k)],
  [W(6, 'like') + .2, L(7).start, 'two2', k => push(shot('two', C.nev, C.jake, { side: 1, push: -.2 }), shot('two', C.nev, C.jake, { side: 1, push: .1 }), k)],
  [L(7).start, L(8).start, 'cuJ', k => push(shot('closeup', C.jake, C.nev, { side: 1, push: -2.20 }), shot('closeup', C.jake, C.nev, { side: 1, push: -2.10 }), k)],
  [L(8).start, L(9).start, 'cuN', k => push(shot('closeup', C.nev, C.jake, { side: 1, push: -2.20 }), shot('closeup', C.nev, C.jake, { side: 1, push: -2.10 }), k)],
  [L(9).start, L(10).start, 'cuJ2', k => push(shot('reaction', C.jake, C.nev, { side: 1, push: -2.20 }), shot('reaction', C.jake, C.nev, { side: 1, push: -2.10 }), k)],
  [L(10).start, L(11).start - .3, 'park2', k => { const h = C.teacher.headCenter(); return push(Pd(V(.9, 1.75, -.2), h.clone().add(V(0, -.25, 0)), 32), Pd(V(.7, 1.75, -.5), h.clone().add(V(0, -.22, 0)), 30), k); }],
  [L(11).start - .3, L(12).start - .2, 'thought', k => { const h = C.nev.headCenter(); return push(Pd(h.clone().add(V(1.55, .05, 1.75)), h.clone().add(V(0, -.02, 0)), 28), Pd(h.clone().add(V(1.3, .05, 1.5)), h.clone().add(V(0, 0, 0)), 27), k); }],
  [L(12).start - .2, L(13).start, 'rex', k => { const h = C.rex.headCenter(); return push(Pd(h.clone().add(V(-1.9, .25, .45)), h.clone().add(V(0, -.3, 0)), 36), Pd(h.clone().add(V(-1.7, .25, .4)), h.clone().add(V(0, -.28, 0)), 34), k); }],
  [L(13).start, L(13).speechEnd + .6, 'jakeBack', k => push(shot('reaction', C.jake, C.nev, { side: 1, push: -2.20 }), shot('reaction', C.jake, C.nev, { side: 1, push: -2.10 }), k)],
  [L(13).speechEnd + .6, TL.dur - 1.1, 'rexStare', k => { const h = C.rex.headCenter(); return push(Pd(h.clone().add(V(-1.7, .2, .35)), h.clone().add(V(0, -.05, 0)), 34), Pd(h.clone().add(V(-1.5, .18, .3)), h.clone().add(V(0, -.04, 0)), 32), k); }],
  [TL.dur - 1.1, TL.dur + 1, 'boxEnd', k => push(Pd(BOX.clone().add(V(.5, .25, .6)), BOX.clone().add(V(0, .1, 0)), 30), Pd(BOX.clone().add(V(.35, .2, .45)), BOX.clone().add(V(0, .1, 0)), 26), k)],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.checks = [];
clearView(S, [S.crowd]);
window.frame = (t, q) => {
  perform(C.teacher, A.park, t, { pos: PP, yaw: PY, look: lookP(t), gaze: lookP(t), expr: exprTrack(E.park, t) });
  perform(C.nev, A.nev, t, { pos: NP, yaw: NY, look: lookN(t), gaze: lookN(t), expr: exprTrack(E.nev, t) });
  perform(C.jake, A.jake, t, { pos: JP, yaw: JY, look: lookJ(t), gaze: lookJ(t), expr: exprTrack(E.jake, t) });
  perform(C.rex, A.rex, t, { pos: RP, yaw: RY, look: lookR(t), gaze: lookR(t), expr: exprTrack(E.rex, t) });
  box.setLed(t > W(6, 'wakes'));
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov);
  const subj = { otsJ: [C.jake, C.nev], cuJ: [C.jake, C.nev], cuJ2: [C.jake, C.nev], jakeBack: [C.jake, C.nev], cuN: [C.nev, C.jake], medN: [C.nev, C.jake], two: [C.nev, C.jake], two2: [C.nev, C.jake], thought: [C.nev, null], park: [C.teacher, null], park2: [C.teacher, null], rex: [C.rex, null], rexStare: [C.rex, null] }[name];
  if (subj) window.checks.push({ t: +t.toFixed(2), shot: name, ...frameCheck(camera, subj[0], subj[1]), fd: faceDot(subj[0], camera) });
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true;
window.checkAll = () => JSON.stringify(SH.map(([a, b, n]) => { window.frame(a + (b - a) * .5, .2); return [n, +a.toFixed(1), window.checks.at(-1)]; }));
window.__C = C; window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame)); window.DUR = TL.dur;
