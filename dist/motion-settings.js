(()=>{
  const root=document.documentElement;
  const system=matchMedia('(prefers-reduced-motion: reduce)');
  const key='veloryz-motion-preference';
  const requested=new URL(location.href).searchParams.get('motion');
  let choice;
  try{choice=localStorage.getItem(key);}catch{}
  if(['full','reduced','auto'].includes(requested)) {
    choice=requested==='reduced'?'paused':requested==='auto'?null:'full';
    try{if(choice)localStorage.setItem(key,choice);else localStorage.removeItem(key);}catch{}
  }
  const enabled=choice==='full'||(choice!=='paused'&&!system.matches);
  root.dataset.motion=enabled?'full':choice==='paused'?'paused':'reduced';
  const motion=new EventTarget();
  Object.defineProperty(motion,'level',{get:()=>root.dataset.motion==='full'?'full':'reduced'});
  motion.enabled=()=>root.dataset.motion==='full';
  motion.choose=value=>{
    try{if(value==='auto')localStorage.removeItem(key);else localStorage.setItem(key,value);}catch{}
    const destination=new URL(location.href);
    destination.searchParams.set('motion',value==='paused'?'reduced':value);
    location.assign(destination.href);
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
    control.setAttribute('aria-label','Motion settings');
    control.setAttribute('aria-haspopup','dialog');
    control.setAttribute('aria-pressed',String(motion.enabled()));
    document.body.append(control);
    const prompt=document.createElement('dialog');prompt.className='studio-motion-prompt';
    prompt.setAttribute('aria-labelledby','motion-prompt-title');prompt.setAttribute('data-lenis-prevent','');
    const title=document.createElement('h2');title.id='motion-prompt-title';title.textContent='Motion settings';
    const copy=document.createElement('p');copy.textContent='Choose how this website animates. Your device currently '+(system.matches?'requests reduced motion.':'allows full motion.')+' Current site mode: '+(motion.enabled()?'Full motion.':'Reduced motion.');
    const on=document.createElement('button');on.type='button';on.textContent='Full motion';on.addEventListener('click',()=>motion.choose('full'));
    const reduced=document.createElement('button');reduced.type='button';reduced.textContent='Reduced motion';reduced.addEventListener('click',()=>motion.choose('paused'));
    const automatic=document.createElement('button');automatic.type='button';automatic.textContent='Use device setting';automatic.addEventListener('click',()=>motion.choose('auto'));
    const close=document.createElement('button');close.type='button';close.textContent='Close';close.addEventListener('click',()=>prompt.close());
    prompt.append(title,copy,on,reduced,automatic,close);document.body.append(prompt);
    control.addEventListener('click',()=>{prompt.showModal();on.focus();});
    if(!motion.enabled()){prompt.showModal();on.focus();}
  });
  system.addEventListener('change',()=>{
    let saved;try{saved=localStorage.getItem(key);}catch{}
    if(saved!=='full'&&saved!=='paused')location.reload();
  });
})();
