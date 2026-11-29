// TEST D — real lip-sync on Nev's recorded line (Ep3 L34, 6.05 s). Mouth source is chosen by measurement:
// pocketsphinx phoneme alignment vs Rhubarb Lip Sync cues, each compared with the audio loudness (see report).
import { setup, EXPR, exprTrack, browUp } from './common.js';
import { STAND, idle, applyPose } from '../anim.js';
import { makeLipSync, makeLipSyncRhubarb, makeBlink } from '../lipsync.js';
import { beats, speakerAccent } from '../acting.js';
import { envelopeAt } from '../motion.js';
const S = setup({ jake: false }); const { V, nev } = S; window.DUR = 7.2;
const L = (await (await fetch('/test/lines2.json')).json())[34], ST = .6, LEAD = .04;
const lipPS = makeLipSync([{ start: ST, phones: L.phones }], LEAD), lipRB = makeLipSyncRhubarb([{ start: ST, cues: L.cues }], LEAD);
const SRC = new URLSearchParams(location.search).get('src') || window.LIPSRC || 'ps'; // measured: equal correlation, pocketsphinx closes better in silences
const lip = t => (window.LIPSRC || SRC) === 'ps' ? lipPS(t) : lipRB(t);
const bs = beats(L.env), blink = makeBlink(9);
const CAM = V(.12, 1.52, 1.75);
window.frame = (t, q) => {
  const a = speakerAccent(bs, ST, t), p = idle(STAND(), t, 3, .6, { weightShift: false }); p.nod = (p.nod || 0) + a.nod;
  applyPose(nev, p, { pos: V(0, 0, -.6), yaw: 0, look: CAM });
  const e = exprTrack([[0, EXPR.happy], [ST + 4.4, EXPR.smug], [ST + 6.1, EXPR.happy]], t);
  nev.setFace({ expr: browUp(e, a.brow), mouth: lip(t), blink: blink(t), gaze: nev.gazeAt(CAM) });
  S.look(CAM, V(0, 1.47, -.6), 25); return S.render(q); };
// measurement helpers: correlation of mouth opening with loudness at several time offsets
window.measure = () => { const r = {}; for (const [k, f] of [['pocketsphinx', lipPS], ['rhubarb', lipRB]]) { let best = [-2, 0];
  for (let lag = -8; lag <= 8; lag++) { const A = [], B = []; for (let i = 8; i < L.env.length - 8; i++) { A.push(L.env[i]); B.push(f(ST + (i + lag) / 50).h); }
    const m = x => x.reduce((p, c) => p + c, 0) / x.length, ma = m(A), mb = m(B); let n = 0, da = 0, db = 0; for (let i = 0; i < A.length; i++) { n += (A[i] - ma) * (B[i] - mb); da += (A[i] - ma) ** 2; db += (B[i] - mb) ** 2; }
    const c = n / Math.sqrt(da * db); if (c > best[0]) best = [c, lag * 20]; }
  // closed-mouth check: during silence (loudness < 5%) how often is the mouth nearly closed?
  let sil = 0, closed = 0; for (let i = 0; i < L.env.length; i++) if (L.env[i] < .05) { sil++; if (f(ST + i / 50).h < .12) closed++; }
  r[k] = { corr: +best[0].toFixed(2), bestOffsetMs: best[1], closedInSilence: +(closed / Math.max(1, sil)).toFixed(2) }; } return JSON.stringify(r); };
window.shot = v => window.frame(+v); window.ready = true;
