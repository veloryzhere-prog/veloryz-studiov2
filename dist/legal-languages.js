(() => {
  const bar = document.querySelector('[data-legal-language]');
  if (!bar) return;
  const select = bar.querySelector('[data-legal-language-select]');
  const search = bar.querySelector('#policy-language-search');
  const status = bar.querySelector('[data-legal-language-status]');
  const button = bar.querySelector('[data-legal-translate]');
  const panel = document.querySelector('[data-hinglish-panel]');
  const original = [...select.options];
  const allowed = new Set(original.map(o=>o.value));
  const normalize = s=>s.normalize('NFKC').toLocaleLowerCase().trim();
  const updateButton = () => { button.textContent = select.value === 'en' ? 'Read English original' : select.value === 'hinglish' ? 'Read Hinglish guide' : 'Open full machine translation ↗'; button.disabled = !select.value; };
  search.addEventListener('input',()=>{
    const term=normalize(search.value);
    let found=0;
    for(const option of original){option.hidden=!!term&&!normalize(option.textContent+' '+option.value).includes(term); if(!option.hidden)found++;}
    for(const group of select.querySelectorAll('optgroup'))group.hidden=[...group.children].every(o=>o.hidden);
    if(select.selectedOptions[0]?.hidden || !select.value){const first=original.find(o=>!o.hidden); select.value=first?.value||'';}
    status.textContent=term ? found+' matching language options.' : '';
    updateButton();
  });
  select.addEventListener('change',updateButton);
  function english(){panel.hidden=true;select.value='en';status.textContent='Reading the complete English original.';updateButton();}
  panel.querySelector('[data-hinglish-close]').addEventListener('click',()=>{english();select.focus();});
  button.addEventListener('click',()=>{
    const lang=select.value;
    if(!allowed.has(lang))return;
    if(lang==='en'){english();return;}
    if(lang==='hinglish'){panel.hidden=false;status.textContent='Hinglish reading guide opened. The English original remains available.';panel.scrollIntoView({block:'start',behavior:'auto'});return;}
    if(!['https:','http:'].includes(location.protocol)||['localhost','127.0.0.1','[::1]'].includes(location.hostname)){status.textContent='Full machine translation needs a public policy URL.';return;}
    const source=new URL(location.href);source.search='';source.hash='';
    const url=new URL('https://translate.google.com/translate');url.search=new URLSearchParams({sl:'en',tl:lang,u:source.href}).toString();
    window.open(url.href,'_blank','noopener,noreferrer');
    status.textContent='External machine translation requested. If it is unavailable, read the English original or request language assistance.';
  });
  updateButton();
})();
