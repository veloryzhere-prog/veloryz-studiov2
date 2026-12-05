const { gsap, ScrollTrigger, Flip, SplitText } = window;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const motionPermitted = () => window.StudioMotion?.enabled?.() ?? (!reduced.matches && document.documentElement.dataset.motion !== 'paused');

// Codrops Image Tiles Menu. Adapted thumbnail enter timeline.
export function tweenTileEntrance(tiles) {
  if (!motionPermitted() || !tiles.length) return;
  gsap.fromTo(tiles, { opacity: 0, scale: .94 }, {
    opacity: 1, scale: 1, stagger: .035, duration: .46, ease: 'expo.out', clearProps: 'opacity,transform',
  });
}

// Codrops ScrollBasedLayoutAnimations. Capture the existing layout before changing it.
export function transitionLayout(cards, update) {
  const state = motionPermitted() ? Flip.getState(cards, { props: 'opacity' }) : null;
  update();
  if (state) Flip.from(state, { absolute: false, scale: true, duration: .55, ease: 'power2.inOut', onComplete: window.refreshScroll });
  else window.refreshScroll?.();
}

// Image Expansion Typography. Flip from the thumbnail into the detail artwork.
export function expandCover(art, source) {
  if (!motionPermitted()) return;
  const target = art.getBoundingClientRect();
  if (!target.width || !target.height || !source.width || !source.height) return;
  art.style.transformOrigin = 'top left';
  gsap.fromTo(art, {
    x: source.left - target.left, y: source.top - target.top,
    scaleX: source.width / target.width, scaleY: source.height / target.height,
    opacity: .4,
  }, { x: 0, y: 0, scale: 1, opacity: 1, duration: .64, ease: 'power1.inOut', clearProps: 'all' });
}

// Content Layout Transition. Deal the stacked supporting material into its expanded row.
export function presentContentStack(nodes) {
  if (!motionPermitted()) return;
  const state = Flip.getState(nodes);
  gsap.set(nodes, { x: index => index * -18, y: index => index * 8, opacity: .3, rotate: index => index * -2 });
  Flip.to(state, { duration: .58, ease: 'power3.inOut', stagger: .055, onComplete: () => gsap.set(nodes, { clearProps: 'all' }) });
}

// Codrops Text Character Animations. A short random-glyph resolve over an accessible title.
export function titleScramble(heading) {
  if (!motionPermitted() || !heading) return;
  // Localized headings contain comment markers followed by live text nodes.
  // Never split, replace, or capture those nodes; animate the element itself.
  if (document.documentElement.hasAttribute('data-doc-revision') ||
      document.documentElement.hasAttribute('data-legal-revision') ||
      [...heading.childNodes].some(node => node.nodeType === Node.COMMENT_NODE)) {
    gsap.fromTo(heading, { opacity: .65, y: 8 }, { opacity: 1, y: 0, duration: .55, ease: 'power2.out', clearProps: 'opacity,transform' });
    return;
  }
  if (!SplitText || heading.firstChild?.nodeType !== Node.TEXT_NODE) return;
  const lead = document.createElement('span');
  lead.textContent = heading.firstChild.textContent;
  heading.firstChild.replaceWith(lead);
  const stable = lead.textContent;
  const glyph = gsap.utils.random([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ+×#'], true);
  ScrollTrigger.create({
    trigger: heading, start: 'top 89%', once: true,
    async onEnter() {
      await document.fonts?.ready;
      if (!motionPermitted()) return;
      const split = SplitText.create(lead, { type: 'chars', aria: 'auto' });
      const letters = split.chars.map(char => char.textContent);
      const state = { value: 0 };
      gsap.to(state, {
        value: letters.length, duration: .59, ease: 'none',
        onUpdate() {
          split.chars.forEach((span, index) => { span.textContent = index < state.value ? letters[index] : glyph(); });
        },
        onComplete() { split.revert(); lead.textContent = stable; },
      });
    },
  });
}

const gridTriggers = new WeakMap();
export function clearDepthPreview(grid) {
  gridTriggers.get(grid)?.forEach(trigger => trigger.kill());
  gridTriggers.delete(grid);
}

// Scroll3DGrid. Perspective handoff on the card artwork, leaving controls and text still.
export function depthPreview(grid) {
  if (!motionPermitted() || grid.dataset.layout === 'rows') return;
  const visuals = [...grid.querySelectorAll('.library-art')];
  gridTriggers.set(grid, ScrollTrigger.batch(visuals, {
    start: 'top 94%', once: true,
    onEnter: batch => {
      if (!motionPermitted()) return;
      gsap.fromTo(batch, { rotateX: -13, z: -36, transformPerspective: 950 },
        { rotateX: 0, z: 0, duration: .63, stagger: .05, clearProps: 'all', ease: 'power2.out' });
    },
  }));
}

// Velox magnetic controls, kept to fine pointers and small translations.
export function magneticLinks(links) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  for (const link of links) {
    const x = gsap.quickTo(link, 'x', { duration: .52, ease: 'power3.out' });
    const y = gsap.quickTo(link, 'y', { duration: .52, ease: 'power3.out' });
    link.addEventListener('pointermove', event => {
      if (!motionPermitted()) return;
      const b = link.getBoundingClientRect();
      x((event.clientX - b.left - b.width / 2) * .13);
      y((event.clientY - b.top - b.height / 2) * .19);
    });
    link.addEventListener('pointerleave', () => { x(0); y(0); });
    link.addEventListener('blur', () => { x(0); y(0); });
  }
}

// David Faure 3D Text Animation. Opposed circular glyph positions in the brand scene.
export function orbitGlyphs(host, phase) {
  const list = [...host.querySelectorAll('[data-orbit-glyph]')];
  const radius = Math.min(host.clientWidth * .37, host.clientHeight * .42);
  for (const [index, glyph] of list.entries()) {
    const angle = index * (Math.PI * 2 / list.length) - phase * .12;
    glyph.style.transform = `translate(${Math.cos(angle) * radius}px,${Math.sin(angle) * radius * .58}px) rotate(${angle * 180 / Math.PI + 90}deg)`;
  }
}
