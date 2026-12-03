import { Renderer, Camera, Transform, Plane } from 'ogl';
import LinearMedia from './upstream/linear/Media.js';
import { lerp } from './upstream/circular/utils/math.js';
import { motionPermitted } from './section-techniques.js';

export function createReel(stage, records, initialIndex) {
  const canvas = document.createElement('canvas');
  if (location.protocol === 'file:' || !canvas.getContext('webgl2', { alpha: true })) return null;
  const renderer = new Renderer({ canvas, dpr: Math.min(devicePixelRatio || 1, 1.45), alpha: true });
  const gl = renderer.gl;
  gl.clearColor(.079, .103, .135, 0);
  const camera = new Camera(gl, { fov: 45 });
  camera.position.z = 18;
  const scene = new Transform();
  const geometry = new Plane(gl, { widthSegments: 28, heightSegments: 22 });
  const measurements = document.createElement('div');
  measurements.className = 'reel-measurements';
  measurements.setAttribute('aria-hidden', 'true');
  const visuals = [...records, ...records].map(entry => {
    const node = document.createElement('div');
    const image = document.createElement('img');
    image.src = entry.image.currentSrc || entry.image.src;
    node.append(image);
    measurements.append(node);
    return node;
  });
  stage.append(measurements, canvas);
  canvas.className = 'reel-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const viewport = {};
  const screen = {};
  let media;
  let stride = 0;
  let index = initialIndex;
  let active = false;
  let scroll = { current: 0, last: 0, target: 0 };

  function resize() {
    screen.width = stage.clientWidth;
    screen.height = stage.clientHeight;
    if (!screen.width || !screen.height) return;
    stride = screen.height * .65;
    measurements.style.setProperty('--reel-stride', stride + 'px');
    renderer.setSize(screen.width, screen.height);
    camera.perspective({ aspect: screen.width / screen.height });
    viewport.height = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z;
    viewport.width = viewport.height * camera.aspect;
    const height = viewport.height * stride * visuals.length / screen.height;
    if (!media) media = visuals.map(element => new LinearMedia({ element, stage, geometry, gl, height, scene, screen, viewport }));
    else media.forEach(item => item.onResize({ height, screen, viewport }));
    scroll = { current: index * -stride, last: index * -stride, target: index * -stride };
  }

  function frame() {
    if (!active || gl.isContextLost() || !media) return;
    scroll.current = motionPermitted() ? lerp(scroll.current, scroll.target, .094) : scroll.target;
    // The upstream renderer subtracts its wrapping offset; pass its original direction convention.
    const direction = scroll.current < scroll.last ? 'up' : 'down';
    media.forEach(item => item.update(scroll, direction));
    canvas.dataset.ready = String(Boolean(media[(index % media.length + media.length) % media.length]?.loaded));
    renderer.render({ scene, camera });
    scroll.last = scroll.current;
  }
  new ResizeObserver(resize).observe(stage);
  window.gsap.ticker.add(frame);
  return {
    canvas,
    step(amount) { index += amount; scroll.target = -index * stride; },
    drag(offset) { scroll.target = (-index - offset) * stride; },
    start() { if (active) return; active = true; canvas.hidden = false; resize(); frame(); },
    stop() { active = false; canvas.hidden = true; },
  };
}
