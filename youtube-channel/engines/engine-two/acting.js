// Engine Two — automatic acting from the real dialogue audio.
// Speaker: beat gestures land on loud stressed syllables (audio envelope peaks), chosen from a library without repeating
// the same gesture twice in a row; head nods and brow lifts on the same beats. Listener: looks at the speaker, nods at
// phrase ends (pauses found from the word timings), mirrors the speaker's emotion a little, can be given reaction cues.
import { G, STAND, withArms } from './anim.js';
const smooth = k => (k = Math.max(0, Math.min(1, k)), k * k * (3 - 2 * k));

// peaks in a 50 fps loudness envelope (normalised 0..1)
export function beats(env, { min = .45, gap = .38 } = {}) {
  const out = []; let last = -9;
  for (let i = 2; i < env.length - 2; i++) { const v = env[i]; if (v > min && v >= env[i - 1] && v >= env[i + 1] && v >= env[i - 2] && v >= env[i + 2] && i / 50 - last > gap) { out.push({ t: i / 50, v }); last = i / 50; } }
  return out;
}
// phrase ends: pauses between words longer than 0.22 s, plus the end of the line
export function phraseEnds(words) {
  const out = []; for (let i = 0; i < words.length - 1; i++) { const [w, a, b] = words[i], nxt = words[i + 1]; if (w === '<sil>' || (nxt[0] === '<sil>' && nxt[2] - nxt[1] > .22)) out.push(b); }
  if (words.length) out.push(words[words.length - 1][2]); return [...new Set(out.map(x => +x.toFixed(2)))];
}
// speaker gesture plan for one line: returns [[t0, t1, poseFn]] in absolute time
const LIB = { calm: ['talkLow', 'talkLow', 'palmSide'], excited: ['talkHigh', 'talkLow', 'point', 'talkHigh'], unsure: ['shrug', 'talkLow', 'palmSide'] };
export function speakerPlan(line, start, { mood = 'calm', hand = 'R', seed = 1 } = {}) {
  const bs = beats(line.env), out = []; let prev = '', k = seed;
  for (const b of bs) { const opts = LIB[mood] || LIB.calm; let g = opts[k++ % opts.length]; if (g === prev) g = opts[k++ % opts.length]; prev = g;
    const t0 = start + b.t - .22, t1 = start + b.t + .45 + b.v * .25;              // gesture arrives just before the stressed syllable
    const both = b.v > .8, side = (k % 3 === 0) ? (hand === 'R' ? 'L' : 'R') : hand;
    out.push([t0, t1, () => gesturePose(g, both ? 'both' : side), b]); }
  // merge overlapping beats into one held gesture (avoids jitter)
  const merged = []; for (const x of out) { const m = merged[merged.length - 1]; if (m && x[0] < m[1] - .1) m[1] = Math.max(m[1], x[1]); else merged.push(x); }
  return merged;
}
export function gesturePose(g, side) {
  const mk = s => (g === 'palmSide' ? G.talkLow(s) : G[g](s));
  if (side === 'both') return withArms(STAND(), mk(1), mk(-1));
  return side === 'L' ? withArms(STAND(), mk(1), null) : withArms(STAND(), null, mk(-1));
}
// head/brow accents for the speaker at time t
export function speakerAccent(bs, start, t) { let nod = 0, brow = 0;
  for (const b of bs) { const d = t - (start + b.t); if (d > -.15 && d < .5) { const k = d < 0 ? smooth(1 + d / .15) : 1 - smooth(d / .5); nod += .05 * b.v * k; brow += .06 * b.v * k; } }
  return { nod, brow }; }
// listener: nods at the speaker's phrase ends, small attentive head tilt; returns { nod, tilt }
export function listenerAccent(ends, start, t, { strength = 1 } = {}) { let nod = 0;
  for (const e of ends) { const d = t - (start + e + .12); if (d > 0 && d < .7) nod += Math.sin(d / .7 * Math.PI * 2) * .06 * strength * (1 - d / .7); }
  return { nod, tilt: .05 * strength }; }
