import { motionPermitted } from './section-techniques.js';

const clock = window.VeloryzMotionClock;
const root = document.documentElement;
const scenes = [...document.querySelectorAll('#work, #again, #studio, #scarf, #journal')];
const studio = document.querySelector('#studio');
const shots = [...studio.querySelectorAll('.shot')];
const motionKey = Symbol('home scroll accents');
let active = new Set();

function render() {
  if (!motionPermitted()) return;
  const height = innerHeight;
  for (const scene of active) {
    const bounds = scene.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (height - bounds.top) / (height + bounds.height)));
    scene.style.setProperty('--home-scene-progress', progress.toFixed(4));
    if (scene === studio) {
      for (const [index, shot] of shots.entries()) {
        const offset = (progress - .5) * (index % 2 ? 28 : -22);
        shot.style.setProperty('--studio-pan', offset.toFixed(2) + 'px');
      }
    }
  }
}

const intersection = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) active.add(entry.target);
    else active.delete(entry.target);
  }
  clock.request(motionKey, render);
}, { rootMargin:'15% 0px' });
for (const scene of scenes) intersection.observe(scene);
clock.subscribeScroll(() => clock.request(motionKey, render));
window.addEventListener('scroll', () => {
  if (!window.VeloryzScroll?.engine) clock.request(motionKey, render);
}, { passive:true });
document.addEventListener('veloryz:motion-change', () => {
  for (const scene of scenes) scene.style.removeProperty('--home-scene-progress');
  for (const shot of shots) shot.style.removeProperty('--studio-pan');
  if (root.dataset.motion !== 'paused') clock.request(motionKey, render);
});
