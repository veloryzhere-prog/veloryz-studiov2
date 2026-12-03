import { Renderer, Camera, Transform, Plane } from 'ogl';
import CircularMedia from './upstream/circular/Media.js';
import { motionPermitted } from './section-techniques.js';

export function circular(stage, records, initialIndex = 0) {
  const canvas = document.createElement('canvas');
  if (location.protocol === 'file:' || !canvas.getContext('webgl2', { alpha: true })) return null;
  const renderer = new Renderer({ canvas, dpr: Math.min(devicePixelRatio || 1, 1.45), alpha: true });
  const gl = renderer.gl;
  gl.clearColor(.079, .103, .135, 0);
  const camera = new Camera(gl, { fov: 43 });
  camera.position.z = 20;
  const scene = new Transform();
  const geometry = new Plane(gl, { widthSegments: 28, heightSegments: 24 });
  const viewport = {}, screen = {};
  const scroll = { current: 0, last: 0, target: 0 };
  let media = [], active = false, index = initialIndex, dragOffset = 0;
  const wrap = (n, length) => (n % length + length) % length;

  function resize() {
    screen.width = stage.clientWidth;
    screen.height = stage.clientHeight;
    if (!screen.width || !screen.height) return;
    renderer.setSize(screen.width, screen.height);
    camera.perspective({ aspect: screen.width / screen.height });
    viewport.height = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z;
    viewport.width = viewport.height * camera.aspect;
    media.forEach(item => item.onResize({ screen, viewport }));
    scroll.current = scroll.last = scroll.target = index;
  }
  resize();
  media = records.map((item, i) => new CircularMedia({
    geometry, gl, image: item.image.src, index: i, length: records.length, renderer, scene, screen, viewport,
  }));
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'orbit-canvas';
  stage.append(canvas);
  new ResizeObserver(resize).observe(stage);

  window.gsap.ticker.add((_time, elapsed) => {
    if (!active || gl.isContextLost()) return;
    const ease = 1 - Math.exp(-Math.min(elapsed || 16, 45) / 105);
    scroll.target = index + dragOffset;
    scroll.current += (scroll.target - scroll.current) * (motionPermitted() ? ease : 1);
    media.forEach(item => item.update(scroll));
    renderer.render({ scene, camera });
    canvas.dataset.ready = String(Boolean(media[wrap(index, media.length)]?.loaded));
    scroll.last = scroll.current;
  });
  return {
    canvas,
    start() { active = true; canvas.hidden = false; },
    stop() { active = false; canvas.hidden = true; },
    step(amount) { index += amount; dragOffset = 0; },
    drag(offset) { dragOffset = offset; },
  };
}
