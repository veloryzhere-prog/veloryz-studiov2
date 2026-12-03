import { getCarouselCellTransforms } from './upstream/carousel/cell-transforms.js';
import { motionPermitted } from './section-techniques.js';

// Codrops cell geometry with a Lenis-fed ScrollTrigger instead of a separate scroll controller.
export function mountCarousel(section, openDesign) {
  const { gsap, ScrollTrigger, VeloryzScroll, SplitText } = window;
  const viewport = section.querySelector('.depth-carousel-viewport');
  const stage = section.querySelector('.depth-carousel-stage');
  const wheel = section.querySelector('.depth-carousel-wheel');
  const cards = [...wheel.children];
  const name = section.querySelector('[data-carousel-name]');
  const link = section.querySelector('[data-carousel-open]');
  const controls = [...section.querySelectorAll('[data-carousel-step]')];
  const fullTurn = 360 * (cards.length - 1) / cards.length;
  let selected = 0;
  let scroller;

  function select(index) {
    selected = Math.min(cards.length - 1, Math.max(0, index));
    const active = cards[selected];
    cards.forEach((card, i) => card.toggleAttribute('data-current', i === selected));
    name.textContent = active.dataset.title;
    link.href = active.dataset.file;
    controls[0].disabled = selected === 0;
    controls[1].disabled = selected === cards.length - 1;
  }
  select(0);
  if (!motionPermitted()) return;

  let boxWidth = 0;
  function placeCards() {
    if (boxWidth === viewport.clientWidth) return;
    boxWidth = viewport.clientWidth;
    const radius = Math.min(boxWidth * .265, 280);
    getCarouselCellTransforms(cards.length, radius).forEach((transform, i) => { cards[i].style.transform = transform; });
    viewport.style.setProperty('--wheel-radius', radius+'px');
  }
  section.classList.add('has-depth-carousel');
  for (const [index,card] of cards.entries()) {
    const cardLink=card.querySelector('a');
    cardLink.tabIndex=-1;
    cardLink.addEventListener('click',event=>{
      if (event.button || event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return;
      event.preventDefault();
      openDesign(index,link,card.getBoundingClientRect());
    });
  }
  placeCards();
  new ResizeObserver(placeCards).observe(viewport);
  scroller = ScrollTrigger.create({
    trigger: stage,
    start: 'top top+=' + (parseInt(getComputedStyle(section).getPropertyValue('--studio-nav-height'),10) || 72),
    end: () => '+=' + Math.max(1, stage.offsetHeight - viewport.offsetHeight - 12),
    animation: gsap.fromTo(wheel,{rotationY:0,rotationX:-3},{rotationY:-fullTurn,rotationX:3,ease:'none',paused:true}),
    scrub: .55,
    invalidateOnRefresh: true,
    onUpdate(self) { select(Math.round(self.progress * (cards.length - 1))); },
  });
  const title = section.querySelector('h2');
  const split = SplitText.create(title,{ type:'words,chars', aria:'auto', wordsClass:'depth-word', charsClass:'depth-letter' });
  gsap.from(split.chars,{
    rotationX:-68, z:-32, transformPerspective:750, transformOrigin:'50% 90%',
    yPercent:14, opacity:.50, duration:.64, stagger:.022, ease:'power3.out', clearProps:'all',
    scrollTrigger:{trigger:title,start:'top 91%',once:true},
    onComplete:()=>split.revert(),
  });
  for (const button of controls) button.addEventListener('click',()=>{
    const next = Math.min(cards.length - 1, Math.max(0, selected + Number(button.dataset.carouselStep)));
    const point = scroller.start + (scroller.end - scroller.start) * next / (cards.length - 1);
    if (VeloryzScroll?.engine) VeloryzScroll.engine.scrollTo(point,{ duration:.65 });
    else window.scrollTo({ top:point, behavior:'smooth' });
  });
  link.addEventListener('click',event=>{
    if (event.button || event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return;
    event.preventDefault();
    openDesign(selected,link,viewport.getBoundingClientRect());
  });
}
