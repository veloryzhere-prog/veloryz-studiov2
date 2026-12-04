import * as THREE from 'three';
import { modelStage } from './model-stage.js';
import { circular } from './circular-gallery.js';
import { createReel } from './gallery-reel.js';
import { generateSplinePath } from './upstream/asad/generateSplinePath.js';
import { TypeTransition } from './upstream/kinetic/typeTransition.js';
import { createGridTransition } from './upstream/carousel/gridTransition.js';
import glass from './upstream/lookbook/effects/glass.js';
import { vertex, wakeFragment } from './shaders/veloryz-field.js';
import { motionPermitted, depthPreview, orbitGlyphs, expandCover } from './section-techniques.js';
import { canRunHeavyMotion } from './motion-budget.js';

const { gsap, ScrollTrigger, Flip, SplitText, VeloryzScroll } = window;
if (SplitText) gsap.registerPlugin(SplitText);
if (Flip) gsap.registerPlugin(Flip);
gsap.registerPlugin(ScrollTrigger);
window.VeloryzMotionClock?.subscribeScroll(ScrollTrigger.update);

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
window.refreshScroll ??= () => { VeloryzScroll?.engine?.resize(); ScrollTrigger.refresh(); };
const source = Number(document.body.dataset.source);
const title = $('[data-page-title]');
const visible = (node, enter, leave = () => {}) => {
  new IntersectionObserver(([entry]) => entry.isIntersecting ? enter() : leave()).observe(node);
};

if (source === 13) import('./scarf-sequence.js').catch(error => console.warn('Scarf sequence:', error));

if (source === 3 && motionPermitted() && gsap && title) {
  gsap.fromTo(title,{clipPath:'inset(0 45% 0 0)',y:8},{clipPath:'inset(0)',y:0,duration:.64,clearProps:'all',ease:'power3.out'});
}
if (source === 6 && motionPermitted()) {
  const curtains = $$('.curtain-preview span');
  ScrollTrigger.create({
    trigger: '.curtain-preview', start:'top 93%', once:true,
    onEnter: () => gsap.fromTo(curtains,{ scaleX:1 },{ scaleX:0,duration:.84,stagger:.08,ease:'power3.inOut',clearProps:'transform' }),
  });
  gsap.from('.journey-lane article',{ opacity:.35,y:21,stagger:.09,scrollTrigger:{trigger:'.journey-lane',start:'top 90%'},clearProps:'all' });
}
if (source === 7 && motionPermitted()) {
  const mark = $('.room-plan img');
  for (const point of $$('.room-hotspot')) {
    const turn = () => gsap.to(mark,{ x:(point.offsetLeft-mark.offsetLeft)*.12, y:(point.offsetTop-mark.offsetTop)*.13, rotate:(Number(point.dataset.room)-1.5)*7,overwrite:true,duration:.52 });
    point.addEventListener('pointerenter',turn);
    point.addEventListener('focus',turn);
  }
}
if (source === 8 && motionPermitted() && innerWidth > 740) {
  $$('.service-row').slice(0,-1).forEach((panel,index,all) => {
    const next = all[index+1] || panel.nextElementSibling;
    gsap.to(panel,{scale:.96,filter:'brightness(.91)',scrollTrigger:{trigger:next,start:'top 70%',end:'top 100px',scrub:.4}});
  });
}
if (source === 9 && motionPermitted()) {
  ScrollTrigger.batch('.motion-poster',{start:'top 93%',once:true,onEnter:batch => gsap.fromTo(batch,
    {clipPath:'inset(8% 4%)',opacity:.4,y:18},{clipPath:'inset(0%)',opacity:1,y:0,stagger:.1,duration:.62,clearProps:'all',ease:'power3.out'})});
}
if (source === 11) {
  const path = $('[data-spline]');
  const draw = phase => path.setAttribute('d',generateSplinePath(321,199,147,phase,16,.27));
  draw(0);
  if (motionPermitted()) ScrollTrigger.create({trigger:'.process-art',start:'top bottom',end:'bottom 14%',onUpdate: self=>draw(self.progress*5)});
}
if (source === 19) {
  const grid = $('.depth-grid');
  for (const figure of $$('.card-image',grid)) figure.classList.add('library-art');
  depthPreview(grid);
}
if (source === 25) {
  const host = $('.glyph-orbit');
  for (const letter of 'WREN EDITORIAL') {
    const char = document.createElement('span');
    char.textContent = letter;
    char.dataset.orbitGlyph = '';
    host.append(char);
  }
  let inView = false;
  visible(host,()=>{inView=true;},()=>{inView=false;});
  new ResizeObserver(()=>orbitGlyphs(host,0)).observe(host);
  if (motionPermitted()) gsap.ticker.add(time=>{if(inView) orbitGlyphs(host,time*.72);});
}
const object = $('[data-model-canvas]')?.closest('[data-object]');
if (object) modelStage(object, { controlled: source === 14 });

const field = $('[data-field]');
if (field) {
  const host = field.parentElement;
  const strength = $('#field-strength');
  const point = new THREE.Vector2(.1,.1);
  let draw = () => {};
  const change = event => {
    const rect = host.getBoundingClientRect();
    const x = (event.clientX-rect.left)/rect.width;
    const y = (event.clientY-rect.top)/rect.height;
    point.set(x*2-1,y*2-1);
    host.style.setProperty('--field-x',`${100*x}%`);
    host.style.setProperty('--field-y',`${100*y}%`);
    if (!motionPermitted()) draw();
  };
  host.addEventListener('pointermove',change,{passive:true});
  strength.addEventListener('input',()=>{
    host.style.setProperty('--field-light',String(Number(strength.value)/100));
    draw();
  });
  try {
    const gl = canRunHeavyMotion() && field.getContext('webgl2',{ alpha:false, powerPreference:'low-power' });
    if (gl) {
      const render = new THREE.WebGLRenderer({ canvas:field,context:gl });
      render.setPixelRatio(Math.min(devicePixelRatio,1.5));
      const world = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1,1,1,-1,.01,10);
      camera.position.z=1;
      const wake=Array.from({length:6},()=>new THREE.Vector2());
      const uniforms={time:{value:0},viewport:{value:new THREE.Vector2(1,1)},pointer:{value:point.clone()},wake:{value:wake}};
      world.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms,fragmentShader:wakeFragment,vertexShader:vertex})));
      draw = () => {
        const power= .45+Number(strength.value)*.015;
        uniforms.pointer.value.lerp(new THREE.Vector2(point.x*power,point.y*power),motionPermitted()?.16:1);
        for(const [index,mark] of wake.entries()) mark.lerp(index?wake[index-1]:point, .24-index*.022);
        render.render(world,camera);
      };
      new ResizeObserver(()=>{
        render.setSize(host.clientWidth,host.clientHeight,false);
        uniforms.viewport.value.set(host.clientWidth,host.clientHeight);
        draw();
      }).observe(host);
      let onScreen = false;
      visible(host,()=>{onScreen=true;},()=>{onScreen=false;});
      gsap.ticker.add((_time,elapsed)=>{
        if (!onScreen || !motionPermitted() || gl.isContextLost()) return;
        uniforms.time.value+= Math.min(50,elapsed)/1000;
        draw();
      });
      field.addEventListener('webglcontextlost',()=>{ host.classList.add('shade-fallback');draw=()=>{}; },{once:true});
    } else host.classList.add('shade-fallback');
  } catch (error) { host.classList.add('shade-fallback');console.warn('Shader field:',error); }
}

if (source===10) {
  const wire = $('.art-wire');
  wire.addEventListener('pointermove', event => {
    if (!motionPermitted()) return;
    const bounds = wire.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    wire.style.setProperty('--wire-x', (x * 100).toFixed(1) + '%');
    wire.style.setProperty('--wire-y', (y * 100).toFixed(1) + '%');
    wire.style.setProperty('--wire-pitch', ((.5 - y) * 16).toFixed(1) + 'deg');
  }, { passive:true });
  if (motionPermitted()) gsap.to($('.catalog-wire',wire), {
    scale:1.18,
    scrollTrigger:{trigger:wire,start:'top bottom',end:'bottom top',scrub:.45},
    ease:'none',
  });
}

if (source===15 && motionPermitted()) gsap.fromTo($('.art-cinema img'),
  {scale:1.32,xPercent:8,transformPerspective:900,rotationY:-9},
  {scale:1.01,xPercent:0,rotationY:0,ease:'none',scrollTrigger:{trigger:'.art-cinema',start:'top bottom',end:'bottom top',scrub:.8}}
);

if (source===22) {
  const host = $('.art-glass');
  const image = $('img',host);
  image.classList.add('look__img');
  if (motionPermitted()) {
    host.addEventListener('pointermove',event=>{
      const box=host.getBoundingClientRect();
      host.style.setProperty('--glass-x',`${(event.clientX-box.left)/box.width*100}%`);
      host.style.setProperty('--glass-y',`${(event.clientY-box.top)/box.height*100}%`);
    });
    visible(host,async()=>{
      if (host.dataset.glassMounted || location.protocol==='file:') return;
      host.dataset.glassMounted='true';
      await image.decode().catch(()=>{});
      if (!image.naturalWidth) return;
      const card=document.createElement('div');card.className='look__card';card.setAttribute('aria-hidden','true');host.append(card);
      try { glass([host]); } catch { card.remove();$('.look__canvas',host)?.remove(); }
    });
  }
}

function gallery(galleryRoot) {
  const mode=galleryRoot.dataset.mode;
  const stage=$('.gallery-screen',galleryRoot);
  const open=$('[data-gallery-open]',stage);
  const image=$('img',open);
  const title=$('[data-gallery-active]',galleryRoot);
  const description=$('[data-gallery-deck]',galleryRoot);
  const typeHost=$('.gallery-type',stage);
  const type=mode==='compare' ? new TypeTransition(typeHost) : null;
  const cards=$$('[data-gallery-card]');
  const records=cards.map(card=>({ name:card.dataset.title, deck:card.dataset.deck, href:card.dataset.file,image:$('img',card) }));
  const count=records.length;
  let selected=0, animation, renderer, movement, run=0, attempted=false, warp;
  let blockClick=false;
  function detail(index) {
    selected=(index%count+count)%count;
    const item=records[selected];
    open.href=item.href;image.src=item.image.src;image.alt=item.image.alt;
    title.textContent=item.name;description.textContent=item.deck;
    galleryRoot.dataset.index=String(selected);
  }
  detail(0);
  if (mode==='reel' || mode==='ring') visible(stage,()=>{
    if (!attempted) {
      attempted=true;
      try { renderer=mode==='reel' ? createReel(stage,records,selected) : circular(stage,records); }
      catch (error) { console.warn('Design gallery:',error); }
      if (renderer) {
        stage.classList.add('has-renderer');
        $('canvas',stage)?.addEventListener('webglcontextlost',()=>{renderer?.stop();renderer=null;stage.classList.remove('has-renderer');},{once:true});
      }
    }
    renderer?.start();
  },()=>renderer?.stop());
  async function startWarp(mark) {
    if (location.protocol==='file:') return;
    if (!warp) warp=createGridTransition(stage);
    if (!warp) return;
    let grid=$('.grid',stage);
    if (!grid) {
      grid=document.createElement('div');
      grid.className='grid';
      grid.setAttribute('aria-hidden','true');
      grid.innerHTML='<div class="grid__item"><div class="grid__item-image"></div><span class="grid__item-caption"></span></div>';
      stage.append(grid);
    }
    $('.grid__item-image',grid).style.backgroundImage=`url("${image.src}")`;
    await warp.prepare(stage);
    if (mark===run) warp.animate(stage,'in');
  }
  function step(amount) {
    const mark=++run;
    const targetIndex=(selected+amount+count)%count;
    const before=$('.card-image',cards[targetIndex]).getBoundingClientRect();
    renderer?.step(amount);
    detail(selected+amount);
    if (!motionPermitted() || renderer) return;
    animation?.kill();
    if (mode==='compare' && type) {
      gsap.set(typeHost,{opacity:1,clearProps:'transform'});
      for (const line of type.DOM.lines) { line.textContent=records[selected].name;gsap.set(line,{clearProps:'transform,opacity'}); }
      animation=type.in().timeScale(3.1).eventCallback('onComplete',()=>gsap.set(typeHost,{opacity:0,clearProps:'transform'})).play();
    } else if (mode==='perspective') {
      animation=gsap.fromTo(image,{rotationY:amount*14,z:-65,transformPerspective:780,opacity:.3},{rotationY:0,z:0,opacity:1,duration:.51,clearProps:'all'});
      startWarp(mark).catch(error=>console.warn('Perspective transition:',error));
    } else if (mode==='featured') {
      if (before.top < innerHeight && before.bottom > 0) expandCover(image,before);
      else animation=gsap.fromTo(image,{scale:1.09,opacity:.33,clipPath:'inset(12% 5% 3%)'},{scale:1,opacity:1,clipPath:'inset(0%)',duration:.55,ease:'power3.out',clearProps:'all'});
    }
    else {
      const mask=amount>0?'polygon(88% 0,100% 0,100% 100%,78% 100%)':'polygon(0 0,14% 0,22% 100%,0 100%)';
      animation=gsap.fromTo(image,{clipPath:mask,opacity:.36},{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)',opacity:1,duration:.48,clearProps:'all'});
    }
  }
  if (mode==='featured') cards.forEach(card=>{
    const link=$('a',card);
    link.addEventListener('focus',()=>{ const record=records.findIndex(entry=>entry.name===card.dataset.title); if (record!==selected) step(record-selected); });
    card.addEventListener('pointerenter',()=>{ const record=records.findIndex(entry=>entry.name===card.dataset.title); if (record!==selected) step(record-selected); });
  });
  $$('[data-slide]',galleryRoot).forEach(button=>button.addEventListener('click',()=>step(Number(button.dataset.slide))));
  stage.addEventListener('keydown',event=>{
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault(); step(event.key==='ArrowLeft'?-1:1);
  });
  stage.addEventListener('pointerdown',event=>{ movement={x:event.clientX,y:event.clientY};blockClick=false; });
  stage.addEventListener('pointerup',event=>{
    if(!movement) return;
    const x=event.clientX-movement.x,y=event.clientY-movement.y;
    movement=null;
    if (Math.abs(x)>42 && Math.abs(x)>Math.abs(y)*1.25) { blockClick=true;step(x<0?1:-1); }
  });
  stage.addEventListener('pointercancel',()=>{movement=null;});
  stage.addEventListener('click',event=>{if(blockClick){event.preventDefault();blockClick=false;}},true);
  image.draggable=false;
}
const galleryRoot=$('[data-atlas-gallery]');
if (galleryRoot) gallery(galleryRoot);
