import * as THREE from 'three';
import { studio } from '../studio.js';
import { park } from '../env_park.js';
import { lightOutdoorDay } from '../env_schoolyard.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const st = studio(1920, 1080, { set: 'none' }); const { scene } = st; st.camera.far = 500; st.camera.updateProjectionMatrix();
const P = park(scene), Z = P.zones;
const VIEWS = { aerial: [V(0, 95, 70), V(2, 0, 0), 50], hill: [P.road.at(40, -6).p.add(V(0, 2, 0)), P.road.at(95, 0).p, 45], crest: [P.road.at(120, 6).p.add(V(0, 2.2, 0)), P.road.at(150, 0).p, 45],
  woods: [P.short.at(10).p.add(V(0, 1.6, 0)), P.short.at(25).p.add(V(0, .8, 0)), 50], mud: [Z.mud.clone().add(V(3, 2, 3)), Z.mud, 45], start: [P.road.at(-14, -9).p.add(V(0, 2, 0)), P.road.at(0, 0).p.add(V(0, 1.5, 0)), 45] };
window.shot = v => { const [c, t, f] = VIEWS[v]; lightOutdoorDay(st, scene, t, { size: 30 }); st.look(c, t, f); st.composer.render(); return st.renderer.domElement.toDataURL('image/jpeg', .88); };
window.info = () => JSON.stringify({ L: P.road.length, sA: P.road.sA, sB: P.road.sB, SL: P.short.length });
window.ready = true;
window.prof = () => JSON.stringify(Array.from({ length: 48 }, (_, i) => { const s = i * 5, q = P.road.at(s, 0); return [s, +q.p.x.toFixed(1), +q.p.z.toFixed(1), +q.p.y.toFixed(2), +(q.pitch * 57.3).toFixed(1)]; }));
VIEWS.top105 = [P.road.at(104, 0).p.add(V(0, 14, 2)), P.road.at(104, 0).p, 50];
VIEWS.low105 = [P.road.at(98, -4).p.add(V(0, 1.5, 0)), P.road.at(106, 0).p, 50];
