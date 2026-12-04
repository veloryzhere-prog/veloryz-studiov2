import { canRunHeavyMotion } from './motion-budget.js';
import './scarf-sequence.js';
import { motionPermitted, expandCover, transitionLayout, magneticLinks, titleScramble, depthPreview, presentContentStack } from './section-techniques.js';
import { createReel } from './gallery-reel.js';
import { circular } from './circular-gallery.js';
import { TypeTransition } from './upstream/kinetic/typeTransition.js';
import { Overlay } from './upstream/pixel/overlay.js';
import { keepTap } from './touch-gesture.js';
import { mountCarousel } from './home-carousel.js';
import './home-showcase.js';

const $ = (selector,scope=document)=>scope.querySelector(selector);
const $$ = (selector,scope=document)=>[...scope.querySelectorAll(selector)];
const { gsap, ScrollTrigger, Flip, SplitText, VeloryzScroll, VeloryzMotionClock } = window;
gsap.registerPlugin(ScrollTrigger,Flip,SplitText);
window.refreshScroll = () => {
  VeloryzScroll?.engine?.resize();
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
};
VeloryzMotionClock.subscribeScroll(ScrollTrigger.update);

// Defer scene-heavy modules until a section is seen or a study is opened.
const modules = new Map();
function loadModule(url) {
  if (modules.has(url)) return modules.get(url);
  const task = new Promise((resolve,reject) => {
    const script=document.createElement('script');
    script.src=url;
    script.addEventListener('load',resolve,{once:true});
    script.addEventListener('error',reject,{once:true});
    document.head.append(script);
  });
  modules.set(url,task);
  task.catch(()=>modules.delete(url));
  return task;
}
function near(element, enter, leave, margin='0px') {
  const watch=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting) enter(entry,watch);
    else leave?.(entry);
  },{rootMargin:margin});
  watch.observe(element);
}

const progress = $('.home-progress');
function readProgress(){
  const extent=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  progress.style.setProperty('--home-read',String(Math.min(1,scrollY/extent)));
}
VeloryzMotionClock.subscribeScroll(readProgress);
window.addEventListener('scroll',()=>{if(!VeloryzScroll?.engine)readProgress();},{passive:true});
const film = $('[data-studio-film]');
const filmControls = $('[data-film-controls]');
const filmPlay = $('[data-film-play]');
const filmSound = $('[data-film-sound]');
const filmSeek = $('[data-film-seek]');
const filmTime = $('[data-film-time]');
let wantsPlayback = motionPermitted();

function showFilmState(label) {
  filmPlay.setAttribute('aria-label', label);
  filmPlay.title = label;
  $('[data-play-icon]', filmPlay).toggleAttribute('hidden', label === 'Pause film');
  $('[data-pause-icon]', filmPlay).toggleAttribute('hidden', label !== 'Pause film');
}

function playFilm() {
  if (!wantsPlayback || film.closest('[hidden]') || document.hidden || film.error) return;
  if (!film.hasAttribute('src')) {
    film.src = film.dataset.studioFilm;
  }
  if (film.paused) film.play().catch(() => showFilmState('Play film'));
}

function formatFilmTime(seconds) {
  const elapsed = Math.floor(seconds);
  return `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`;
}

function updateFilmTime() {
  if (!Number.isFinite(film.duration) || film.duration <= 0) return;
  filmSeek.disabled = false;
  filmSeek.max = String(film.duration);
  filmSeek.value = String(film.currentTime);
  filmSeek.style.setProperty('--film-progress', `${film.currentTime / film.duration * 100}%`);
  filmTime.textContent = `${formatFilmTime(film.currentTime)} / ${formatFilmTime(film.duration)}`;
}

film.addEventListener('loadedmetadata', updateFilmTime);
film.addEventListener('timeupdate', updateFilmTime);
filmSeek.addEventListener('input', () => {
  film.currentTime = filmSeek.valueAsNumber;
  updateFilmTime();
});

film.addEventListener('playing', () => showFilmState('Pause film'));
film.addEventListener('pause', () => showFilmState('Play film'));
film.addEventListener('error', () => showFilmState('Retry film'));
filmPlay.addEventListener('click', () => {
  if (!film.paused) {
    wantsPlayback = false;
    film.pause();
    return;
  }
  wantsPlayback = true;
  if (film.error) film.load();
  playFilm();
});
filmSound.addEventListener('click', () => { film.muted = !film.muted; });
film.addEventListener('volumechange', () => {
  filmSound.setAttribute('aria-pressed', String(!film.muted));
  filmSound.title = film.muted ? 'Turn sound on' : 'Mute film';
  $('[data-sound-on]', filmSound).toggleAttribute('hidden', film.muted);
  $('[data-sound-off]', filmSound).toggleAttribute('hidden', !film.muted);
});
film.addEventListener('canplay', playFilm);
document.addEventListener('veloryz:showcase-change', playFilm);
document.addEventListener('visibilitychange', playFilm);
document.addEventListener('pointerdown', playFilm, {once: true, passive: true});
document.addEventListener('keydown', playFilm, {once: true});
window.addEventListener('pageshow', playFilm);
near(film, playFilm);
filmControls.hidden = false;
playFilm();

const mark=$('.hero-mark');
const loadHomeEffects=()=>loadModule('home-effects.js').then(()=>window.VeloryzHomeEffects);
const loadMark=()=>loadHomeEffects().then(effects=>effects.mark(mark)).catch(()=>{});
mark.addEventListener('focus',loadMark,{once:true});
mark.addEventListener('pointerenter',loadMark,{once:true,passive:true});
mark.addEventListener('pointerdown',loadMark,{once:true,passive:true});
if(motionPermitted()) {
  magneticLinks($$('.hero-actions .primary,.hero-link'));
  titleScramble($('.home-motion h2'));
}

const gallery=$('[data-home-gallery]');
const media=$('.home-gallery-stage',gallery);
const galleryArt=$('.gallery-art img',media);
const prevArt=$('.gallery-neighbor-prev',media);
const nextArt=$('.gallery-neighbor-next',media);
const galleryLaunch=$('[data-gallery-open]',gallery);
const galleryPosition=$('[data-gallery-position]',gallery);
const fileList=$('.project-files');
const fileCards=$$('[data-project]',fileList);
depthPreview(fileList);
const records=fileCards.map(card=>({
  ...card.dataset, image:$('img',card), href:$('a',card).href,
}));
let selected=0,view='orbit',visible=false,drag;
const engines=new Map();
function attachEngine(){
  if (!visible || !motionPermitted()) return;
  let info=engines.get(view);
  if(!info) {
    let api;
    try { api=view==='reel'?createReel(media,records,selected):circular(media,records); }
    catch { api=null; }
    const canvas=api?.canvas;
    info={api,index:view==='reel'?selected:0};
    if(api&&canvas) canvas.addEventListener('webglcontextlost',()=>{
      info.api?.stop(); info.api=null;
      if(engines.get(view)===info)media.classList.remove('has-renderer');
    },{once:true});
    engines.set(view,info);
  }
  if(info.api) {
    info.api.step(selected-info.index);
    info.index=selected;
    info.api.start();
  }
  media.classList.toggle('has-renderer',Boolean(info.api));
}
function show(index,animate=true){
  const previous=selected;
  selected=(index%records.length+records.length)%records.length;
  const item=records[selected];
  const current=engines.get(view);
  galleryPosition.textContent=String(selected+1)+' / '+String(records.length);
  galleryArt.src=item.image.src;
  prevArt.src=records[(selected+records.length-1)%records.length].image.src;
  nextArt.src=records[(selected+1)%records.length].image.src;
  galleryArt.alt=item.title+' source preview';
  $('[data-gallery-name]',gallery).textContent=item.title;
  $('[data-gallery-category]',gallery).textContent=item.category;
  galleryLaunch.href=item.href;
  if(current?.api){
    const step=Math.abs(index-previous)<=1?index-previous:selected-current.index;
    current.api.step(step);
    current.index=selected;
  } else if(animate && motionPermitted()){
    // Perspective-led fallback keeps the photo transition usable without a GPU.
    gsap.killTweensOf(galleryArt);
    gsap.fromTo(galleryArt,{rotationY:index>previous?11:-11,scale:.965,opacity:.48,transformPerspective:890},
      {rotationY:0,scale:1,opacity:1,duration:.46,clearProps:'all',ease:'power3.out'});
  }
}
show(0,false);
near(media,()=>{visible=true;attachEngine();},()=>{
  visible=false;
  engines.get(view)?.api?.stop();
  media.classList.remove('has-renderer');
});
for(const button of $$('[data-view-mode]',gallery)){
  button.addEventListener('click',()=>{
    if(view===button.dataset.viewMode)return;
    engines.get(view)?.api?.stop();
    view=button.dataset.viewMode;
    $$('[data-view-mode]',gallery).forEach(control=>control.setAttribute('aria-pressed',String(control===button)));
    media.dataset.galleryMode=view;
    media.classList.remove('has-renderer');
    attachEngine();
    show(selected);
  });
}
$$('[data-gallery-step]',gallery).forEach(button=>button.addEventListener('click',()=>show(selected+Number(button.dataset.galleryStep))));
media.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();
  const next=event.key==='Home'?0:event.key==='End'?records.length-1:selected+(event.key==='ArrowLeft'?-1:1);
  show(next);
});
media.addEventListener('pointerdown',event=>{
  if(event.button===0) {
    drag={id:event.pointerId,x:event.clientX,y:event.clientY};
    if(event.pointerType==='mouse')media.setPointerCapture(event.pointerId);
  }
});
media.addEventListener('pointerup',event=>{
  if(drag?.id!==event.pointerId)return;
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
  if(!keepTap(drag,event,34)&&Math.abs(dx)>Math.abs(dy)*1.2) show(selected+(dx<0?1:-1));
  else engines.get(view)?.api?.drag(0);
  delete media.dataset.dragging;
  drag=null;
});
media.addEventListener('pointermove',event=>{
  if(drag?.id!==event.pointerId)return;
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
  if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.2)return;
  media.dataset.dragging='true';
  engines.get(view)?.api?.drag(Math.max(-1.45,Math.min(1.45,-dx/(media.clientWidth*.44))));
},{passive:true});
media.addEventListener('pointercancel',()=>{drag=null;delete media.dataset.dragging;engines.get(view)?.api?.drag(0);});
media.addEventListener('wheel',event=>{
  if(Math.abs(event.deltaX)<20||Math.abs(event.deltaX)<Math.abs(event.deltaY)*1.3)return;
  const now=performance.now();
  if(now-Number(media.dataset.lastSwipe||0)<450)return;
  media.dataset.lastSwipe=String(now);
  show(selected+Math.sign(event.deltaX));
},{passive:true});
for(const button of $$('[data-project-layout]')){
  button.addEventListener('click',()=>{
    const mode=button.dataset.projectLayout;
    if(mode===fileList.dataset.layout)return;
    const update=()=>{
      fileList.dataset.layout=mode;
      $$('[data-project-layout]').forEach(control=>control.setAttribute('aria-pressed',String(control===button)));
    };
    transitionLayout(fileCards,update);
  });
}

const preview=$('#project-preview');
const cover=$('.preview-cover',preview);
const veil=$('.preview-transition',preview);
let previewOpener,previewSerial=0,previewTimeline,pixels;
const underlyingTitle = $('#preview-title',preview);
function renderPreview(index, opener, origin, kind){
  const record=records[index];
  previewOpener=opener;
  const serial=++previewSerial;
  const image=$('img',cover);
  image.src=record.image.src;
  image.alt=record.title+' source preview';
  underlyingTitle.textContent=record.title;
  $('[data-preview-category]',preview).textContent=record.category;
  $('[data-preview-description]',preview).textContent=record.description;
  const credit = $('[data-preview-credit]',preview);
  credit.href = 'source-credits/index.html#' + encodeURIComponent(record.id);
  credit.textContent = fileCards[index].dataset.referenceBadge;
  $('[data-preview-record]',preview).href=record.href;
  $('[data-preview-brief]',preview).href='create/index.html?reference='+encodeURIComponent(record.id);
  preview.showModal();
  VeloryzScroll?.engine?.stop();
  $('[data-preview-dismiss]',preview).focus();
  if (!motionPermitted()) return;
  // Expand the visible tile, then let the design title settle in the detail view.
  expandCover(cover,origin);
  veil.replaceChildren();
  veil.className='preview-transition';
  gsap.set(veil,{clearProps:'all'});
  if(kind==='pixels'){
    veil.classList.add('pixel-grid');
    pixels=new Overlay(veil,{rows:4,columns:8});
    const config={duration:.13,stagger:{grid:[4,8],from:'center',amount:.1}};
    pixels.show(config).then(()=>{
      if(serial===previewSerial && preview.open) return pixels.hide({...config,duration:.16});
    }).then(()=>{if(serial===previewSerial) gsap.set(veil,{opacity:0});});
  } else {
    veil.classList.add('type-grid');
    for(let i=0;i<5;i++){
      const line=document.createElement('span');line.className='type__line';line.textContent=record.title;veil.append(line);
    }
    gsap.set(veil,{opacity:1});
    previewTimeline=new TypeTransition(veil).in().timeScale(4.5)
      .eventCallback('onComplete',()=>{if(serial===previewSerial) gsap.set(veil,{opacity:0});}).play();
  }
}
for(const [index,card] of fileCards.entries()){
  const link=$('[data-project-open]',card);
  link.addEventListener('click',event=>{
    if(event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();renderPreview(index,link,$('.project-thumb',card).getBoundingClientRect(),'pixels');
  });
}
galleryLaunch.addEventListener('click',event=>{
  if(event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();renderPreview(selected,galleryLaunch,media.getBoundingClientRect(),'type');
});
mountCarousel($('[data-home-carousel]'),(index,opener,origin)=>renderPreview(index,opener,origin,'type'));
$('[data-preview-dismiss]',preview).addEventListener('click',()=>preview.close());
preview.addEventListener('click',event=>{
  if(event.target!==preview || event.detail===0)return;
  const box=preview.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)preview.close();
});
preview.addEventListener('close',()=>{
  ++previewSerial;
  previewTimeline?.kill();
  if(!document.querySelector('dialog[open]'))VeloryzScroll?.engine?.start();
  previewOpener?.focus({preventScroll:true});
});

const deck=$('[data-onda-deck]');
const serviceCards=$$('[data-service-card]',deck);
// ONDA's following card scrolls over the previous one and draws it back in depth.
if(motionPermitted()){
  gsap.matchMedia().add('(min-width:930px)',()=>{
    deck.classList.add('is-onda');
    serviceCards.forEach((card,index)=>card.style.setProperty('--service-index',index));
    for(const [index,card] of serviceCards.slice(0,-1).entries()){
      const following=serviceCards[index+1];
      gsap.to(card,{scale:.942,ease:'none',scrollTrigger:{
        trigger:following,start:'top 75%',end:()=> 'top '+Math.round(following.offsetHeight*.36)+'px',
        scrub:.5,invalidateOnRefresh:true,
      }});
    }
    return ()=>deck.classList.remove('is-onda');
  });

}

const workbench=$('.room-workbench');
const roomButtons=$$('[data-home-room]',workbench);
const roomPreview=$('.room-preview',workbench);
const roomLaunch=$('[data-open-study]',workbench);
let roomIndex=0;
const opened=new Set();
const pictures=[records[0],records[3],records[1]];
const roomData={
  corridor:{file:'corridor.js',label:'Enter the room'},
  scarf:{label:'Open the scarf timeline'},
  field:{label:'Open the field'},
};
function room(index,focus=false){
  roomIndex=(index+roomButtons.length)%roomButtons.length;
  const current=roomButtons[roomIndex];
  const key=current.dataset.homeRoom;
  for(const button of roomButtons){
    const active=button===current;
    button.setAttribute('aria-selected',String(active));
    button.tabIndex=active?0:-1;
  }
  $('#home-motion-current').setAttribute('aria-labelledby',current.id);
  $$('[data-room-panel]',workbench).forEach(panel=>{panel.hidden=panel.dataset.roomPanel!==key || !opened.has(key);});
  roomPreview.hidden=opened.has(key);
  if(!opened.has(key)){
    const record=pictures[roomIndex];
    const image=$('img',roomPreview);
    image.src=record.image.src;
    image.alt=record.title+' design reference';
    $('h3',roomPreview).textContent=$('strong',current).textContent;
    roomLaunch.firstChild.textContent=roomData[key].label+' ';
  }
  if(focus)current.focus();
}
roomButtons.forEach((button,i)=>{
  button.addEventListener('click',()=>room(i));
  button.addEventListener('keydown',event=>{
    const delta={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[event.key];
    if(delta!==undefined){event.preventDefault();room(i+delta,true);}
  });
});
roomLaunch.addEventListener('click',async ()=>{
  const key=roomButtons[roomIndex].dataset.homeRoom;
  const pane=$('[data-room-panel="'+key+'"]',workbench);
  if (key==='scarf' || (key==='field' && !canRunHeavyMotion())) {
    location.assign(roomButtons[roomIndex].dataset.destination);
    return;
  }
  roomLaunch.disabled=true;
  roomLaunch.firstChild.textContent='Opening… ';
  try {
    if (key==='field') {
      const effects=await loadHomeEffects();
      effects.field($('.inline-field',pane));
    } else await loadModule(roomData[key].file);
    opened.add(key);
    room(roomIndex);
    if(!pane.hidden) (pane.querySelector('[tabindex="0"],input')||pane).focus({preventScroll:true});
    window.refreshScroll();
  } catch {
    room(roomIndex);
    if (roomButtons[roomIndex].dataset.homeRoom===key) roomLaunch.firstChild.textContent='Try again ';
  } finally {roomLaunch.disabled=false;}
});
room(0);

function animateChapters() {
  const chapterItems = new Map();
  const chapters = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      chapters.unobserve(entry.target);
      chapterItems.get(entry.target).forEach((item, index) => {
        item.animate([
          { opacity: .76, translate: '0 14px' },
          { opacity: 1, translate: '0 0' },
        ], {
          delay: Math.min(index * 55, 165),
          duration: 520,
          easing: 'cubic-bezier(.2,.7,.25,1)',
          fill: 'backwards',
        });
      });
    }
  }, { threshold: .14 });

  const groups = [
    ['.hero-directory', 'a'],
    ['.selected-grid', '.selected-card'],
    ['.capability-grid', 'article'],
    ['.trust-grid', 'article'],
    ['.studio-footer-groups', 'section'],
  ];
  for (const [selector, itemSelector] of groups) {
    const group = $(selector);
    if (!group) continue;
    chapterItems.set(group, $$(itemSelector, group));
    chapters.observe(group);
  }
}

if(motionPermitted()){
  animateChapters();
  gsap.matchMedia().add('(min-width:760px)',()=>{
    fileCards.forEach((card,index)=>{
      const art=$('.project-thumb img',card);
      gsap.fromTo(art,{rotationY:((index%3)-1)*19,rotationX:15,transformPerspective:850,z:-22,y:5},{
        rotationY:0,rotationX:0,z:0,y:0,ease:'none',clearProps:'transform',
        scrollTrigger:{trigger:card,start:'top 98%',end:'top 64%',scrub:.42},
      });
    });
  });
  near($('.process-grid'),(_entry,watch)=>{
    watch.disconnect();
    presentContentStack($$('.process-grid li'));
  });
  near(fileList,(_entry,watch)=>{
    watch.disconnect();
    loadModule('home-lookbook.js').catch(()=>{});
  },undefined,'85px');
}
document.fonts?.ready.then(()=>window.refreshScroll());
