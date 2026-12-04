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



/* Studio editorial motion — independent of scene renderers and existing scroll effects. */
(() => {
  const root = document.documentElement;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const allowed = () => window.StudioMotion?.enabled?.() ?? (!preference.matches && !['paused','reduced'].includes(root.dataset.motion));
  if (!allowed() || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const active = new Set();
  const play = (node,frames,options) => {
    if (!allowed()) return;
    const animation = node.animate(frames,options);
    active.add(animation);
    animation.finished.then(() => active.delete(animation), () => active.delete(animation));
  };
  const easing = 'cubic-bezier(.16,1,.3,1)';
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      const node=entry.target;
      const delay=Number(node.dataset.editorialDelay||0);
      play(node,[{opacity:.78,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:620,delay,easing,fill:'none'});
    }
  },{threshold:.1});
  const selectors=[
    '.atlas-page .service-row .section-head',
    '.atlas-page .guide-tile',
    '.atlas-page .trust-card:not(form)',
    '.atlas-page .legal-overview',
    '.atlas-page .legal-contact-panel',
    '.composition-page .home-contact-grid',
    '.composition-page .motion-footer-links a',
    '.composition-page .project-index-head',
    '.studio-footer-identity',
    '.studio-footer-contact-list'
  ];
  document.querySelectorAll(selectors.join(',')).forEach((node,index)=>{
    if (node.closest('dialog,[hidden],.home-hero') || node.getBoundingClientRect().height>innerHeight*2) return;
    node.dataset.editorialDelay=String(index%4*45);
    reveal.observe(node);
  });
  const header=document.querySelector('.studio-header');
  if (header) {
    let frame=0;
    const update=()=>{frame=0;header.toggleAttribute('data-editorial-scrolled',scrollY>18)};
    const queue=()=>{if(!frame)frame=requestAnimationFrame(update)};
    update();addEventListener('scroll',queue,{passive:true});
  }
  const stop=()=>{if(!allowed()){reveal.disconnect();active.forEach(a=>a.cancel());active.clear()}};
  preference.addEventListener?.('change',stop);
  new MutationObserver(stop).observe(root,{attributes:true,attributeFilter:['data-motion']});
})();


/* Shared motion atlas; resolved relative to this deployed script (also on nested routes). */
(()=>{const source=document.currentScript?.src;if(!source||document.querySelector('script[data-veloryz-vector]'))return;const s=document.createElement('script');s.dataset.veloryzVector='1';s.src=new URL('vector-motion.js?v=clean-motion-20261205',source).href;s.async=true;document.head.append(s)})();


/* Shared button effects; same-origin asset, also on nested routes. */
(()=>{const src=document.currentScript?.src;if(!src||window.VeloryzButtonEffects||document.querySelector('script[data-ve-runtime]'))return;const s=document.createElement('script');s.dataset.veRuntime='1';s.src=new URL('button-effects.js?v=1',src).href;s.async=true;document.head.append(s)})();
