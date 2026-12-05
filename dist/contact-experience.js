/* Contact experience: real project stage controls, scroll and pointer-driven motion. */
(()=>{
'use strict';
const root=document.querySelector('[data-contact-experience]');if(!root)return;
const stage=root.querySelector('[data-contact-stage]'),panels=[...root.querySelectorAll('[data-contact-panel]')],steps=[...root.querySelectorAll('[data-contact-step]')],pause=root.querySelector('[data-contact-pause]'),next=root.querySelector('[data-contact-next]'),count=root.querySelector('[data-contact-count]'),meter=root.querySelector('[data-contact-meter]'),svg=root.querySelector('.vc-paths');
const system=matchMedia('(prefers-reduced-motion: reduce)'),pointer=matchMedia('(hover:hover) and (pointer:fine)');
const word=root.querySelector('[data-contact-word]');const words=['IDEA','FORM','LIVE'];
let current=0,visible=false,paused=false,hover=false,focused=false,timer=0,revealed=false,raf=0;const activeAnimations=new Set();
const allowed=()=>!paused&&!document.hidden&&!window.StudioMotion?.onboardingActive&&(window.StudioMotion?.enabled?.()??(!system.matches&&!['reduced','paused'].includes(document.documentElement.dataset.motion)));
const playing=()=>visible&&allowed();
function animate(el,frames,options){if(!playing()||!el?.animate)return;const animation=el.animate(frames,options);activeAnimations.add(animation);const clear=()=>activeAnimations.delete(animation);animation.onfinish=clear;animation.oncancel=clear;return animation;}
function select(n,withMotion=true){current=(n+panels.length)%panels.length;panels.forEach((p,i)=>{p.hidden=i!==current});steps.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));count.textContent=String(current+1).padStart(2,'0')+' / 03';meter.style.width=((current+1)/panels.length*100)+'%';root.dataset.contactActive=String(current);word.textContent=words[current];if(withMotion&&playing())animate(word,[{opacity:.1,clipPath:'inset(100% 0 0 0)'},{opacity:1,clipPath:'inset(0 0 0 0)'}],{duration:650,easing:'cubic-bezier(.16,1,.3,1)'});
 if(withMotion&&playing()){const p=panels[current];animate(p,[{opacity:.35,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:430,easing:'cubic-bezier(.16,1,.3,1)'});[...p.querySelectorAll('.vc-mini>span')].forEach((item,i)=>animate(item,[{opacity:.25,transform:'translateX(-6px)'},{opacity:1,transform:'none'}],{duration:380,delay:i*65,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}));}
}
function resetPointer(){root.style.setProperty('--vc-x','0px');root.style.setProperty('--vc-y','0px');}
function sync(){clearInterval(timer);const play=playing();root.dataset.contactPlaying=String(play);root.dataset.contactPaused=String(paused);pause.setAttribute('aria-pressed',String(paused));pause.setAttribute('aria-label',paused?'Play journey animation':'Pause journey animation');pause.querySelector('[data-contact-pause-icon]').textContent=paused?'▶':'Ⅱ';pause.querySelector('[data-contact-pause-label]').textContent=paused?'Play':'Pause';
 if(play){svg?.unpauseAnimations?.();if(!hover&&!focused)timer=setInterval(()=>select(current+1),4300);}else{svg?.pauseAnimations?.();for(const a of activeAnimations)a.cancel();resetPointer();}
 if(play&&!revealed){revealed=true;[...root.querySelectorAll('[data-contact-reveal]')].forEach((el,i)=>animate(el,[{opacity:.45,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:650,delay:Math.min(i*55,360),easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}));}
}
steps.forEach((b,i)=>{b.addEventListener('click',()=>{select(i);sync()});b.addEventListener('keydown',event=>{const delta={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[event.key];if(delta===undefined)return;event.preventDefault();const n=(i+delta+steps.length)%steps.length;steps[n].focus();select(n);sync()})});
next.addEventListener('click',()=>{select(current+1);sync()});pause.addEventListener('click',()=>{paused=!paused;sync()});
stage.addEventListener('pointerenter',()=>{hover=true;sync()});stage.addEventListener('pointerleave',()=>{hover=false;resetPointer();sync()});root.addEventListener('focusin',()=>{focused=true;sync()});root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget)){focused=false;sync()}});
stage.addEventListener('pointermove',e=>{if(!playing()||!pointer.matches)return;const r=stage.getBoundingClientRect();root.style.setProperty('--vc-x',((e.clientX-r.left)/r.width-.5)*22+'px');root.style.setProperty('--vc-y',((e.clientY-r.top)/r.height-.5)*22+'px')},{passive:true});
const magnetic=root.querySelector('.vc-magnetic');magnetic.addEventListener('pointermove',e=>{if(!playing()||!pointer.matches)return;const r=magnetic.getBoundingClientRect();magnetic.style.translate=((e.clientX-r.left-r.width/2)*.075)+'px '+((e.clientY-r.top-r.height/2)*.12)+'px'},{passive:true});magnetic.addEventListener('pointerleave',()=>magnetic.style.translate='');magnetic.addEventListener('blur',()=>magnetic.style.translate='');
function scroll(){raf=0;if(!playing())return;const r=root.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight-r.top)/Math.max(1,r.height+innerHeight*.45)));root.style.setProperty('--vc-scroll',String(p));}
function schedule(){if(!raf)raf=requestAnimationFrame(scroll)}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();schedule()},{threshold:.05}).observe(root);
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});window.VeloryzMotionClock?.subscribeScroll?.(schedule);document.addEventListener('visibilitychange',sync);system.addEventListener('change',sync);window.StudioMotion?.addEventListener?.('change',sync);document.addEventListener('studio:motion-intro-complete',sync);new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
select(0,false);sync();
})();
