// Engine Two — LOCATION registry. Every place the stories can happen, by name, with its light preset, named acting
// zones and ready crowd layouts. A story picks locations by name; the place looks the same in every episode
// (continuity), while each episode brings its own staging, camera paths, time of day and colour mood.
import * as THREE from 'three';
import { hallway, lightSchoolDay } from './env_hallway.js';
import { classroom, lightClassroomDay } from './env_classroom.js';
import { kitchen, lightKitchen } from './env_kitchen.js';
import { cafeteria, lightCafeteria } from './env_cafeteria.js';
import { schoolyard, lightOutdoorDay } from './env_schoolyard.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const W = (a, b, o = {}) => ({ kind: 'walker', from: a, to: b, ...o }), Gp = (at, n, o = {}) => ({ kind: 'group', at, n, ...o }), Sp = (pos, yaw, act) => ({ kind: 'spot', pos, yaw, act });
export const LOCATIONS = {
  hallway: { build: s => hallway(s), light: (st, s) => lightSchoolDay(st, s), zones: { center: V(0, 0, .6), lockers: V(-3, 0, -1.6), end: V(-6.5, 0, 0) },
    // heroes stand around z +.6; walkers use only the lanes BEHIND them (z -1.4..-.9): nobody crosses in front of a hero
    crowds: { busy: () => [W(V(-7, 0, -1.25), V(6.5, 0, -1.25)), W(V(6.5, 0, -.95), V(-7, 0, -.95), { t0: 4 }), W(V(-7, 0, -1.1), V(6.5, 0, -1.1), { t0: 9 }), W(V(6.5, 0, -1.3), V(-7, 0, -1.3), { t0: 13 }),
      Gp(V(-4.6, 0, -1.5), 3), Gp(V(3.6, 0, -1.6), 2, { act: 'laugh', rot: .3 }), Sp(V(-6.2, 0, -1.75), .2, 'phone'), Sp(V(1.9, 0, -1.8), -.3, 'lean'), Sp(V(5.4, 0, -1.7), 0, 'phone')],
      empty: () => [] } },
  classroom: { build: s => classroom(s), light: (st, s) => lightClassroomDay(st, s), zones: { front: V(0, 0, -1.2), desks: V(0, 0, 1.8), door: V(4.2, 0, -1.9) },
    crowds: { class: set => [[-3.3, .6], [-2.15, .6], [2.15, .6], [3.3, .6], [-3.3, 1.85], [2.15, 1.85], [3.3, 1.85], [-2.15, 3.1], [3.3, 3.1]].map(([x, z]) => Sp(V(x, 0, z + .5), Math.PI, 'sit')), empty: () => [] } },
  kitchen: { build: s => kitchen(s), light: (st, s) => lightKitchen(st, s), zones: { counter: V(.2, 0, -.85), table: V(2.9, 0, 1.3), door: V(-4, 0, .8) }, crowds: { empty: () => [] } },
  cafeteria: { build: s => cafeteria(s), light: (st, s) => lightCafeteria(st, s), zones: { aisle: V(-.6, 0, .3), counter: V(-1, 0, -2.6), windows: V(5.5, 0, 0) },
    crowds: { lunch: set => [...set.seats.filter((_, i) => (i * 7) % 10 < 7).map(s => Sp(s.pos, s.yaw, 'sit')), ...[0, 1, 2, 3].map(i => Sp(V(-3.5 + i * .75, 0, -2.6), Math.PI, i % 2 ? 'phone' : 'idle')),
      W(V(-6, 0, 4.4), V(5, 0, 4.4)), Gp(V(5.6, 0, -1.5), 3, { act: 'laugh' })], empty: () => [] } },
  schoolyard: { build: s => schoolyard(s), light: (st, s, focus) => lightOutdoorDay(st, s, focus), zones: null, outdoor: true,
    crowds: { morning: set => [W(V(-14, 0, -7.5), V(14, 0, -7.5)), W(V(14, 0, -6), V(-14, 0, -6), { t0: 5 }), W(V(0, 0, 14), V(0, 0, -8), { t0: 2 }), W(V(2, 0, 12), V(1, 0, -8), { t0: 7 }),
        Gp(V(-6, 0, -9.5), 3), Gp(V(6.5, 0, -10), 2, { act: 'laugh' }), Sp(V(-7, 0, -6), 0, 'sit'), Sp(V(7.4, 0, -6), 0, 'phone')],
      game: set => [...set.bleacherSeats.filter((_, i) => i % 2 === 0).map((s, i) => Sp(s.pos, s.yaw, i % 3 === 0 ? 'cheer' : 'sit'))],
      recess: set => [Gp(set.zones.playground.clone().add(V(-1, 0, -2)), 3), Sp(set.zones.playground.clone().add(V(-4, 0, 1)), 0, 'cheer'), W(set.zones.court.clone().add(V(-4, 0, -1)), set.zones.court.clone().add(V(4, 0, 1)), { speed: 1.8 }),
        Sp(set.zones.court.clone().add(V(3, 0, -2)), -1.2, 'clap'), Gp(set.zones.court.clone().add(V(-3, 0, 2.5)), 2, { act: 'laugh' })], empty: () => [] } },
};
export const zonesOf = (loc, set) => LOCATIONS[loc].zones || set.zones;
