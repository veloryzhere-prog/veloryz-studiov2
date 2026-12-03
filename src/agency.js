import { motionPermitted } from './section-techniques.js';
import { createReel } from './gallery-reel.js';
import { circular } from './circular-gallery.js';
import { mountSeam } from './seams.js';
import glass from './upstream/lookbook/effects/glass.js';
import lift from './upstream/lookbook/effects/lift.js';
import channel from './upstream/lookbook/effects/channel.js';
import liquid from './upstream/lookbook/effects/liquid.js';
import reach from './upstream/lookbook/effects/reach.js';
import melt from './upstream/lookbook/effects/melt.js';
import peel from './upstream/lookbook/effects/peel.js';
import shadow from './upstream/lookbook/effects/shadow-first.js';

const $ = (sel,root=document)=>root.querySelector(sel);
const $$ = (sel,root=document)=>[...root.querySelectorAll(sel)];
const records=$$('.works__card').map(card=>({name:$('h3',card).textContent,image:$('img',card),href:$('h3 a',card).href}));
for (const gallery of $$('[data-agency-gallery]')) {
  const stage=$('.agency-gallery__stage',gallery);
  const selected=$('[data-agency-selected]',gallery);
  const picture=$('img',selected);
  const status=$('output',gallery);
  let renderer,attempted=false,index=0,gesture,preventClick=false;
  function step(amount){
    index=(index+amount+records.length)%records.length;
    const record=records[index];
    renderer?.step(amount);
    selected.href=record.href;picture.src=record.image.src;picture.alt=record.image.alt;
    status.textContent=record.name;
    if(!renderer && motionPermitted()) picture.animate([{opacity:.46,transform:'scale(1.025)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
  }
  new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting){renderer?.stop();return;}
    if (!attempted) {
      attempted=true;
      const build=gallery.dataset.agencyGallery==='orbit'?circular:createReel;
      try {renderer=build(stage,records,index);}catch(error){console.warn('Gallery fallback:',error);}
      if(renderer) {
        stage.classList.add('has-renderer');
        $('canvas',stage).addEventListener('webglcontextlost',()=>{
          renderer?.stop();renderer=null;stage.classList.remove('has-renderer');
        },{once:true});
      }
    }
    renderer?.start();
  }).observe(stage);
  $$('[data-gallery-advance]',gallery).forEach(button=>button.addEventListener('click',()=>step(Number(button.dataset.galleryAdvance))));
  stage.addEventListener('keydown',event=>{
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();step(event.key==='ArrowRight'?1:-1);
  });
  stage.addEventListener('pointerdown',event=>{gesture={x:event.clientX,y:event.clientY};preventClick=false;});
  stage.addEventListener('pointerup',event=>{
    if (!gesture) return;
    const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
    gesture=null;
    if(Math.abs(dx)>36 && Math.abs(dx)>Math.abs(dy)*1.2){preventClick=true;step(dx<0?1:-1);}
  });
  stage.addEventListener('pointercancel',()=>{gesture=null;});
  stage.addEventListener('click',event=>{if(preventClick){event.preventDefault();preventClick=false;}},true);
  picture.draggable=false;
}
const effects={glass,lift,channel,liquid,reach,melt,peel,'shadow-first':shadow};
if(motionPermitted() && matchMedia('(hover: hover)').matches && location.protocol!=='file:'){
  const tester = document.createElement('canvas').getContext('webgl2');
  if(tester){
    tester.getExtension('WEBGL_lose_context')?.loseContext();
    for(const frame of $$('[data-look-effect]')) frame.addEventListener('pointerenter',async ()=>{
      const image=$('img',frame);
      await image.decode().catch(()=>{});
      if(!image.naturalWidth) return;
      image.classList.add('look__img');
      const layer=document.createElement('span');layer.className='look__card';layer.setAttribute('aria-hidden','true');frame.append(layer);
      try { effects[frame.dataset.lookEffect]([frame]); }
      catch { layer.remove();$('.look__canvas',frame)?.remove(); }
    },{once:true,passive:true});
  }
}
for (const [selector,target,effect] of [['.hero__media','#manifesto','contour'],['.studio__photo','#crew','roots']]) {
  const hero=$(selector);
  new IntersectionObserver(([entry],observer)=>{
    if(!entry.isIntersecting) return;
    observer.disconnect();
    mountSeam(hero,$('img',hero),$(target),effect);
  },{rootMargin:'220px'}).observe(hero);
}

import { connectAgencyChoreography } from './studio-choreography.js';
connectAgencyChoreography();

const experience=$('.agency-motion-dialog');
const iframe=$('iframe',experience);
for(const launch of $$('[data-experience-title]')) launch.addEventListener('click',event=>{
  if(event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||location.protocol==='file:') return;
  event.preventDefault();
  $('h2',experience).textContent=launch.dataset.experienceTitle;
  iframe.title=launch.dataset.experienceTitle;
  iframe.src=launch.href;
  $('[data-experience-full]',experience).href=launch.href;
  experience.showModal();
  window.VeloryzScroll?.engine?.stop();
  experience.addEventListener('close',()=>{
    iframe.removeAttribute('src');
    window.VeloryzScroll?.engine?.start();
    launch.focus({preventScroll:true});
  },{once:true});
});
$('[data-experience-close]',experience).addEventListener('click',()=>experience.close());
