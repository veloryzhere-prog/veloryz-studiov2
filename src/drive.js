import * as THREE from 'three';
import { createVehicleWorld, obstacles } from './vehicle-world.js';
import { canRunHeavyMotion } from './motion-budget.js';

const canvas = document.querySelector('#track');
const status = document.querySelector('#status');
const controls = [...document.querySelectorAll('[data-key]')];
const inputs = new Set();
const keys = new Set(controls.map(control => control.dataset.key));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const hint = 'Arrow keys or hold the controls';

function setKey(key, enabled) {
  if (enabled) inputs.add(key);
  else inputs.delete(key);
  controls.find(control => control.dataset.key === key)?.setAttribute('aria-pressed', String(enabled));
}
canvas.addEventListener('keydown', event => {
  if (!keys.has(event.key)) return;
  event.preventDefault();
  setKey(event.key, true);
});
window.addEventListener('keyup', event => setKey(event.key, false));
function releaseKeys() {
  for (const key of inputs) setKey(key, false);
}
canvas.addEventListener('blur', releaseKeys);
window.addEventListener('blur', releaseKeys);
for (const button of controls) {
  const press = event => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    setKey(button.dataset.key, true);
  };
  const release = () => setKey(button.dataset.key, false);
  button.addEventListener('pointerdown', press);
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
  button.addEventListener('keydown', event => {
    if (!['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    setKey(button.dataset.key, true);
  });
  button.addEventListener('keyup', release);
  button.addEventListener('blur', release);
}

function renderCanvas() {
  const ctx = canvas.getContext('2d');
  const resize = () => {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    canvas.width = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.5));
    canvas.height = Math.round(canvas.clientHeight * Math.min(devicePixelRatio, 1.5));
  };
  new ResizeObserver(resize).observe(canvas);
  resize();
  return vehicle => {
    const { width, height } = canvas;
    const scale = Math.min(width / 50, height / 27);
    ctx.fillStyle = '#181324';
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#2c2540';
    ctx.fillRect(-24, -13, 48, 26);
    ctx.strokeStyle = '#b6a2e340';
    ctx.lineWidth = .05;
    for (let i = -24; i <= 24; i += 3) {
      ctx.beginPath(); ctx.moveTo(i, -13); ctx.lineTo(i, 13); ctx.stroke();
    }
    for (let i = -12; i <= 12; i += 3) {
      ctx.beginPath(); ctx.moveTo(-24, i); ctx.lineTo(24, i); ctx.stroke();
    }
    ctx.strokeStyle = '#b8a2f3';
    ctx.strokeRect(-23, -12, 46, 24);
    ctx.setLineDash([.6, .45]);
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.stroke();
    ctx.setLineDash([]);
    for (const item of obstacles) {
      ctx.fillStyle = '#d999e1';
      ctx.fillRect(item.x - item.length / 2, item.z - item.width / 2, item.length, item.width);
    }
    ctx.translate(vehicle.position.x, vehicle.position.z);
    ctx.rotate(-Math.atan2(-vehicle.forward.z, vehicle.forward.x));
    ctx.fillStyle = '#151021';
    for (const x of [-.87, .87]) for (const z of [-.85, .85]) ctx.fillRect(x - .29, z - .21, .58, .42);
    ctx.fillStyle = '#a981ff';
    ctx.fillRect(-1.35, -.7, 2.7, 1.4);
    ctx.fillStyle = '#e3ccff';
    ctx.fillRect(-.55, -.52, .9, 1.04);
    ctx.fillStyle = '#fff2bc';
    for (const z of [-.5, .5]) ctx.fillRect(1.15, z - .09, .19, .18);
    ctx.restore();
  };
}

function renderWebGL(context) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.55));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#171321');
  scene.fog = new THREE.FogExp2('#171321', .018);
  const camera = new THREE.PerspectiveCamera(47, 1, .1, 100);
  const sun = new THREE.DirectionalLight('#fff2ff', 3.1);
  sun.position.set(-6, 12, -8);
  scene.add(sun, new THREE.HemisphereLight('#d7c6ff', '#503268', 2.25));
  const floor = new THREE.Mesh(new THREE.BoxGeometry(48, .36, 26), new THREE.MeshStandardMaterial({ color: '#463c57', roughness: .87 }));
  floor.position.y = -.18;
  const grid = new THREE.GridHelper(48, 32, '#b590f5', '#716185');
  grid.position.y = .012;
  grid.scale.z = 26 / 48;
  scene.add(floor, grid);
  const accent = new THREE.MeshStandardMaterial({ color: '#cd83c6', roughness: .65 });
  for (const { x, z, width, length, height } of obstacles) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(length, height, width), accent);
    mesh.position.set(x, height / 2, z);
    scene.add(mesh);
  }
  const car = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: '#9869ff', roughness: .43, metalness: .45 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.72, .7, 1.48), material);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(.93, .42, 1.19), new THREE.MeshStandardMaterial({ color: '#c3acf8', roughness: .3, metalness: .55 }));
  body.position.y = -.08;
  cabin.position.set(-.12, .41, 0);
  car.add(body, cabin);
  const wheelMaterial = new THREE.MeshStandardMaterial({ color: '#20162e', roughness: .9 });
  const wheelGeometry = new THREE.CylinderGeometry(.4, .4, .23, 18);
  wheelGeometry.rotateX(Math.PI / 2);
  const wheels = Array.from({ length: 4 }, () => new THREE.Mesh(wheelGeometry, wheelMaterial));
  car.add(...wheels);
  scene.add(car);
  const chase = new THREE.Vector3();
  const target = new THREE.Vector3();
  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();
  return (vehicle, dt) => {
    car.position.copy(vehicle.position);
    car.quaternion.copy(vehicle.quaternion);
    vehicle.wheels.items.forEach((wheel, index) => {
      wheels[index].position.copy(wheel.basePosition);
      wheels[index].position.y -= wheel.suspensionLength ?? 1;
      wheels[index].rotation.y = vehicle.controller.wheelSteering(index) ?? 0;
      wheels[index].rotation.z = vehicle.controller.wheelRotation(index) ?? 0;
    });
    chase.copy(car.position).addScaledVector(vehicle.forward, -7.5).addScaledVector(vehicle.sideward, 4);
    chase.y = 5.6;
    if (reduced.matches || !camera.position.lengthSq()) camera.position.copy(chase);
    else camera.position.lerp(chase, 1 - Math.exp(-dt * 6));
    target.copy(car.position).addScaledVector(vehicle.forward, 1.5);
    camera.lookAt(target);
    renderer.render(scene, camera);
  };
}

async function start() {
  const world = await createVehicleWorld();
  const context = canvas.getContext('webgl2', { antialias: true });
  const render = context ? renderWebGL(context) : renderCanvas();
  canvas.dataset.renderer = context ? 'webgl' : 'canvas';
  status.textContent = hint;
  document.querySelector('#reset').addEventListener('click', () => {
    inputs.clear();
    controls.forEach(control => control.setAttribute('aria-pressed', 'false'));
    world.reset();
    canvas.focus({ preventScroll: true });
    status.textContent = 'Vehicle reset. ' + hint;
  });
  let last = performance.now();
  let accumulated = 0;
  let frameId = 0;
  function frame(now) {
    const elapsed = Math.min(.1, (now - last) / 1000);
    accumulated += elapsed;
    last = now;
    while (accumulated >= 1 / 60) {
      world.tick({
        accelerating: Number(inputs.has('ArrowUp')) - Number(inputs.has('ArrowDown')),
        steering: Number(inputs.has('ArrowLeft')) - Number(inputs.has('ArrowRight')),
        boosting: Number(inputs.has('Shift')),
        braking: Number(inputs.has(' ')),
      });
      accumulated -= 1 / 60;
    }
    canvas.dataset.position = world.vehicle.position.toArray().map(value => value.toFixed(2)).join(',');
    render(world.vehicle, elapsed);
    frameId = requestAnimationFrame(frame);
  }
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      cancelAnimationFrame(frameId);
      frameId = 0;
      releaseKeys();
    } else if (!frameId) {
      last = performance.now();
      accumulated = 0;
      frameId = requestAnimationFrame(frame);
    }
  }).observe(canvas);
}
function showPoster() {
  const host = canvas.closest('[data-track-host]');
  host?.setAttribute('data-mobile-poster', '');
  canvas.hidden = true;
  controls.forEach(button => { button.disabled = true; });
  const reset = document.getElementById('reset');
  if (reset) reset.disabled = true;
  status.textContent = 'Static track preview. The interactive track is available on supported desktop devices.';
}

if (canRunHeavyMotion()) start().catch(error => {
  console.error('Vehicle physics could not start:', error);
  showPoster();
});
else showPoster();
