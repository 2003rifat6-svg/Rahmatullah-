// Engine Two test studio: renderer, soft lights, glossy floor, neon wall, DOF + bloom.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
// Quality profile (step 0): no depth-of-field pass (it caused blurry ghost halos around fingers/edges),
// 4x MSAA on the composer render target (antialias:true is lost inside EffectComposer), sharper shadows.
export function studio(W = 1920, H = 1080, { dof = false, msaa = 4, shadow = 4096, set = 'neon' } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .9; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1a1838');
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .35;
  const camera = new THREE.PerspectiveCamera(30, W / H, .05, 100);
  scene.add(new THREE.HemisphereLight('#b9c4ff', '#3a2a40', .45));
  const key = new THREE.DirectionalLight('#fff1e2', 2.6); key.position.set(-2.5, 4.5, 5); key.castShadow = true; key.shadow.mapSize.set(shadow, shadow); key.shadow.radius = 4; key.shadow.bias = -.0004; key.shadow.normalBias = .01;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 3, bottom: -1, near: .5, far: 15 }); scene.add(key);
  const r1 = new THREE.DirectionalLight('#ff5fa8', 2.0); r1.position.set(-4, 2.5, -3); scene.add(r1);
  const r2 = new THREE.DirectionalLight('#5f8bff', 2.2); r2.position.set(4, 2.5, -3); scene.add(r2);
  const fl = new THREE.PointLight('#ffd9c0', 3, 8, 1.5); fl.position.set(0, 1.6, 3.2); scene.add(fl);
  if (set === 'neon') {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshPhysicalMaterial({ color: '#4a4466', roughness: .35, clearcoat: .6 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), new THREE.MeshStandardMaterial({ color: '#2b2f6a', roughness: .7 })); wall.position.set(0, 5, -5); scene.add(wall);
  for (let i = -5; i <= 5; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.6, 4.5, .2), new THREE.MeshStandardMaterial({ color: i % 2 ? '#353a7e' : '#262a5e', roughness: .6 })); p.position.set(i * 1.9, 2.25, -4.8); scene.add(p); }
  for (const [c, x, y, w, h] of [['#ff4fa0', -3.1, 2.4, .12, 3.6], ['#4fd8ff', 3.3, 2.6, .12, 3.8], ['#ffb84f', .6, 4.2, 3, .1]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .05), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, -4.65); scene.add(m); }
  }
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: msaa })); composer.addPass(new RenderPass(scene, camera));
  const bokeh = dof ? new BokehPass(scene, camera, { focus: 6, aperture: .003, maxblur: .007 }) : null; if (bokeh) composer.addPass(bokeh);
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), .2, .4, .97)); composer.addPass(new OutputPass());
  const look = (p, t, fov = 30) => { camera.position.copy(p); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(t); if (bokeh) bokeh.uniforms.focus.value = p.distanceTo(t); };
  return { THREE, renderer, scene, camera, composer, look, key, lights: { r1, r2, fl } };
}
