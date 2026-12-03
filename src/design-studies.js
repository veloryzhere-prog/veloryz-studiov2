import { motionPermitted } from './section-techniques.js';

const panel = document.querySelector('#journal');
const frame = panel.querySelector('.study-screen');
const images = [...panel.querySelectorAll('[data-study-image]')];
const rows = [...panel.querySelectorAll('[data-study-row]')];
const choices = [...panel.querySelectorAll('[data-study-select]')];
const count = panel.querySelector('.study-count');
const status = panel.querySelector('#study-status');
const { gsap, ScrollTrigger } = window;
const shown = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
const collapsedRight = 'polygon(112% 0%, 100% 0%, 100% 100%, 72% 100%)';
const collapsedLeft = 'polygon(0% 0%, 28% 0%, -12% 100%, 0% 100%)';
let current = 0;
let scrollIndex = 0;
let animation;
let drag;

function select(index, announce = false) {
  index = (index + images.length) % images.length;
  const prev = current;
  current = index;
  rows.forEach((row, i) => row.classList.toggle('is-study-current', i === index));
  choices.forEach((control, i) => control.setAttribute('aria-pressed', String(i === index)));
  images.forEach((image, i) => image.setAttribute('aria-hidden', String(i !== index)));
  count.textContent = `${String(index + 1).padStart(2,'0')} / ${String(images.length).padStart(2,'0')}`;
  if (announce) status.textContent = choices[index].textContent + ' shown';
  if (prev === index) return;

  animation?.kill();
  gsap.set(images, { visibility: 'hidden', zIndex: 0, clearProps: 'clipPath,transform,filter,opacity' });
  const incoming = images[index];
  const outgoing = images[prev];
  incoming.loading = 'eager';

  if (!motionPermitted()) {
    gsap.set(incoming, { visibility: 'visible' });
    return;
  }
  const forward = prev === images.length - 1 && index === 0 || index > prev;
  gsap.set(outgoing, { visibility: 'visible', zIndex: 1, opacity: 1 });
  gsap.set(incoming, { visibility: 'visible', zIndex: 2, clipPath: forward ? collapsedRight : collapsedLeft, scale: 1.045 });
  animation = gsap.timeline({
    defaults: { ease: 'power3.inOut', overwrite: 'auto' },
    onComplete() { gsap.set(outgoing, { visibility: 'hidden', clearProps: 'transform,filter,opacity' }); },
  }).to(incoming, { clipPath: shown, scale: 1, duration: .68 }, 0)
    .to(outgoing, { xPercent: forward ? -4 : 4, scale: 1.025, filter: 'brightness(.63)', duration: .61 }, 0);
}

panel.classList.add('has-study-controls');
select(0);
gsap.set(images.slice(1), { visibility: 'hidden' });
for (const choice of choices) {
  choice.addEventListener('click', () => select(Number(choice.dataset.studySelect), true));
}
for (const flag of panel.querySelectorAll('[data-study-step]')) {
  flag.addEventListener('click', () => select(current + Number(flag.dataset.studyStep), true));
}
frame.addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  if (event.pointerType === 'mouse') frame.setPointerCapture(event.pointerId);
});
frame.addEventListener('pointerup', event => {
  if (!drag || event.pointerId !== drag.id) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  drag = null;
  if (Math.abs(dx) >= 32 && Math.abs(dx) > Math.abs(dy)) select(current + (dx < 0 ? 1 : -1), true);
});
frame.addEventListener('pointercancel', () => { drag = null; });

ScrollTrigger.matchMedia({
  '(min-width: 900px) and (prefers-reduced-motion: no-preference)': () => {
    const story = ScrollTrigger.create({
      trigger: rows[0],
      start: 'top 70%',
      endTrigger: rows.at(-1),
      end: 'bottom 53%',
      onUpdate() {
        if (!motionPermitted()) return;
        const line = window.innerHeight * .65;
        let next = 0;
        for (let i = 1; i < rows.length; i++) if (rows[i].getBoundingClientRect().top < line) next = i;
        if (next === scrollIndex) return;
        scrollIndex = next;
        select(next);
      },
    });
    return () => story.kill();
  },
});
