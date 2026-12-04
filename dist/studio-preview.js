(() => {
  const records = window.VELORYZ_CATALOG.items.filter(item => item.enabled);
  const byId = new Map(records.map(record => [record.id, record]));
  const root = new URL(document.body.dataset.root, location.href);
  const $ = id => document.getElementById(id);
  const search = $('design-search');
  const category = $('category');
  const list = $('design-list');
  const device = $('device');
  const status = $('status');
  const previewKind = $('visible-preview-kind');
  const message = $('frame-message');
  const stage = $('canvas');
  const rail = $('catalog');
  const browse = $('browse');
  const credits = $('credits');
  const presets = [...document.querySelectorAll('[data-device]')].filter(control => control.tagName === 'BUTTON');
  const narrow = matchMedia('(max-width: 550px)');
  let current, frame, timer, sourceMode = '', tagged = true, generation=0, controller, renderToken='';
  const sourceSelect = $('source-mode');
  const tagButton = $('url-tag');
  const address = $('preview-address');
  const children = $('collection-children');

  for (const name of [...new Set(records.map(record => record.category))].sort()) category.add(new Option(name,name));

  function safeExternal(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
    } catch { return ''; }
  }
  function link(id, href) {
    const node = $(id);
    node.hidden = !href;
    if (href) node.href = href;
    else node.removeAttribute('href');
  }
  function cardUrl(id) {
    const url = new URL(location.href);
    url.searchParams.set('design',id);
    url.searchParams.delete('mode');
    return url;
  }
  function node(tag, className, text) {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
  }
  function renderList() {
    const query = search.value.trim().toLocaleLowerCase();
    const selected = category.value;
    const filtered = records.filter(item => (!selected || item.category === selected) &&
      `${item.name} ${item.category} ${item.author || ''}`.toLocaleLowerCase().includes(query));
    $('result-count').value = `${filtered.length} of ${records.length} designs`;
    list.replaceChildren(...filtered.map(item => {
      const anchor = node('a','design-link','');
      anchor.href = cardUrl(item.id);
      anchor.dataset.id = item.id;
      if (item.id === current?.id) anchor.setAttribute('aria-current','true');
      const tile = node('span','design-tile',item.name.split(/\s+/).slice(0,2).map(word => word[0]).join('').toUpperCase());
      tile.setAttribute('aria-hidden','true');
      const index = records.indexOf(item);
      tile.style.setProperty('--tile',['#eadfec','#e6e8ce','#f1dbcd','#e0e9f0'][index % 4]);
      const label = node('span','', '');
      label.append(node('strong','',item.name),node('small','',item.category + ' · ' + (sources(item).length ? 'Original source' : item.originalChildren?.length ? 'Collection' : 'Reference only')));
      anchor.append(tile,label);
      return anchor;
    }));
    if (!filtered.length) list.append(node('p','','No designs match your search.'));
  }

  function selectDevice(value, updateUrl = false) {
    device.dataset.device = value;
    presets.forEach(control => control.setAttribute('aria-pressed',String(control.dataset.device === value)));
    if (updateUrl) {
      const url = new URL(location.href);
      url.searchParams.set('viewport',value);
      history.replaceState(null,'',url);
    }
  }
  new ResizeObserver(() => { $('width').textContent = `${device.clientWidth} px`; }).observe(device);

  function showMessage(text, failed = false) {
    device.dataset.state = failed ? 'failed' : 'loading';
    message.hidden = false;
    message.replaceChildren(node('p','',text));
    if (failed) {
      const retry = node('button','','Try again');
      retry.type = 'button';
      retry.addEventListener('click',load);
      message.append(retry);
    }
  }

  function command(action) {
    if(renderToken&&action==='top')frame?.contentWindow?.postMessage({type:'vz-archive-top',token:renderToken},'*');
  }

  // The existing V1 backend provides the pinned HTML relay; the viewer and catalogue live in V2.
  const relay = 'https://veloryz.online';
  function sources(item, allowChild = true) {
    const result = [];
    if(item.v2Archive && /^assets\/original-html\/[a-z0-9-]+\.txt$/.test(item.v2Archive)) result.push({kind:'archive',label:'V2 archived original HTML',url:new URL(item.v2Archive,root).href,base:new URL(item.localSource||item.originalHtmlPath,relay).href});
    if (item.localSource && !item.v2Archive && /^\/design-source-previews\/[a-z0-9-]+\/index\.html$/.test(item.localSource))
      result.push({kind:'relay',label:'Archived original HTML',url:new URL(item.localSource,relay).href,base:new URL(item.localSource,relay).href});
    if (!item.v2Archive && item.originalHtmlPath && /^\/studio-original\/[a-z0-9-]+\/[a-z0-9-]+\/[a-zA-Z0-9_./-]+\.html$/.test(item.originalHtmlPath) && !item.originalHtmlPath.split('/').some(x=>x==='.'||x==='..'))
      result.push({kind:'relay',label:'Pinned original HTML',url:new URL(item.originalHtmlPath,relay).href,base:new URL(item.originalHtmlPath,relay).href});
    const live = safeExternal(item.liveDemo);
    const retiredHost = live && new URL(live).hostname.toLowerCase().replace(/\.$/,'') === 'demo.nextorders.space';
    if(live && !retiredHost && !item.retiredDemo) result.push({kind:'live',label:'Publisher live website',url:live});
    if (!result.length && allowChild) {
      for (const id of item.originalChildren || []) {
        const child = byId.get(id);
        if (!child) continue;
        const childSources = sources(child, false);
        if (childSources.length) return childSources.map(source => ({
          ...source,
          label: 'Collection example: ' + child.name + ' · ' + source.label,
          childName: child.name,
        }));
      }
    }
    return result;
  }
  function taggedUrl(value) {
    const u = new URL(value);
    if(tagged && !u.searchParams.has('veloryz-studios')) u.search += (u.search ? '&' : '?')+'veloryz-studios';
    return u.href;
  }
  function configureSources() {
    const available = sources(current);
    sourceSelect.replaceChildren(...available.map(s=>new Option(s.label,s.kind)));
    sourceSelect.hidden = !available.length;
    address.hidden = !available.length;
    sourceSelect.labels[0].hidden = !available.length;
    address.labels[0].hidden = !available.length;
    tagButton.hidden = !available.length;
    sourceMode = available[0]?.kind || '';
    sourceSelect.value = sourceMode;
    children.replaceChildren();
    for(const id of current.originalChildren || []) {
      const item = byId.get(id);
      if(!item) continue;
      const a = node('a','collection-link',item.name);
      a.href = cardUrl(id);
      children.append(a);
    }
    children.hidden = !children.childElementCount;
  }
  function sourceImage(record) {
    return safeExternal(record.referenceScreenshot ||
      (record.previewImageKind === 'upstream-screenshot' ? record.previewImage : ''));
  }

  function describePreview(kind, detail) {
    previewKind.textContent = kind;
    status.textContent = detail;
  }

  function unavailable(reason, tryLive) {
    clearTimeout(timer);
    controller?.abort();
    controller = null;
    frame?.remove();
    frame = null;
    renderToken = '';
    showMessage(reason, Boolean(sources(current).length));
    device.dataset.state = 'unavailable';
    $('blank-preview').hidden = true;

    const record = current;
    const requestGeneration = generation;
    const screenshot = sourceImage(record);
    const statusDetail = record.retiredDemo ?
      'Publisher demo unavailable. The original source is still available.' : reason;
    describePreview('Preview unavailable', statusDetail);
    if (screenshot) {
      const image = node('img', 'reference-screenshot', '');
      const caption = node('p', 'reference-screenshot-label', 'Publisher screenshot');
      image.alt = record.name + ' — source screenshot';
      image.referrerPolicy = 'no-referrer';
      caption.hidden = true;
      image.addEventListener('load', () => {
        if (requestGeneration !== generation || !image.isConnected) return;
        caption.hidden = false;
        describePreview('Screenshot only', statusDetail);
      }, {once: true});
      image.addEventListener('error', () => { image.remove(); caption.remove(); }, {once: true});
      message.append(image, caption);
      image.src = screenshot;
    }

    const actions = node('div', 'preview-fallback-actions', '');
    const original = safeExternal(record.source);
    if (original) {
      const anchor = node('a', '', 'Open original source');
      anchor.href = original;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      actions.append(anchor);
    }
    if (tryLive) {
      const control = node('button', '', 'Try publisher preview');
      control.type = 'button';
      control.addEventListener('click', () => {
        sourceMode = 'live';
        sourceSelect.value = 'live';
        load(true);
      });
      actions.append(control);
    }
    for (const alternate of sources(record).filter(source => source.kind !== sourceMode)) {
      const control = node('button', '', 'Try ' + alternate.label);
      control.type = 'button';
      control.addEventListener('click', () => {
        sourceMode = alternate.kind;
        sourceSelect.value = alternate.kind;
        load();
      });
      actions.append(control);
    }
    message.append(actions);
  }

  function archiveDocument(html,base,token) {
    if(typeof html!=='string'||html.length>5000000||!/<(?:!doctype\s+html|html\b)/i.test(html))throw Error('Not a complete original HTML document');
    if(new URL(base).origin!=='https://veloryz.online')throw Error('Unexpected archive origin');
    const doc=new DOMParser().parseFromString(html,'text/html');
    doc.querySelectorAll('base,meta[http-equiv],iframe,object,embed').forEach(n=>n.remove());
    for(const n of doc.querySelectorAll('[src],[href],[poster]'))for(const key of ['src','href','poster']){
      const val=n.getAttribute(key);if(!val||val.startsWith('#')||/^(data:|blob:|mailto:|tel:|javascript:)/i.test(val))continue;
      try{
        const relativeRoot=val.startsWith('/')&&!val.startsWith('//')&&!/^\/(studio-original|studio-preview-assets(?:-v2)?|veloryz-preview-motion-bridge)/.test(val)&&base.includes('/studio-original/');
        const resolved=new URL(relativeRoot?val.slice(1):val,base);
        if(resolved.protocol==='https:')n.setAttribute(key,resolved.href);
      }catch{}
    }
    const csp=doc.createElement('meta');csp.httpEquiv='Content-Security-Policy';csp.content="default-src 'none'; script-src https: 'unsafe-inline' 'unsafe-eval'; style-src https: 'unsafe-inline'; img-src https: data: blob:; font-src https: data:; media-src https: blob: data:; connect-src https://veloryz.online https://raw.githubusercontent.com; form-action 'none'; object-src 'none'; frame-src 'none'; base-uri https://veloryz.online; worker-src 'none'";
    const b=doc.createElement('base');b.href=base;
    const bridge=doc.createElement('script');
    bridge.textContent="(()=>{const t="+JSON.stringify(token)+";function report(){const b=document.body;if(!b)return;parent.postMessage({type:'vz-archive-render',token:t,chars:(b.innerText||'').trim().length,children:b.children.length,height:b.scrollHeight},'*')}addEventListener('DOMContentLoaded',report);addEventListener('load',()=>{report();setTimeout(report,900)});addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='vz-archive-top'&&e.data.token===t)scrollTo(0,0)});})();";
    doc.head.prepend(csp,b,bridge);
    return '<!doctype html>\n'+doc.documentElement.outerHTML;
  }
  window.addEventListener('message',event=>{
    if(event.source!==frame?.contentWindow||event.origin!=='null'||event.data?.type!=='vz-archive-render'||event.data.token!==renderToken)return;
    const x=event.data;if(x.children>0&&(x.chars>30||x.height>240)){
      clearTimeout(timer);device.dataset.state='ready';message.hidden=true;$('top').hidden=false;
      describePreview('Archived preview', 'Original HTML rendered. Upstream assets and controls may vary.');
      $('blank-preview').hidden = false;
    }
  });
  async function load(skipProbe = false) {
    skipProbe=skipProbe===true;
    const seq=++generation;clearTimeout(timer);controller?.abort();controller=null;frame?.remove();frame=null;renderToken='';
    const source=sources(current).find(s=>s.kind===sourceMode);
    $('top').hidden=true;$('blank-preview').hidden=true;$('reload').disabled=!source;
    tagButton.textContent=tagged?'Retry without tag':'Add URL tag';
    address.value=source?taggedUrl(source.base||source.url):'';
    link('open-demo',source?address.value:safeExternal(current.source));
    $('open-demo').textContent=source?'Open original ↗':'Open source ↗';
    if(!source){unavailable(current.sourceAvailabilityNote||'No runnable original HTML or publisher demo is recorded for this reference.');return}
    showMessage('Opening ' + (source.childName || current.name) + '…');
    describePreview('Checking preview', 'Preparing ' + source.label + '…');
    const next=document.createElement('iframe');next.title=(source.childName||current.name)+' original website';next.referrerPolicy='no-referrer';next.allow='fullscreen';
    const isArchive=source.kind==='archive'||source.kind==='relay';
    const external=source.kind==='live'&&new URL(source.url).origin!==location.origin;
    next.setAttribute('sandbox',external?'allow-scripts allow-same-origin allow-modals allow-pointer-lock':'allow-scripts allow-modals allow-pointer-lock');
    if(isArchive){
      try{
        const request=new AbortController();controller=request;const ft=setTimeout(()=>request.abort(),12000);
        let body;try{const res=await fetch(source.url,{credentials:'omit',signal:request.signal});if(!res.ok)throw Error('HTTP '+res.status);body=await res.text()}finally{clearTimeout(ft)}
        if(seq!==generation)return;
        renderToken=crypto.randomUUID();next.srcdoc=archiveDocument(body,source.base,renderToken);frame=next;device.append(next);
        timer=setTimeout(()=>{if(seq!==generation)return;unavailable('Archived HTML did not report visible content in time. Choose another source or open the original.',sources(current).some(s=>s.kind==='live'))},12000);
      }catch(error){if(seq!==generation)return;unavailable('Original HTML could not be loaded: '+error.message)}
      return;
    }
    if(!skipProbe){
      describePreview('Checking preview', 'Checking publisher connection…');
      const probe=new AbortController();controller=probe;const timeout=setTimeout(()=>probe.abort(),6500);
      try{await fetch(source.url,{method:'GET',mode:'no-cors',credentials:'omit',redirect:'follow',cache:'no-store',signal:probe.signal});}
      catch(error){if(seq!==generation)return;unavailable('The publisher could not be reached or the browser blocked the network check. This may be a DNS, network, or publisher restriction.',true);return;}
      finally{clearTimeout(timeout)}
      if(seq!==generation)return;
    }
    next.src = taggedUrl(source.url);
    next.addEventListener('load', () => {
      if (seq !== generation || next !== frame) return;
      clearTimeout(timer);
      device.dataset.state = 'unverified';
      message.hidden = true;
      $('blank-preview').hidden = false;
      describePreview('Publisher demo · unverified', 'The publisher controls this demo. Use Show fallback if the preview is blank or shows an error.');
    });
    frame=next;device.append(next);
    timer=setTimeout(()=>{if(seq!==generation)return;unavailable('The publisher preview did not finish loading. Open the original or try another source.',true)},12000);
  }
  sourceSelect.addEventListener('change',()=>{sourceMode=sourceSelect.value;load();});
  tagButton.addEventListener('click',()=>{tagged=!tagged;load();});

  function openRecord(item, updateUrl = true) {
    if (!item) return;
    current = item;
    tagged = true;
    configureSources();
    $('current-name').textContent = item.name;
    $('current-category').textContent = item.category;
    document.title = item.name + ' · Live Design Gallery · Veloryz Studio V2';
    const url = cardUrl(item.id);
    if (updateUrl && url.href !== location.href) history.pushState(null,'',url);
    link('use-design',new URL('create/index.html?reference='+encodeURIComponent(item.id),root).href);
    link('product-link',new URL('design/'+encodeURIComponent(item.id)+'/index.html',root).href);
    $('use-design').textContent = 'Use as reference';
    const credit = safeExternal(item.originalLicenseUrl || item.source) || new URL('source-credits/index.html', root).href;
    $('current-credit').textContent = item.author ? 'By ' + item.author : 'Source credits';
    link('current-credit', safeExternal(item.source) || credit);
    link('credit-record', credit);
    $('credits-name').textContent = item.name;
    $('credits-author').textContent = item.author || 'See source';
    $('credits-license').textContent = item.license || 'See publisher terms';
    $('credits-note').textContent = 'This gallery requests the actual upstream source, not a recreated interface. External embedding, availability and asset rights remain subject to the publisher.';
    link('source-site',safeExternal(item.source));
    link('publisher-site',sources(item).find(s=>s.kind==='live')?.url || '');
    for (const anchor of list.querySelectorAll('[data-id]')) {
      if (anchor.dataset.id === item.id) anchor.setAttribute('aria-current','true');
      else anchor.removeAttribute('aria-current');
    }
    load();
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    const selectedDevice = params.get('viewport');
    selectDevice(presets.some(control => control.dataset.device === selectedDevice) ? selectedDevice : narrow.matches ? 'phone' : 'desktop');
    openRecord(byId.get(params.get('design')) || records[0],false);
  }
  window.addEventListener('popstate',restore);
  search.addEventListener('input',renderList);
  category.addEventListener('change',renderList);
  list.addEventListener('click',event => {
    const anchor = event.target.closest('a[data-id]');
    if (!anchor || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openRecord(byId.get(anchor.dataset.id));
    if (rail.hasAttribute('data-open')) { closeRail(); stage.focus(); }
  });
  function closeRail() { rail.removeAttribute('data-open'); browse.setAttribute('aria-expanded','false'); }
  browse.addEventListener('click',() => {
    const open = rail.toggleAttribute('data-open');
    browse.setAttribute('aria-expanded',String(open));
    if (open) search.focus();
  });
  $('close-browse').addEventListener('click',() => { closeRail(); browse.focus(); });
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && rail.hasAttribute('data-open')) { closeRail(); browse.focus(); }
  });
  const step = delta => {
    const idx = (records.indexOf(current) + delta + records.length) % records.length;
    openRecord(records[idx]);
    list.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
  };
  $('previous').addEventListener('click',() => step(-1));
  $('next').addEventListener('click',() => step(1));
  for (const button of presets) button.addEventListener('click',() => selectDevice(button.dataset.device,true));
  $('reload').addEventListener('click',()=>load());
  $('blank-preview').addEventListener('click',()=>unavailable('This publisher may block embedded websites. Use the original source or try another preview option.',sources(current).some(s=>s.kind==='live')));
  $('top').addEventListener('click',() => command('top'));
  $('credits-button').addEventListener('click',() => credits.showModal());
  credits.addEventListener('close',() => $('credits-button').focus());
  const review = $('review-dialog');
  const reviewKey = () => 'veloryz-v2-design-review:' + current.id;
  $('review-button').addEventListener('click',()=>{
    $('review-design').textContent = current.name;
    $('review-notes').value = '';
    try { $('review-notes').value = localStorage.getItem(reviewKey()) || ''; } catch {}
    $('review-status').textContent = 'Drafts stay in this browser until you export them.';
    review.showModal();
  });
  $('review-save').addEventListener('click',()=>{
    try { localStorage.setItem(reviewKey(),$('review-notes').value); $('review-status').textContent='Draft saved in this browser.'; }
    catch { $('review-status').textContent='Storage unavailable. Export your review instead.'; }
  });
  $('review-export').addEventListener('click',()=>{
    const payload = {designId:current.id,name:current.name,source:current.source,preview:address.value,notes:$('review-notes').value};
    const blob = new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download=current.id+'-review.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  review.addEventListener('close',()=> $('review-button').focus());
  const fullscreen = $('fullscreen');
  fullscreen.hidden = !document.fullscreenEnabled || !stage.requestFullscreen;
  fullscreen.addEventListener('click',async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await stage.requestFullscreen();
    } catch { status.textContent = 'Fullscreen is unavailable in this browser.'; }
  });
  document.addEventListener('fullscreenchange',() => {
    fullscreen.textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen';
  });
  renderList();
  restore();
  if(new URLSearchParams(location.search).get('review')==='1') $('review-button').click();
  list.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
})();
