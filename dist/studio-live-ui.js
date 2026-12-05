
/* Real interactive UI studies and original-resolution scarf playback. */
(()=>{
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const motion=()=>!reduced.matches&&!document.hidden&&!window.StudioMotion?.onboardingActive&&!['paused','reduced'].includes(document.documentElement.dataset.motion)&&(window.StudioMotion?.enabled?.()??true);
const onMotion=fn=>{reduced.addEventListener('change',fn);window.StudioMotion?.addEventListener?.('change',fn);document.addEventListener('visibilitychange',fn);document.addEventListener('studio:motion-intro-complete',fn);new MutationObserver(fn).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});};
const live=document.querySelector('[data-live-preview]');
if(live){
 const scenes=[...live.querySelectorAll('[data-live-scene]')],choices=[...live.querySelectorAll('[data-live-select]')],pause=live.querySelector('[data-live-pause]');let index=0,stopped=false,visible=false,hover=false,timer;
 function select(n,animate=true){index=(n+scenes.length)%scenes.length;scenes.forEach((s,i)=>s.hidden=i!==index);choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));live.querySelector('[data-live-index]').textContent=String(index+1).padStart(2,'0')+' / 03';
 if(animate&&motion())scenes[index].animate([{opacity:.25,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:350,easing:'cubic-bezier(.2,.75,.25,1)'});
 if(index===1&&motion()){const p=scenes[1].querySelector('svg path');p?.animate([{strokeDasharray:'420',strokeDashoffset:420},{strokeDasharray:'420',strokeDashoffset:0}],{duration:850,easing:'ease-out'});}
 }
 function sync(){clearInterval(timer);if(visible&&!hover&&!stopped&&motion()&&!live.closest('[hidden]'))timer=setInterval(()=>select(index+1),4600);pause.textContent=stopped?'▶':'Ⅱ';pause.setAttribute('aria-pressed',String(stopped));pause.setAttribute('aria-label',stopped?'Play interface rotation':'Pause interface rotation');}
 choices.forEach((b,i)=>b.addEventListener('click',()=>{select(i);sync();}));live.querySelector('[data-live-prev]').onclick=()=>{select(index-1);sync()};live.querySelector('[data-live-next]').onclick=()=>{select(index+1);sync()};pause.onclick=()=>{stopped=!stopped;sync()};
 live.addEventListener('pointerenter',()=>{hover=true;sync()});live.addEventListener('pointerleave',()=>{hover=false;sync()});live.addEventListener('focusin',()=>{hover=true;sync()});live.addEventListener('focusout',e=>{if(!live.contains(e.relatedTarget)){hover=false;sync()}});
 live.querySelector('[data-demo-detail]').onclick=e=>{const d=live.querySelector('.vz-demo-detail');d.hidden=!d.hidden;e.currentTarget.setAttribute('aria-expanded',String(!d.hidden))};
 live.querySelector('[data-demo-range]').onclick=e=>{const b=e.currentTarget,v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(v));b.textContent=v?'This month ▾':'This week ▾';live.querySelector('[data-demo-metric]').textContent=v?'48,920':'12,480'};
 let bag=0;live.querySelector('[data-demo-add]').onclick=()=>{bag++;live.querySelector('[data-demo-count]').textContent=String(bag)};live.querySelector('[data-demo-cart]').onclick=()=>{bag=0;live.querySelector('[data-demo-count]').textContent='0'};
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()},{threshold:.15}).observe(live);document.addEventListener('veloryz:showcase-change',sync);onMotion(sync);select(0,false);
}
const scarf=document.querySelector('[data-scarf-player]');
if(scarf){
 const canvas=scarf.querySelector('canvas'),poster=scarf.querySelector('img'),button=scarf.querySelector('button'),ctx=canvas.getContext('2d',{alpha:false}),count=Number(scarf.dataset.frameCount),base=scarf.dataset.frameBase;
 let visible=false,paused=false,manual=false,frame=0,raf=0,last=0,generation=0;const cache=new Map();
 const uri=i=>base+String(i).padStart(3,'0')+'.webp';
 function load(i){if(cache.has(i))return cache.get(i);const p=new Promise(resolve=>{const img=new Image();img.decoding='async';img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=uri(i)});cache.set(i,p);return p;}
 function ready(){return ctx&&visible&&!paused&&!document.hidden&&(motion()||manual)&&!window.StudioMotion?.onboardingActive}
 function toggleText(){const playing=ready();button.querySelector('span').textContent=playing?'Ⅱ':'▶';button.setAttribute('aria-label',playing?'Pause scarf':'Play scarf');button.setAttribute('aria-pressed',String(!playing));}
 async function tick(t){raf=0;if(!ready())return;const token=generation;if(t-last<1000/24){raf=requestAnimationFrame(tick);return;}last=t;
 const next=frame%count;for(let k=0;k<7;k++)load((next+k)%count);const img=await load(next);if(token!==generation||!ready())return;
 if(img){if(canvas.width!==img.naturalWidth||canvas.height!==img.naturalHeight){canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;}ctx.drawImage(img,0,0);canvas.hidden=false;poster.hidden=true;scarf.dataset.currentFrame=String(next);frame=(next+1)%count;}else{frame=(next+1)%count;}
 for(const k of cache.keys())if((k-frame+count)%count>9)cache.delete(k);raf=requestAnimationFrame(tick);
 }
 function sync(){generation++;cancelAnimationFrame(raf);raf=0;toggleText();if(ready()){last=0;raf=requestAnimationFrame(tick);}}
 button.onclick=()=>{if(ready()){paused=true;manual=false}else{paused=false;manual=true}sync()};new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()},{threshold:.08}).observe(scarf);onMotion(()=>{if(!motion())manual=false;sync()});toggleText();
}
const studies=document.querySelector('[data-scroll-studies]');
if(studies){const bench=studies.querySelector('.room-workbench'),tabs=[...bench.querySelectorAll('[data-home-room]')],small=matchMedia('(max-width: 680px)');let last=-1,ticking=false,hold=0;
 function update(){ticking=false;const active=motion()&&!bench.querySelector('.inline-study:not([hidden])');studies.classList.toggle('is-scroll-study',active&&!small.matches);if(!active)return;studies.style.setProperty('--study-height',bench.offsetHeight+'px');const r=studies.getBoundingClientRect(),travel=Math.max(1,studies.offsetHeight-bench.offsetHeight),p=Math.max(0,Math.min(1,small.matches?(innerHeight*.82-r.top)/Math.max(1,r.height+innerHeight*.15):(Math.max(65,innerHeight*.1)-r.top)/travel));studies.style.setProperty('--study-progress',p);const n=Math.min(tabs.length-1,Math.floor(p*tabs.length));if(n!==last&&performance.now()>hold&&r.top<innerHeight&&r.bottom>0){last=n;tabs[n].click();if(motion())bench.querySelector('.room-preview')?.animate([{opacity:.6,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:240});}}
 function schedule(){if(!ticking){ticking=true;requestAnimationFrame(update)}}tabs.forEach(b=>b.addEventListener('click',e=>{if(e.isTrusted)hold=performance.now()+1600}));addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});small.addEventListener('change',schedule);onMotion(schedule);schedule();
}
document.querySelectorAll('.process-grid li').forEach((li,i)=>{const ui=document.createElement('div');ui.className='vz-process-ui';ui.dataset.variant=i;ui.setAttribute('aria-hidden','true');for(let j=0;j<3;j++)ui.append(document.createElement('span'));li.querySelector('details')?.before(ui);new IntersectionObserver(([e],o)=>{if(!e.isIntersecting||!motion())return;o.disconnect();[...ui.children].forEach((s,j)=>s.animate([{transform:'translateY(12px) scale(.85)',opacity:.4},{transform:'none',opacity:1}],{duration:350,delay:j*75,easing:'cubic-bezier(.2,.75,.25,1)'}))},{threshold:.5}).observe(ui)});

document.querySelectorAll('[data-service-demo]').forEach(demo=>{const b=demo.querySelector('button');b.addEventListener('click',()=>{const action=b.dataset.serviceAction;const flip=()=>{const v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(v));return v};if(action==='layout'){const v=flip();demo.querySelector('.vz-sample-layout').dataset.demoLayout=v?'list':'grid';b.textContent=v?'Grid view':'List view'}else if(action==='product'){const v=flip();demo.querySelector('.vz-sample-metric b').textContent=v?'23':'24';b.textContent=v?'Undo':'Complete one'}else if(action==='palette'){const v=flip();demo.querySelector('.vz-sample-palette').classList.toggle('alt',v)}else if(action==='motion'){const dot=demo.querySelector('.vz-sample-motion i'),width=demo.querySelector('.vz-sample-motion').clientWidth-18;if(motion())dot.animate([{transform:'translateX(0)'},{transform:'translateX('+Math.max(0,width)+'px)'},{transform:'translateX(0)'}],{duration:850,easing:'cubic-bezier(.2,.75,.25,1)'});else{dot.style.transform=dot.style.transform?'':'translateX('+Math.max(0,width)+'px)'}}else if(action==='sync'){const s=demo.querySelector('.vz-sample-sync');s.classList.add('is-syncing');s.querySelector('span').textContent='Checking';b.disabled=true;setTimeout(()=>{s.classList.remove('is-syncing');s.querySelector('span').textContent='Ready';b.disabled=false},motion()?650:0)}})});
})();
