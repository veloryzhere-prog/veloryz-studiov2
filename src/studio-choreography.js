import { motionPermitted, magneticLinks, transitionLayout } from './section-techniques.js';
import { TypeTransition } from './upstream/kinetic/typeTransition.js';
import { Overlay } from './upstream/pixel/overlay.js';

const {gsap,ScrollTrigger,SplitText,Flip}=window;
export function connectAgencyChoreography() {
  if(!motionPermitted()) return;
  gsap.registerPlugin(SplitText,Flip);
  const layout=document.querySelector('[data-work-layout]');
  const work=document.querySelector('#works');
  const cards=[...work.querySelectorAll('.works__card')];
  // Layout capture uses the same Flip cycle as the scroll layout demos.
  layout.addEventListener('click',()=>{
    const current=layout.getAttribute('aria-pressed')==='true';
    transitionLayout(cards,()=>{
      layout.setAttribute('aria-pressed',String(!current));
      work.classList.toggle('contact-sheet',!current);
    });
  });
  magneticLinks(work.querySelectorAll('.works__more .m-btn'));
  const label=document.querySelector('[data-type-study=swipe]');
  ScrollTrigger.create({trigger:label,start:'top 90%',once:true,async onEnter(){
    await document.fonts?.ready;
    if(!motionPermitted()) return;
    const split=SplitText.create(label,{type:'chars',aria:'auto'});
    gsap.fromTo(split.chars,{yPercent:48,clipPath:'inset(100% 0 0 0)'},{yPercent:0,clipPath:'inset(0%)',stagger:.025,duration:.53,onComplete:()=>split.revert()});
  }});
  for(const section of document.querySelectorAll('.agency-gallery')){
    const poster=section.querySelector('.agency-gallery__stage');
    ScrollTrigger.create({trigger:section,start:'top bottom',end:'top 36%',animation:gsap.fromTo(poster,
      {rotateY:section.dataset.agencyGallery==='orbit'?8:-8,transformPerspective:1200,y:12},{rotateY:0,y:0,ease:'none',paused:true}),scrub:.52});
  }
  // Aitezaz HomeScrollOrchestrator uses a scrubbed overlap and disables the
  // covered layer near the end. Only the artwork fades here; text stays readable.
  const heroPicture=document.querySelector('.hero__media-in');
  ScrollTrigger.create({trigger:'#manifesto',start:'top bottom',end:'top 10%',scrub:1.2,
    animation:gsap.to(heroPicture,{opacity:.17,y:50,scale:.95,ease:'power2.out',paused:true}),
    onUpdate:self=>{heroPicture.style.pointerEvents=self.progress>=.85?'none':'';},
  });
  // Craféx's staggered rising card sequence is adapted to the three study launches.
  gsap.from('.agency-experience .experience-tile',{y:38,autoAlpha:.42,stagger:.1,duration:.82,ease:'power3.out',
    scrollTrigger:{trigger:'.agency-experience',start:'top 91%',once:true},clearProps:'all'});
  const sheet=document.createElement('div');
  sheet.className='agency-transition';sheet.setAttribute('aria-hidden','true');document.body.append(sheet);
  let navigating=false;
  document.addEventListener('click',event=>{
    const link=event.target.closest?.('.works__card a[data-transition]');
    if(!link||event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||!motionPermitted())return;
    if(navigating){event.preventDefault();return;}
    event.preventDefault();event.stopImmediatePropagation();navigating=true;
    const finish=()=>location.assign(link.href);
    sheet.classList.add('active');
    if(link.dataset.transition==='pixels'){
      sheet.classList.add('pixel-grid');
      new Overlay(sheet,{rows:4,columns:7}).show({duration:.14,stagger:{grid:[4,7],from:'center',amount:.11}}).then(finish);
    } else {
      sheet.classList.add('type-sheet');
      const title=link.closest('.works__card').querySelector('h3').textContent;
      for(let i=0;i<5;i++){const line=document.createElement('span');line.className='type__line';line.textContent=title;sheet.append(line);}
      new TypeTransition(sheet).in().timeScale(4.8).eventCallback('onComplete',finish).play();
    }
    window.setTimeout(()=>{if(navigating)finish();},750);
  },true);
  window.addEventListener('pageshow',event=>{
    if(event.persisted){sheet.replaceChildren();sheet.className='agency-transition';sheet.removeAttribute('style');navigating=false;}
  });
}
