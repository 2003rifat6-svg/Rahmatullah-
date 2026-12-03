// Ep4 scene 4 — KITCHEN, evening. Nev walks in; Mom (at the stove) tells him the school called: his project was handed in by
// "a boy named Rex", and they think he moved away. Nev's inner voice works out what happened and what he needs: proof.
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, auditLines } from './ep.js';
import { STAND, G, withArms, walkPose, makeWalk, turnSteps, lerpPose, smooth, ease } from '../anim.js';
import { shot, blendShot, frameCheck } from '../camera.js';
const D = await loadScene('4'), { L, W, TL } = D;
const S = setupScene({ loc: 'kitchen', cast: ['mom', 'nev'], crowd: null }); const { cast: C, scene } = S, camera = S.st.camera;
const AUD = V(.2, 1.5, 4.2), head = p => p.clone().add(V(0, 1.55, 0));
const MP = V(1.2, 0, -1.45), M0 = Math.PI, M1 = -.95;            // Mom at the stove: back to us, then turns to Nev
const NP0 = V(-4.0, 0, .85), NP = V(-.15, 0, -.85), NY = .95;     // Nev walks in through the hallway doorway
const walk = makeWalk(NP0, NP, .2, 2.5, { stride: .44 }), WY = Math.atan2(NP.x - NP0.x, NP.z - NP0.z);
const place = t => t < 2.5 ? { pos: walk(t).pos, yaw: WY } : (() => { const s = turnSteps(NP, WY, NY, 2.5, 3.1, t); return { pos: NP.clone(), yaw: s.yaw, legs: t < 3.1 ? s.legs : null }; })();
const stir = t => withArms(STAND(), null, { t: V(-.25 + Math.sin(t * 5) * .04, .98, .36), pole: V(-1, .3, -.2), f: V(0, -.3, 1), b: V(0, 1, 0), shape: 'hold' });
const A = {
  mom: actor(D, 'MOM', { seed: 11, t0: 0, t1: TL.dur, moods: { 20: 'unsure', 22: 'unsure' }, scriptWins: [[0, 1.5, stir, .1, .5]] }),
  nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur, moods: { 21: 'excited' }, skipBeats: [21],
    scriptWins: [[L(21).start - .2, L(21).speechEnd + .6, () => ({ ...withArms(STAND(), { t: V(.38, 1.2, .3), pole: V(1, .4, -.3), f: V(.1, 1, .2), b: V(0, 0, -1), shape: 'open' }, { t: V(-.38, 1.2, .3), pole: V(-1, .4, -.3), f: V(-.1, 1, .2), b: V(0, 0, -1), shape: 'open' }), lean: -.08 }), .2, .4],
      [L(23).start, L(23).speechEnd + .2, () => ({ ...withArms(STAND(), G.chin(1), null), nod: .1 }), .6, .6], [L(24).start + 1.2, L(24).speechEnd, () => ({ ...withArms(STAND(), G.hold(1), G.hold(-1)), lean: .04 }), .6, .5]] }),
};
const nevPoseFn = t => { if (t < 3.1) { const w = walk(t); let p = w.k > 0 && w.k < 1 ? walkPose(STAND(), w.ph, { stride: w.stride }) : STAND(); const b = smooth((t - 2.3) / .2); if (b > 0) p = { ...lerpPose(p, STAND(), b), legs: p.legs }; const pl = place(t); if (pl.legs) p = { ...p, legs: pl.legs }; return p; } return A.nev.pose(t); };
const momPlace = t => { const s = turnSteps(MP, M0, M1, 1.0, 1.8, t); return { yaw: s.yaw, legs: t < 1.8 ? s.legs : null }; };
const momPoseFn = t => { const p = A.mom.pose(t), mp = momPlace(t); return mp.legs ? { ...p, legs: mp.legs } : p; };
const lookM = lookTrack(t => t < 1.0 ? V(1.2, 1.2, -3) : t > L(23).start ? V(-.2, .9, .2) : head(NP).lerp(AUD, .28));
const lookN = lookTrack(t => t < 1.6 ? V(1.2, 1.5, -1.5) : (t > L(23).start && t < L(24).start - .2) ? V(-.9, .95, -2.0).lerp(AUD, .6) : t > L(24).start - .2 ? V(.6, 1.6, 3.5) : head(MP).lerp(AUD, .3));
const E = { mom: [[0, EXPR.neutral], [L(20).start - .2, EXPR.worried], [L(22).start + 2.4, EXPR.happy]], nev: [[0, EXPR.neutral], [L(20).start + 2, EXPR.think], [L(20).start + 5.4, EXPR.worried], [L(21).start, EXPR.shock], [L(21).speechEnd, EXPR.worried], [L(23).start, EXPR.sad], [L(23).speechEnd + .2, EXPR.think], [L(24).start + .9, EXPR.angry]] };
const Pd = (p, t, f) => ({ pos: p, tgt: t, fov: f }), push = (a, b, k) => blendShot(a, b, ease(k));
const l20 = L(20).start, l21 = L(21).start, l22 = L(22).start, l23 = L(23).start, l24 = L(24).start;
const SH = [
  [0, 2.6, 'est', k => push(Pd(V(3.6, 2.0, 3.3), V(-.3, 1.15, -1.3), 44), Pd(V(3.1, 1.85, 2.9), V(-.2, 1.15, -1.2), 42), k)],
  [2.6, l20 + 2.8, 'two', k => push(shot('two', C.mom, C.nev, { side: 1 }), shot('two', C.mom, C.nev, { side: 1, push: .3 }), k)],
  [l20 + 2.8, l20 + 5.8, 'cuMom', k => push(shot('closeup', C.mom, C.nev, { side: 1 }), shot('closeup', C.mom, C.nev, { side: 1, push: .12 }), k)],
  [l20 + 5.8, l21, 'cuNevL', k => push(shot('reaction', C.nev, C.mom, { side: 1 }), shot('reaction', C.nev, C.mom, { side: 1, push: .12 }), k)],
  [l21, l21 + 2.6, 'medNev', k => push(shot('medium', C.nev, C.mom, { side: 1 }), shot('medium', C.nev, C.mom, { side: 1, push: .25 }), k)],
  [l21 + 2.6, l22, 'cuNev', k => push(shot('closeup', C.nev, C.mom, { side: 1 }), shot('closeup', C.nev, C.mom, { side: 1, push: .1 }), k)],
  [l22, l22 + 4.9, 'cuMom2', k => push(shot('closeup', C.mom, C.nev, { side: 1, height: .05 }), shot('closeup', C.mom, C.nev, { side: 1, push: .12 }), k)],
  [l22 + 4.9, l23 + .3, 'twoB', k => push(shot('two', C.mom, C.nev, { side: 1, push: .2 }), shot('two', C.mom, C.nev, { side: 1, push: .5 }), k)],
  [l23 + .3, l23 + 4.5, 'thought1', k => { const h = C.nev.headCenter(); return push(Pd(h.clone().add(V(1.6, .1, 1.8)), h.clone().add(V(0, -.04, 0)), 29), Pd(h.clone().add(V(1.3, .08, 1.45)), h.clone().add(V(0, -.02, 0)), 27), k); }],
  [l23 + 4.5, l24 + .5, 'thought2', k => push(shot('medium', C.nev, C.mom, { side: 1, height: -.1 }), shot('medium', C.nev, C.mom, { side: 1, push: .3, height: -.1 }), k)],
  [l24 + .5, l24 + 4.3, 'thought3', k => { const h = C.nev.headCenter(); return push(Pd(h.clone().add(V(1.5, .0, 1.7)), h.clone().add(V(0, -.04, 0)), 29), Pd(h.clone().add(V(1.25, -.02, 1.4)), h.clone().add(V(0, -.02, 0)), 27), k); }],
  [l24 + 4.3, TL.dur + 1, 'outro', k => push(Pd(V(3.0, 1.9, 3.2), V(-.2, 1.1, -1.2), 42), Pd(V(4.0, 2.2, 4.4), V(-.2, 1.05, -1.2), 44), k)],
];
const shotAt = t => SH.find(s => t >= s[0] && t < s[1]) || SH[SH.length - 1];
window.checks = [];
window.frame = (t, q) => {
  const mp = momPlace(t), pl = place(t);
  perform(C.mom, A.mom, t, { pos: MP, yaw: mp.yaw, look: lookM(t), gaze: lookM(t), expr: exprTrack(E.mom, t), poseFn: momPoseFn });
  perform(C.nev, A.nev, t, { pos: pl.pos, yaw: pl.yaw, look: lookN(t), gaze: lookN(t), expr: exprTrack(E.nev, t), poseFn: nevPoseFn });
  const [a, b, name, fn] = shotAt(t), cam = fn(Math.min(1, Math.max(0, (t - a) / (b - a)))); S.look(cam.pos, cam.tgt, cam.fov);
  const subj = { two: [C.mom, C.nev], twoB: [C.mom, C.nev], cuMom: [C.mom, C.nev], cuMom2: [C.mom, C.nev], cuNevL: [C.nev, C.mom], medNev: [C.nev, C.mom], cuNev: [C.nev, C.mom], thought1: [C.nev, null], thought2: [C.nev, C.mom], thought3: [C.nev, null] }[name];
  if (subj) window.checks.push({ t: +t.toFixed(2), shot: name, ...frameCheck(camera, subj[0], subj[1]) });
  return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true;
window.checkAll = () => JSON.stringify(SH.map(([a, b, n]) => { window.frame(a + (b - a) * .5, .2); return [n, +a.toFixed(1), window.checks.at(-1)]; }));
window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame)); window.DUR = TL.dur;
