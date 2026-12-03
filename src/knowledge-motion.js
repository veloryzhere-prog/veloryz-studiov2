import { TextReveal } from './upstream/superfluid/TextReveal.js';
import { Overlay } from './upstream/pixel/overlay.js';
import { motionPermitted, titleScramble, tweenTileEntrance, presentContentStack } from './section-techniques.js';

const { gsap, ScrollTrigger, Flip, SplitText }=window;
gsap.registerPlugin(ScrollTrigger,Flip,SplitText);
const $=selector=>document.querySelector(selector);
const $$=(selector,scope=document)=>[...scope.querySelectorAll(selector)];
const source=Number(document.body.dataset.source);
const title=$('[data-page-title]');
if (source === 23) {
  const collection = $$('.guide-tile');
  if (collection.length && motionPermitted()) ScrollTrigger.create({trigger:collection[0],start:'top 91%',once:true,onEnter:() => presentContentStack(collection)});
}
if (source === 24) titleScramble(title);
if (source === 28 && motionPermitted()) {
  $$('.site-directory').forEach(list=>{
    const labels = $$('a',list).map(link=>{
      const outer = document.createElement('span');
      const inner = document.createElement('span');
      outer.className = 'oh';
      inner.className = 'oh__inner';
      inner.textContent = link.textContent;
      outer.append(inner);
      link.replaceChildren(outer);
      return outer;
    });
    const reveal = new TextReveal(labels);
    ScrollTrigger.create({trigger:list,start:'top 90%',once:true,onEnter:()=>reveal.in().timeScale(1.75)});
  });
}
if (source === 29 && motionPermitted()) {
  const search = $('.guide-search');
  const panel = $('.search-results');
  const veil = document.createElement('div');
  veil.className='gallery-pixels help-pixels'; veil.setAttribute('aria-hidden','true');
  search.append(veil);
  const pixel = new Overlay(veil,{ rows:4,columns:10 });
  let playing = false;
  new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting || !panel.children.length || playing) return;
    playing = true;
    pixel.show({duration:.12,stagger:{grid:[4,10],from:'start',amount:.12}}).then(()=>pixel.hide({duration:.16,stagger:{grid:[4,10],from:'edges',amount:.1}})).finally(()=>{veil.style.opacity='0';playing=false;});
  }).observe(panel);
}
if (source === 30) {
  tweenTileEntrance($$('.support-tiles .guide-tile'));
  document.querySelector('.support-tiles')?.addEventListener('focusin',event=>tweenTileEntrance(event.target.matches('.guide-tile') ? [event.target.querySelector('svg')] : []));
}

