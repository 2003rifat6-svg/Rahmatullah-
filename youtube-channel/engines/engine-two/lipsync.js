// Engine Two — audio-driven lip-sync + natural eyes.
// Input: phoneme timings from phonemes.py (pocketsphinx forced alignment of the REAL line audio + its text).
// Viseme params are smoothed with a short kernel (coarticulation) so the mouth flows instead of snapping.
import { VISEME, PHONE2VIS } from './rig.js';
const lerp = (a, b, k) => a + (b - a) * k;
const KEYS = ['w', 'h', 'round', 'teeth'];

// lines: [{ start (s, absolute), phones: [[name, s0, s1], ...] (relative to line start), gain }]
// HYBRID (default when a line has `env`): the phonemes give the mouth SHAPE (width, rounding, teeth, lip closures on
// P/B/M), the real loudness of the voice gives how far the mouth OPENS. So the mouth is open exactly while sound is
// heard and closes in every pause — measured correlation with the audio went from ~.55 (phonemes only) to > .8.
const envAt = (env, t) => { const i = t * 50; if (i < 0 || i >= env.length - 1) return 0; const k = Math.floor(i), f = i - k; return env[k] * (1 - f) + env[k + 1] * f; };
export function makeLipSync(lines, lead = 0, { envWeight = .75 } = {}) {
  const base = makeVisemeLipSync(lines, lead);
  const withEnv = lines.filter(L => L.env);
  if (!withEnv.length || envWeight <= 0) return base;
  const clos = makeVisemeLipSync(lines.map(L => ({ ...L, phones: L.phones.filter(p => ['P', 'B', 'M'].includes(p[0])) })), lead);
  return t => { const v = base(t); let e = 0, inLine = false;
    for (const L of withEnv) { const r = t - (L.start - lead); if (r >= -.05 && r <= L.env.length / 50 + .05) { inLine = true;
        // short look-ahead/behind average (the jaw moves a bit before the sound, and does not flicker)
        e = Math.max(e, (envAt(L.env, r - .02) + envAt(L.env, r + .02) * 2 + envAt(L.env, r + .06)) / 4 * (L.gain ?? 1)); } }
    if (!inLine) return v;
    const open = Math.pow(Math.max(0, Math.min(1, (e - .07) / .53)), .75);
    const c = clos(t), closing = c.w < .97 && c.h < .05 ? 0 : 1;      // inside a P/B/M the lips press together
    let h = (1 - envWeight) * v.h + envWeight * open * 1.05; if (e < .06) h *= Math.max(0, (e - .03) / .03); if (!closing) h *= .25;
    return { ...v, h: Math.max(0, Math.min(1, h)) }; };
}
function makeVisemeLipSync(lines, lead = 0) {
  const ev = [];
  for (const L of lines) for (const [ph, a, b] of L.phones) ev.push({ v: VISEME[PHONE2VIS[ph] || 'B'], t0: L.start + a - lead, t1: L.start + b - lead, gain: L.gain ?? 1 });
  ev.sort((x, y) => x.t0 - y.t0);
  return t => { // returns mouth params at time t
    const out = { w: 0, h: 0, round: 0, teeth: 0 }; let wsum = 0;
    for (const e of ev) { if (e.t1 < t - .12) continue; if (e.t0 > t + .12) break;
      const c = (e.t0 + e.t1) / 2, half = Math.max(.03, (e.t1 - e.t0) / 2), d = Math.abs(t - c);
      const w = d <= half ? 1 : Math.exp(-Math.pow((d - half) / .045, 2)); if (w < .01) continue;
      for (const k of KEYS) out[k] += (k === 'h' ? e.v[k] * e.gain : e.v[k]) * w; wsum += w; }
    if (wsum < 1e-3) return { ...VISEME.X };
    const r = {}; for (const k of KEYS) r[k] = out[k] / Math.max(wsum, 1);
    r.w = wsum >= 1 ? out.w / wsum : lerp(VISEME.X.w, out.w / wsum, wsum); return r;
  };
}

// natural blinking: random-ish intervals 2–5 s, 150 ms blink, occasional double blink (deterministic per seed)
export function makeBlink(seed = 1, dur = 600) {
  let s = seed * 9301 + 49297; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const times = []; for (let t = .5 + r() * 2; t < dur; t += 2 + r() * 3) { times.push(t); if (r() < .15) times.push(t + .32); }
  return (t, extra = []) => { let v = 0; for (const b of times.concat(extra)) { const d = t - b; if (d > -.08 && d < .12) v = Math.max(v, d < 0 ? 1 + d / .08 : 1 - d / .12); } return Math.max(0, Math.min(1, v)); };
}
// small eye saccades around a base gaze (looks alive in close-ups)
export function saccade(t, seed = 0) { const i = Math.floor(t / .9 + seed), h = x => { const q = Math.sin(x * 78.233) * 43758.5453; return q - Math.floor(q); };
  return [(h(i) - .5) * .25, (h(i + 17) - .5) * .18]; }

// Rhubarb Lip Sync (MIT, offline, CPU) mouth cues -> same viseme letters A..H, X; smoothed with the same kernel.
// cueLines: [{ start, cues: [{start, end, value}] }]
export function makeLipSyncRhubarb(cueLines, lead = 0) {
  const lines = cueLines.map(L => ({ start: L.start - lead, phones: L.cues.map(c => ['RB_' + c.value, c.start, c.end]) }));
  for (const v of 'ABCDEFGHX') PHONE2VIS['RB_' + v] = v;
  return makeLipSync(lines);
}
