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
  const message = $('frame-message');
  const stage = $('canvas');
  const rail = $('catalog');
  const browse = $('browse');
  const credits = $('credits');
  const presets = [...document.querySelectorAll('[data-device]')].filter(control => control.tagName === 'BUTTON');
  const narrow = matchMedia('(max-width: 550px)');
  let current, frame, timer, sourceMode = '', tagged = true;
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
    frame?.contentWindow?.postMessage({type:'veloryz:preview-command',id:current.id,command:action},'*');
  }

  // The existing V1 backend provides the pinned HTML relay; the viewer and catalogue live in V2.
  const relay = 'https://veloryz.online';
  function sources(item) {
    const result = [];
    if (item.localSource && /^\/design-source-previews\/[a-z0-9-]+\/index\.html$/.test(item.localSource))
      result.push({kind:'original',label:'Archived original HTML',url:new URL(item.localSource,relay).href});
    if (item.originalHtmlPath && /^\/studio-original\/[a-z0-9-]+\/[a-z0-9-]+\/[a-zA-Z0-9_./-]+\.html$/.test(item.originalHtmlPath) && !item.originalHtmlPath.split('/').some(x=>x==='.'||x==='..'))
      result.push({kind:'original',label:'Pinned original HTML',url:new URL(item.originalHtmlPath,relay).href});
    const live = safeExternal(item.liveDemo);
    if(live) result.push({kind:'live',label:'Publisher live website',url:live});
    if (!result.length && item.originalChildren?.length) {
      const child = item.originalChildren.map(id=>byId.get(id)).find(x=>x && (x.localSource || x.originalHtmlPath || safeExternal(x.liveDemo)));
      if(child) for(const source of sources(child)) result.push({...source,label:'Collection example: '+child.name+' · '+source.label,childName:child.name});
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
  function load() {
    clearTimeout(timer);
    frame?.remove(); frame = null;
    const source = sources(current).find(s=>s.kind===sourceMode);
    $('top').hidden = true;
    $('reload').disabled = !source;
    tagButton.textContent = tagged ? 'Retry without tag' : 'Add URL tag';
    address.value = source ? taggedUrl(source.url) : '';
    link('open-demo',source ? address.value : '');
    if(!source) {
      showMessage(current.sourceAvailabilityNote || 'No verified original HTML or publisher demo is recorded. This is a source reference only.');
      const screenshot=safeExternal(current.referenceScreenshot || (current.previewImageKind==='upstream-screenshot' ? current.previewImage : ''));
      if(screenshot){const img=node('img','reference-screenshot','');img.src=screenshot;img.alt=current.name+' — original source screenshot';img.referrerPolicy='no-referrer';img.onerror=()=>img.remove();message.append(img,node('p','reference-screenshot-label','Source screenshot only — not an interactive preview'));}
      device.dataset.state = 'unavailable';
      status.textContent = 'No original preview available';
      return;
    }
    showMessage('Opening the original website…');
    status.textContent = (source.childName ? 'Collection example: '+source.childName+' · ' : '')+'Loading original source; embedding is not verified';
    const next = document.createElement('iframe');
    next.title = (source.childName || current.name) + ' original website';
    const externalPublisher = source.kind==='live' && new URL(address.value).origin !== location.origin;
    next.setAttribute('sandbox',externalPublisher?'allow-scripts allow-same-origin allow-modals allow-pointer-lock':'allow-scripts allow-modals allow-pointer-lock');
    next.referrerPolicy = 'no-referrer';
    next.allow = 'fullscreen';
    next.src = address.value;
    next.addEventListener('load',() => {
      if(next!==frame)return;
      clearTimeout(timer);
      device.dataset.state = 'ready';
      message.hidden = true;
      status.textContent = (source.childName ? 'Collection example: '+source.childName+' · ' : '')+(current.liveDemoEvidence ? current.liveDemoEvidence + ' · ' : '') + 'Frame load is not proof of rendering. If blank, try another source or open original.';
    });
    frame=next;
    device.append(next);
    timer=setTimeout(()=>{
      if(next!==frame)return;
      device.dataset.state='ready';
      message.hidden=true;
      status.textContent='No reliable load signal. The publisher may block embedding; try another source or open original.';
    },10000);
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
    link('use-design',new URL('create/planner/index.html?reference='+encodeURIComponent(item.id),root).href);
    $('use-design').textContent = 'Use as reference';
    const credit = safeExternal(item.originalLicenseUrl || item.source) || new URL('source-credits/index.html', root).href;
    $('current-credit').textContent = item.referenceBadge || 'Source reference';
    link('current-credit', credit);
    link('credit-record', credit);
    $('credits-name').textContent = item.name;
    $('credits-author').textContent = item.author || 'See source';
    $('credits-license').textContent = item.license || 'See publisher terms';
    $('credits-note').textContent = 'This gallery requests the actual upstream source, not a recreated interface. External embedding, availability and asset rights remain subject to the publisher.';
    link('source-site',safeExternal(item.source));
    link('publisher-site',safeExternal(item.liveDemo));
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
  $('reload').addEventListener('click',load);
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
