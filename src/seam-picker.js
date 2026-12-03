import { mountSeam, seamEffects } from './seams.js';

const select=document.querySelector('[data-seam-select]');
const host=document.querySelector('[data-seam]');
const params=new URL(location.href);
const request=params.searchParams.get('effect');
const effect=Object.hasOwn(seamEffects,request) ? request : 'marble';
select.value=effect;
select.addEventListener('change',()=>{
  params.searchParams.set('effect',select.value);
  params.hash='seam-preview';
  location.assign(params.href);
});
mountSeam(host,host.querySelector('img'),document.querySelector('.seam-after'),effect);
