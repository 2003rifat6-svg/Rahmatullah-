// TEST E — two-character acting, automatic: Jake speaks two real lines; his gestures land on the loud stressed syllables
// (from the audio), with nods and brow lifts; Nev listens: looks at Jake, nods at phrase ends, reacts (surprise at
// "freeze the game", worried at "not stealing", laughs along when Jake laughs). Static two-shot so the acting is visible.
import { setup, EXPR, exprTrack, browUp } from './common.js';
import { STAND, G, withArms, idle, applyPose, lerpPose, smooth } from '../anim.js';
import { smoothPose, smoothVec, springTrack, envelopeAt } from '../motion.js';
import { makeLipSync, makeBlink, saccade } from '../lipsync.js';
import { speakerPlan, speakerAccent, listenerAccent, phraseEnds, beats } from '../acting.js';
import { shot } from '../camera.js';
const S = setup(); const { THREE, V, nev, jake } = S; window.DUR = 10.2;
const LN = await (await fetch('/test/lines2.json')).json(), A1 = LN[36], A2 = LN[22], T1 = .5, T2 = 5.0;
const NP = V(-.72, 0, -.75), JP = V(.72, 0, -.8), NY = .62, JY = -.62;   // bodies cheated ~35° toward camera
const lipJ = makeLipSync([{ start: T1, phones: A1.phones }, { start: T2, phones: A2.phones }], .04);
const planJ = [...speakerPlan(A1, T1, { mood: 'excited', seed: 1 }), ...speakerPlan(A2, T2, { mood: 'calm', seed: 2 })];
const bJ1 = beats(A1.env), bJ2 = beats(A2.env), endsJ = [...phraseEnds(A1.words).map(x => x + T1), ...phraseEnds(A2.words).map(x => x + T2)];
const laughStart = T2 + (A2.words.find(w => w[0] === 'ha')?.[1] ?? 3.1) - .1;
const laughK = springTrack(t => [t > laughStart && t < T2 + A2.dur ? Math.min(1, envelopeAt(A2.env, T2, t) * 2.4) : 0], 3, .9);
const blinkN = makeBlink(2), blinkJ = makeBlink(6);
const inPlan = (plan, t) => { let p = idle(STAND(), t, 5, 1); for (const [a, b, fn] of plan) { const k = Math.min(smooth((t - a) / .25), smooth((b - t) / .3)); if (k > 0) p = lerpPose(p, fn(), k); } return p; };
const jakeRaw = t => { const p = inPlan(planJ, t), a = speakerAccent([...bJ1.map(b => ({ ...b, t: b.t + T1 })), ...bJ2.map(b => ({ ...b, t: b.t + T2 }))], 0, t);
  p.nod = (p.nod || 0) + a.nod; const L = laughK(t)[0]; if (L > .01) { p.nod += -.08 * L + Math.abs(Math.sin(t * 15)) * .08 * L; p.lean = (p.lean || 0) - .06 * L; } return p; };
// Nev's reactions: [t0, t1, pose]
const nevReact = [[T1 + .7, T1 + 2.4, () => ({ ...withArms(STAND(), G.cheek(1), G.cheek(-1)), lean: -.05 })],   // "freeze the game!" -> wow
  [T2 + .3, T2 + 2.6, () => withArms(STAND(), G.cross(1), G.chin(-1))],                                           // "not stealing..." -> hmm
  [laughStart, T2 + A2.dur + .4, () => ({ ...withArms(STAND(), G.hold(1), G.hold(-1)), lean: -.05 })]];          // laughs along
const nevRaw = t => { let p = idle(STAND(), t, 1, 1); for (const [a, b, fn] of nevReact) { const k = Math.min(smooth((t - a) / .35), smooth((b - t) / .35)); if (k > 0) p = lerpPose(p, fn(), k); }
  const la = listenerAccent(endsJ, 0, t); p.nod = (p.nod || 0) + la.nod; p.tilt = (p.tilt || 0) + la.tilt;
  const L = laughK(t)[0]; if (L > .01) p.nod += Math.abs(Math.sin(t * 13 + 1)) * .06 * L; return p; };
const jakePose = smoothPose(jake, jakeRaw), nevPose = smoothPose(nev, nevRaw);
const nevExpr = [[0, EXPR.neutral], [T1 + .6, EXPR.shock], [T1 + 2.3, EXPR.happy], [T2 + .3, EXPR.worried], [T2 + 2.6, EXPR.think], [laughStart, EXPR.happy]];
const jakeExpr = [[0, EXPR.happy], [T2, EXPR.smug], [laughStart, EXPR.happy]];
let fixedShot = null;
// head looks between the partner and the camera (screen cheat): eyes still look at the partner
const cheat = (partner) => partner.headCenter().lerp((fixedShot || { pos: V(0, 1.5, 4) }).pos, .3);
window.frame = (t, q) => {
  applyPose(jake, jakePose(t), { pos: JP, yaw: JY, look: cheat(nev) });
  applyPose(nev, nevPose(t), { pos: NP, yaw: NY, look: cheat(jake) });
  const aj = speakerAccent([...bJ1.map(b => ({ ...b, t: b.t + T1 })), ...bJ2.map(b => ({ ...b, t: b.t + T2 }))], 0, t), L = laughK(t)[0];
  const mj = lipJ(t); if (L > .02) { mj.h = Math.max(mj.h, (.35 + Math.abs(Math.sin(t * 15)) * .5) * L); }
  const sj = saccade(t, 4), gj = jake.gazeAt(nev.headCenter()); jake.setFace({ expr: browUp(exprTrack(jakeExpr, t), aj.brow), mouth: mj, blink: blinkJ(t), gaze: [gj[0] + sj[0] * .4, gj[1] + sj[1] * .4] });
  const sn = saccade(t, 7), gn = nev.gazeAt(jake.headCenter()), nm = L > .02 ? { w: 1.05, h: (.2 + Math.abs(Math.sin(t * 13 + 1)) * .4) * L, round: 0, teeth: .6 } : (t > T1 + .6 && t < T1 + 2.3 ? { w: .7, h: .35, round: .8, teeth: 0 } : { w: 1, h: 0 });
  nev.setFace({ expr: exprTrack(nevExpr, t), mouth: nm, blink: blinkN(t, endsJ.map(e => e + .2)), gaze: [gn[0] + sn[0] * .4, gn[1] + sn[1] * .4] });
  fixedShot = fixedShot || shot('two', nev, jake, { side: 1, push: -.2 }); S.lookShot(fixedShot); return S.render(q); };
window.shot = v => window.frame(+v); window.ready = true;
