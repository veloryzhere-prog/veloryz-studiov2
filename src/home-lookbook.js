import { motionPermitted } from './section-techniques.js';
import glass from './upstream/lookbook/effects/glass.js';
import lift from './upstream/lookbook/effects/lift.js';
import channel from './upstream/lookbook/effects/channel.js';
import liquid from './upstream/lookbook/effects/liquid.js';
import melt from './upstream/lookbook/effects/melt.js';
import peel from './upstream/lookbook/effects/peel.js';

const variants=[glass,lift,channel,liquid,melt,peel];
let checked=false;
let supported=false;
if (location.protocol!=='file:' && matchMedia('(hover:hover)').matches && motionPermitted()){
  [...document.querySelectorAll('.project-thumb')].forEach((thumb,index)=>{
    thumb.addEventListener('pointerenter',async ()=>{
      if (!checked) {
        checked=true;
        const gl=document.createElement('canvas').getContext('webgl2');
        supported=Boolean(gl);
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
      }
      if(!supported||!motionPermitted())return;
      const image=thumb.querySelector('img');
      await image.decode().catch(()=>{});
      if(!image.naturalWidth)return;
      image.classList.add('look__img');
      const layer=document.createElement('i');
      layer.className='look__card';
      layer.setAttribute('aria-hidden','true');
      thumb.append(layer);
      try {variants[index%variants.length]([thumb]);}
      catch {layer.remove();thumb.querySelector('.look__canvas')?.remove();}
    },{once:true,passive:true});
  });
}
