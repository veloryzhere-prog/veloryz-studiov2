const {JSDOM}=require('jsdom');
const fs=require('node:fs');const assert=require('node:assert/strict');const path=require('node:path');
const base=path.resolve(__dirname,'..');const source=fs.readFileSync(path.join(base,'src/pointer-feedback.js'),'utf8');
const css=fs.readFileSync(path.join(base,'dist/interaction.css'),'utf8');
function setup(mode='full',systemReduced=false){
 const dom=new JSDOM(`<html data-motion="${mode}" data-studio-pointer data-studio-cursor="rose"><body><span class="studio-pointer"></span><span class="atlas-touch"></span><button id="button"><svg id="glyph"></svg>Open</button><button id="disabled" disabled>Disabled</button><button id="aria" aria-disabled="true">No</button><input id="input"><textarea id="textarea"></textarea><canvas id="canvas"></canvas><input id="range" type="range"><dialog id="dialog" open><button id="close">Close</button></dialog><details id="details"><summary>More</summary><p>Content</p></details><a id="link" href="#x">Link</a><div class="guide-tile">Guide</div></body></html>`,{url:'https://studio.example/',runScripts:'outside-only'});
 const w=dom.window;let queries=[];let animations=[];let cancelled=0;let observed=new Set();let callback;
 w.matchMedia=q=>({matches:q.includes('prefers-reduced-motion')?systemReduced:true,addEventListener(){}});
 w.IntersectionObserver=class {constructor(cb){callback=cb} observe(el){observed.add(el)}unobserve(el){observed.delete(el)}};
 w.Element.prototype.animate=function(frames,options){animations.push({node:this,frames,options});return {finished:new Promise(()=>{}),cancel(){cancelled++}}};
 const el=id=>w.document.getElementById(id);
 const fire=(id,type,extras={})=>{const target=typeof id==='string'?el(id):id;const event=new w.Event(type,{bubbles:true,cancelable:true});Object.assign(event,{pointerId:1,pointerType:'mouse',isPrimary:true,button:0,clientX:20,clientY:20,...extras});target.dispatchEvent(event);return event;};
 const tick=()=>new Promise(resolve=>w.setTimeout(resolve,0));
 w.eval(source);return{w,dom,el,fire,tick,animations,observed,get callback(){return callback},get cancelled(){return cancelled}};
}
(async()=>{
 assert(!/cursor\s*:\s*(none|url\()/i.test(css.replace(/\/\*[\s\S]*?\*\//g,'')),'No rules can hide or replace native pointer');
 const t=setup();const {w,el,fire,tick}=t;
 assert(!w.document.querySelector('.studio-pointer,.atlas-touch'));assert(!w.document.documentElement.hasAttribute('data-studio-pointer'));
 for(const id of ['button','glyph','close']){
  fire(id,'pointerdown');assert(el(id==='glyph'?'button':id).hasAttribute('data-feedback-pressed'));fire(w,'pointerup');assert(!w.document.querySelector('[data-feedback-pressed]'));
 }
 for(const id of ['input','textarea','canvas','range','disabled','aria']){fire(id,'pointerdown');assert(!w.document.querySelector('[data-feedback-pressed]'),id+' remains native');}
 for(const type of ['pointercancel','lostpointercapture','blur','pagehide']){fire('button','pointerdown');fire(w,type);assert(!w.document.querySelector('[data-feedback-pressed]'),type+' clears feedback');}
 fire('button','pointerdown');fire(w,'pointermove',{clientX:-1});assert(!w.document.querySelector('[data-feedback-pressed]'));
 fire('button','pointerdown');fire(w,'pointermove',{clientY:100});assert(!w.document.querySelector('[data-feedback-pressed]'));
 fire('button','pointerdown');fire('button','pointerout',{relatedTarget:null});assert(!w.document.querySelector('[data-feedback-pressed]'));
 fire('button','pointerdown',{pointerType:'touch'});fire(w.document,'scroll');assert(!w.document.querySelector('[data-feedback-pressed]'),'touch scroll cancels press');
 fire('button','pointerdown');fire('close','pointerdown',{pointerId:2,isPrimary:false});assert(!w.document.querySelector('[data-feedback-pressed]'),'multi-touch cancels');
 fire('close','pointerdown');fire('dialog','close');assert(!w.document.querySelector('[data-feedback-pressed]'),'dialog close releases');
 fire('button','pointerdown');fire(w.document,'keydown',{key:'Escape'});assert(!w.document.querySelector('[data-feedback-pressed]'));
 fire('button','pointerdown');el('button').remove();await tick();assert(!el('glyph'),'dynamic rerender removes old pressed nodes');
 const next=w.document.createElement('button');next.id='new';next.textContent='New';w.document.body.append(next);await tick();fire('new','pointerdown');assert(next.hasAttribute('data-feedback-pressed'));fire(w,'pointerup');
 fire('new','click',{detail:0});assert(t.animations.length,'keyboard click receives feedback');
 const guide=w.document.querySelector('.guide-tile');t.callback([{target:guide,isIntersecting:true}]);assert(!t.observed.has(guide));assert.equal(t.animations.at(-1).frames.at(-1).opacity,1,'reveal finishes readable');
 const node=w.document.createElement('div');node.className='guide-tile';w.document.body.append(node);await tick();assert(t.observed.has(node),'dynamic cards discovered');node.remove();await tick();assert(!t.observed.has(node),'removed cards unobserved');
 el('dialog').removeAttribute('open');await tick();el('dialog').setAttribute('open','');await tick();assert(t.animations.some(a=>a.node===el('dialog')),'popup gets local entry');
 assert(!w.document.querySelector('.studio-pointer,.atlas-touch,.touchx-mark'),'no cursor or page feedback artifacts after interactions');
 w.document.documentElement.dataset.motion='paused';await tick();assert(t.cancelled>0,'preference change cancels running animations');t.dom.window.close();
 for(const [mode,system] of [['paused',false],['reduced',false],['full',true]]){const r=setup(mode,system);r.fire('button','click');r.callback([{target:r.w.document.querySelector('.guide-tile'),isIntersecting:true}]);assert.equal(r.animations.length,0,'Reduced motion has no JS animation');r.dom.window.close();}
 const html=fs.readFileSync(path.join(base,'dist/create/index.html'),'utf8');assert(html.includes('interaction.css?v=native-20261204'));assert(html.includes('pointer.js?v=native-20261204'));
 assert.equal(source,fs.readFileSync(path.join(base,'dist/pointer.js'),'utf8'),'Published script matches tested source');
 console.log('PASS: native cursor, popup lifecycle, viewport exit, touch pan, cancellation, fields/slider/canvas, disabled controls, keyboard clicks, dynamic rendering and reduced motion.');
})().catch(error=>{console.error(error);process.exitCode=1});
