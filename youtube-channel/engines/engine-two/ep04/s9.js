// Ep4 scene 9 — END CARD, schoolyard golden hour. Nev asks the question to the viewers; Nev + Jake stay on the LEFT third so the
// right side is free for YouTube end-screen elements (video + subscribe), added at assembly. 13 s hold after the line.
import { loadScene, actor, perform, exprTrack, lookTrack, setupScene, EXPR, V, auditLines, clearView } from './ep.js';
import { STAND, G, withArms, ease } from '../anim.js';
import { blendShot } from '../camera.js';
import { lightOutdoorSunset } from '../env_schoolyard.js';
const D = await loadScene('9'), { L, TL } = D;
const far = [[-18, 12, -12.5, 0], [14, -16, -13.5, 6]].map(([a, b, z, t0]) => ({ kind: 'walker', from: V(a, 0, z), to: V(b, 0, z), t0, speed: .8 }));
const NP = V(-3.6, 0, -6.2), JP = V(-2.1, 0, -6.4), NY = .25, JY = -.3;
const S = setupScene({ loc: 'schoolyard', cast: ['nev', 'jake'], crowd: far, crowdSeed: 61, focus: V(-3, 0, -6.3) }); const { cast: C } = S;
lightOutdoorSunset(S.st, S.scene, V(-3, 0, -6.3), { size: 12 });
const CAMP = V(-3.0, 1.6, -1.6), head = p => p.clone().add(V(0, 1.55, 0));
const A = { nev: actor(D, 'NEV', { seed: 1, t0: 0, t1: TL.dur, moods: { 52: 'excited' }, scriptWins: [[L(52).speechEnd + .5, L(52).speechEnd + 3.5, () => withArms(STAND(), null, G.wave(-1)), .4, .5]] }),
  jake: actor(D, 'JAKE', { seed: 5, t0: 0, t1: TL.dur, scriptWins: [[L(52).speechEnd + .9, L(52).speechEnd + 3.9, () => withArms(STAND(), G.wave(1), null), .4, .5]] }) };
const lookN = lookTrack(t => t > L(52).start - .3 ? CAMP.clone().lerp(V(-3, 1.6, -3), .1) : head(JP).lerp(CAMP, .5)), lookJ = lookTrack(t => t > L(52).speechEnd + .5 ? CAMP : head(NP).lerp(CAMP, .5));
const E = { nev: [[0, EXPR.happy], [L(52).start, EXPR.happy], [L(52).speechEnd, EXPR.smug]], jake: [[0, EXPR.happy], [L(52).speechEnd, EXPR.happy]] };
clearView(S, [S.crowd]);
window.frame = (t, q) => {
  perform(C.nev, A.nev, t, { pos: NP, yaw: NY, look: lookN(t), gaze: lookN(t), expr: exprTrack(E.nev, t) });
  perform(C.jake, A.jake, t, { pos: JP, yaw: JY, look: lookJ(t), gaze: lookJ(t), expr: exprTrack(E.jake, t) });
  S.crowd.update(t, { heroes: [NP, JP], clear: 3 });
  const k = ease(Math.min(1, t / TL.dur)); const cam = blendShot({ pos: V(-3.0, 1.6, -1.6), tgt: V(-1.8, 1.4, -6.3), fov: 36 }, { pos: V(-3.0, 1.6, -2.3), tgt: V(-1.7, 1.4, -6.3), fov: 35 }, k);
  S.look(cam.pos, cam.tgt, cam.fov); return S.render(q, t); };
window.shot = v => window.frame(+v); window.ready = true; window.audit = () => JSON.stringify(auditLines(D, C, S.st.camera, window.frame)); window.DUR = TL.dur;
