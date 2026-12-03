import * as THREE from 'three';
import { Renderer, Camera, Transform, Plane } from 'ogl';
import CircularMedia from './upstream/circular/Media.js';
import { lerp } from './upstream/circular/utils/math.js';
import { TypeTransition } from './upstream/kinetic/typeTransition.js';
import { createGridTransition } from './upstream/carousel/gridTransition.js';
import marble from './upstream/seam/seams/marble.js';
import { vertex as vertexShader, fragment as fragmentShader } from './shaders/veloryz-field.js';
import { createReel } from './gallery-reel.js';
import { motionPermitted } from './section-techniques.js';
import glass from './upstream/lookbook/effects/glass.js';
import { Overlay } from './upstream/pixel/overlay.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const { gsap, ScrollTrigger, Motion } = window;
const $ = (selector, node = document) => node.querySelector(selector);
const $$ = (selector, node = document) => [...node.querySelectorAll(selector)];

const concepts = $$('.work__track .case').map(card => {
  const image = $('img', card);
  return {
    card, image, name: $('.case__name', card).textContent,
    summary: $('.case__line', card).textContent, tag: $('.case__tag', card).textContent, source: card.dataset.source, id: card.dataset.catalogId,
    slug: $('.case__name', card).textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  };
});
const concept = $('#concept');
const gallery = $('#circular-gallery');
const typeLayer = $('.kinetic-layer', concept);
const transition = new TypeTransition(typeLayer);
const label = $('#concept-name');
const pixelLayer = $('.pixel-veil', concept);
const nextConcept = $('[data-next-concept]', concept);
let pixel;
const poster = $('.concept-cover img', concept);
let current = 0;
let launchButton;
let typeTimeline;
let animationMark = 0;

function showDialog(dialog) {
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  window.VeloryzScroll?.engine?.stop();
  document.body.classList.add('studio-dialog-open');
}

function revealTitle(title) {
  label.textContent = title;
  if (!motionPermitted()) return;
  gsap.fromTo(label,{y:9,clipPath:'inset(0 27% 0 0)'},{y:0,clipPath:'inset(0)',duration:.4,clearProps:'all'});
}
function showConcept(index, source, useType = true) {
  const entry = concepts[index];
  const mark = ++animationMark;
  if (source) launchButton = source;
  current = index;
  typeTimeline?.kill();
  typeLayer.classList.remove('is-playing');
  label.removeAttribute('aria-label');
  label.textContent = entry.name;
  poster.src = entry.image.currentSrc || entry.image.src;
  poster.alt = entry.image.alt;
  $('.concept-summary', concept).textContent = entry.summary;
  $('.concept-tag', concept).textContent = entry.tag;
  const sourceLink = $('.concept-source', concept);
  sourceLink.href = entry.source;
  const briefLink = $('.concept-brief', concept);
  if (briefLink && entry.id) briefLink.href = (document.body.dataset.root || './') + 'create/index.html?reference=' + encodeURIComponent(entry.id);
  if (gallery.open) gallery.close();
  showDialog(concept);
  history.replaceState(null, '', '#concept-' + entry.slug);

  if (!motionPermitted() || !useType) return;
  for (const line of transition.DOM.lines) line.textContent = entry.name;
  gsap.set([typeLayer, ...transition.DOM.lines], { clearProps: 'transform,opacity' });
  typeLayer.classList.add('is-playing');
  typeTimeline = transition.in();
  typeTimeline.eventCallback('onComplete', () => {
    if (mark !== animationMark) return;
    typeLayer.classList.remove('is-playing');
    revealTitle(entry.name);
  });
  typeTimeline.timeScale(2.25).play();
}
for (const [index, entry] of concepts.entries()) {
  const button = $('.case-open', entry.card);
  button.setAttribute('aria-label', 'View reference: ' + entry.name);
  button.addEventListener('click', () => showConcept(index, button));
}
nextConcept.addEventListener('click', async () => {
  const next = (current + 1) % concepts.length;
  if (!motionPermitted()) {
    showConcept(next, null, false);
    return;
  }
  const mark = animationMark;
  pixel ??= new Overlay(pixelLayer, { rows: 8, columns: 12 });
  nextConcept.disabled = true;
  const stagger = { grid: [8, 12], from: 'center', amount: .25 };
  try {
    await pixel.show({ duration: .22, stagger });
    if (concept.open && animationMark === mark) showConcept(next, null, false);
    await pixel.hide({ duration: .23, stagger: { ...stagger, from: 'edges' } });
  } finally {
    gsap.set(pixelLayer, { opacity: 0 });
    nextConcept.disabled = false;
  }
});

for (const dialog of $$('#concept,#circular-gallery')) {
  $('[data-close]', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (dialog === concept && !concept.open) {
      animationMark++;
      typeTimeline?.kill();
          typeLayer.classList.remove('is-playing');
      if (location.hash.startsWith('#concept-')) history.replaceState(null, '', '#work');
    }
    if (!concept.open && !gallery.open) {
      document.body.classList.remove('studio-dialog-open');
      window.VeloryzScroll?.engine?.start();
      launchButton?.focus({ preventScroll: true });
    }
  });
}

function syncConceptFromLocation() {
  const direct = concepts.findIndex(item => location.hash === '#concept-' + item.slug);
  if (direct >= 0) showConcept(direct, $('.case-open', concepts[direct].card), false);
  else if (concept.open) concept.close();
}
syncConceptFromLocation();
window.addEventListener('hashchange', syncConceptFromLocation);

const stage = $('.circular-stage', gallery);
const fallback = $('.carousel-fallback', stage);
const fallbackImage = document.createElement('img');
fallback.append(fallbackImage);
let orbitIndex = 0;
let orbitRenderer;
let orbitAttempted = false;
let reelRenderer;
let reelAttempted = false;
let galleryMode = 'orbit';
let warp;
let warpRun;
let dragStart = null;

function createOrbit() {
  const canvas = document.createElement('canvas');
  if (location.protocol === 'file:' || !canvas.getContext('webgl2', { alpha: true })) return null;
  const renderer = new Renderer({ canvas, dpr: Math.min(devicePixelRatio || 1, 1.5), alpha: true });
  const gl = renderer.gl;
  gl.clearColor(.075, .062, .105, 1);
  const camera = new Camera(gl, { fov: 45 });
  camera.position.z = 20;
  const scene = new Transform();
  const geometry = new Plane(gl, { heightSegments: 32, widthSegments: 44 });
  const screen = {};
  const viewport = {};
  let media = [];
  let scroll = { current: 0, last: 0, target: 0 };
  let active = false;
  function resize() {
    if (!stage.clientWidth || !stage.clientHeight) return;
    screen.width = stage.clientWidth;
    screen.height = stage.clientHeight;
    renderer.setSize(screen.width, screen.height);
    camera.perspective({ aspect: screen.width / screen.height });
    viewport.height = 2 * Math.tan((camera.fov * Math.PI / 180) / 2) * camera.position.z;
    viewport.width = viewport.height * camera.aspect;
    media.forEach(item => item.onResize({ screen, viewport }));
  }
  resize();
  const images = [...concepts, ...concepts];
  media = images.map((entry, index) => new CircularMedia({
    geometry, gl, image: entry.image.currentSrc || entry.image.src, index, length: images.length,
    renderer, scene, screen, viewport, text: entry.name,
  }));
  scroll.target = scroll.current = media[orbitIndex].x;
  canvas.setAttribute('aria-hidden', 'true');
  stage.prepend(canvas);
  canvas.className = 'orbit-canvas';
  new ResizeObserver(resize).observe(stage);
  const frame = () => {
    if (!active || gl.isContextLost()) return;
    scroll.current = reduced.matches ? scroll.target : lerp(scroll.current, scroll.target, .075);
    const direction = scroll.current >= scroll.last ? 'right' : 'left';
    media.forEach(item => item.update(scroll, direction));
    renderer.render({ scene, camera });
    scroll.last = scroll.current;
  };
  gsap.ticker.add(frame);
  return {
    step(amount) { scroll.target += amount * media[0].width; frame(); },
    start() { active = true; canvas.hidden = false; resize(); frame(); },
    stop() { active = false; canvas.hidden = true; },
  };
}

function updateOrbit() {
  const entry = concepts[orbitIndex];
  fallbackImage.src = entry.image.currentSrc || entry.image.src;
  fallbackImage.alt = entry.image.alt;
  $('.gallery-active', gallery).textContent = entry.name + ' · ' + (orbitIndex + 1) + ' of ' + concepts.length;
}
function stepOrbit(amount) {
  orbitIndex = (orbitIndex + amount + concepts.length) % concepts.length;
  orbitRenderer?.step(amount);
  reelRenderer?.step(amount);
  updateOrbit();
}

for (const button of $$('[data-open-gallery]')) {
  button.addEventListener('click', () => {
    launchButton = button;
    showDialog(gallery);
    updateOrbit();
    startGalleryMode();
    if (!reduced.matches && Motion?.animate) {
      Motion.animate(stage, { opacity: [.55, 1] }, { duration: .38 });
    }
  });
}
for (const button of $$('[data-gallery-step]')) {
  button.addEventListener('click', () => stepOrbit(Number(button.dataset.galleryStep)));
}
stage.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  stepOrbit(event.key === 'ArrowRight' ? 1 : -1);
});
stage.addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  dragStart = event.clientX;
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointerup', event => {
  if (dragStart === null) return;
  const delta = event.clientX - dragStart;
  dragStart = null;
  if (Math.abs(delta) > 32) stepOrbit(delta < 0 ? 1 : -1);
});
stage.addEventListener('pointercancel', () => { dragStart = null; });
function startGalleryMode() {
  orbitRenderer?.stop();
  reelRenderer?.stop();
  if (galleryMode === 'orbit' && !orbitAttempted) {
    orbitAttempted = true;
    try { orbitRenderer = createOrbit(); } catch (error) { console.warn('Circular gallery:', error); }
  }
  if (galleryMode === 'reel' && !reelAttempted) {
    reelAttempted = true;
    try { reelRenderer = createReel(stage, concepts, orbitIndex); } catch (error) { console.warn('Linear gallery:', error); }
  }
  const renderer = galleryMode === 'reel' ? reelRenderer : orbitRenderer;
  stage.dataset.renderer = renderer ? 'webgl' : 'static';
  stage.dataset.mode = galleryMode;
  renderer?.start();
}

for (const button of $$('[data-gallery-mode]')) {
  button.addEventListener('click', () => {
    if (galleryMode === button.dataset.galleryMode) return;
    galleryMode = button.dataset.galleryMode;
    $$('[data-gallery-mode]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    startGalleryMode();
  });
}

gallery.addEventListener('close', () => {
  orbitRenderer?.stop();
  reelRenderer?.stop();
});
$('.gallery-concept', gallery).addEventListener('click', () => {
  showConcept(orbitIndex, launchButton, false);
  if (reduced.matches) return;
  warp ??= createGridTransition(concept);
  if (!warp) {
    Motion?.animate(poster, { opacity: [.45, 1], scale: [1.06, 1] }, { duration: .43 });
    return;
  }
  const cover = $('.concept-cover', concept);
  const content = $('.concept-cover .grid__item-image', concept);
  if (!content) return;
  content.style.backgroundImage = `url("${poster.src}")`;
  warpRun?.progress(1);
  const mark = animationMark;
  warp.prepare(concept).then(() => {
    if (concept.open && animationMark === mark) warpRun = warp.animate(concept, 'in');
    else cover.querySelector('img').style.removeProperty('visibility');
  });
});

const shaderToggle = $('[data-shader-toggle]');
const shaderStage = $('#giats-stage');
const shaderCanvas = $('#giats-canvas');
const shaderStatus = $('#shader-status');
let shader;
let shaderAttempted = false;

function setupShader() {
  const gl = shaderCanvas.getContext('webgl2', { alpha: false });
  if (!gl) return null;
  const renderer = new THREE.WebGLRenderer({ canvas: shaderCanvas, context: gl });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 10);
  camera.position.z = 1;
  const scene = new THREE.Scene();
  const point = new THREE.Vector2(.1, .1);
  const uniforms = {
    time: { value: 0 }, viewport: { value: new THREE.Vector2(1, 1) }, pointer: { value: point.clone() },
  };
  const material = new THREE.ShaderMaterial({ uniforms, fragmentShader, vertexShader });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));
  let visible = false;
  let clock = 0;
  const draw = () => renderer.render(scene, camera);
  const resize = () => {
    if (shaderStage.hidden) return;
    const { clientWidth: width, clientHeight: height } = shaderStage;
    renderer.setSize(width, height, false);
    uniforms.viewport.value.set(width, height);
    draw();
  };
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(shaderStage);
  new ResizeObserver(resize).observe(shaderStage);
  shaderStage.addEventListener('pointermove', event => {
    const box = shaderStage.getBoundingClientRect();
    point.set((event.clientX - box.left) / box.width * 2 - 1, (event.clientY - box.top) / box.height * 2 - 1);
    if (reduced.matches) { uniforms.pointer.value.copy(point); draw(); }
  });
  gsap.ticker.add((_time, ms) => {
    if (!visible || shaderStage.hidden || !motionPermitted()) return;
    clock += Math.min(ms, 50) / 1000;
    uniforms.time.value = clock;
    uniforms.pointer.value.lerp(point, .08);
    draw();
  });
  resize();
  return { resize };
}

shaderToggle.addEventListener('click', () => {
  shaderStage.hidden = !shaderStage.hidden;
  shaderToggle.setAttribute('aria-pressed', String(!shaderStage.hidden));
  $('.m-btn__label', shaderToggle).textContent = shaderStage.hidden ? 'Explore the shader' : 'Hide shader';
  if (shaderStage.hidden) return;
  if (!shaderAttempted) {
    shaderAttempted = true;
    try { shader = setupShader(); } catch (error) { console.warn('VELORYZ shader:', error); }
  }
  shaderStatus.textContent = shader ? '' : 'This shader needs WebGL 2. You can still browse the site and use the test track.';
  shader?.resize();
});

async function attachMarble() {
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2');
  if (location.protocol === 'file:' || !gl || !motionPermitted()) return;
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  const image = new Image();
  image.src = 'assets/frame-cut/scarf.jpg';
  await image.decode().catch(() => {});
  if (!image.naturalWidth) return;
  const node = document.createElement('div');
  node.className = 'studio-seam';
  node.setAttribute('aria-hidden', 'true');
  const statement = $('#statement');
  statement.before(node);
  const listeners = [];
  const seam = {
    el: node, img: image, hero: $('#hero'), veil: [.77, .62, .65, .69],
    progress: 0, travel: 0, velocity: 0,
    room: { up: () => Math.min(145, innerHeight * .15), down: () => Math.min(145, innerHeight * .15) },
    onChange(callback) { listeners.push(callback); },
    photo: {
      box() {
        const width = seam.hero.clientWidth;
        const height = width * image.naturalHeight / image.naturalWidth;
        return { x: 0, y: seam.hero.offsetHeight - height, width, height };
      },
    },
  };
  try {
    marble(seam);
  } catch (error) {
    node.remove();
    console.warn('Marble seam:', error);
    return;
  }
  ScrollTrigger.create({
    trigger: node, start: 'top bottom', end: 'top top',
    onUpdate(trigger) {
      seam.progress = trigger.progress;
      seam.travel = trigger.progress * innerHeight;
      seam.velocity = trigger.getVelocity();
      listeners.forEach(listener => listener());
    },
  });
}
attachMarble();

const firstWork = concepts[0];
const glassHost = $('.case__media', firstWork.card);
async function addLookbookGlass() {
  if (location.protocol === 'file:' || !motionPermitted() || !matchMedia('(hover: hover)').matches) return;
  const probe = document.createElement('canvas');
  const context = probe.getContext('webgl2');
  if (!context) return;
  context.getExtension('WEBGL_lose_context')?.loseContext();
  await firstWork.image.decode().catch(() => {});
  if (!firstWork.image.naturalWidth) return;
  const card = document.createElement('div');
  card.className = 'look__card';
  card.setAttribute('aria-hidden', 'true');
  glassHost.append(card);
  firstWork.image.classList.add('look__img');
  try {
    glass([glassHost]);
  } catch (error) {
    glassHost.querySelector('.look__canvas')?.remove();
    card.remove();
    console.warn('Lookbook Glass:', error);
  }
}
const watchLookbook = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  watchLookbook.disconnect();
  addLookbookGlass();
}, { rootMargin: '80px' });
watchLookbook.observe(glassHost);
