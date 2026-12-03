// Ep4 scene 3 — CAFETERIA, next day. Ty spreads the rumour that Nev moved away; Jake doesn't buy it; Rex plays sad.
// The whole lunchroom starts whispering (seated extras turn to each other / toward Jake as the rumour spreads).
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, faceDot, auditLines, clearView } from './ep.js';
import { STAND, G, withArms, ease } from '../anim.js';
import { shot, blendShot, frameCheck } from '../camera.js';
import { LOCATIONS } from '../locations.js';
const D = await loadScene(3), { L, W, TL } = D;
const AISLE = V(-.6, 0, .3), JP = V(.7, 0, .35), JY = -Math.PI / 2 + .45, TP = V(-.9, 0, .4), TY = Math.PI / 2 - .45, RP = V(-2.0, 0, 1.0), RY = Math.PI / 2 - .2;
const AUD = V(-.2, 1.5, 4.4), head = p => p.clone().add(V(0, 1.55, 0));
// crowd: the lunch preset, but seated students eat/talk, and from the moment the rumour lands they whisper and look at Jake
const SP = 'sit-eat sit-talk sit-eat sit-laugh sit-talk sit-eat'.split(' ');
const S0 = { seats: null };
const base = LOCATIONS.cafeteria; let seats = [];
const S = setupScene({ loc: 'cafeteria', cast: ['ty', 'rex', 'jake'], crowd: [], crowdSeed: 31 });
const set = S.set; seats = set.seats.filter((s, i) => (i * 7) % 10 < 7 && [TP, JP, RP].every(h => Math.hypot(s.pos.x - h.x, s.pos.z - h.z) > 1.3));   // keep the seats right next to the heroes empty (no giant foreground heads)
const rumour = W(14, 'moved');
const layout = [...seats.map((s, i) => ({ kind: 'spot', pos: s.pos, yaw: s.yaw, act: t => t > rumour + .6 + (i % 7) * .35 ? (i % 3 ? 'sit-whisper' : 'sit-talk') : SP[i % SP.length],
    look: t => t > rumour + 1.5 + (i % 5) * .3 ? head(JP) : null })), ...[0, 1, 2, 3].map(i => ({ kind: 'spot', pos: V(-3.5 + i * .75, 0, -2.6), yaw: Math.PI, act: i % 2 ? 'phone' : 'idle' })),
  { kind: 'walker', from: V(-6, 0, 4.4), to: V(5, 0, 4.4) }];
const { makeCrowd } = await import('../crowd.js'); const crowd = makeCrowd(S.scene, layout, { seed: 31 });
const { cast: C } = S, camera = S.st.camera;
const A = {
  ty: actor(D, 'TY', { seed: 8, t0: 0, t1: TL.dur, energy: 1.2, moods: { 14: 'excited', 16: 'excited' } }),
  jake: actor(D, 'JAKE', { seed: 5, t0: 0, t1: TL.dur, moods: { 15: 'excited', 18: 'calm' }, skipBeats: [18],
    scriptWins: [[W(15, 'what') - .2, W(15, 'what') + .9, () => withArms(STAND(), G.shrug(1), G.shrug(-1)), .25, .35], [L(18).start - .2, L(18).speechEnd + .4, () => withArms(STAND(), G.cross(1), G.cross(-1)), .35, .35],
      [L(19).speechEnd + .4, TL.dur + 1, () => withArms(STAND(), G.chin(1), null), .6, .1]] }),
  rex: actor(D, 'REX', { seed: 3, t0: 0, t1: TL.dur, energy: .7, skipBeats: [17],
    scriptWins: [[L(17).start - .3, L(17).speechEnd + .2, () => ({ ...withArms(STAND(), G.head(1), null), tilt: -.1 }), .35, .4], [L(19).start - .2, TL.dur + 1, () => withArms(STAND(), G.pocket(1), G.pocket(-1)), .4, .1]] }),
};
const lookT = lookTrack(t => t > L(17).start && t < L(17).speechEnd ? head(RP) : head(JP).lerp(AUD, .25));
const lookJ = lookTrack(t => t > L(17).start - .2 && t < L(19).speechEnd + .3 ? head(RP).lerp(AUD, .2) : t > L(19).speechEnd + .5 ? V(-3, 1.2, 2.4) : head(TP).lerp(AUD, .25));
const lookR = lookTrack(t => head(JP).lerp(AUD, .3));
const E = { ty: [[0, EXPR.happy], [L(15).start + .5, EXPR.smug]], jake: [[0, EXPR.happy], [W(14, 'moved'), EXPR.shock], [L(15).start + .8, EXPR.angry], [L(17).start + .5, EXPR.think], [L(18).start, EXPR.smug], [L(19).speechEnd + .3, EXPR.worried]],
  rex: [[0, EXPR.smug], [L(17).start, EXPR.sad], [L(17).speechEnd - .4, EXPR.smug], [L(19).start, EXPR.smug]] };
const Pd = (p, t, f) => ({ pos: p, tgt: t, fov: f }), push = (a, b, k) => blendShot(a, b, ease(k));
const SH = [
  [0, 2.4, 'est', k => push(Pd(V(5.6, 2.9, 4.4), V(-.6, .9, -.4), 46), Pd(V(5.0, 2.6, 3.8), V(-.6, 1.0, -.2), 44), k)],
  [2.4, L(15).start, 'two', k => push(shot('two', C.ty, C.jake, { side: 1 }), shot('two', C.ty, C.jake, { side: 1, push: .3 }), k)],
  [L(15).start, L(16).start, 'cuJ', k => push(shot('closeup', C.jake, C.ty, { side: 1, push: -2.20 }), shot('closeup', C.jake, C.ty, { side: 1, push: -2.08 }), k)],
  [L(16).start, L(17).start, 'cuT', k => push(shot('closeup', C.ty, C.jake, { side: 1, push: -2.20 }), shot('closeup', C.ty, C.jake, { side: 1, push: -2.08 }), k)],
  [L(17).start, L(18).start, 'rexMed', k => push(shot('medium', C.rex, C.jake, { side: 1 }), shot('medium', C.rex, C.jake, { side: 1, push: .2 }), k)],
  [L(18).start, L(19).start, 'jakeOts', k => push(shot('closeup', C.jake, C.rex, { side: 1, push: -2.20 }), shot('closeup', C.jake, C.rex, { side: 1, push: -2.08 }), k)],
  [L(19).start, L(19).speechEnd + .4, 'rexCu', k => push(shot('closeup', C.rex, C.jake, { side: 1, push: -2.20 }), shot('closeup', C.rex, C.jake, { side: 1, push: -2.08 }), k)],
  [L(19).speechEnd + .4, TL.dur + 1, 'whisper', k => push(Pd(V(.6, 2.2, 3.4), V(-.4, 1.0, .2), 44), Pd(V(1.6, 2.9, 4.4), V(-.4, .9, .2), 50), k)],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.checks = [];
clearView(S, [S.crowd, crowd]);
window.frame = (t, q) => {
  perform(C.ty, A.ty, t, { pos: TP, yaw: TY, look: lookT(t), gaze: lookT(t), expr: exprTrack(E.ty, t) });
  perform(C.jake, A.jake, t, { pos: JP, yaw: JY, look: lookJ(t), gaze: lookJ(t), expr: exprTrack(E.jake, t) });
  perform(C.rex, A.rex, t, { pos: RP, yaw: RY, look: lookR(t), gaze: lookR(t), expr: exprTrack(E.rex, t) });
  crowd.update(t, { heroes: [TP, JP, RP] });
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov);
  const subj = { two: [C.ty, C.jake], cuJ: [C.jake, C.ty], cuT: [C.ty, C.jake], rexMed: [C.rex, C.jake], jakeOts: [C.jake, C.rex], rexCu: [C.rex, C.jake] }[name];
  if (subj) window.checks.push({ t: +t.toFixed(2), shot: name, ...frameCheck(camera, subj[0], subj[1]), fd: faceDot(subj[0], camera) });
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true;
window.checkAll = () => JSON.stringify(SH.map(([a, b, n]) => { window.frame(a + (b - a) * .5, .2); return [n, +a.toFixed(1), window.checks.at(-1)]; }));
window.__C = C; window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame)); window.DUR = TL.dur;
