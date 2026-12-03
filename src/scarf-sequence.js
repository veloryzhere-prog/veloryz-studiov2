import { motionPermitted } from './section-techniques.js';

const reel = document.querySelector('.scarf-scroll');
const stage = reel.querySelector('.scarf-sticky');
const surface = document.querySelector('.scarf-fabric');
const frame = document.querySelector('#scarf-frame');
const scrub = document.querySelector('#scarf-scrub');
const playback = document.querySelector('[data-scarf-play]');
const counter = document.querySelector('.scarf-position');
const { ScrollTrigger, VeloryzScroll } = window;
const last = Number(scrub.max);
const capacity = 22;
const cache = new Map();
const inflight = new Set();
const unavailable = new Set();
let active = false;
let target = 0;
let painted = 0;
let direction = 1;
let trigger;
let autoplayWanted = motionPermitted();
let auto = autoplayWanted;
let onscreen = false;
let nextFrame = 0;
let playTime = 0;
let scrollHold = 0;
const format = n => String(n).padStart(3, '0');
const url = n => `${document.body.dataset.root || './'}assets/frame-cut/frames/${format(n)}.webp`;
const clamp = n => Math.max(0, Math.min(last, n));
const coarse = [0, ...Array.from({ length: 11 }, (_, i) => Math.round(last * (i + 1) / 12)), last];
const requested = n => Number.isInteger(n) && n >= 0 && n <= last;

function paintBest() {
  let best = cache.has(painted) ? painted : 0;
  for (const key of cache.keys()) {
    if (Math.abs(key - target) < Math.abs(best - target)) best = key;
  }
  if (best !== painted) {
    painted = best;
    frame.src = cache.get(best).src;
  }
  surface.dataset.renderedFrame = String(painted);
  surface.dataset.requestedFrame = String(target);
}

function releaseCache() {
  if (cache.size <= capacity) return;
  const disposable = [...cache.keys()].filter(n => n !== target && n !== painted && !coarse.includes(n));
  disposable.sort((a, b) => Math.abs(b - target) - Math.abs(a - target));
  for (const n of disposable) {
    if (cache.size <= capacity) break;
    cache.delete(n);
  }
}

function preload(n) {
  inflight.add(n);
  const source = new Image();
  source.src = url(n);
  source.decode().then(() => {
    cache.set(n, source);
    paintBest();
    releaseCache();
  }, () => unavailable.add(n)).finally(() => {
    inflight.delete(n);
    fillQueue();
  });
}

function fillQueue() {
  if (!active || !motionPermitted()) {
    if (active && inflight.size < 4 && !cache.has(target) && !inflight.has(target) && !unavailable.has(target)) preload(target);
    return;
  }
  const sparse = [...coarse].sort((a, b) => Math.abs(a - target) - Math.abs(b - target));
  const priority = [target, target + direction, target - direction, target + direction * 2,
    target + direction * 3, target + direction * 4, target + direction * 5, sparse[0], ...sparse];
  for (const next of [...new Set(priority)]) {
    if (inflight.size >= 4) break;
    if (!requested(next) || cache.has(next) || inflight.has(next) || unavailable.has(next)) continue;
    preload(next);
  }
}

function seek(next) {
  next = clamp(next);
  if (next !== target) direction = Math.sign(next - target);
  target = next;
  scrub.value = next;
  scrub.setAttribute('aria-valuetext', `Frame ${next + 1} of ${last + 1}`);
  counter.textContent = `${format(next + 1)} / ${last + 1}`;
  paintBest();
  fillQueue();
}

function play(now) {
  nextFrame = 0;
  if (!auto || !onscreen || document.hidden || !motionPermitted()) return;
  const elapsed = playTime ? Math.min(now - playTime, 85) : 0;
  if (elapsed >= 1000 / 27) {
    playTime = now;
    const step = Math.max(1, Math.round(elapsed * 27 / 1000));
    seek((target + step) % (last + 1));
  } else if (!playTime) playTime = now;
  nextFrame = requestAnimationFrame(play);
}

function setPlayback(enabled) {
  auto = enabled;
  playTime = 0;
  cancelAnimationFrame(nextFrame);
  nextFrame = 0;
  if (playback) {
    playback.textContent = motionPermitted() ? (autoplayWanted ? 'Pause' : 'Play') : 'Next frame';
    playback.setAttribute('aria-label', motionPermitted() && autoplayWanted ? 'Pause scarf playback' : playback.textContent);
  }
  if (enabled && onscreen && !document.hidden) nextFrame = requestAnimationFrame(play);
}

function scrollSeek(self) {
  if (self.isActive && autoplayWanted) {
    if (auto) setPlayback(false);
    clearTimeout(scrollHold);
    scrollHold = setTimeout(() => { scrollHold=0; setPlayback(autoplayWanted); },1600);
  }
  seek(Math.round(self.progress * last));
}

function start() {
  trigger?.kill();
  trigger = null;
  reel.classList.toggle('is-scrubbable', motionPermitted());
  if (motionPermitted()) {
    trigger = ScrollTrigger.create({
      trigger: reel,
      start: () => 'top top+=' + (parseFloat(getComputedStyle(stage).top) || 80),
      end: () => 'bottom top+=' + ((parseFloat(getComputedStyle(stage).top) || 80) + stage.offsetHeight),
      invalidateOnRefresh: true,
      onUpdate: scrollSeek,
      onRefresh: self => { if (!auto) seek(Math.round(self.progress * last)); },
    });
  }
  window.refreshScroll?.();
  setPlayback(autoplayWanted && motionPermitted());
}

function alignScroll(next) {
  if (!trigger) return;
  const position = trigger.start + (next / last) * (trigger.end - trigger.start);
  if (VeloryzScroll?.engine) VeloryzScroll.engine.scrollTo(position, { immediate: true, force: true });
  else window.scrollTo({ top: position, behavior: 'instant' });
}
scrub.addEventListener('input', () => {
  const next = Number(scrub.value);
  autoplayWanted = false;
  setPlayback(false);
  active = true;
  alignScroll(next);
  seek(next);
});

playback?.addEventListener('click', () => {
  if (!motionPermitted()) { seek((target + 1) % (last + 1)); return; }
  autoplayWanted = !autoplayWanted;
  setPlayback(autoplayWanted);
});

let pull;
surface.addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  pull = { id: event.pointerId, x: event.clientX, y: event.clientY, origin: target, moved: false };
  surface.setPointerCapture(event.pointerId);
});
surface.addEventListener('pointermove', event => {
  if (pull?.id !== event.pointerId) return;
  const dx = event.clientX - pull.x;
  const dy = event.clientY - pull.y;
  if (!pull.moved && (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy))) return;
  if (!pull.moved) { autoplayWanted = false; setPlayback(false); }
  pull.moved = true;
  active = true;
  seek(Math.round(pull.origin + dx / surface.clientWidth * last));
});
for (const name of ['pointerup','pointercancel','lostpointercapture']) {
  surface.addEventListener(name, event => {
    if (pull?.id !== event.pointerId) return;
    const moved = pull.moved;
    pull = undefined;
    if (moved) alignScroll(target);
  });
}
new IntersectionObserver(([entry]) => {
  active = entry.isIntersecting;
  if (active) fillQueue();
}, { rootMargin: '420px 0px' }).observe(reel);

new IntersectionObserver(([entry]) => {
  onscreen = entry.isIntersecting;
  setPlayback(autoplayWanted && !scrollHold);
}, { threshold: .22 }).observe(surface);
document.addEventListener('visibilitychange', () => setPlayback(autoplayWanted));

matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', start);
document.addEventListener('veloryz:motion-change', start);
start();
setPlayback(auto);
