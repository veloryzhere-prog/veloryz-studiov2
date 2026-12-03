import * as THREE from 'three';
import { renderModel } from './logo-renderer.js';
import { createKeyInput, isTypingTarget } from './upstream/naresh/input.ts';
import { generateSplinePath } from './upstream/asad/generateSplinePath.js';
import { TextReveal } from './upstream/superfluid/TextReveal.js';
import { motionPermitted, orbitGlyphs } from './section-techniques.js';

const $ = (selector, node = document) => node.querySelector(selector);
const $$ = (selector, node = document) => [...node.querySelectorAll(selector)];
const { gsap, ScrollTrigger, Motion } = window;
const clock = window.VeloryzMotionClock;
const backdrop = $('.sculpture-viewport');
const splitPreference = matchMedia('(prefers-reduced-motion: reduce)');
let scene;
let interacting = false;
const initial = { yaw: -.18, pitch: -.09, radius: 7 };
const goal = { ...initial };
const actual = { ...initial };
const held = new Set();
const sources = { left: 'ArrowLeft', right: 'ArrowRight', near: 'ArrowUp', far: 'ArrowDown' };
const controls = Object.entries(sources).map(([nodeId, shortcut]) => ({ nodeId, skill: { shortcut } }));
const input = createKeyInput(controls, controls.length);
let last = 0;
let artPhase = 0;
const cinema = { yaw: .22, pitch: .10, radius: .6 };

function setControl(button, enabled) {
  button.setAttribute('aria-pressed', String(enabled));
}
input.subscribe((key, pressed) => {
  if (pressed) held.add(key.nodeId);
  else held.delete(key.nodeId);
  const button = $(`[data-logo-control="${key.nodeId}"]`);
  if (button) setControl(button, pressed);
  if (pressed) {
    const direction = key.nodeId;
    if (direction === 'left' || direction === 'right') goal.yaw += direction === 'left' ? -.17 : .17;
    else goal.radius = THREE.MathUtils.clamp(goal.radius + (direction === 'near' ? -.5 : .5), 4.8, 9.5);
  }
});

backdrop.addEventListener('keydown', event => {
  if (isTypingTarget(event.target)) return;
  const mapped = input.shortcuts.get(event.code);
  if (!mapped) return;
  event.preventDefault();
  input.press('keyboard-' + event.code, mapped.nodeId);
});
window.addEventListener('keyup', event => input.release('keyboard-' + event.code));
window.addEventListener('blur', () => input.releaseAll());
backdrop.addEventListener('blur', () => {
  for (const shortcut of Object.values(sources)) input.release('keyboard-' + shortcut);
});

for (const button of $$('[data-logo-control]')) {
  button.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    input.press('pointer-' + event.pointerId, button.dataset.logoControl);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(name, event => input.release('pointer-' + event.pointerId));
  }
  button.addEventListener('click', event => {
    if (event.detail > 0) return;
    input.press('key-button', button.dataset.logoControl);
    input.release('key-button');
  });
}
$('[data-logo-reset]').addEventListener('click', () => {
  input.releaseAll();
  Object.assign(goal, initial);
});

let drag;
backdrop.addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: goal.yaw, pitch: goal.pitch };
  interacting = true;
  if (event.pointerType === 'mouse') backdrop.setPointerCapture(event.pointerId);
});
backdrop.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  // ITom's touch-glance pattern. Limit pitch and interpolate it on the shared frame.
  goal.yaw = drag.yaw + (event.clientX - drag.x) * .012;
  goal.pitch = THREE.MathUtils.clamp(drag.pitch - (event.clientY - drag.y) * .006, -.56, .56);
});
for (const name of ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture']) {
  backdrop.addEventListener(name, () => { drag = null; interacting = false; });
}

// Andrew Woan's selection-in-space pattern: use original studio objects for navigation.
const checkpoints = [
  { name: 'Design library', link: '#library', x: '20%', y: '67%' },
  { name: 'Studio studies', link: '#again', x: '72%', y: '26%' },
  { name: 'Test track', link: 'drive.html', x: '75%', y: '71%' },
];
for (const entry of checkpoints) {
  const portal = document.createElement('a');
  portal.className = 'sculpture-point'; portal.href = entry.link; portal.textContent = entry.name;
  portal.style.left = entry.x; portal.style.top = entry.y;
  backdrop.append(portal);
}
const glyphs = document.createElement('div');
glyphs.className = 'sculpture-type';
glyphs.setAttribute('aria-hidden', 'true');
for (const letter of 'VELORYZ·STUDIO·') {
  const glyph = document.createElement('span');
  glyph.dataset.orbitGlyph = '';
  glyph.textContent = letter;
  glyphs.append(glyph);
}
backdrop.prepend(glyphs);

const key = Symbol('official-logo');
const observer = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) clock.request(key, tick);
  else { clock.cancel(key); last = 0; }
});
observer.observe(backdrop);
async function startScene() {
  try {
    scene = await renderModel($('#official-stage'), false);
  } catch (error) { console.warn('Official GLB:', error); }
  if (scene) backdrop.dataset.renderer = 'webgl';
  $('#sculpture-renderer').textContent = scene ? '3D model' : 'Interactive logo';
}
const loadObserver = new IntersectionObserver(([entry], io) => {
  if (!entry.isIntersecting) return;
  startScene();
  io.disconnect();
}, { rootMargin: '200px' });
loadObserver.observe(backdrop);

function tick(ms) {
  const delta = last > 0 ? Math.min((ms - last) / 1000, .06) : 1 / 60;
  last = ms;
  const active = motionPermitted();
  if (held.has('left')) goal.yaw -= delta * 1.52;
  if (held.has('right')) goal.yaw += delta * 1.52;
  if (held.has('near')) goal.radius = Math.max(4.8, goal.radius - delta * 2.3);
  if (held.has('far')) goal.radius = Math.min(9.5, goal.radius + delta * 2.3);
  if (active) artPhase += delta;
  const spring = active ? 1 - Math.exp(-delta * 8.4) : 1;
  actual.pitch = THREE.MathUtils.lerp(actual.pitch, goal.pitch, spring);
  actual.yaw = THREE.MathUtils.lerp(actual.yaw, goal.yaw, spring);
  actual.radius = THREE.MathUtils.lerp(actual.radius, goal.radius, spring);
  const idle = active && !interacting ? .19 * Math.sin(artPhase * .53) : 0;
  const cinemaWeight = active && !interacting ? 1 : 0;
  const fallback = $('.logo-fallback', backdrop);
  fallback.style.setProperty('--yaw', (actual.yaw + idle) * 38 + 'deg');
  fallback.style.setProperty('--pitch', actual.pitch * 44 + 'deg');
  fallback.style.setProperty('--zoom', String(7 / actual.radius));
  orbitGlyphs(glyphs, artPhase);
  scene?.draw(actual.radius + cinema.radius * cinemaWeight, actual.pitch + cinema.pitch * cinemaWeight,
    actual.yaw + idle + cinema.yaw * cinemaWeight, artPhase);
  clock.request(key, tick);
}

const heroHost = $('#hero-brand-aperture');
const heroImage = $('.hero__img', heroHost);
const heroKey = Symbol('official-hero-logo');
const hero = $('#hero');
const cameraOffset = { yaw: 0, pitch: 0 };
const inputOffset = { yaw: 0, pitch: 0 };
let heroVisible = false;
let heroCovered = false;
let heroArt;
let heroPhase = 0;
let moved = { x: 0, y: 0 };
let heroLast = 0;
let heroDrag;
let heroStarted = false;

function heroTick(ms) {
  if (!heroVisible || heroCovered) return;
  const enabled = motionPermitted();
  const delta = heroLast > 0 ? Math.min((ms - heroLast) / 1000, .06) : 1 / 60;
  heroLast = ms;
  if (enabled) heroPhase += delta;
  const blend = enabled && !heroDrag ? 1 - Math.exp(-delta * 10) : 1;
  const aimYaw = inputOffset.yaw + (enabled ? moved.x * .33 : 0);
  const aimPitch = inputOffset.pitch + (enabled ? moved.y * .23 : 0);
  cameraOffset.yaw += (aimYaw - cameraOffset.yaw) * blend;
  cameraOffset.pitch += (aimPitch - cameraOffset.pitch) * blend;
  const idle = enabled && !heroDrag ? Math.sin(heroPhase * .7) * .16 : 0;
  const yaw = cameraOffset.yaw + idle;
  heroImage.style.setProperty('--hero-yaw', (Math.sin(yaw) * 51).toFixed(2) + 'deg');
  heroImage.style.setProperty('--hero-pitch', (-cameraOffset.pitch * 72).toFixed(2) + 'deg');
  heroImage.style.setProperty('--hero-drift', (Math.sin(heroPhase * 1.45) * 3).toFixed(2) + 'px');
  heroArt?.draw(7.6, -.12 + cameraOffset.pitch, -.28 + yaw, heroPhase);
  if (enabled) clock.request(heroKey, heroTick);
}

const drawHero = () => clock.request(heroKey, heroTick);
new IntersectionObserver(async ([entry]) => {
  heroVisible = entry.isIntersecting;
  if (!heroVisible) { clock.cancel(heroKey); heroLast = 0; return; }
  drawHero();
  if (heroStarted) return;
  heroStarted = true;
  const canvas = $('#hero-official-canvas');
  try { heroArt = await renderModel(canvas, true); }
  catch (error) { console.warn('Hero GLB:', error); }
  if (heroArt) {
    heroHost.classList.add('has-official-model');
    canvas.addEventListener('webglcontextlost', () => heroHost.classList.remove('has-official-model'), { once: true });
  }
  drawHero();
}).observe(heroHost);

hero.addEventListener('pointermove', event => {
  if (!motionPermitted() || event.pointerType !== 'mouse' || heroDrag) return;
  const bounds = hero.getBoundingClientRect();
  moved = { x: (event.clientX - bounds.left) / bounds.width * 2 - 1, y: (event.clientY - bounds.top) / bounds.height * 2 - 1 };
  drawHero();
});
hero.addEventListener('pointerleave', () => { moved = { x: 0, y: 0 }; });
heroHost.addEventListener('pointerdown', event => {
  if (event.button !== 0 || heroDrag) return;
  heroDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: inputOffset.yaw, pitch: inputOffset.pitch };
  heroHost.setPointerCapture(event.pointerId);
  heroHost.classList.add('is-rotating');
  moved = { x: 0, y: 0 };
});
heroHost.addEventListener('pointermove', event => {
  if (heroDrag?.id !== event.pointerId) return;
  inputOffset.yaw = heroDrag.yaw + (event.clientX - heroDrag.x) * .017;
  inputOffset.pitch = THREE.MathUtils.clamp(heroDrag.pitch - (event.clientY - heroDrag.y) * .010, -.58, .58);
  drawHero();
});
function releaseHero(event) {
  if (heroDrag?.id !== event.pointerId) return;
  heroDrag = undefined;
  heroHost.classList.remove('is-rotating');
  drawHero();
}
for (const name of ['pointerup','pointercancel','lostpointercapture']) heroHost.addEventListener(name, releaseHero);
function resetHero() {
  inputOffset.yaw = 0;
  inputOffset.pitch = 0;
  moved = { x: 0, y: 0 };
  drawHero();
}
heroHost.addEventListener('dblclick', resetHero);
heroHost.addEventListener('keydown', event => {
  if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key)) return;
  event.preventDefault();
  if (event.key === 'Home') return resetHero();
  if (event.key === 'ArrowLeft') inputOffset.yaw -= .26;
  if (event.key === 'ArrowRight') inputOffset.yaw += .26;
  if (event.key === 'ArrowUp') inputOffset.pitch += .13;
  if (event.key === 'ArrowDown') inputOffset.pitch -= .13;
  inputOffset.pitch = THREE.MathUtils.clamp(inputOffset.pitch, -.58, .58);
  drawHero();
});
document.addEventListener('veloryz:motion-change', drawHero);
splitPreference.addEventListener('change', drawHero);

// Aitezaz sticky overlay handoff. Pause the offstage render after the statement takes over.
ScrollTrigger.create({
  trigger: '#statement', start: 'top bottom', end: 'top 10%',
  onUpdate(self) {
    heroCovered = self.progress >= .85;
    if (heroCovered) clock.cancel(heroKey);
    else if (heroVisible) drawHero();
  },
});

// SuperfluidLayout's original line reveal method for the mobile menu.
const menuLinks = $$('.menu__list a');
for (const link of menuLinks) {
  const text = link.firstChild;
  if (text?.nodeType !== 3) continue;
  const line = document.createElement('span');
  line.className = 'oh__inner';
  line.textContent = text.textContent;
  text.replaceWith(line);
}
const mobile = new TextReveal(menuLinks);
$('.nav__menu').addEventListener('click', () => {
  if (motionPermitted()) mobile.in().timeScale(1.8);
});

// 8B Creative Agency. Stage the scarf chapter copy ahead of the scroll sequence.
ScrollTrigger.create({
  trigger: '#scarf', start: 'top 82%', once: true,
  onEnter() {
    if (!motionPermitted()) return;
    gsap.fromTo('.scarf-heading > *', { y: 20, opacity: 0 },
      { y: 0, opacity: 1, ease: 'power3.out', stagger: .09, duration: .66, clearProps: 'all' });
  },
});

// Muhammad Asad portal shape, used as a low-contrast frame on the moving mark.
const ns = 'http://www.w3.org/2000/svg';
const svg = document.createElementNS(ns, 'svg');
svg.setAttribute('viewBox', '0 0 500 340');
svg.setAttribute('aria-hidden', 'true');
svg.classList.add('sculpture-spline');
const shape = document.createElementNS(ns, 'path');
shape.setAttribute('d', generateSplinePath(250, 170, 133, .4));
svg.append(shape);
backdrop.prepend(svg);


// Cinematic 3D Scroll Experiences: scroll-driven camera keyframes around our own GLB.
gsap.timeline({ scrollTrigger: {
  trigger: backdrop, start: 'top 99%', end: 'bottom 26%', scrub: .6,
} }).to(cinema, { yaw: -.22, pitch: -.08, radius: -.15, ease: 'sine.inOut', duration: .55 })
  .to(cinema, { yaw: .18, pitch: .10, radius: .4, ease: 'sine.inOut', duration: .45 });

// Craféx poster staging. Cascade the studio collage into its settled ONDA layout.
ScrollTrigger.create({
  trigger: '.studio__collage', start: 'top 90%', once: true,
  onEnter() {
    if (!motionPermitted()) return;
    gsap.fromTo('.studio__collage .shot img', { y: 20, opacity: .3 }, {
      y: 0, opacity: 1, duration: .82, stagger: .10, ease: 'power3.out', clearProps: 'all',
    });
  },
});

const motionButton = $('[data-motion-toggle]');
motionButton.addEventListener('click', () => {
  const paused = document.documentElement.dataset.motion === 'paused';
  document.documentElement.dataset.motion = paused ? 'full' : 'paused';
  motionButton.setAttribute('aria-pressed', String(!paused));
  motionButton.textContent = paused ? 'Pause motion' : 'Resume motion';
  window.VeloryzScroll.sync();
  document.dispatchEvent(new CustomEvent('veloryz:motion-change'));
});

// A minimal progress rail reads the existing studio scroll position, inspired by Lenis' demo cues.
const progress = document.createElement('i');
progress.className = 'studio-scroll-rail';
progress.setAttribute('aria-hidden', 'true');
document.body.append(progress);
const updateProgress = () => {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  progress.style.setProperty('--reading-position', String(Math.min(1, window.scrollY / max)));
};
window.addEventListener('scroll', updateProgress, { passive: true });
ScrollTrigger.addEventListener('refresh', updateProgress);
updateProgress();

if (Motion?.animate) {
  for (const node of $$('.sculpture-controls button,.library-views button')) {
    node.addEventListener('pointerdown', () => {
      if (motionPermitted()) Motion.animate(node, { scale: [1, .94, 1] }, { duration: .3 });
    });
  }
}
