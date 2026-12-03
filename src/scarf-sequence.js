import { motionPermitted } from './section-techniques.js';

// 500 motion-interpolated frames derived from the supplied 222-frame studio artwork.
const sheets = new Map();
const pending = new Map();
const base = document.body.dataset.root || './';
function atlas(index) {
  if (sheets.has(index)) return Promise.resolve(sheets.get(index));
  if (pending.has(index)) return pending.get(index);
  const image = new Image();
  image.src = base + 'assets/scarf500/sheet-' + index + '.webp';
  const job = image.decode().then(() => {
    sheets.set(index,image);
    while(sheets.size>3) sheets.delete(sheets.keys().next().value);
    pending.delete(index);
    return image;
  }).catch(error => {pending.delete(index); throw error;});
  pending.set(index,job);
  return job;
}
function mount(surface, hero = false) {
  if (!surface || surface.dataset.sequenceMounted) return;
  surface.dataset.sequenceMounted='true';
  const canvas=document.createElement('canvas');
  canvas.className='scarf-sequence-canvas'; canvas.width=720;canvas.height=405;
  canvas.setAttribute('aria-hidden','true');surface.append(canvas);
  const context=canvas.getContext('2d',{alpha:false});
  const scrub=hero?null:document.querySelector('#scarf-scrub');
  const counter=hero?null:document.querySelector('.scarf-position');
  const control=hero?null:document.querySelector('[data-scarf-play]');
  let visible=false, autoplay=motionPermitted(), position=0, direction=1, time=0, request=0, painted=-1;
  let seekVersion=0;
  async function draw(frame) {
    const version=++seekVersion;
    const sheet=Math.floor(frame/50);
    try {
      const image=await atlas(sheet);
      if(version!==seekVersion)return;
      const cell=frame%50;
      context.drawImage(image,(cell%5)*720,Math.floor(cell/5)*405,720,405,0,0,720,405);
      surface.classList.add('sequence-ready');surface.dataset.renderedFrame=String(frame);painted=frame;
      if(scrub){scrub.value=frame;scrub.setAttribute('aria-valuetext',`Frame ${frame+1} of 500`);}
      if(counter)counter.textContent=String(frame+1).padStart(3,'0')+' / 500';
      if(autoplay)atlas(Math.max(0,Math.min(9,sheet+direction))).catch(()=>{});
    } catch {surface.dataset.sequenceError='Frame artwork could not load';}
  }
  function tick(now) {
    request=0;
    if(!visible||!autoplay||document.hidden||!motionPermitted())return;
    if(!time)time=now;
    const delta=Math.min(now-time,60);time=now;
    position+=direction*delta*.06;
    if(position>=499){position=499;direction=-1;}
    if(position<=0){position=0;direction=1;}
    const frame=Math.round(position);
    if(frame!==painted)draw(frame);
    request=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(request);time=0;
    if(control){control.textContent=autoplay?'Pause':'Play';control.setAttribute('aria-label',autoplay?'Pause scarf playback':'Play scarf sequence');}
    if(visible&&autoplay&&!document.hidden)request=requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible&&painted<0)draw(0);sync();},{rootMargin:'150px',threshold:0}).observe(surface);
  control?.addEventListener('click',()=>{autoplay=!autoplay;sync();});
  scrub?.addEventListener('input',()=>{autoplay=false;position=Number(scrub.value);draw(position);sync();});
  let drag;
  surface.addEventListener('pointerdown',event=>{if(event.button!==0||hero)return;drag={x:event.clientX,id:event.pointerId,frame:position};surface.setPointerCapture(event.pointerId);});
  surface.addEventListener('pointermove',event=>{if(!drag||drag.id!==event.pointerId)return;const delta=event.clientX-drag.x;if(Math.abs(delta)<8)return;autoplay=false;position=Math.max(0,Math.min(499,Math.round(drag.frame+delta/surface.clientWidth*499)));draw(position);sync();});
  for(const name of ['pointerup','pointercancel'])surface.addEventListener(name,()=>{drag=null;});
  document.addEventListener('visibilitychange',sync);
  matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',()=>{autoplay=motionPermitted();sync();});
}
mount(document.querySelector('.hero-media'),true);
mount(document.querySelector('.scarf-fabric'));
