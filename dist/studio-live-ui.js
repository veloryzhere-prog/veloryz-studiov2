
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
/* Original HD image sequence: independent decode queue and refresh-synchronised renderer. */
const scarf=document.querySelector('[data-scarf-player]');
if(scarf){
 const canvas=scarf.querySelector('canvas'),poster=scarf.querySelector('[data-scarf-poster]'),button=scarf.querySelector('[data-scarf-toggle]');
 const ctx=canvas.getContext('2d',{alpha:false,desynchronized:true}),count=Number(scarf.dataset.frameCount),base=new URL(scarf.dataset.frameBase,document.baseURI);
 const connection=navigator.connection||{},small=matchMedia('(max-width: 680px)'),sourceFPS=26.52,renderFPS=120;
 const frames=new Map(),pending=new Map(),failures=new Map();
 let visible=false,near=false,paused=false,manual=false,position=0,direction=1,raf=0,last=0,rendered=0,drawn=0,primed=false,rate=sourceFPS;
 const wrap=(i)=>{const period=2*(count-1),n=((i%period)+period)%period;return n<count?n:period-n};
 const url=i=>new URL(String(i).padStart(3,'0')+'.webp',base).href;
 const mobile=()=>small.matches||Boolean(navigator.deviceMemory&&navigator.deviceMemory<=4);
 const maxAhead=()=>mobile()?12:20;
 const allowed=()=>manual||(window.StudioMotion?.enabled?.()??(!reduced.matches&&!['paused','reduced'].includes(document.documentElement.dataset.motion)));
 const active=()=>Boolean(ctx&&count>1&&visible&&!paused&&!document.hidden&&allowed()&&!window.StudioMotion?.onboardingActive);
 function label(){
  const enabled=!paused&&allowed();
  button.querySelector('span').textContent=enabled?'Ⅱ':'▶';
  button.setAttribute('aria-label',enabled?'Pause scarf':'Play scarf');
  button.setAttribute('aria-pressed',String(!enabled));
 }
 function fetchFrame(i){
  if(frames.has(i)||pending.has(i)||(failures.get(i)||0)>=3)return;
  const img=new Image();img.decoding='async';
  pending.set(i,img);
  img.onload=async()=>{
   try{await img.decode()}catch{}
   pending.delete(i);
   if(img.naturalWidth&&img.naturalHeight){frames.set(i,img);failures.delete(i);}
   else failures.set(i,(failures.get(i)||0)+1);
   if(near&&allowed()&&!paused){prefetch();schedule()}
  };
  img.onerror=()=>{pending.delete(i);failures.set(i,(failures.get(i)||0)+1);if(near&&allowed()&&!paused)setTimeout(()=>{prefetch();schedule()},250)};
  img.src=url(i);
 }
 function prefetch(){
  if(!near||document.hidden||paused||!allowed())return;
  const centre=Math.floor(position),keep=new Set(),order=[];
  // At a turnaround the next frames are already in the cache, avoiding a blank or hard cut.
  for(let k=-3;k<=maxAhead();k++){const i=wrap(centre+k*direction);keep.add(i);if(k>=0&&!order.includes(i))order.push(i)}
  for(const i of frames.keys())if(!keep.has(i))frames.delete(i);
  const limit=mobile()?4:7;
  for(const i of order){if(pending.size>=limit)break;fetchFrame(i)}
 }
 function paint(p){
  const a=Math.floor(p),b=Math.min(count-1,a+1),first=frames.get(a),second=frames.get(b),mix=p-a;
  if(!first)return false;
  const w=first.naturalWidth,h=first.naturalHeight;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.globalAlpha=1;ctx.drawImage(first,0,0,w,h);
  // Temporal blending retains the HD source pixels and supplies intermediate refresh samples.
  // It does not pretend that the source contains 120 distinct captured frames per second.
  if(second&&mix>.015&&mix<.985){ctx.globalAlpha=mix;ctx.drawImage(second,0,0,w,h);ctx.globalAlpha=1}
  else if(second&&mix>=.985)ctx.drawImage(second,0,0,w,h);
  canvas.hidden=false;poster.hidden=true;
  scarf.dataset.currentFrame=String(a);scarf.dataset.renderedFrames=String(++drawn);
  scarf.dataset.sourceWidth=String(w);scarf.dataset.sourceHeight=String(h);
  return true;
 }
 function schedule(){if(active()&&!raf)raf=requestAnimationFrame(tick)}
 function tick(now){
  raf=0;if(!active()){last=0;return}
  prefetch();
  if(!primed){
   const needed=Math.min(count,connection.saveData?2:6);
   if(Array.from({length:needed},(_,k)=>frames.has(wrap(Math.floor(position)+k*direction))).every(Boolean)){
    primed=true;scarf.dataset.playback='playing';paint(position);last=now;rendered=now;
   }else{
    // A missing/corrupt source must not permanently block the full sequence.
    const current=Math.floor(position);
    if((failures.get(current)||0)>=3){position=wrap(current+direction);prefetch()}
    else if(frames.has(current)&&drawn===0)paint(position);
    scarf.dataset.playback='buffering';schedule();return
   }
  }
  const dt=last?Math.min(50,Math.max(0,now-last)):0;last=now;
  if(now-rendered>=1000/renderFPS-.5){
   // Adjust source speed gently when decode throughput is limited, preserving continuity.
   let buffered=0;for(let k=1;k<=maxAhead();k++){if(!frames.has(wrap(Math.floor(position)+k*direction)))break;buffered++}
   const target=buffered>=5?sourceFPS:buffered>=2?sourceFPS*.7:sourceFPS*.35;
   rate+=(target-rate)*.12;
   const edge=Math.min(position,count-1-position),ease=.5+.5*Math.min(1,edge/8);
   let next=position+direction*dt*rate*ease/1000;
   if(next>=count-1){next=count-1;direction=-1}
   else if(next<=0){next=0;direction=1}
   const a=Math.floor(next),b=Math.min(count-1,a+1);
   if(frames.has(a)&&frames.has(b)){position=next;paint(position);rendered=now;scarf.dataset.playback='playing'}
   else if((failures.get(a)||0)>=3||(failures.get(b)||0)>=3){
    position=wrap(direction>0?b+1:a-1);primed=false;
   }else{scarf.dataset.playback='buffering'}
  }
  schedule()
 }
 function sync(){
  cancelAnimationFrame(raf);raf=0;last=0;rendered=0;label();
  if(!active())scarf.dataset.playback=paused||!allowed()?'paused':'offscreen';
  if(near&&allowed()&&!paused)prefetch();
  schedule()
 }
 button.onclick=()=>{if(!paused&&allowed()){paused=true;manual=false}else{paused=false;manual=true;near=true}sync()};
 // Prefetch ahead of scrolling, but never run a render loop when the section is off-screen.
 new IntersectionObserver(([e])=>{near=e.isIntersecting;if(near)prefetch();else{primed=false;frames.clear()}sync()},{rootMargin:'1200px 0px'}).observe(scarf);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()},{threshold:.01}).observe(scarf);
 onMotion(sync);small.addEventListener('change',sync);label();sync();
}
const studies=document.querySelector('[data-scroll-studies]');
if(studies){const bench=studies.querySelector('.room-workbench'),tabs=[...bench.querySelectorAll('[data-home-room]')],small=matchMedia('(max-width: 680px)');let last=-1,ticking=false,hold=0;
 function update(){ticking=false;const active=motion()&&!bench.querySelector('.inline-study:not([hidden])');studies.classList.toggle('is-scroll-study',active&&!small.matches);if(!active)return;studies.style.setProperty('--study-height',bench.offsetHeight+'px');const r=studies.getBoundingClientRect(),travel=Math.max(1,studies.offsetHeight-bench.offsetHeight),p=Math.max(0,Math.min(1,small.matches?(innerHeight*.82-r.top)/Math.max(1,r.height+innerHeight*.15):(Math.max(65,innerHeight*.1)-r.top)/travel));studies.style.setProperty('--study-progress',p);const n=Math.min(tabs.length-1,Math.floor(p*tabs.length));if(n!==last&&performance.now()>hold&&r.top<innerHeight&&r.bottom>0){last=n;tabs[n].click();if(motion())bench.querySelector('.room-preview')?.animate([{opacity:.6,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:240});}}
 function schedule(){if(!ticking){ticking=true;requestAnimationFrame(update)}}tabs.forEach(b=>b.addEventListener('click',e=>{if(e.isTrusted)hold=performance.now()+1600}));addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});small.addEventListener('change',schedule);onMotion(schedule);schedule();
}
document.querySelectorAll('.process-grid li').forEach((li,i)=>{const ui=document.createElement('div');ui.className='vz-process-ui';ui.dataset.variant=i;ui.setAttribute('aria-hidden','true');for(let j=0;j<3;j++)ui.append(document.createElement('span'));li.querySelector('details')?.before(ui);new IntersectionObserver(([e],o)=>{if(!e.isIntersecting||!motion())return;o.disconnect();[...ui.children].forEach((s,j)=>s.animate([{transform:'translateY(12px) scale(.85)',opacity:.4},{transform:'none',opacity:1}],{duration:350,delay:j*75,easing:'cubic-bezier(.2,.75,.25,1)'}))},{threshold:.5}).observe(ui)});

document.querySelectorAll('[data-service-demo]').forEach(demo=>{const b=demo.querySelector('button');b.addEventListener('click',()=>{const action=b.dataset.serviceAction;const flip=()=>{const v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(v));return v};if(action==='layout'){const v=flip();demo.querySelector('.vz-sample-layout').dataset.demoLayout=v?'list':'grid';b.textContent=v?'Grid view':'List view'}else if(action==='product'){const v=flip();demo.querySelector('.vz-sample-metric b').textContent=v?'23':'24';b.textContent=v?'Undo':'Complete one'}else if(action==='palette'){const v=flip();demo.querySelector('.vz-sample-palette').classList.toggle('alt',v)}else if(action==='motion'){const dot=demo.querySelector('.vz-sample-motion i'),width=demo.querySelector('.vz-sample-motion').clientWidth-18;if(motion())dot.animate([{transform:'translateX(0)'},{transform:'translateX('+Math.max(0,width)+'px)'},{transform:'translateX(0)'}],{duration:850,easing:'cubic-bezier(.2,.75,.25,1)'});else{dot.style.transform=dot.style.transform?'':'translateX('+Math.max(0,width)+'px)'}}else if(action==='sync'){const s=demo.querySelector('.vz-sample-sync');s.classList.add('is-syncing');s.querySelector('span').textContent='Checking';b.disabled=true;setTimeout(()=>{s.classList.remove('is-syncing');s.querySelector('span').textContent='Ready';b.disabled=false},motion()?650:0)}})});
})();
