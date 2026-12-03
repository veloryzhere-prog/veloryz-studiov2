const menu = document.querySelector('[data-studio-menu]');
const closeControl = menu?.querySelector('[data-studio-menu-close]');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let trigger;
let destinationHeading;
let pausedEngine;
let menuExit;

const motionEnabled = () => window.StudioMotion?.enabled?.() ?? (!reducedMotion.matches && document.documentElement.dataset.motion !== 'paused');

const policyHighlights = [...document.querySelectorAll('[data-policy-highlights]')];
if (policyHighlights.length && 'IntersectionObserver' in window) {
  const policyObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      if (motionEnabled()) entry.target.querySelectorAll('[data-policy-card]').forEach((card,index) => {
        card.animate?.([{transform:'translateY(16px)',opacity:.65},{transform:'translateY(0)',opacity:1}], {duration:480,delay:index*65,easing:'cubic-bezier(.16,1,.3,1)'});
      });
      policyObserver.unobserve(entry.target);
    });
  }, { threshold: .12 });
  policyHighlights.forEach(section => policyObserver.observe(section));
}
const normalClick = event => !event.defaultPrevented && event.button === 0 &&
  !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;

function openMenu(opener) {
  if (menu.open) return;
  trigger = opener;
  menu.showModal();
  if (motionEnabled()) {
    menu.animate([{transform:'translateX(100%)',opacity:.35},{transform:'translateX(0)',opacity:1}],{duration:480,easing:'cubic-bezier(.16,1,.3,1)'});
    [...menu.querySelectorAll('.studio-menu-groups section,.studio-menu-tiles a')].forEach((node,index)=>node.animate([{transform:'translateY(22px)',opacity:.25},{transform:'translateY(0)',opacity:1}],{duration:490,delay:65+index*40,fill:'backwards',easing:'cubic-bezier(.2,.75,.2,1)'}));
  }
  opener.setAttribute('aria-expanded', 'true');
  const engine = window.VeloryzScroll?.engine;
  if (engine && !engine.isStopped) {
    engine.stop();
    pausedEngine = engine;
  }
  closeControl.focus({ preventScroll: true });
}

function dismissMenu() {
  if (menuExit || !menu.open) return;
  if (!motionEnabled() || !menu.animate) {
    menu.close();
    return;
  }
  menuExit = menu.animate([
    { transform: 'translateX(0)', opacity: 1 },
    { transform: 'translateX(20px)', opacity: 0 },
  ], { duration: 160, easing: 'ease-in', fill: 'forwards' });
  menuExit.finished.then(() => menu.close()).catch(() => {});
}

if (typeof menu?.showModal === 'function') {
  document.addEventListener('click', event => {
    const opener = event.target.closest('[data-studio-menu-open]');
    if (!opener || !normalClick(event)) return;
    event.preventDefault();
    openMenu(opener);
  });
  closeControl.addEventListener('click', dismissMenu);
  menu.addEventListener('cancel', event => {
    event.preventDefault();
    dismissMenu();
  });
  menu.addEventListener('click', event => {
    if (!normalClick(event)) return;
    const link = event.target.closest('a[href]');
    if (link && !link.target && !link.hasAttribute('download')) {
      if (link.pathname === location.pathname && link.hash) {
        destinationHeading = document.getElementById(link.hash.slice(1))?.querySelector('h1,h2');
      }
      menu.close();
      return;
    }
    if (event.target !== menu || !event.detail) return;
    const bounds = menu.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
      dismissMenu();
    }
  });
  menu.addEventListener('close', () => {
    menuExit?.cancel();
    menuExit = null;
    if (!document.querySelector('dialog[open]')) pausedEngine?.start();
    pausedEngine = null;
    trigger?.setAttribute('aria-expanded', 'false');
    if (destinationHeading) {
      destinationHeading.tabIndex = -1;
      destinationHeading.focus({ preventScroll: true });
    } else trigger?.focus({ preventScroll: true });
    destinationHeading = null;
    trigger = null;
  });
}

// Bring headings in when their section is reached. Content starts visible and remains readable at every frame.
if (motionEnabled() && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (motionEnabled()) entry.target.animate([
        { transform: 'translateY(8px)', opacity: .82 },
        { transform: 'translateY(0)', opacity: 1 },
      ], { duration: 430, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
  }, { threshold: .15 });
  document.querySelectorAll('.chapter-heading,.atlas-intro:not(.docs-intro) .intro-text,.atlas-band .section-head').forEach(heading => observer.observe(heading));
}

// Use the same tactile response for mouse, trackpad click, and keyboard focus.
const buttons='a[href],button:not(:disabled),summary';
document.addEventListener('pointerover',event=>{
  const target=event.target.closest?.(buttons);
  if(!target||target.contains(event.relatedTarget)||!motionEnabled()||event.pointerType==='touch')return;
  const glyph=target.querySelector('svg');
  if(glyph)glyph.animate([{transform:'rotate(0deg) scale(1)'},{transform:'rotate(-9deg) scale(1.2)'},{transform:'rotate(0deg) scale(1)'}],{duration:460,easing:'cubic-bezier(.2,.8,.2,1)'});
},{passive:true});
