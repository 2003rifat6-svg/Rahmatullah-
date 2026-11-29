// Engine Two — automatic acting from the real dialogue audio.
// Speaker: beat gestures land on loud stressed syllables (audio envelope peaks), chosen from a library without repeating
// the same gesture twice in a row; head nods and brow lifts on the same beats. Listener: looks at the speaker, nods at
// phrase ends (pauses found from the word timings), mirrors the speaker's emotion a little, can be given reaction cues.
import { G, STAND, withArms } from './anim.js';
import * as THREE from 'three';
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

// ---- natural "life" between lines: deterministic random fidgets (same seed -> same result on every render) ----
// Every 2.5–5 s a character does one small thing, never the same one twice in a row: glance away, scratch the back of
// the neck, touch the cap/hair, hands in the hoodie pocket, hands clasped, hand on hip, small step forward/back,
// shoulder roll, lean in. Speaking gestures and scripted story actions are layered on top and win when they overlap.
const FID = {
  glance: (d) => () => ({ ...STAND(), headYaw: d * .38, tilt: .04 }),
  neck: (s) => () => withArms(STAND(), s > 0 ? { t: new THREE.Vector3(.12, 1.33, -.08), pole: new THREE.Vector3(1, 1.1, .2), f: new THREE.Vector3(-.6, .3, -.5), b: new THREE.Vector3(0, 1, 0), shape: 'relax' } : null,
    s < 0 ? { t: new THREE.Vector3(-.12, 1.33, -.08), pole: new THREE.Vector3(-1, 1.1, .2), f: new THREE.Vector3(.6, .3, -.5), b: new THREE.Vector3(0, 1, 0), shape: 'relax' } : null),
  hair: (s) => () => ({ ...withArms(STAND(), s > 0 ? G.head(1) : null, s < 0 ? G.head(-1) : null), nod: .06 }),
  pocket: () => () => withArms(STAND(), G.pocket(1), G.pocket(-1)),
  clasp: () => () => withArms(STAND(), G.hold(1), G.hold(-1)),
  hip: (s) => () => withArms(STAND(), s > 0 ? G.hip(1) : null, s < 0 ? G.hip(-1) : null),
  shrugRoll: () => () => ({ ...STAND(), breath: .06, tilt: -.05 }),
  leanIn: () => () => ({ ...STAND(), lean: .07, nod: .05 }),
  step: (d) => (t0, t1) => t => { const k = Math.min(1, Math.max(0, (t - t0) / .45)), back = Math.min(1, Math.max(0, (t - (t1 - .45)) / .45)), u = k - back;
    const lift = Math.sin(Math.PI * k) * .05 + Math.sin(Math.PI * back) * .05, p = STAND();
    p.legs = { ...p.legs, R: { ...p.legs.R, t: p.legs.R.t.clone().add(new THREE.Vector3(0, lift, d * .13 * u)) } }; p.hipsOff = p.hipsOff.clone().add(new THREE.Vector3(0, 0, d * .05 * u)); return p; },
};
export function fidgets(seed, t0, t1, { busy = [] } = {}) {
  let s = seed * 7919 + 13; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const names = Object.keys(FID), out = []; let prev = '', t = t0 + .8 + r() * 1.5;
  while (t < t1 - 1) { let n = names[Math.floor(r() * names.length)]; if (n === prev) n = names[(names.indexOf(n) + 1) % names.length]; prev = n;
    const d = r() < .5 ? -1 : 1, len = n === 'glance' ? .9 + r() * .5 : n === 'step' ? 1.6 + r() * 1.2 : 1.4 + r() * 1.6, a = t, b = Math.min(t1, t + len);
    if (!busy.some(([x, y]) => a < y && b > x)) out.push([a, b, n === 'step' ? FID.step(d)(a, b) : FID[n](d), n === 'glance' ? .25 : .4, .4, n]);
    t = b + 1.2 + r() * 2.8; }
  return out;
}

// body/head-only life (additive, runs even while the arms gesture): glances, lean in/out, shoulder roll, a small step
// forward and back, head tilt. Returns delta(t) -> { headYaw, lean, nod, tilt, breath, stepZ, stepLift, foot }
export function bodyLife(seed, t0, t1) {
  let s = seed * 104729 + 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const kinds = ['glance', 'lean', 'roll', 'step', 'tilt', 'glance', 'lean'], ev = []; let t = t0 + .5 + r(), prev = '';
  while (t < t1 - .8) { let k = kinds[Math.floor(r() * kinds.length)]; if (k === prev) k = kinds[(kinds.indexOf(k) + 2) % kinds.length]; prev = k;
    const len = k === 'step' ? 1.8 + r() : k === 'glance' ? .8 + r() * .6 : 1.2 + r() * 1.3; ev.push({ k, a: t, b: Math.min(t1, t + len), d: r() < .5 ? -1 : 1, foot: r() < .5 ? 'L' : 'R' }); t += len + .9 + r() * 1.8; }
  const env = (e, t, f = .3) => Math.max(0, Math.min(1, (t - e.a) / f, (e.b - t) / f));
  return t => { const o = { headYaw: 0, lean: 0, nod: 0, tilt: 0, breath: 0, stepZ: 0, stepLift: 0, foot: 'R', hipZ: 0 };
    for (const e of ev) { if (t < e.a || t > e.b) continue; const k = env(e, t), sk = k * k * (3 - 2 * k);
      if (e.k === 'glance') { o.headYaw += e.d * .3 * sk; o.tilt += .04 * sk; }
      if (e.k === 'lean') { o.lean += e.d * .05 * sk; o.nod += .03 * sk * (e.d > 0 ? 1 : -1); }
      if (e.k === 'roll') { o.breath += .05 * Math.sin(Math.PI * (t - e.a) / (e.b - e.a)); o.tilt += e.d * .05 * sk; }
      if (e.k === 'tilt') o.tilt += e.d * .09 * sk;
      if (e.k === 'step') { const u = env(e, t, .45); o.stepZ = e.d * .12 * u; o.hipZ = e.d * .045 * u; o.foot = e.foot; const ph = Math.min(1, (t - e.a) / .45), pb = Math.min(1, Math.max(0, (t - (e.b - .45)) / .45));
        o.stepLift = (ph < 1 ? Math.sin(Math.PI * ph) : 0) * .05 + (pb > 0 && pb < 1 ? Math.sin(Math.PI * pb) : 0) * .05; } }
    return o; };
}
