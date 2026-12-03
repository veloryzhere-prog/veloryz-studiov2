import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { motionPermitted } from './section-techniques.js';

const localHost = location.protocol === 'file:';
const modelUrl = (document.body.dataset.root || './') + 'assets/brand/veloryz-logo.glb';
const loader = new GLTFLoader();
let officialModel;
const getOfficialModel = () => officialModel ??= loader.loadAsync(modelUrl).then(gltf => gltf.scene);

function loadRoomColor(renderer) {
  const world = new THREE.Scene();
  world.background = new THREE.Color('#3d274e');
  const geometry = new THREE.PlaneGeometry(1, 1);
  for (const [position, shade, strength, scale] of [
    [[-4, 4, 3], '#ffd3fa', 4, [4, 2]], [[3, 1, -2], '#a5a3ff', 4.2, [3, 4]], [[0, -3, 3], '#ffb1dc', 2.7, [4, 1]],
  ]) {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(shade).multiplyScalar(strength) });
    const card = new THREE.Mesh(geometry, material);
    card.position.set(...position);card.lookAt(0, 0, 0);card.scale.set(...scale, 1);
    world.add(card);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(world, .1);
  pmrem.dispose();
  geometry.dispose();
  world.children.forEach(child => child.material.dispose());
  return target.texture;
}

function wireRoom(world) {
  // TSROW Void Geometry Engine pattern, with independently arranged studio shapes.
  const group = new THREE.Group();
  const shapes = [new THREE.OctahedronGeometry(.13), new THREE.IcosahedronGeometry(.18, 0), new THREE.TetrahedronGeometry(.14)];
  const frame = new THREE.LineBasicMaterial({ color: '#b18ce2', transparent: true, opacity: .28 });
  for (let n = 0; n < 17; n++) {
    const shape = shapes[n % shapes.length];
    const line = new THREE.LineSegments(new THREE.EdgesGeometry(shape), frame);
    line.position.set(Math.cos(n * 2.4) * 3.05, Math.sin(n * 2.4) * 1.52, (n % 7) * .2 - .9);
    line.rotation.set(.2 * n, .7 * n, 0);
    group.add(line);
  }
  shapes.forEach(shape => shape.dispose());
  world.add(group);
  return group;
}

export async function renderModel(canvas, isHero) {
  if (localHost) return null;
  const ctx = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!ctx) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context: ctx, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.45));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  const world = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(isHero ? 33 : 35, 1, .1, 35);
  world.environment = loadRoomColor(renderer);
  world.add(new THREE.HemisphereLight('#fff1ff', '#4d2d5f', 1.7));
  const light = new THREE.DirectionalLight('#e6d3ff', 2);
  light.position.set(-4, 4, 5);world.add(light);
  const mesh = (await getOfficialModel()).clone(true);
  const box = new THREE.Box3().setFromObject(mesh);
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const group = new THREE.Group();
  group.add(mesh);
  mesh.position.sub(sphere.center);
  group.scale.setScalar(1.62 / sphere.radius);
  world.add(group);
  const wire = isHero ? null : wireRoom(world);
  function draw(radius, pitch, yaw, phase) {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight || ctx.isContextLost()) return;
    if (camera.aspect !== clientWidth / clientHeight || canvas.dataset.width !== String(clientWidth)) {
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight, false);
      canvas.dataset.width = String(clientWidth);
    }
    camera.position.set(radius * Math.sin(yaw), radius * Math.sin(pitch), radius * Math.cos(yaw));
    camera.lookAt(0, 0, 0);
    if (wire) wire.rotation.y = phase * .23;
    group.rotation.z = isHero ? -.11 : -.065;
    group.position.y = motionPermitted() ? Math.sin(phase * 1.55) * .10 : 0;
    renderer.render(world, camera);
  }
  return { draw };
}

