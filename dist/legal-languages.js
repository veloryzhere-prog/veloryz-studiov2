(() => {
  'use strict';
  const root=document.documentElement, select=document.querySelector('[data-legal-language-select]');
  if(!select)return;
  const status=document.querySelector('[data-legal-language-status]'), note=document.querySelector('[data-legal-language-notice]');
  const rev=root.dataset.legalRevision;
  if(!rev)return;
  const base=new URL('legal/locales/',document.currentScript.src);
  const entries=[], originals=new Map();
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_COMMENT);
  while(walker.nextNode()){
    const m=/^vlz-l10n:([a-f0-9]{20})$/.exec(walker.currentNode.data);
    const node=walker.currentNode.nextSibling;
    if(m&&node?.nodeType===Node.TEXT_NODE){
      const before=node.nodeValue.match(/^\s*/u)[0],after=node.nodeValue.match(/\s*$/u)[0];
      entries.push({key:m[1],set:v=>{node.nodeValue=before+v+after}});
      originals.set(m[1],node.nodeValue.trim());
    }
  }
  for(const el of document.querySelectorAll('[data-vlz-l10n-attrs]')){
    const attrs=JSON.parse(el.dataset.vlzL10nAttrs);
    for(const [attr,key] of Object.entries(attrs)){
      originals.set(key,el.getAttribute(attr));
      entries.push({key,set:v=>el.setAttribute(attr,v)});
    }
  }
  const titleKey=root.dataset.legalTitle;
  if(titleKey){originals.set(titleKey,document.title);entries.push({key:titleKey,set:v=>{document.title=v}})}
  const dynamic=JSON.parse(root.dataset.legalDynamic||'{}'), dynamicNodes=new Map();
  function registerDynamic(){
    for(const el of document.querySelectorAll('.studio-motion-toggle,.studio-motion-prompt')){
      const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      while(w.nextNode()){
        const n=w.currentNode,s=n.nodeValue.trim(),k=dynamic[s];
        if(k&&!dynamicNodes.has(n)){
          const before=n.nodeValue.match(/^\s*/u)[0],after=n.nodeValue.match(/\s*$/u)[0];
          dynamicNodes.set(n,{key:k,original:s,set:v=>{n.nodeValue=before+v+after}});
        }
      }
      for(const n of [el,...el.querySelectorAll('[aria-label]')]){
        const s=n.getAttribute('aria-label'),k=dynamic[s];
        if(k&&!dynamicNodes.has(n))dynamicNodes.set(n,{key:k,original:s,set:v=>n.setAttribute('aria-label',v)});
      }
    }
  }
  const catalog=new Map([...select.options].map(o=>[o.value,{lang:o.lang||o.value,dir:o.dataset.dir||'ltr'}]));
  let active='en', activeStrings=null, serial=0;
  const cache=new Map();
  const langKey='veloryz-legal-language';
  const clearStatus=()=>{status.textContent=''};
  const setStatus=v=>{status.textContent=v};
  function validate(pack,id){
    if(pack?.locale!==id||pack?.revision!==rev||!pack.strings||entries.some(e=>typeof pack.strings[e.key]!=='string'||!pack.strings[e.key].trim()))throw Error('Incomplete language pack');
    if(Object.values(dynamic).some(k=>typeof pack.strings[k]!=='string'))throw Error('Incomplete interface translation');
    return pack.strings;
  }
  async function switchLocale(id){
    if(!catalog.has(id))return;
    const ticket=++serial;
    if(id===active){select.value=id;return}
    select.setAttribute('aria-busy','true');
    clearStatus();
    try{
      let strings=null;
      if(id!=='en'){
        if(!cache.has(id)){
          const request=new URL(encodeURIComponent(id)+'.json',base);
          request.searchParams.set('v',rev);
          const response=await fetch(request,{credentials:'same-origin',cache:'force-cache',redirect:'error'});
          if(!response.ok)throw Error('Language pack unavailable');
          cache.set(id,validate(await response.json(),id));
        }
        strings=cache.get(id);
      }
      if(ticket!==serial)return;
      registerDynamic();
      for(const e of entries)e.set(strings?strings[e.key]:originals.get(e.key));
      for(const e of dynamicNodes.values())e.set(strings?strings[e.key]:e.original);
      const info=catalog.get(id);
      root.lang=info.lang;root.dir=info.dir;root.dataset.policyLocale=id;
      if(note)note.hidden=id==='en';
      active=id;activeStrings=strings;select.value=id;
      try{sessionStorage.setItem(langKey,id)}catch{}
      const search=document.querySelector('[data-legal-search]');
      if(search){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}))}
      document.dispatchEvent(new CustomEvent('veloryz:language',{detail:{locale:id}}));
    }catch(err){
      if(ticket!==serial)return;
      select.value=active;
      setStatus('⚠ '+(catalog.get(id)?.lang||id)+' · '+(activeStrings?.[root.dataset.legalError]||'Language unavailable'));
      console.warn('VELORYZ local language pack:',err.message);
    }finally{if(ticket===serial)select.removeAttribute('aria-busy')}
  }
  // Preserve the existing English download, create a translated text file locally when appropriate.
  document.querySelectorAll('.legal-reader-actions a[download]').forEach(a=>a.addEventListener('click',e=>{
    if(active==='en')return;
    e.preventDefault();
    const article=document.querySelector('.legal-content');
    const links=[...article.querySelectorAll('a[href]')].map(x=>x.textContent.trim()+' — '+x.href);
    const body=[document.querySelector('.legal-hero h1').textContent,document.querySelector('.legal-metadata').textContent,note?.textContent||'',article.innerText,...links].join('\n\n');
    const url=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='veloryz-'+location.pathname.split('/').filter(Boolean).pop()+'-'+active+'.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }));
  select.addEventListener('change',()=>switchLocale(select.value));
  document.addEventListener('DOMContentLoaded',()=>{
    registerDynamic();select.disabled=false;
    let saved='en';try{saved=sessionStorage.getItem(langKey)||'en'}catch{}
    if(saved!=='en'&&catalog.has(saved)){select.value=saved;switchLocale(saved)}
  },{once:true});
  if(document.readyState==='complete'){registerDynamic();select.disabled=false}
  root.dataset.policyLocale='en';
})();
