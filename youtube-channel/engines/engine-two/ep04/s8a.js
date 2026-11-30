// Ep4 scene 8a — SCHOOLYARD at sunset. Rex asks why Nev didn't expose him sooner; Nev: "I'd rather have a rival than an enemy";
// Jake jokes about the ghost thing and laughs (real laugh audio drives his body).
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, auditLines, clearView } from './ep.js';
import { STAND, G, withArms, ease } from '../anim.js';
import { shot, blendShot, frameCheck } from '../camera.js';
import { lightOutdoorSunset } from '../env_schoolyard.js';
import { springTrack, envelopeAt } from '../motion.js';
const D = await loadScene('8a'), { L, W, TL } = D;
const RP = V(-4.7, 0, -6.4), NP = V(-3.2, 0, -6.5), JP = V(-1.75, 0, -6.9), RY = Math.PI / 2 - .55, NY = -Math.PI / 2 + .5, JY = -Math.PI / 2 + .75;
const far = [[-16, 10, -10.5, 0], [12, -14, -11.5, 5]].map(([a, b, z, t0]) => ({ kind: 'walker', from: V(a, 0, z), to: V(b, 0, z), t0, speed: .9 }));
const S = setupScene({ loc: 'schoolyard', cast: ['rex', 'nev', 'jake'], crowd: far, crowdSeed: 52, focus: V(-3.2, 0, -6.5) }); const { cast: C } = S, camera = S.st.camera;
lightOutdoorSunset(S.st, S.scene, V(-3.2, 0, -6.5), { size: 12 });
const AUD = V(-2.4, 1.5, -1.5), head = p => p.clone().add(V(0, 1.55, 0));
const laughT = L(50).speechEnd - 2.2, laughK = springTrack(t => [t > laughT ? Math.min(1, envelopeAt(D.LN[50].env, L(50).start, t) * 2.2 + .3) : 0], 3, .9);
const BELLY = s => ({ t: V(s * .14, .86, .34), pole: V(s * .6, .8, .7), f: V(-s, -.1, .15), b: V(0, 0, 1), shape: 'open' });
const A = { rex: actor(D, 'REX', { seed: 3, t0: 0, t1: TL.dur, energy: .7, moods: { 48: 'unsure' }, skipBeats: [48], scriptWins: [[L(48).start - .2, L(48).speechEnd + .3, () => withArms(STAND(), G.shrug(1), G.shrug(-1)), .3, .4], [L(49).start, TL.dur + 1, () => ({ ...withArms(STAND(), G.hold(1), G.hold(-1)), nod: .08 }), .5, .2]] }),
  nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur, moods: { 49: 'calm' }, skipBeats: [49], scriptWins: [[L(49).start - .1, L(49).start + 3.6, () => withArms(STAND(), G.talkLow(1), G.talkLow(-1)), .3, .4], [W(49, 'build') - .2, L(49).speechEnd + .4, () => withArms(STAND(), G.thumb(1), G.talkLow(-1)), .3, .5]] }),
  jake: actor(D, 'JAKE', { seed: 5, t0: 0, t1: TL.dur, moods: { 50: 'excited' }, scriptWins: [[laughT - .4, TL.dur + 1, () => ({ ...withArms(STAND(), BELLY(1), BELLY(-1)), lean: .04 }), .3, .2]] }) };
const jakeLaugh = t => { const k = laughK(t)[0]; return { nod: -.07 * k + Math.abs(Math.sin(t * 15)) * .07 * k, lean: .05 * k }; };
const jakeBase = A.jake.pose; A.jake.pose = t => { const p = jakeBase(t), l = jakeLaugh(t); p.nod = (p.nod || 0) + l.nod; p.lean = (p.lean || 0) + l.lean; return p; };
const lookR = lookTrack(t => t > L(49).start + .3 ? head(NP).lerp(AUD, .3) : head(NP).lerp(AUD, .25));
const lookN = lookTrack(t => t > L(48).start - .3 && t < L(49).start ? head(RP).lerp(AUD, .25) : t > L(50).start - .5 ? head(JP).lerp(AUD, .25) : head(RP).lerp(AUD, .3));
const lookJ = lookTrack(t => head(NP).lerp(AUD, .28));
const E = { rex: [[0, EXPR.worried], [L(48).start, EXPR.sad], [L(49).start + 4, EXPR.worried], [L(49).speechEnd, EXPR.happy]], nev: [[0, EXPR.neutral], [L(49).start, EXPR.happy], [W(49, 'build'), EXPR.smug], [L(50).start, EXPR.happy]], jake: [[0, EXPR.neutral], [L(49).start + 3, EXPR.happy], [L(50).start, EXPR.smug], [laughT, EXPR.happy]] };
const Pd = (p, t, f) => ({ pos: p, tgt: t, fov: f }), push = (a, b, k) => blendShot(a, b, ease(k));
const l48 = L(48).start, l49 = L(49).start, l50 = L(50).start;
const SH = [
  [0, l48 - .1, 'est', k => push(Pd(V(-8.5, 2.2, -1.8), V(-2.8, 2.6, -11), 46), Pd(V(-7.5, 1.9, -2.6), V(-3.2, 1.9, -8.6), 42), k)],
  [l48 - .1, l49, 'cuRex', k => push(shot('closeup', C.rex, C.nev, { side: 1 }), shot('closeup', C.rex, C.nev, { side: 1, push: .12 }), k)],
  [l49, l49 + 3.7, 'cuNev', k => push(shot('closeup', C.nev, C.rex, { side: 1 }), shot('closeup', C.nev, C.rex, { side: 1, push: .12 }), k)],
  [l49 + 3.7, l50 - .2, 'two', k => push(shot('two', C.rex, C.nev, { side: 1 }), shot('two', C.rex, C.nev, { side: 1, push: .35 }), k)],
  [l50 - .2, laughT, 'cuJ', k => push(shot('closeup', C.jake, C.nev, { side: 1 }), shot('closeup', C.jake, C.nev, { side: 1, push: .1 }), k)],
  [laughT, TL.dur + 1, 'wide', k => push(Pd(V(-1.2, 2.0, -2.6), V(-3.2, 1.4, -6.7), 40), Pd(V(.8, 2.6, 1.2), V(-3.2, 1.5, -6.7), 46), k)],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.checks = [];
clearView(S, [S.crowd]);
window.frame = (t, q) => {
  perform(C.rex, A.rex, t, { pos: RP, yaw: RY, look: lookR(t), gaze: lookR(t), expr: exprTrack(E.rex, t) });
  perform(C.nev, A.nev, t, { pos: NP, yaw: NY, look: lookN(t), gaze: lookN(t), expr: exprTrack(E.nev, t) });
  const Lk = laughK(t)[0]; perform(C.jake, A.jake, t, { pos: JP, yaw: JY, look: lookJ(t), gaze: lookJ(t), expr: exprTrack(E.jake, t), mouthOverride: m => Lk > .05 && t > laughT ? { ...m, w: 1.05, h: Math.max(m.h, (.3 + Math.abs(Math.sin(t * 15)) * .5) * Lk), round: 0, teeth: .6 } : m });
  S.crowd.update(t, { heroes: [RP, NP, JP], clear: 3 });
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov);
  const subj = { cuRex: [C.rex, C.nev], cuNev: [C.nev, C.rex], two: [C.rex, C.nev], cuJ: [C.jake, C.nev] }[name];
  if (subj) window.checks.push({ t: +t.toFixed(2), shot: name, ...frameCheck(camera, subj[0], subj[1]) });
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true;
window.checkAll = () => JSON.stringify(SH.map(([a, b, n]) => { window.frame(a + (b - a) * .5, .2); return [n, +a.toFixed(1), window.checks.at(-1)]; }));
window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame)); window.DUR = TL.dur;
