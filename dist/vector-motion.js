/* VELORYZ motion atlas. Original SVGs + licensed upstream LottieFiles embeds. */
(()=>{
'use strict';
if(window.VeloryzVectorMotion)return;window.VeloryzVectorMotion=true;
const origin=new URL('.',document.currentScript.src);
const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('vector-motion.css?v=1',origin);document.head.append(css);
const prefs=matchMedia('(prefers-reduced-motion: reduce)');
const allowed=()=>{if(prefs.matches||['paused','reduced'].includes(document.documentElement.dataset.motion))return false;try{return localStorage.getItem('veloryz-motion-preference')!=='paused'}catch{return true}};
const paths={
project:['M11 17h74v61H11z','M11 29h74M18 23h1m6 0h1m6 0h1','M22 41h26v24H22z','M57 42h17m-17 9h17m-17 9h12'],
business:['M18 72V39h17v33m9 0V26h17v46m9 0V15h17v57','M11 72h78','m13 30 24-14 18 4 25-12'],
design:['M17 20h62v56H17z','M17 32h62M28 42h22v22H28z','m58 61 22-22 7 7-22 22-10 3z','M28 26h1m6 0h1'],
scope:['M16 19h27v23H16zM57 19h27v23H57zM16 56h27v23H16zM57 56h27v23H57z','M43 30h14M30 42v14M70 42v14M43 68h14'],
investment:['M16 30h68v48H16z','M16 42h68M27 21h49v9','M60 54h24v13H60z','M69 60h1'],
contact:['M13 24h74v51H13z','m14 26 36 26 36-26','m13 74 27-24m47 24L60 50'],
review:['M24 12h42l13 13v61H24z','M66 12v14h13','M34 39h17m-17 11h17m-17 11h17','m57 59 7 8 15-17'],
library:['M17 19h29v27H17zM54 19h29v27H54zM17 54h29v27H17zM54 54h29v27H54z','M24 26h15m22 0h15m-52 35h15m22 0h15'],
docs:['M21 13h43l15 15v58H21z','M64 13v15h15','M33 40h35M33 51h35M33 62h28M33 73h19'],
support:['M21 53v-7a29 29 0 0 1 58 0v7','M16 49h14v22H16zM70 49h14v22H70z','M77 71c0 10-10 14-27 14','M44 81h12v6H44z'],
search:['M61 63l23 22','M69 42a27 27 0 1 1-54 0 27 27 0 0 1 54 0z','M28 42h28M42 28v28'],
motion:['M12 68c14 0 14-36 28-36s14 36 28 36 14-36 22-36','M12 80h78','M12 20h78'],
shield:['M50 12 80 25v25c0 19-16 29-30 37-14-8-30-18-30-37V25z','m35 49 10 10 20-21'],
arrow:['M17 50h65M57 25l25 25-25 25'],
spark:['M50 9 57 40 88 50 57 60 50 91 43 60 12 50 43 40z','M79 11v18m-9-9h18M19 72v16m-8-8h16']
};
const stages=['project','business','design','scope','investment','contact','review'];
const ns='http://www.w3.org/2000/svg';
function svg(kind,cls='vm-vector'){
 const s=document.createElementNS(ns,'svg');s.setAttribute('viewBox','0 0 100 100');s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');s.setAttribute('class',cls);
 const bg=document.createElementNS(ns,'rect');bg.setAttribute('x','3');bg.setAttribute('y','3');bg.setAttribute('width','94');bg.setAttribute('height','94');bg.setAttribute('rx','18');bg.setAttribute('class','vm-surface');s.append(bg);
 for(const [i,d] of (paths[kind]||paths.spark).entries()){const p=document.createElementNS(ns,'path');p.setAttribute('d',d);p.setAttribute('pathLength','1');p.setAttribute('class','vm-stroke'+(i===2?' vm-accent':''));s.append(p)}
 return s;
}
const animations=new Set();
function track(a){animations.add(a);a.finished.then(()=>animations.delete(a),()=>animations.delete(a))}
function draw(s){if(!allowed()||!s?.animate)return;s.querySelectorAll('.vm-stroke').forEach((p,i)=>{if(p.animate)track(p.animate([{strokeDashoffset:1,strokeDasharray:1,opacity:.5},{strokeDashoffset:0,strokeDasharray:1,opacity:1}],{duration:700,delay:i*65,easing:'cubic-bezier(.16,1,.3,1)'}))})}
const watcher='IntersectionObserver'in window?new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;watcher.unobserve(e.target);draw(e.target)}},{threshold:.15}):null;
function decorate(node,kind,mode='small'){
 if(!node||node.querySelector(':scope > .vm-vector')||node.closest('dialog,[hidden]'))return;
 // Keep only one icon in guide cards. Avoid placing an extra flex item beside chapter headings.
 if(node.matches('.chapter-heading:not(.service-heading)'))return;
 const s=svg(kind,'vm-vector vm-'+mode);
 const original=node.matches('.guide-tile')?node.querySelector(':scope > svg:not(.vm-vector)'):null;
 if(original){original.replaceWith(s)}else{node.prepend(s)}
 node.classList.add('vm-decorated');
 if(watcher)watcher.observe(s);else draw(s);
}
const assets=[{"id":"checklist","title":"Checklist animation","creator":"Amfri Zaldi","source":"https://lottiefiles.com/free-animation/checklist-animation-aYhjQ4QjsC","embed":"https://embed.lottiefiles.com/animation/100773","preview":"https://assets-v2.lottiefiles.com/a/2701c574-1179-11ee-9d6f-7b8eeb79c283/JP5acdDz2D.mp4","license":"Lottie Simple License"},{"id":"success","title":"Loading to success","creator":"Houssem","source":"https://lottiefiles.com/free-animation/loading-to-success-rcT63as6Zm","embed":"https://embed.lottiefiles.com/animation/32344","preview":"https://assets-v2.lottiefiles.com/a/ce21fa32-1164-11ee-9b10-cfc93637b430/UBrdZZYT9H.mp4","license":"Lottie Simple License"},{"id":"website","title":"Website loading","creator":"Rodrigo","source":"https://lottiefiles.com/free-animation/website-loading-eYtzD3Zxzs","embed":"https://embed.lottiefiles.com/animation/148030","preview":"https://assets-v2.lottiefiles.com/a/ca95383e-1808-11ee-a23b-3fc0352b29b3/R2b1I7fu2q.mp4","license":"Lottie Simple License"},{"id":"design","title":"Web design","creator":"Cecilia","source":"https://lottiefiles.com/free-animation/web-design-QnUHkmYQHi","embed":"https://embed.lottiefiles.com/animation/134483","preview":"https://assets-v2.lottiefiles.com/a/cbac41ba-1185-11ee-bb72-27f9f0610cea/cykrk2rCa7.mp4","license":"Lottie Simple License"},{"id":"docs","title":"Search document","creator":"Zahra Islam","source":"https://lottiefiles.com/free-animation/search-document-wyxPOx4g0W","embed":"https://embed.lottiefiles.com/animation/41476","preview":"https://assets-v2.lottiefiles.com/a/4b6487e2-1167-11ee-8a11-7bebfec59bd5/qa5yfcme9a.mp4","license":"Lottie Simple License"},{"id":"support","title":"Customer support","creator":"john romeio","source":"https://lottiefiles.com/free-animation/customer-support-Ag8DtbwY0A","embed":"https://embed.lottiefiles.com/animation/18185","preview":"https://assets-v2.lottiefiles.com/a/1711fb1a-1161-11ee-957f-e39a2a4db743/NJQetFsVZ5.mp4","license":"Lottie Simple License"},{"id":"search","title":"Search","creator":"LottieFiles","source":"https://lottiefiles.com/free-animation/search-f3DXBUwhd2","embed":"https://embed.lottiefiles.com/animation/12742","preview":"https://assets-v2.lottiefiles.com/a/0f42b112-1153-11ee-9e95-1f51448302ec/Olrzh5wdhf.mp4","license":"Lottie Simple License"}];
function sourcePreview(node,id){
 if(!node||node.querySelector(':scope > .vm-source'))return;
 const a=assets.find(x=>x.id===id);if(!a)return;
 const wrap=document.createElement('div');wrap.className='vm-source';
 const v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='none';v.setAttribute('aria-hidden','true');v.tabIndex=-1;v.className='vm-source-video';
 const fallback=svg(id==='checklist'?'review':id==='website'?'project':id,'vm-vector vm-fallback');wrap.append(fallback,v);
 const link=document.createElement('a');link.className='vm-source-credit';link.href=a.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Motion by '+a.creator;wrap.append(link);node.append(wrap);
 let started=false;
 function start(){if(started||!allowed())return;started=true;v.src=a.preview;v.play().catch(()=>{});}
 v.addEventListener('playing',()=>wrap.classList.add('vm-playing'));v.addEventListener('error',()=>{wrap.classList.remove('vm-playing');v.removeAttribute('src')});
 if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting&&allowed()&&!document.hidden){start();if(started&&v.paused&&!v.ended)v.play().catch(()=>{})}else v.pause()}},{threshold:.35});observer.observe(wrap);videos.set(v,observer)}
}
const videos=new Map();
function layout(){
 if(document.body.classList.contains('composition-page')){
 const dirs=document.querySelectorAll('.hero-directory a');['library','docs','support'].forEach((k,i)=>decorate(dirs[i],k));
 decorate(document.querySelector('.service-heading'),'design','large');
 const groups=[['.home-process .chapter-heading','scope'],['.home-capabilities .chapter-heading','investment'],['.home-trust .chapter-heading','shield'],['.home-contact-grid > div:first-child','contact']];
 groups.forEach(([sel,k])=>decorate(document.querySelector(sel),k,'small'));
 }
 if(document.body.classList.contains('atlas-page')){
 const path=location.pathname;const id=/\/create\//.test(path)?'checklist':/\/docs\//.test(path)?'docs':/\/(help|support|contact)\//.test(path)?'support':/\/services\//.test(path)?'design':null;
 if(id)sourcePreview(document.querySelector('.atlas-intro .intro-text'),id);
 document.querySelectorAll('.guide-tile').forEach((n,i)=>decorate(n,['docs','search','support','review','scope','design'][i%6]));
 document.querySelectorAll('.service-row .section-head').forEach((n,i)=>decorate(n,['project','design','motion','scope'][i%4]));
 }
 const heading=document.querySelector('.bp-heading');
 if(heading&&!heading.querySelector(':scope > .vm-vector')){
 const label=heading.querySelector('.bp-overline')?.textContent||'';const i=Math.max(0,Math.min(6,Number(label.match(/\d+/)?.[0]||1)-1));decorate(heading,stages[i],'stage');
 }
 if(document.body.dataset.market==='catalog')sourcePreview(document.querySelector('#market-app .hero > div:first-child'),'search');
 if(document.body.dataset.market==='product')decorate(document.querySelector('#market-app .info'),'design','small');
}
function gallery(){
 if(!document.body.classList.contains('studio-motion-hub')||document.querySelector('.vm-gallery'))return;
 const section=document.createElement('section');section.className='vm-gallery';const title=document.createElement('h2');title.textContent='LottieFiles motion library';const intro=document.createElement('p');intro.textContent='Explore seven credited free animations. Each official player loads only when requested.';section.append(title,intro);const grid=document.createElement('div');grid.className='vm-gallery-grid';section.append(grid);
 for(const a of assets){const card=document.createElement('article');const figure=document.createElement('div');figure.className='vm-gallery-art';figure.append(svg(a.id==='checklist'?'review':a.id==='success'?'review':a.id==='website'?'project':a.id));const h=document.createElement('h3');h.textContent=a.title;const credit=document.createElement('a');credit.href=a.source;credit.target='_blank';credit.rel='noopener noreferrer';credit.textContent=a.creator+' · Lottie Simple License';const button=document.createElement('button');button.type='button';button.textContent='Play Lottie preview';button.addEventListener('click',()=>{if(figure.querySelector('iframe')){figure.querySelector('iframe').remove();button.textContent='Play Lottie preview';return}const iframe=document.createElement('iframe');iframe.title=a.title+' by '+a.creator;iframe.src=a.embed;iframe.loading='lazy';iframe.referrerPolicy='no-referrer';iframe.setAttribute('sandbox','allow-scripts allow-same-origin');figure.append(iframe);button.textContent='Close preview'});card.append(figure,h,credit,button);grid.append(card)}
 const main=document.querySelector('main');if(main)main.append(section);else document.querySelector('footer')?.before(section);
}
function halt(){if(!allowed()||document.hidden){animations.forEach(a=>a.cancel());animations.clear();videos.forEach((_,v)=>v.pause())}}
prefs.addEventListener?.('change',halt);document.addEventListener('visibilitychange',halt);
new MutationObserver(halt).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
let queued=false;
function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;layout()})}
layout();gallery();
for(const target of [document.getElementById('bp-app'),document.getElementById('market-app')].filter(Boolean))new MutationObserver(schedule).observe(target,{childList:true,subtree:true});
document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const node=e.target.closest?.('.vm-decorated');if(node&&!node.contains(e.relatedTarget))draw(node.querySelector(':scope > .vm-vector'))});
document.addEventListener('focusin',e=>{const node=e.target.closest?.('.vm-decorated');if(node)draw(node.querySelector(':scope > .vm-vector'))});
})();