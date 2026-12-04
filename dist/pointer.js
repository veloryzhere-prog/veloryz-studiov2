// Element feedback only. The operating system owns the pointer on every page.
// Kept at pointer.js so existing pages receive the fix without a route migration.
(() => {
  if (window.__veloryzInteractions) return;
  window.__veloryzInteractions = true;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const enabled = () => window.StudioMotion?.enabled?.() ??
    (!reduced.matches && !['paused', 'reduced'].includes(root.dataset.motion));
  const controls = 'a[href],button,summary,[role="tab"],[role="radio"]';
  const native = 'input,select,textarea,[contenteditable],canvas,iframe,[role="slider"],[data-pointer-mode]';
  const presses = new Map();
  const running = new Set();
  const seen = new WeakSet();

  // Clear attributes left by an older bundle, including a restored history entry.
  for (const key of ['studioPointer', 'studioCursor', 'studioPress']) delete root.dataset[key];
  document.querySelectorAll('.studio-pointer,.atlas-touch,.touchx-mark').forEach(node => node.remove());
  document.querySelectorAll('[data-pointer-target],[data-press-id],[data-touch-press]').forEach(node => {
    for (const name of ['data-pointer-target', 'data-press-id', 'data-touch-press']) node.removeAttribute(name);
  });

  function controlFor(node) {
    if (!(node instanceof Element) || node.closest(native)) return null;
    const target = node.closest(controls);
    return target && !target.closest(':disabled,[aria-disabled="true"],[inert],[hidden]') ? target : null;
  }
  function release(id) {
    const hit = presses.get(id);
    if (!hit) return;
    hit.target.removeAttribute('data-feedback-pressed');
    presses.delete(id);
  }
  function clearPresses() { [...presses.keys()].forEach(release); }
  function cancelAnimations() {
    running.forEach(animation => animation.cancel());
    running.clear();
  }
  function play(node, frames, options = {}) {
    if (!enabled() || !node.isConnected || !node.animate) return;
    const animation = node.animate(frames, {
      duration: 340, easing: 'cubic-bezier(.16,1,.3,1)', ...options,
    });
    running.add(animation);
    animation.finished.then(() => running.delete(animation), () => running.delete(animation));
  }

  document.addEventListener('pointerdown', event => {
    if (event.isPrimary === false) { clearPresses(); return; }
    if (event.button !== 0) return;
    const target = controlFor(event.target);
    if (!target) return;
    clearPresses();
    target.dataset.feedbackPressed = '';
    presses.set(event.pointerId, { target, x: event.clientX, y: event.clientY });
  }, { passive: true });
  window.addEventListener('pointermove', event => {
    const hit = presses.get(event.pointerId);
    if (!hit) return;
    // Moving away, scrolling, or crossing the viewport never leaves a pressed control.
    const dx = hit.x - event.clientX, dy = hit.y - event.clientY;
    if (dx * dx + dy * dy > 121 || !hit.target.isConnected ||
        event.clientX < 0 || event.clientY < 0 || event.clientX >= innerWidth || event.clientY >= innerHeight) release(event.pointerId);
  }, { passive: true });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    window.addEventListener(name, event => release(event.pointerId), { passive: true });
  }
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) clearPresses(); }, { passive: true });
  document.addEventListener('scroll', clearPresses, { passive: true, capture: true });
  document.addEventListener('close', clearPresses, true);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') clearPresses(); });
  for (const name of ['blur', 'pagehide']) window.addEventListener(name, () => { clearPresses(); cancelAnimations(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearPresses(); cancelAnimations(); }
  });
  reduced.addEventListener('change', () => { clearPresses(); if (!enabled()) cancelAnimations(); });

  // Controls stay anchored. A short local response also covers keyboard activation.
  document.addEventListener('click', event => {
    const target = controlFor(event.target);
    if (!target || target.matches('a[href],summary') || event.defaultPrevented) return;
    play(target, [{ filter: 'brightness(.93)' }, { filter: 'brightness(1)' }], { duration: 180 });
  });
  document.addEventListener('toggle', event => {
    const details = event.target;
    if (!(details instanceof HTMLDetailsElement) || !details.open) return;
    [...details.children].filter(node => node.tagName !== 'SUMMARY').slice(0, 5).forEach((node, index) => {
      play(node, [{ opacity: .7, translate: '0 5px' }, { opacity: 1, translate: '0 0' }], { delay: index * 20 });
    });
  }, true);

  // Reveal only unclaimed surfaces; existing 3D/GSAP scenes retain their timelines.
  const revealSelector = '.guide-tile,.studio-information-card,.legal-overview li,.bp-heading,.bp-choices,.bp-form-section,.bp-review-section';
  const watched = new Set();
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target); watched.delete(entry.target);
      play(entry.target, [{ opacity: .78, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], {
        duration: 440, delay: Number(entry.target.dataset.feedbackDelay || 0),
      });
    }
  }, { threshold: .08 }) : null;
  function discover(node) {
    if (!(node instanceof Element)) return;
    const nodes = [...(node.matches(revealSelector) ? [node] : []), ...node.querySelectorAll(revealSelector)];
    for (const element of nodes) {
      if (seen.has(element)) continue;
      seen.add(element);
      if (!observer) continue;
      if (element.matches('.guide-tile,.studio-information-card')) {
        element.dataset.feedbackDelay = String(([...element.parentElement.children].indexOf(element) % 4) * 35);
      }
      watched.add(element); observer.observe(element);
    }
  }
  discover(document.body);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'childList') record.addedNodes.forEach(discover);
      if (record.type === 'attributes' && record.attributeName === 'open') {
        const dialog = record.target;
        if (dialog instanceof HTMLDialogElement) {
          clearPresses();
          // The studio menu already has opening and closing choreography.
          if (dialog.open && !dialog.matches('[data-studio-menu]')) {
            play(dialog, [{ opacity: .5, translate: '0 12px' }, { opacity: 1, translate: '0 0' }], { duration: 260 });
          }
        }
      }
      if (record.target === root && !enabled()) cancelAnimations();
    }
    for (const element of watched) {
      if (!element.isConnected) { observer?.unobserve(element); watched.delete(element); }
    }
    for (const [id, hit] of presses) if (!hit.target.isConnected) release(id);
  }).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['open', 'data-motion'] });
})();


/* Shared button effects; same-origin asset, also on nested routes. */
(()=>{const src=document.currentScript?.src;if(!src||window.VeloryzButtonEffects||document.querySelector('script[data-ve-runtime]'))return;const s=document.createElement('script');s.dataset.veRuntime='1';s.src=new URL('button-effects.js?v=1',src).href;s.async=true;document.head.append(s)})();
