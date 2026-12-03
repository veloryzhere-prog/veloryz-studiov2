(()=>{
  const root=document.documentElement;
  const system=matchMedia('(prefers-reduced-motion: reduce)');
  const key='veloryz-motion-preference';
  let choice;
  try{choice=localStorage.getItem(key);}catch{}
  const enabled=choice==='full'||(choice!=='paused'&&!system.matches);
  root.dataset.motion=enabled?'full':choice==='paused'?'paused':'reduced';
  const motion=new EventTarget();
  Object.defineProperty(motion,'level',{get:()=>root.dataset.motion==='full'?'full':'reduced'});
  motion.enabled=()=>root.dataset.motion==='full';
  motion.choose=value=>{
    try{localStorage.setItem(key,value);}catch{}
    // Reload initializes scroll scenes and WebGL observers against one consistent preference.
    location.reload();
  };
  window.StudioMotion=motion;
  // Explicitly enabling motion overrides the OS preference for this site only.
  document.addEventListener('DOMContentLoaded',()=>{
    if(motion.enabled()&&system.matches){
      function visit(rules){
        for(const rule of rules){
          if(rule.type===CSSRule.MEDIA_RULE){
            const query=rule.conditionText;
            if(/prefers-reduced-motion\s*:\s*reduce\s*\)/.test(query))rule.media.mediaText='not all';
            else if(/prefers-reduced-motion\s*:\s*no-preference/.test(query))rule.media.mediaText=query.replace(/\(prefers-reduced-motion\s*:\s*no-preference\)/g,'(min-width:0px)');
          }
          if(rule.cssRules)visit(rule.cssRules);
        }
      }
      for(const sheet of document.styleSheets){try{visit(sheet.cssRules);}catch{}}
    }
    const control=document.createElement('button');
    control.type='button';control.className='studio-motion-toggle';control.textContent=motion.enabled()?'Motion on':'Motion off';
    control.setAttribute('aria-label',motion.enabled()?'Turn motion off':'Enable motion');
    control.setAttribute('aria-pressed',String(motion.enabled()));
    control.addEventListener('click',()=>motion.choose(motion.enabled()?'paused':'full'));
    document.body.append(control);
    if(motion.enabled())return;
    const prompt=document.createElement('dialog');prompt.className='studio-motion-prompt';
    prompt.setAttribute('aria-labelledby','motion-prompt-title');prompt.setAttribute('data-lenis-prevent','');
    const title=document.createElement('h2');title.id='motion-prompt-title';title.textContent='Motion is turned off';
    const copy=document.createElement('p');copy.textContent='Enable animated galleries, smooth scrolling, and the scarf sequence for this site.';
    const on=document.createElement('button');on.type='button';on.textContent='Enable motion';on.addEventListener('click',()=>motion.choose('full'));
    const close=document.createElement('button');close.type='button';close.textContent='Keep motion off';close.addEventListener('click',()=>prompt.close());
    prompt.append(title,copy,on,close);document.body.append(prompt);prompt.showModal();on.focus();
  });
  system.addEventListener('change',()=>{
    let saved;try{saved=localStorage.getItem(key);}catch{}
    if(saved!=='full'&&saved!=='paused')location.reload();
  });
})();
