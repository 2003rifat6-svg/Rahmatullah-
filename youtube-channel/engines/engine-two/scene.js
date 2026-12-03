// Engine Two — one-line scene setup: setupScene({ loc, cast, crowd, focus }) builds the studio, the named location
// with its light, the named cast (same looks in every story) and an optional crowd preset (or a custom layout).
// Returns { st, THREE, V, scene, set, zones, cast, crowd, render(q) }. Everything stays a pure function of t.
import * as THREE from 'three';
import { studio } from './studio.js';
import { LOCATIONS, zonesOf } from './locations.js';
import { makeCast } from './cast.js';
import { makeCrowd } from './crowd.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function setupScene({ loc, cast = ['nev', 'jake'], crowd = null, focus = null, crowdSeed = 1, W = 1920, H = 1080 }) {
  const L = LOCATIONS[loc]; if (!L) throw new Error('unknown location ' + loc);
  const st = studio(W, H, { set: 'none' }); const { scene } = st; if (L.outdoor) { st.camera.far = 400; st.camera.updateProjectionMatrix(); }
  const set = L.build(scene), zones = zonesOf(loc, set); L.light(st, scene, focus || Object.values(zones)[0]);
  const C = makeCast(scene, cast);
  const layout = !crowd ? [] : Array.isArray(crowd) ? crowd : (L.crowds[crowd] || (() => { throw new Error(`unknown crowd preset ${crowd} for ${loc}`); }))(set);
  const cr = makeCrowd(scene, layout, { seed: crowdSeed });
  // soft contact shadow under each cast member
  const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.42)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const blobs = Object.values(C).map(c => { const b = new THREE.Mesh(new THREE.PlaneGeometry(.75, .55), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); b.rotation.x = -Math.PI / 2; scene.add(b); return [c, b]; });
  const render = (q = .95, t = 0) => { cr.update(t, { heroes: Object.values(C).map(c => c.root.position.clone()) }); blobs.forEach(([c, b]) => { const p = c.B.hips.getWorldPosition(new THREE.Vector3()); b.position.set(p.x, .006, p.z); b.rotation.z = -c.root.rotation.y; b.scale.setScalar(c.root.scale.x); });
    st.composer.render(); return st.renderer.domElement.toDataURL('image/jpeg', q); };
  return { st, THREE, V, scene, set, zones, cast: C, crowd: cr, render, look: st.look };
}
