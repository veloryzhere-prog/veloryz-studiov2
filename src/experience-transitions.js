const media=matchMedia('(prefers-reduced-motion: reduce)');
document.addEventListener('click',event=>{
  const link=event.target.closest?.('a[data-transition]');
  if(!link||event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||media.matches||link.target) return;
  if(link.origin!==location.origin||link.protocol!==location.protocol||link.pathname===location.pathname) return;
  const kind=link.dataset.transition;
  const clip=document.createElement('span');
  clip.className='story-transition story-transition-'+kind;
  clip.setAttribute('aria-hidden','true');
  document.body.append(clip);
  if(kind==='pixels'){
    for(let index=0;index<24;index++){
      const cell=document.createElement('i');
      cell.style.setProperty('--fragment-offset',String((index%6)+Math.floor(index/6)*2));
      clip.append(cell);
    }
  } else {
    const type=document.createElement('strong');
    type.textContent=link.textContent.trim()||link.getAttribute('aria-label')||'VELORYZ';
    clip.append(type);
  }
  event.preventDefault();
  window.setTimeout(()=>location.assign(link.href),155);
  window.addEventListener('pageshow',()=>clip.remove(),{once:true});
});
