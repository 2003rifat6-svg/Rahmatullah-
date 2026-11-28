// Shared setup for Engine Two proof tests (A–G): hallway location, daylight preset, Nev + Jake rigs, helpers.
import { studio } from '../studio.js';
import { hallway, lightSchoolDay } from '../env_hallway.js';
import { makeRig, EXPR, mixFace } from '../rig.js';
export function setup({ jake = true } = {}) {
  const st = studio(1920, 1080, { set: 'none' }); const { THREE, scene } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z);
  hallway(scene); lightSchoolDay(st, scene);
  const nev = makeRig({ hoodie: '#D2512E' }); scene.add(nev.root);
  let jk = null;
  if (jake) { jk = makeRig({ hoodie: '#3fae6a', shoe: '#3fae6a', iris: '#2a3a20', curl: false }); scene.add(jk.root);
    const cap = new THREE.Group(); jk.head.add(cap); const m = new THREE.MeshPhysicalMaterial({ color: '#1f6b3f', roughness: .7, sheen: .4 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.392, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2.6), m); dome.castShadow = true; cap.add(dome);
    const brim = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); brim.scale.set(.2, .03, .2); brim.position.set(0, .24, .27); brim.rotation.x = .38; brim.castShadow = true; cap.add(brim);
    const btn = new THREE.Mesh(new THREE.SphereGeometry(.025, 12, 8), m); btn.position.y = .392; cap.add(btn); }
  // soft contact shadow blob under each character (cheap AO, follows the feet)
  const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.42)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const blobs = [nev, jk].filter(Boolean).map(c => { const b = new THREE.Mesh(new THREE.PlaneGeometry(.75, .55), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })); b.rotation.x = -Math.PI / 2; scene.add(b); return [c, b]; });
  const updateBlobs = () => blobs.forEach(([c, b]) => { const p = c.B.hips.getWorldPosition(new THREE.Vector3()); b.position.set(p.x, .004, p.z); b.rotation.z = -c.root.rotation.y; });
  const render = (q = .95) => { updateBlobs(); st.composer.render(); return st.renderer.domElement.toDataURL('image/jpeg', q); };
  const lookShot = s => st.look(s.pos, s.tgt, s.fov);
  return { ...st, V, nev, jake: jk, render, lookShot };
}
// expression with extra brow lift (speech accents)
export const browUp = (e, d) => ({ ...e, brow: e.brow.map(([a, b, c]) => [a + d, b + d * .7, c]) });
export const exprTrack = (track, t, dur = .35) => { let cur = track[0][1]; for (let i = 1; i < track.length; i++) { const [ti, e] = track[i]; if (t >= ti) cur = mixFace(cur, e, Math.min(1, (t - ti) / dur) ** 2 * (3 - 2 * Math.min(1, (t - ti) / dur))); } return cur; };
export { EXPR };
