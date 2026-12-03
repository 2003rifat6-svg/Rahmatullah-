// Integrated test — shared setup: studio + location kit + Nev/Jake rigs + contact shadows, and the acting helpers
// (per-character pose = idle + scripted pose windows + automatic beat gestures + listener nods; face = expression track +
// real lip-sync + blinks + saccades). Every frame is a pure function of t.
import { studio } from '../../studio.js';
import { classroom, lightClassroomDay } from '../../env_classroom.js';
import { kitchen, lightKitchen } from '../../env_kitchen.js';
import { makeRig, EXPR, mixFace } from '../../rig.js';
import { STAND, idle, lerpPose, smooth } from '../../anim.js';
import { makeLipSync, makeBlink, saccade } from '../../lipsync.js';
import { speakerPlan, speakerAccent, listenerAccent, phraseEnds, beats, fidgets, bodyLife } from '../../acting.js';
export { EXPR };

export async function setupInt(loc) {
  const st = studio(1920, 1080, { set: 'none' }); const { THREE, scene } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const set = loc === 'kitchen' ? kitchen(scene) : classroom(scene); (loc === 'kitchen' ? lightKitchen : lightClassroomDay)(st, scene);
  const nev = makeRig({ hoodie: '#D2512E' }); scene.add(nev.root);
  const jake = makeRig({ hoodie: '#3fae6a', shoe: '#3fae6a', iris: '#2a3a20', curl: false }); scene.add(jake.root);
  { const cap = new THREE.Group(); jake.head.add(cap); const m = new THREE.MeshPhysicalMaterial({ color: '#1f6b3f', roughness: .7, sheen: .4 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.392, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2.6), m); dome.castShadow = true; cap.add(dome);
    const brim = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); brim.scale.set(.2, .03, .2); brim.position.set(0, .24, .27); brim.rotation.x = .38; brim.castShadow = true; cap.add(brim);
    const btn = new THREE.Mesh(new THREE.SphereGeometry(.025, 12, 8), m); btn.position.y = .392; cap.add(btn); }
  const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.42)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const blobs = [nev, jake].map(c => { const b = new THREE.Mesh(new THREE.PlaneGeometry(.75, .55), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); b.rotation.x = -Math.PI / 2; scene.add(b); return [c, b]; });
  const render = (q = .95) => { blobs.forEach(([c, b]) => { const p = c.B.hips.getWorldPosition(new THREE.Vector3()); b.position.set(p.x, .006, p.z); b.rotation.z = -c.root.rotation.y; });
    st.composer.render(); return st.renderer.domElement.toDataURL('image/jpeg', q); };
  const TL = await (await fetch('/test/int/timeline.json')).json(), LN = await (await fetch('/test/int/lines.json')).json();
  return { ...st, V, set, nev, jake, render, TL, LN, lookShot: s => st.look(s.pos, s.tgt, s.fov) };
}

// pose windows: [t0, t1, poseFn(t), fadeIn, fadeOut]
export const windowed = (base, wins) => t => { let p = base(t); for (const [a, b, fn, fi = .3, fo = .3] of wins) { const k = Math.min(smooth((t - a) / fi), smooth((b - t) / fo)); if (k > 0) p = lerpPose(p, fn(t), k); } return p; };

// all the automatic acting for one character, built from the timeline: who = 'NEV' | 'JAKE'
export function actor(S, who, opts) { const { seed = 1, scriptWins = [], moods = {}, lines, skipBeats = [] } = opts;
  const mine = lines.filter(([k]) => S.LN[k].who === who), other = lines.filter(([k]) => S.LN[k].who !== who);
  const lip = makeLipSync(mine.map(([k]) => ({ start: S.TL.lines[k].start, phones: S.LN[k].phones, env: S.LN[k].env })), .02);
  const bs = mine.flatMap(([k]) => beats(S.LN[k].env).map(b => ({ ...b, t: b.t + S.TL.lines[k].start })));
  const plan = mine.filter(([k]) => !skipBeats.includes(k)).flatMap(([k], i) => speakerPlan(S.LN[k], S.TL.lines[k].start, { mood: moods[k] || 'calm', seed: seed + i, hand: i % 2 ? 'L' : 'R' }));
  const ends = other.flatMap(([k]) => phraseEnds(S.LN[k].words).map(x => x + S.TL.lines[k].start));
  const base = t => idle(STAND(), t, seed, 1);
  // fidgets fill the time when this character is neither gesturing on a beat nor doing a scripted action
  const busy = [...plan.map(([a, b]) => [a - .1, b + .1]), ...scriptWins.map(([a, b]) => [a - .2, b + .2]), ...(opts.busy || [])];
  const life = bodyLife(seed, opts.t0 ?? 0, opts.t1 ?? 120);
  const fid = fidgets(seed, opts.t0 ?? 0, opts.t1 ?? 120, { busy });
  const alive = fn => tt => idle(fn(tt), tt, seed, .8);    // keep breathing / sway under every fidget and gesture
  const raw = windowed(windowed(windowed(base, fid.map(([a, b, fn, fi, fo]) => [a, b, alive(fn), fi, fo])), plan.map(([a, b, fn]) => [a, b, alive(fn), .25, .3])), scriptWins.map(([a, b, fn, fi, fo]) => [a, b, alive(fn), fi, fo]));
  const pose = t => { const p = raw(t), a = speakerAccent(bs, 0, t), l = listenerAccent(ends, 0, t, { strength: .9 }); p.nod = (p.nod || 0) + a.nod + l.nod; p.tilt = (p.tilt || 0) + l.tilt * .6;
    const d = life(t); p.headYaw = (p.headYaw || 0) + d.headYaw; p.lean = (p.lean || 0) + d.lean; p.nod += d.nod; p.tilt += d.tilt; p.breath = (p.breath || 0) + d.breath;
    if (d.stepZ || d.stepLift) { const L = p.legs[d.foot]; if (L && L.t) { p.legs = { ...p.legs, [d.foot]: { ...L, t: L.t.clone().add(new S.THREE.Vector3(0, d.stepLift, d.stepZ)) } }; p.hipsOff = p.hipsOff.clone().add(new S.THREE.Vector3(0, 0, d.hipZ)); } }
    return p; };
  const blink = makeBlink(seed + 3);
  return { fid, lip, bs, ends, pose, blink, brow: t => speakerAccent(bs, 0, t).brow, sac: t => saccade(t, seed + 5) };
}
export const exprTrack = (track, t, dur = .35) => { let cur = track[0][1]; for (let i = 1; i < track.length; i++) { const [ti, e] = track[i]; if (t >= ti) { const k = Math.min(1, (t - ti) / dur); cur = mixFace(cur, e, k * k * (3 - 2 * k)); } } return cur; };
export const browUp = (e, d) => ({ ...e, brow: e.brow.map(([a, b, c]) => [a + d, b + d * .7, c]) });
