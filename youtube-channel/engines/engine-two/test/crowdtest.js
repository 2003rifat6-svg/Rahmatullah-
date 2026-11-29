// Crowd test: full school hallway (walkers both ways, groups chatting at the lockers, phone, leaning) and a busy
// cafeteria (students eating/talking at tables, a line at the counter, walkers). Nev + Jake (hero rigs) in the middle
// to show that the crowd matches the heroes' style and stays behind them.
import { studio } from '../studio.js';
import { hallway, lightSchoolDay } from '../env_hallway.js';
import { cafeteria, lightCafeteria } from '../env_cafeteria.js';
import { makeRig, EXPR } from '../rig.js';
import { STAND, idle, applyPose } from '../anim.js';
import { makeCrowd } from '../crowd.js';
const st = studio(1920, 1080, { set: 'none' }); const { THREE, scene } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z);
const LOC = window.LOC || (await (await fetch('/test/loc.json')).json()).loc;
let crowd, NP, JP, cams;
if (LOC === 'cafeteria') { const S = cafeteria(scene); lightCafeteria(st, scene);
  const seats = S.seats.filter((_, i) => (i * 7) % 10 < 7);                                      // ~70% of seats taken
  const L = seats.map((s, i) => ({ kind: 'spot', pos: s.pos, yaw: s.yaw, act: 'sit' }));
  crowd = makeCrowd(scene, [...L,
    ...[0, 1, 2, 3].map(i => ({ kind: 'spot', pos: V(-3.5 + i * .75, 0, -2.6), yaw: Math.PI, act: i % 2 ? 'phone' : 'idle' })),          // line at the counter
    { kind: 'walker', from: V(-6, 0, .0), to: V(5.5, 0, .0) }, { kind: 'walker', from: V(5.5, 0, 2.3), to: V(-6, 0, 2.3), t0: 3 }, { kind: 'walker', from: V(-6, 0, 4.4), to: V(5, 0, 4.4), t0: 6 },
    { kind: 'group', at: V(5.6, 0, -1.5), n: 3, act: 'laugh' }], { seed: 3 });
  // seated extras alternate eat / talk / laugh over time
  crowd.agents.slice(0, L.length).forEach((a, i) => { const f = a.f; a.f = t => ({ ...f(t), act: 'sit' }); a.eat = i; });
  const upd = crowd.update; crowd.update = (t, o) => { upd(t, o); crowd.agents.slice(0, L.length).forEach((a, i) => { const k = Math.floor((t + i * 1.3) / 2.5) % 3; const x = a.x;
    // sitting body + arm action on top
    x.A.R.sh.rotation.x = k === 0 ? -.55 - Math.max(0, Math.sin(t * 1.3 + i)) * .5 : -.3; x.A.R.el.rotation.x = k === 0 ? -1.5 : -.9; x.A.L.sh.rotation.x = -.35; x.A.L.el.rotation.x = -1.0;
    x.mouth.scale.y = .035 + (k === 1 ? Math.max(0, Math.sin(t * 9 + i)) * .06 : k === 2 ? .06 : 0); x.torso.rotation.x = k === 2 ? -.08 * Math.abs(Math.sin(t * 7)) : .05; }); };
  NP = V(-1.2, 0, .3); JP = V(.2, 0, .25);
  cams = { a: [V(-.5, 2.9, 4.6), V(-.6, .8, -1.6)], b: [V(6.3, 2.3, 4.5), V(-1, .8, -.3)], c: [V(-6.4, 2.1, 4.4), V(.6, .8, -.6)] };
} else { hallway(scene); lightSchoolDay(st, scene);
  crowd = makeCrowd(scene, [
    { kind: 'walker', from: V(-7, 0, -.9), to: V(6.5, 0, -.9) }, { kind: 'walker', from: V(6.5, 0, -.6), to: V(-7, 0, -.6), t0: 4 },
    { kind: 'walker', from: V(-7, 0, .9), to: V(6.5, 0, .9), t0: 2 }, { kind: 'walker', from: V(6.5, 0, 1.3), to: V(-7, 0, 1.3), t0: 7 },
    { kind: 'walker', from: V(-7, 0, 2.2), to: V(6.5, 0, 2.2), t0: 1 }, { kind: 'walker', from: V(6.5, 0, 2.6), to: V(-7, 0, 2.6), t0: 5 },
    { kind: 'walker', from: V(-7, 0, .2), to: V(6.5, 0, .2), t0: 9 }, { kind: 'walker', from: V(6.5, 0, 1.8), to: V(-7, 0, 1.8), t0: 11 },
    { kind: 'group', at: V(-4.6, 0, -1.3), n: 3 }, { kind: 'group', at: V(3.3, 0, -1.4), n: 2, act: 'laugh', rot: .3 }, { kind: 'group', at: V(-2.4, 0, 2.9), n: 4, rot: .4 },
    { kind: 'spot', pos: V(-6.2, 0, -1.75), yaw: .2, act: 'phone' }, { kind: 'spot', pos: V(1.6, 0, -1.75), yaw: -.3, act: 'lean' }, { kind: 'spot', pos: V(5.4, 0, -1.7), yaw: 0, act: 'phone' },
    { kind: 'spot', pos: V(2.9, 0, -1.6), yaw: 0, act: 'sit' }], { seed: 1 });
  NP = V(-.75, 0, -.3); JP = V(.65, 0, -.35);
  cams = { a: [V(.2, 1.9, 6.0), V(-.3, 1.0, -1.2)], b: [V(-6.5, 1.65, 3.2), V(2, 1.1, -.6)], c: [V(5.5, 1.7, 3.4), V(-2.5, 1.0, -.6)] };
}
const nev = makeRig({ hoodie: '#D2512E', outlineW: .0085 }), jake = makeRig({ hoodie: '#3fae6a', shoe: '#3fae6a', curl: false, outlineW: .0085 }); scene.add(nev.root, jake.root);
window.frame = (t, q = .95, view = 'a') => {
  crowd.update(t, { heroes: [NP, JP] });
  applyPose(nev, idle(STAND(), t, 1, 1), { pos: NP, yaw: .5, look: jake.headCenter().lerp(V(0, 1.5, 6), .3) }); nev.setFace({ expr: EXPR.happy, gaze: nev.gazeAt(jake.headCenter()) });
  applyPose(jake, idle(STAND(), t, 4, 1), { pos: JP, yaw: -.5, look: nev.headCenter().lerp(V(0, 1.5, 6), .3) }); jake.setFace({ expr: EXPR.neutral, gaze: jake.gazeAt(nev.headCenter()) });
  const [p, tg] = cams[window.VIEW || view]; const k = t / 6; st.look(p.clone().add(V(-.6 * k, 0, -.4 * k)), tg, 36);
  st.composer.render(); return st.renderer.domElement.toDataURL('image/jpeg', q); };
window.shot = v => { const [view, t] = v.split('@'); return window.frame(+(t || 2), .92, view); };
window.crowd = crowd; window.heroes = [NP, JP]; window.ready = true;
