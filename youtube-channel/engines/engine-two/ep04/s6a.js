// Ep4 scene 6a — SCHOOLYARD (front plaza), next morning. Ty spreads the ghost rumour (Gus quit); Jake: "a ghost that only walks past
// Mr. Park's room? Weird ghost." Students stream into school behind them; a few listeners lean in.
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, auditLines, clearView } from './ep.js';
import { STAND, G, withArms, ease } from '../anim.js';
import { shot, blendShot, frameCheck } from '../camera.js';
import { lightOutdoorDay } from '../env_schoolyard.js';
const D = await loadScene('6a'), { L, W, TL } = D;
const TP = V(-4.5, 0, -6.6), JP = V(-3.0, 0, -6.7), TY = Math.PI / 2 - .5 + .0, JY = -Math.PI / 2 + .5;
const walkers = [[-16, 14, -9.0, 0], [14, -16, -9.8, 4], [-16, 14, -11.2, 7], [14, -16, -8.4, 10]].map(([a, b, z, t0]) => ({ kind: 'walker', from: V(a, 0, z), to: V(b, 0, z), t0 }));
const lis = [[-5.8, -8.6, 1.0], [-3.2, -8.8, 2.8], [-1.2, -8.4, 3.3]].map(([x, z, yaw]) => ({ kind: 'spot', pos: V(x, 0, z), yaw, act: 'idle', look: V(-4.4, 1.5, -6.6) }));
const layout = [...walkers, ...lis, { kind: 'spot', pos: V(-7.0, 0, -5.9), yaw: 0, act: 'sit' }, { kind: 'group', at: V(5.5, 0, -8.5), n: 3 }, { kind: 'group', at: V(0.5, 0, -10.2), n: 2, act: 'laugh' }];
const S = setupScene({ loc: 'schoolyard', cast: ['ty', 'jake'], crowd: layout, crowdSeed: 41, focus: V(-3.6, 0, -6.6) }); const { cast: C } = S, camera = S.st.camera;
lightOutdoorDay(S.st, S.scene, V(-3.6, 0, -6.6), { size: 12 });
const AUD = V(-2.0, 1.5, -1.2), head = p => p.clone().add(V(0, 1.55, 0));
const A = { ty: actor(D, 'TY', { seed: 8, t0: 0, t1: TL.dur, energy: 1.25, moods: { 30: 'excited' } }),
  jake: actor(D, 'JAKE', { seed: 5, t0: 0, t1: TL.dur, moods: { 31: 'unsure' }, skipBeats: [31], scriptWins: [[L(31).start - .2, L(31).speechEnd + .4, () => withArms(STAND(), G.shrug(1), G.shrug(-1)), .3, .4], [W(31, 'weird') - .2, L(31).speechEnd + .5, () => withArms(STAND(), G.cross(1), G.cross(-1)), .3, .4]] }) };
const lookT = lookTrack(t => t > L(30).start && t < L(30).speechEnd ? head(JP).lerp(AUD, .3) : head(JP).lerp(AUD, .3));
const lookJ = lookTrack(t => t > L(31).start + .3 && t < L(31).speechEnd - .5 ? V(-3, 3.2, -9).lerp(AUD, .7) : head(TP).lerp(AUD, .28));
const E = { ty: [[0, EXPR.happy], [L(30).start, EXPR.shock], [L(31).start, EXPR.smug]], jake: [[0, EXPR.neutral], [L(30).start + 1.2, EXPR.worried], [L(31).start, EXPR.think], [W(31, 'weird'), EXPR.smug]] };
const Pd = (p, t, f) => ({ pos: p, tgt: t, fov: f }), push = (a, b, k) => blendShot(a, b, ease(k));
const SH = [
  [0, 2.4, 'est', k => push(Pd(V(-6.5, 3.2, 3.2), V(-3.0, 3.4, -12), 48), Pd(V(-5.8, 2.6, -.2), V(-3.4, 1.9, -9), 44), k)],
  [2.4, L(30).speechEnd - .8, 'two', k => push(shot('two', C.ty, C.jake, { side: 1 }), shot('two', C.ty, C.jake, { side: 1, push: .3 }), k)],
  [L(30).speechEnd - .8, L(31).start, 'cuJ', k => push(shot('reaction', C.jake, C.ty, { side: 1 }), shot('reaction', C.jake, C.ty, { side: 1, push: .1 }), k)],
  [L(31).start, W(31, 'weird') - .2, 'medJ', k => push(shot('medium', C.jake, C.ty, { side: 1 }), shot('medium', C.jake, C.ty, { side: 1, push: .25 }), k)],
  [W(31, 'weird') - .2, L(31).speechEnd + .4, 'cuJ2', k => push(shot('closeup', C.jake, C.ty, { side: 1 }), shot('closeup', C.jake, C.ty, { side: 1, push: .1 }), k)],
  [L(31).speechEnd + .4, TL.dur + 1, 'out', k => push(shot('two', C.ty, C.jake, { side: 1, push: -.4, height: .3 }), shot('two', C.ty, C.jake, { side: 1, push: -1.2, height: .6 }), k)],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.checks = [];
clearView(S, [S.crowd]);
window.frame = (t, q) => {
  perform(C.ty, A.ty, t, { pos: TP, yaw: TY, look: lookT(t), gaze: lookT(t), expr: exprTrack(E.ty, t) });
  perform(C.jake, A.jake, t, { pos: JP, yaw: JY, look: lookJ(t), gaze: lookJ(t), expr: exprTrack(E.jake, t) });
  S.crowd.update(t, { heroes: [TP, JP], clear: 1.6 });
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov);
  const subj = { two: [C.ty, C.jake], cuJ: [C.jake, C.ty], medJ: [C.jake, C.ty], cuJ2: [C.jake, C.ty], out: [C.ty, C.jake] }[name];
  if (subj) window.checks.push({ t: +t.toFixed(2), shot: name, ...frameCheck(camera, subj[0], subj[1]) });
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true;
window.checkAll = () => JSON.stringify(SH.map(([a, b, n]) => { window.frame(a + (b - a) * .5, .2); return [n, +a.toFixed(1), window.checks.at(-1)]; }));
window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame)); window.DUR = TL.dur;
