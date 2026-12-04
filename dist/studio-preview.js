(() => {
  const catalogue = window.VELORYZ_CATALOG;
  const records = catalogue.items.filter(item => item.enabled);
  const localImages = new Set(catalogue.localPreviews);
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
  let current, frame, timer, controller;
  let sourceMode = '', tagged = true, generation = 0, renderToken = '';
  const sourceSelect = $('source-mode');
  const tagButton = $('url-tag');
  const address = $('preview-address');
  const children = $('collection-children');
  const screenshotButton = $('show-screenshot');
  const top = $('top');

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

  function showMessage(text, state = 'loading') {
    device.dataset.state = state;
    message.hidden = false;
    message.replaceChildren(node('p', '', text));
  }

  function screenshotFor(item) {
    if (!item) return '';
    if (localImages.has(item.id)) return new URL('assets/library/' + item.id + '.webp', root).href;
    return safeExternal(item.referenceScreenshot || (item.previewImageKind === 'upstream-screenshot' ? item.previewImage : ''));
  }

  function showScreenshot(url, title, fallback = '') {
    showMessage('Source image · static preview', 'screenshot');
    const image = node('img', 'reference-screenshot', '');
    image.alt = title + ' source image';
    image.referrerPolicy = 'no-referrer';
    image.addEventListener('error', () => {
      if (message.contains(image)) showMessage(fallback || 'The source image could not load.', 'unavailable');
    }, { once: true });
    image.src = url;
    message.prepend(image);
    if (fallback) message.append(node('p', '', fallback));
  }

  function revealFrame() {
    device.dataset.state = 'ready';
    message.hidden = true;
    top.hidden = frame.dataset.scrollable !== 'true';
    status.textContent = frame.dataset.previewStatus;
  }

  function markFrame(text, scrollable = false) {
    frame.dataset.loaded = 'true';
    frame.dataset.previewStatus = text;
    frame.dataset.scrollable = String(scrollable);
    if (screenshotButton.getAttribute('aria-pressed') !== 'true') revealFrame();
  }

  // The V1 relay supplies original asset URLs and any HTML without a bundled V2 archive.
  const relay = 'https://veloryz.online';
  function sources(item) {
    const result = [];
    if (item.v2Archive && /^assets\/original-html\/[a-z0-9-]+\.txt$/.test(item.v2Archive)) {
      result.push({kind:'archive', label:'Archived original HTML', url:new URL(item.v2Archive, root).href,
        base:new URL(item.localSource || item.originalHtmlPath, relay).href});
    } else {
      if (item.localSource && /^\/design-source-previews\/[a-z0-9-]+\/index\.html$/.test(item.localSource)) {
        const url = new URL(item.localSource, relay).href;
        result.push({kind:'relay-archived', label:'Archived original HTML', url, base:url});
      }
      if (item.originalHtmlPath && /^\/studio-original\/[a-z0-9-]+\/[a-z0-9-]+\/[a-zA-Z0-9_./-]+\.html$/.test(item.originalHtmlPath)
        && !item.originalHtmlPath.split('/').some(part => part === '.' || part === '..')) {
        const url = new URL(item.originalHtmlPath, relay).href;
        result.push({kind:'relay-pinned', label:'Pinned original HTML', url, base:url});
      }
    }
    const live = safeExternal(item.liveDemo);
    if(live) result.push({kind:'live',label:'Publisher live website',url:live});
    if (!result.length && item.originalChildren?.length) {
      const child = item.originalChildren.map(id=>byId.get(id)).find(x=>x && (x.v2Archive || x.localSource || x.originalHtmlPath || safeExternal(x.liveDemo)));
      if(child) for(const source of sources(child)) result.push({...source,label:'Collection example: '+child.name+' · '+source.label,childName:child.name,childId:child.id});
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
    address.hidden = !available.length;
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

  window.addEventListener('message', event => {
    if (event.source !== frame?.contentWindow || event.origin !== 'null' ||
      event.data?.type !== 'vz-archive-render' || event.data.token !== renderToken) return;
    const {children, chars, height} = event.data;
    if (children > 0 && (chars > 30 || height > 240)) {
      clearTimeout(timer);
      markFrame('Archived HTML displayed. Some publisher assets may still be unavailable.', true);
    }
  });

  async function load() {
    const seq = ++generation;
    clearTimeout(timer);
    controller?.abort();
    controller = null;
    frame?.remove();
    frame = null;
    renderToken = '';
    top.hidden = true;

    const source = sources(current).find(candidate => candidate.kind === sourceMode);
    const screenshotItem = source?.childId ? byId.get(source.childId) : current;
    const screenshot = screenshotFor(screenshotItem);
    let issue = '';
    const child = source?.childName ? source.childName + ' · ' : '';

    const unavailable = (text, useScreenshot = true) => {
      issue = text;
      if (screenshotButton.getAttribute('aria-pressed') === 'true') return;
      if (screenshot && useScreenshot) {
        showScreenshot(screenshot, screenshotItem.name, text);
        device.dataset.state = 'unavailable';
      } else {
        showMessage(text, 'unavailable');
      }
      status.textContent = child + (source ? 'Live preview unavailable' : 'No original preview available');
    };

    screenshotButton.hidden = !source || !screenshot;
    screenshotButton.setAttribute('aria-pressed', 'false');
    screenshotButton.onclick = () => {
      const show = screenshotButton.getAttribute('aria-pressed') !== 'true';
      screenshotButton.setAttribute('aria-pressed', String(show));
      if (show) {
        top.hidden = true;
        showScreenshot(screenshot, screenshotItem.name);
        status.textContent = 'Showing a static source image.';
      } else if (frame?.dataset.loaded) {
        revealFrame();
      } else if (issue) {
        unavailable(issue, false);
      } else {
        showMessage('Connecting to the original website…');
        status.textContent = child + 'Loading original source';
      }
    };

    $('reload').disabled = !source;
    tagButton.textContent = tagged ? 'Retry without tag' : 'Add URL tag';
    address.value = source ? taggedUrl(source.base || source.url) : '';
    link('open-demo', source ? address.value : safeExternal(current.source));
    $('open-demo').textContent = source ? 'Open original' : 'Open source';
    if (!source) {
      unavailable(current.sourceAvailabilityNote || 'This design has a source reference. A live demo is unavailable.');
      return;
    }

    showMessage('Connecting to the original website…');
    status.textContent = child + 'Loading original source';
    const next = document.createElement('iframe');
    next.title = (source.childName || current.name) + ' original website';
    next.referrerPolicy = 'no-referrer';
    next.allow = 'fullscreen';
    const externalPublisher = source.kind === 'live' && new URL(source.url).origin !== location.origin;
    next.setAttribute('sandbox', externalPublisher
      ? 'allow-scripts allow-same-origin allow-modals allow-pointer-lock'
      : 'allow-scripts allow-modals allow-pointer-lock');

    if (source.kind !== 'live') {
      const request = new AbortController();
      controller = request;
      const fetchTimer = setTimeout(() => request.abort(), 12000);
      try {
        const response = await fetch(source.url, { credentials: 'omit', signal: request.signal });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const html = await response.text();
        if (seq !== generation) return;
        renderToken = crypto.randomUUID();
        next.srcdoc = archiveDocument(html, source.base, renderToken);
        frame = next;
        device.append(next);
        timer = setTimeout(() => {
          if (seq === generation) unavailable('The archived source did not report visible content.');
        }, 12000);
      } catch {
        if (seq === generation) unavailable('The archived source could not be loaded.');
      } finally {
        clearTimeout(fetchTimer);
        if (controller === request) controller = null;
      }
      return;
    }

    next.src = taggedUrl(source.url);
    next.addEventListener('load', () => {
      if (next !== frame || seq !== generation) return;
      clearTimeout(timer);
      markFrame(child + 'If the frame is blank, open the original website.');
    });
    frame = next;
    device.append(next);
    timer = setTimeout(() => {
      if (seq === generation) unavailable('The publisher is taking longer to load.');
    }, 10000);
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
    document.title = item.name + ' · Design Preview · Veloryz Studio V2';
    const url = cardUrl(item.id);
    if (updateUrl && url.href !== location.href) history.pushState(null,'',url);
    link('use-design',new URL('create/index.html?reference='+encodeURIComponent(item.id),root).href);
    link('design-details',new URL('design/'+encodeURIComponent(item.id)+'/index.html',root).href);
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
  top.addEventListener('click', () => {
    frame?.contentWindow?.postMessage({type:'vz-archive-top', token:renderToken}, '*');
  });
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
