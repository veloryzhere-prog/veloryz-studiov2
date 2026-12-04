/* Official LottieFiles preview, bounded to a single short demonstration.
   All functionality remains in the existing studio gallery. */
(()=>{
 "use strict";
 const gallery=document.querySelector('[data-home-gallery]'),hint=gallery?.querySelector('[data-gallery-gesture]'),video=hint?.querySelector('video'),stage=gallery?.querySelector('.home-gallery-stage');
 if(!gallery||!hint||!video||!stage)return;
 const prefs=matchMedia('(prefers-reduced-motion: reduce)');
 let attempted=false,interacted=false,visible=false,timer=0,drag=null;
 const allowed=()=>!prefs.matches&&!document.hidden&&!['paused','reduced'].includes(document.documentElement.dataset.motion)&&(window.StudioMotion?.enabled?.()??true);
 function stop(){clearTimeout(timer);video.pause();hint.classList.remove('is-playing');}
 function start(){if(attempted||interacted||!visible||!allowed())return;attempted=true;video.src=video.dataset.gestureSrc;video.muted=true;video.play().catch(stop);}
 video.addEventListener('playing',()=>{if(!allowed()||!visible||interacted){stop();return}hint.classList.add('is-playing');clearTimeout(timer);timer=setTimeout(stop,4500)});
 video.addEventListener('ended',stop);video.addEventListener('error',stop);
 const update=()=>{if(!allowed()||!visible||interacted)stop();else start()};
 if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update()},{threshold:.5});observer.observe(hint)}
 function acknowledge(){interacted=true;stop();hint.classList.add('is-explored')}
 gallery.addEventListener('click',e=>{if(e.target.closest('[data-gallery-step],[data-view-mode]'))acknowledge()});
 stage.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)drag={id:e.pointerId,x:e.clientX,y:e.clientY}});
 stage.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId&&Math.abs(e.clientX-drag.x)>30&&Math.abs(e.clientX-drag.x)>Math.abs(e.clientY-drag.y))acknowledge();drag=null});
 stage.addEventListener('pointercancel',()=>{drag=null});
 stage.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key))acknowledge()});
 const title=hint.querySelector('[data-gesture-title]');
 new MutationObserver(()=>{title.textContent=stage.dataset.galleryMode==='reel'?'Drag left or right to browse':'Drag left or right to rotate'}).observe(stage,{attributes:true,attributeFilter:['data-gallery-mode']});
 new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
 prefs.addEventListener?.('change',update);document.addEventListener('visibilitychange',update);window.addEventListener('pagehide',stop);
})();
