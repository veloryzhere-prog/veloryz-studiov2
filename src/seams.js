import { motionPermitted } from './section-techniques.js';
import * as contour from './upstream/seam/seams/contour.js';
import * as craquelure from './upstream/seam/seams/craquelure.js';
import * as crumble from './upstream/seam/seams/crumble.js';
import * as fray from './upstream/seam/seams/fray.js';
import * as ink from './upstream/seam/seams/ink.js';
import * as marble from './upstream/seam/seams/marble.js';
import * as mist from './upstream/seam/seams/mist.js';
import * as roots from './upstream/seam/seams/roots.js';
import * as sediment from './upstream/seam/seams/sediment.js';
import * as shavings from './upstream/seam/seams/shavings.js';
import * as typeset from './upstream/seam/seams/typeset.js';

export const seamEffects={ contour,craquelure,crumble,fray,ink,marble,mist,roots,sediment,shavings,typeset };

function splitLetters(next) {
  for (const row of next.querySelectorAll('.next__label,.next__text')) {
    const text=row.textContent;
    if(row.children.length) continue;
    row.setAttribute('aria-label',text);
    row.replaceChildren(...Array.from(text,char=>{
      const span=document.createElement('span');
      span.className='next__char';
      span.setAttribute('aria-hidden','true');
      span.textContent=char;
      return span;
    }));
  }
}

export async function mountSeam(hero,image,next,name='marble') {
  if(!motionPermitted() || !image || !hero || !next) return;
  const module=seamEffects[name];
  if(!module) return;
  await image.decode().catch(()=>{});
  if(!image.naturalWidth) return;
  if(module.letters) splitLetters(next);
  const el=document.createElement('div');
  el.className='scene-seam-strip';
  el.setAttribute('aria-hidden','true');
  hero.classList.add('seam-host');
  hero.append(el);
  const listeners=[];
  const veil = Object.assign([0,0,.5,0],{
    at(){return 0;},
    gradient(ctx,top,height){
      const shade=ctx.createLinearGradient(0,top,0,top+height);
      shade.addColorStop(0,'transparent');shade.addColorStop(1,'transparent');return shade;
    },
  });
  const seam={el,hero,img:image,next,veil,progress:0,travel:0,velocity:0,inView:false,
    room:{ up:()=>Math.max(72,Math.min(160,hero.clientHeight*.29)),down:()=>150 },
    onChange(fn){listeners.push(fn);},
    onSplit(){},
    photo:{
      box(){
        const box=image.getBoundingClientRect(),parent=hero.getBoundingClientRect();
        const ratio=Math.max(box.width/image.naturalWidth,box.height/image.naturalHeight);
        const width=image.naturalWidth*ratio,height=image.naturalHeight*ratio;
        return {x:box.left-parent.left+(box.width-width)/2,y:box.top-parent.top+(box.height-height)/2,width,height};
      },
      bleed(px){hero.style.setProperty('--bleed',px+'px');},
      colours(top,height,cols,rows){
        const box=this.box(),k=image.naturalWidth/box.width;
        const sample=document.createElement('canvas');
        sample.width=cols;sample.height=rows;
        const ctx=sample.getContext('2d',{willReadFrequently:true});
        ctx.drawImage(image,-box.x*k,(top-box.y)*k,hero.offsetWidth*k,height*k,0,0,cols,rows);
        const data=ctx.getImageData(0,0,cols,rows).data;
        return (col,row)=>[...data.slice((row*cols+col)*4,(row*cols+col)*4+3)];
      },
    },
  };
  try {
    module.default(seam);
    new IntersectionObserver(([entry])=>{seam.inView=entry.isIntersecting;}).observe(el);
    window.ScrollTrigger.create({trigger:hero,start:'bottom 94%',end:'bottom 19%',onUpdate(trigger){
      seam.progress=trigger.progress;
      seam.travel=trigger.progress*innerHeight;
      seam.velocity=trigger.getVelocity();
      listeners.forEach(update=>update());
    }});
    hero.dataset.seamEffect=name;
  } catch {
    el.remove();
    hero.dataset.seamEffect='image';
  }
}
