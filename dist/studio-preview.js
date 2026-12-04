(() => {
  const records = window.VELORYZ_CATALOG.items.filter(item => item.enabled);
  const byId = new Map(records.map(record => [record.id, record]));
  const installed = JSON.parse(document.getElementById('studio-installed-previews').textContent);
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
  const sourceSwitch = $('switch-demo');
  const presets = [...document.querySelectorAll('[data-device]')].filter(control => control.tagName === 'BUTTON');
  const narrow = matchMedia('(max-width: 550px)');
  let current, frame, timer, mode;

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
      label.append(node('strong','',item.name),node('small','',item.category));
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
      retry.addEventListener('click',() => load(mode));
      message.append(retry);
    }
  }

  function command(action) {
    frame?.contentWindow?.postMessage({type:'veloryz:preview-command',id:current.id,command:action},'*');
  }

  function load(nextMode, switchedForFailure = false) {
    clearTimeout(timer);
    frame?.remove();
    mode = nextMode;
    const source = mode === 'source';
    const url = new URL((source ? 'design-source-previews/' : 'design/live/') + current.id + '/index.html',root);
    if (source) url.pathname = url.pathname.replace(/index\.html$/,'');
    else url.searchParams.set('v','1');
    let preference;
    try { preference = localStorage.getItem('veloryz-motion-preference'); } catch {}
    if (preference === 'paused' || preference !== 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      url.searchParams.set('motion','reduced');
    }
    link('open-demo',source ? '' : url.href);
    showMessage(switchedForFailure ? 'Opening the Veloryz HTML demo…' : 'Opening the HTML demo…');
    $('top').hidden = true;
    status.textContent = source ? 'Loading source demo…' : 'Loading Veloryz demo…';
    sourceSwitch.hidden = !Object.hasOwn(installed,current.id);
    sourceSwitch.textContent = source ? 'Try Veloryz demo' : 'Try source demo';
    const next = document.createElement('iframe');
    next.title = current.name + ' interactive HTML demo';
    next.setAttribute('sandbox','allow-scripts');
    next.referrerPolicy = 'no-referrer';
    next.tabIndex = -1;
    next.src = url.href;
    next.addEventListener('load',() => { if (next === frame) command('report'); });
    frame = next;
    device.append(frame);
    timer = setTimeout(() => {
      if (frame !== next || device.dataset.state === 'ready') return;
      if (source) load('concept',true);
      else { showMessage('The HTML demo could not load.',true); status.textContent = 'Demo unavailable'; }
    },source ? 5500 : 8000);
  }

  window.addEventListener('message',event => {
    if (event.source !== frame?.contentWindow || event.origin !== 'null' ||
        event.data?.id !== current?.id || event.data.type !== 'veloryz:preview-ready' || event.data.ok !== true) return;
    clearTimeout(timer);
    device.dataset.state = 'ready';
    message.hidden = true;
    frame.tabIndex = 0;
    $('top').hidden = false;
    status.textContent = mode === 'source' ? 'Source HTML demo' + (event.data.degraded ? ' · some media may be unavailable' : '') : 'Original Veloryz HTML demo';
  });

  function openRecord(item, sourceMode, updateUrl = true) {
    if (!item) return;
    current = item;
    $('current-name').textContent = item.name;
    $('current-category').textContent = item.category;
    document.title = item.name + ' · Live Design Gallery · Veloryz Studio V2';
    const original = Object.hasOwn(installed,item.id);
    const nextMode = original && sourceMode !== 'concept' ? 'source' : 'concept';
    const url = cardUrl(item.id);
    if (original && nextMode === 'concept') url.searchParams.set('mode','concept');
    if (updateUrl && url.href !== location.href) history.pushState(null,'',url);
    link('use-design',new URL('create/index.html?reference='+encodeURIComponent(item.id),root).href);
    $('use-design').firstChild.textContent = item.rights === 'restricted' ? 'Use as inspiration ' : 'Use this design ';
    $('credits-name').textContent = item.name;
    $('credits-author').textContent = item.author || 'See source';
    $('credits-license').textContent = item.license || 'See publisher terms';
    $('credits-note').textContent = 'The Veloryz demo uses an original interface and fictional data. The listed source retains its own terms.';
    link('source-site',safeExternal(item.source));
    link('publisher-site',safeExternal(item.liveDemo));
    const bundle = 'design-source-previews/'+item.id+'/';
    link('source-license',original ? new URL(bundle+'LICENSE',root).href : '');
    link('source-assets',original && installed[item.id].credits ? new URL(bundle+'CREDITS.md',root).href : '');
    for (const anchor of list.querySelectorAll('[data-id]')) {
      if (anchor.dataset.id === item.id) anchor.setAttribute('aria-current','true');
      else anchor.removeAttribute('aria-current');
    }
    load(nextMode);
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    const selectedDevice = params.get('viewport');
    selectDevice(presets.some(control => control.dataset.device === selectedDevice) ? selectedDevice : narrow.matches ? 'phone' : 'desktop');
    openRecord(byId.get(params.get('design')) || records[0],params.get('mode'),false);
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
  $('reload').addEventListener('click',() => load(mode));
  $('top').addEventListener('click',() => command('top'));
  sourceSwitch.addEventListener('click',() => openRecord(current,mode === 'source' ? 'concept' : 'source'));
  $('credits-button').addEventListener('click',() => credits.showModal());
  credits.addEventListener('close',() => $('credits-button').focus());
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
  list.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
})();
