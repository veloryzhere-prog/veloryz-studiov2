/* VELORYZ: anchored, contextual button feedback. No navigation interception. */
(()=>{
'use strict';
if(window.VeloryzButtonEffects)return;
window.VeloryzButtonEffects=true;
const root=document.documentElement,script=document.currentScript;
const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('button-effects.css?v=1',script.src);document.head.append(style);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover: hover) and (pointer: fine)');
const motion=()=>{if(reduced.matches||['paused','reduced'].includes(root.dataset.motion))return false;try{if(localStorage.getItem('veloryz-motion-preference')==='paused')return false}catch{}return window.StudioMotion?.enabled?.()??true};
const selector='button,input[type=button],input[type=submit],input[type=reset],[role=button],[role=tab],[role=radio],summary,a.home-button,a.atlas-button,a.studio-header-project,a.bp-button,a.primary,a.secondary,a.more,a.studio-menu-trigger,a.studio-channel,a.desk-inline,a.text-link,a.room-launch,a.gallery-launch,a[data-studio-menu-open],a[data-file-open]';
const blocked=':disabled,[aria-disabled=true],[inert],[hidden],[data-pointer-mode],canvas,iframe,[role=slider],[contenteditable=true]';
const effects=new Map(),pressed=new Map(),hovered=new Set(),keyPress=new Set();
const targetFor=node=>{if(!(node instanceof Element)||node.closest(blocked))return null;const el=node.closest(selector);return el&&!el.closest(blocked)?el:null};
function finish(el){const record=effects.get(el);if(!record)return;effects.delete(el);record.animation?.cancel();record.layer.remove();if(record.owned)el.removeAttribute('data-ve-position')}
function clearPress(el){if(el)el.removeAttribute('data-ve-down')}
function stop(){for(const el of effects.keys())finish(el);for(const el of pressed.values())clearPress(el);pressed.clear();keyPress.forEach(clearPress);keyPress.clear();hovered.forEach(el=>el.removeAttribute('data-ve-hover'));hovered.clear()}
function classify(el){if(el.matches('.save,[data-film-sound],[data-studio-menu-close],.bp-close,[aria-label][type=button]')&&!el.textContent.trim())return 'icon';if(el.matches('[role=tab],[role=radio],.bp-chip,.bp-choice,.bp-step,.chips button,[aria-pressed],summary'))return 'select';if(el.matches('.primary,.bp-button-primary,.studio-header-project,[type=submit],.home-button.primary'))return 'primary';return 'standard'}
function ripple(el,x,y){
 if(!motion()||!el.isConnected||!el.animate)return;
 finish(el);
 const rect=el.getBoundingClientRect();if(rect.width<8||rect.height<8)return;
 // Replaced elements cannot safely host an overlay; use their own short brightness response.
 if(el.matches('input')){el.animate([{filter:'brightness(.88)'},{filter:'brightness(1)'}],{duration:220});return}
 const owned=getComputedStyle(el).position==='static';if(owned)el.setAttribute('data-ve-position','');
 const layer=document.createElement('span');layer.className='ve-ripple-layer';layer.setAttribute('aria-hidden','true');layer.setAttribute('role','presentation');
 const wave=document.createElement('span');wave.className='ve-ripple';layer.append(wave);
 const left=Math.max(0,Math.min(rect.width,x-rect.left)),top=Math.max(0,Math.min(rect.height,y-rect.top));
 const size=Math.max(Math.hypot(left,top),Math.hypot(rect.width-left,top),Math.hypot(left,rect.height-top),Math.hypot(rect.width-left,rect.height-top))*2;
 wave.style.width=wave.style.height=size+'px';wave.style.left=left+'px';wave.style.top=top+'px';el.append(layer);
 const animation=wave.animate([{transform:'translate(-50%,-50%) scale(.04)',opacity:.20},{transform:'translate(-50%,-50%) scale(.58)',opacity:.13,offset:.42},{transform:'translate(-50%,-50%) scale(1)',opacity:0}],{duration:570,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'});
 effects.set(el,{layer,animation,owned});animation.finished.then(()=>{if(effects.get(el)?.animation===animation)finish(el)},()=>{});
}
function mark(el){el.setAttribute('data-ve-kind',classify(el))}
document.addEventListener('pointerdown',e=>{
 if(e.button!==0||e.isPrimary===false)return;const el=targetFor(e.target);if(!el)return;
 mark(el);el.setAttribute('data-ve-down','');pressed.set(e.pointerId,el);ripple(el,e.clientX,e.clientY);
},{passive:true,capture:true});
function release(e){const el=pressed.get(e.pointerId);if(!el)return;clearPress(el);pressed.delete(e.pointerId);if(e.type!=='pointerup')finish(el)}
for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,release,{passive:true,capture:true});
document.addEventListener('pointerover',e=>{if(!fine.matches||!motion()||e.pointerType==='touch')return;const el=targetFor(e.target);if(!el||el.contains(e.relatedTarget))return;mark(el);hovered.add(el);el.setAttribute('data-ve-hover','')},{passive:true});
document.addEventListener('pointerout',e=>{const el=targetFor(e.target);if(!el||el.contains(e.relatedTarget))return;el.removeAttribute('data-ve-hover');hovered.delete(el)},{passive:true});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const el=targetFor(e.target);if(!el||e.repeat)return;mark(el);el.setAttribute('data-ve-down','');keyPress.add(el)},{capture:true});
document.addEventListener('keyup',e=>{if(e.key==='Enter'||e.key===' '){keyPress.forEach(clearPress);keyPress.clear()}},{capture:true});
document.addEventListener('click',e=>{if(e.detail!==0)return;const el=targetFor(e.target);if(!el)return;mark(el);const r=el.getBoundingClientRect();ripple(el,r.left+r.width/2,r.top+r.height/2)},{capture:true});
document.addEventListener('scroll',()=>{for(const el of pressed.values())clearPress(el);pressed.clear()},{capture:true,passive:true});
window.addEventListener('blur',stop);window.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
reduced.addEventListener?.('change',stop);new MutationObserver(()=>{if(!motion())stop()}).observe(root,{attributes:true,attributeFilter:['data-motion']});
})();
