(() => {
 const catalog = window.VELORYZ_CATALOG;
 const id = new URL(location.href).searchParams.get('design');
 const item = catalog?.items.find(record => record.id === id && record.enabled);
 const query = selector => document.querySelector(selector);
 if (!item) {
  document.querySelectorAll('.vz-market-immersive-tools,.vz-market-immersive-bottom').forEach(element => { element.hidden = true; });
  return;
 }
 const installed = JSON.parse(query('#studio-installed-previews').textContent);
 const root = document.body.dataset.root;
 const bundle = Object.hasOwn(installed,id) ? root + 'design-source-previews/' + id + '/' : '';
 const hasPoster = bundle && installed[id].poster;
 const localCover = catalog.localPreviews.includes(id);
 function https(value) {
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''; }
  catch { return ''; }
 }
 const source = https(item.source);
 const demo = https(item.liveDemo);
 const remoteCover = https(item.previewImage);
 const cover = hasPoster ? bundle + 'poster.webp' : localCover ? root + 'assets/library/' + id + '.webp' : remoteCover;
 const kind = hasPoster ? 'studio-demo' : item.previewImageKind || '';
 const restrictive = item.rights === 'restricted';
 function link(selector, destination) {
  const anchor = query(selector);
  if (destination) anchor.href = destination;
  anchor.hidden = !destination;
  return anchor;
 }
 document.title = item.name + ' · Preview · VELORYZ Studio V2';
 query('[data-preview-name]').textContent = item.name;
 query('[data-preview-category]').textContent = item.category;
 link('[data-preview-details]',root + 'design/' + id + '/index.html');
 const handoff = link('[data-preview-project]',root + 'create/index.html?reference=' + encodeURIComponent(id));
 if (restrictive) handoff.textContent = 'Discuss this direction ↗';
 link('[data-preview-publisher]',demo);
 query('[data-empty-heading]').textContent = item.name;
 query('[data-empty-description]').textContent = item.description || 'Read the original source for more information.';
 const sourceLink = link('[data-empty-link]',source || '../index.html');
 sourceLink.textContent = source ? 'Explore the source ↗' : 'Browse designs ↗';
 if (source) { sourceLink.target = '_blank'; sourceLink.rel = 'noopener noreferrer'; }
 if (cover) {
  const media = document.createElement('img');
  media.className = 'vz-market-screenshot';
  media.decoding = 'async';
  media.referrerPolicy = 'no-referrer';
  media.alt = item.name + (kind === 'github-repository-cover' ? ' repository cover' : ' visual reference');
  media.dataset.fallbackSrc = remoteCover;
  media.src = cover;
  query('[data-vz-poster]').prepend(media);
  query('.vz-view-empty').hidden = true;
 }
 query('[data-credit-design]').textContent = item.name;
 query('[data-credit-author]').textContent = item.author || 'See publisher';
 query('[data-credit-license]').textContent = item.license || 'Check publisher terms';
 query('[data-credit-notice]').textContent = item.caution || 'The source and its media retain their applicable rights.';
 link('[data-credit-source]',source);
 link('[data-credit-license-file]',bundle ? bundle + 'LICENSE' : '');
 link('[data-credit-assets]',bundle && installed[id].credits ? bundle + 'CREDITS.md' : '');
 query('#vz-made-with').hidden = false;
 query('[data-vz-restart]').hidden = !bundle;
 query('[data-vz-reload]').hidden = !bundle;
 const peers = catalog.items.filter(record => record.enabled && record.id !== id && record.category === item.category).slice(0,3);
 for (const peer of peers) {
  const row = document.createElement('li');
  const anchor = document.createElement('a');
  anchor.href = '?design=' + encodeURIComponent(peer.id);
  anchor.textContent = peer.name;
  row.append(anchor);
  query('.vz-view-next ul').append(row);
 }
 query('.vz-view-next').hidden = !peers.length;
 const config = document.createElement('script');
 config.id = 'vz-design-data';
 config.type = 'application/json';
 config.textContent = JSON.stringify({
  id,name:item.name,mode:'immersive',isRunnable:Boolean(bundle),
  localSource:bundle ? bundle + 'index.html' : '',demo,previewKind:kind,
 });
 document.body.append(config);
})();
