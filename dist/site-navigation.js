(()=>{var n=document.querySelector("[data-studio-menu]"),m=n?.querySelector("[data-studio-menu-close]"),h=matchMedia("(prefers-reduced-motion: reduce)"),s,o,d,a,i=()=>window.StudioMotion?.enabled?.()??(!h.matches&&document.documentElement.dataset.motion!=="paused"),u=[...document.querySelectorAll("[data-policy-highlights]")];if(u.length&&"IntersectionObserver"in window){let e=new IntersectionObserver(t=>{t.forEach(r=>{r.isIntersecting&&(i()&&r.target.querySelectorAll("[data-policy-card]").forEach((c,p)=>{c.animate?.([{transform:"translateY(16px)",opacity:.65},{transform:"translateY(0)",opacity:1}],{duration:480,delay:p*65,easing:"cubic-bezier(.16,1,.3,1)"})}),e.unobserve(r.target))})},{threshold:.12});u.forEach(t=>e.observe(t))}var f=e=>!e.defaultPrevented&&e.button===0&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey;function g(e){if(n.open)return;s=e,n.showModal(),i()&&(n.animate([{transform:"translateX(100%)",opacity:.35},{transform:"translateX(0)",opacity:1}],{duration:480,easing:"cubic-bezier(.16,1,.3,1)"}),[...n.querySelectorAll(".studio-menu-groups section,.studio-menu-tiles a")].forEach((r,c)=>r.animate([{transform:"translateY(22px)",opacity:.25},{transform:"translateY(0)",opacity:1}],{duration:490,delay:65+c*40,fill:"backwards",easing:"cubic-bezier(.2,.75,.2,1)"}))),e.setAttribute("aria-expanded","true");let t=window.VeloryzScroll?.engine;t&&!t.isStopped&&(t.stop(),d=t),m.focus({preventScroll:!0})}function l(){if(!(a||!n.open)){if(!i()||!n.animate){n.close();return}a=n.animate([{transform:"translateX(0)",opacity:1},{transform:"translateX(20px)",opacity:0}],{duration:160,easing:"ease-in",fill:"forwards"}),a.finished.then(()=>n.close()).catch(()=>{})}}typeof n?.showModal=="function"&&(document.addEventListener("click",e=>{let t=e.target.closest("[data-studio-menu-open]");!t||!f(e)||(e.preventDefault(),g(t))}),m.addEventListener("click",l),n.addEventListener("cancel",e=>{e.preventDefault(),l()}),n.addEventListener("click",e=>{if(!f(e))return;let t=e.target.closest("a[href]");if(t&&!t.target&&!t.hasAttribute("download")){t.pathname===location.pathname&&t.hash&&(o=document.getElementById(t.hash.slice(1))?.querySelector("h1,h2")),n.close();return}if(e.target!==n||!e.detail)return;let r=n.getBoundingClientRect();(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)&&l()}),n.addEventListener("close",()=>{a?.cancel(),a=null,document.querySelector("dialog[open]")||d?.start(),d=null,s?.setAttribute("aria-expanded","false"),o?(o.tabIndex=-1,o.focus({preventScroll:!0})):s?.focus({preventScroll:!0}),o=null,s=null}));if(i()&&"IntersectionObserver"in window){let e=new IntersectionObserver(t=>{for(let r of t)r.isIntersecting&&(e.unobserve(r.target),i()&&r.target.animate([{transform:"translateY(8px)",opacity:.82},{transform:"translateY(0)",opacity:1}],{duration:430,easing:"cubic-bezier(.2,.7,.2,1)"}))},{threshold:.15});document.querySelectorAll(".chapter-heading,.atlas-intro:not(.docs-intro) .intro-text,.atlas-band .section-head").forEach(t=>e.observe(t))}})();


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
