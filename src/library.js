import { tweenTileEntrance, transitionLayout, expandCover, presentContentStack, titleScramble, depthPreview, clearDepthPreview, magneticLinks } from './section-techniques.js';

const base = document.body.dataset.root || './';
const grid = document.querySelector('#library-grid');
const filters = document.querySelector('#library-category');
const search = document.querySelector('#library-query');
const sort = document.querySelector('#library-sort');
const previous = document.querySelector('#library-previous');
const next = document.querySelector('#library-next');
const count = document.querySelector('#library-count');
const pageStatus = document.querySelector('#library-page');
const detail = document.querySelector('#library-detail');
const data = window.VELORYZ_CATALOG;
const catalog = data.items.filter(item => item.enabled);
const featured = new Set(data.featured);
const items = [...catalog.filter(item => featured.has(item.id)), ...catalog.filter(item => !featured.has(item.id))];
const localPreviews = new Set(data.localPreviews);
const byId = new Map(items.map(item => [item.id, item]));
const perPage = document.body.dataset.source === '5' ? 6 : 12;
let page = 0;
let opener;
let visible = items;
const price = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function drawArt(item) {
  const art = element('div', 'library-art');
  const img = element('img', localPreviews.has(item.id) ? '' : 'repo-icon');
  img.src = base + (localPreviews.has(item.id) ? `assets/library/${item.id}.webp` : 'assets/brand/veloryz-mark.svg');
  img.alt = localPreviews.has(item.id) ? item.name + ' source preview' : '';
  img.loading = 'lazy';
  img.decoding = 'async';
  art.append(img);
  return art;
}

function makeCard(item) {
  const card = element('button', 'library-card');
  card.type = 'button';
  card.dataset.detail = item.id;
  const content = element('span', 'library-copy');
  content.append(element('strong', '', item.name), element('small', '', item.category));
  card.append(drawArt(item), content);
  return card;
}

function formatPage(animate = false) {
  const last = Math.max(0, Math.ceil(visible.length / perPage) - 1);
  page = Math.max(0, Math.min(last, page));
  count.textContent = `${visible.length} ${visible.length === 1 ? 'design' : 'designs'}`;
  pageStatus.textContent = `${page + 1} / ${last + 1}`;
  previous.disabled = page === 0;
  next.disabled = page >= last;
  clearDepthPreview(grid);
  grid.replaceChildren(...visible.slice(page * perPage, (page + 1) * perPage).map(makeCard));
  if (!visible.length) grid.append(element('p', 'm-text-5', 'No designs match. Try a different search or category.'));
  if (animate) tweenTileEntrance([...grid.querySelectorAll('.library-card')]);
  depthPreview(grid);
  window.refreshScroll?.();
}

function updateFilters() {
  const query = search.value.trim().toLocaleLowerCase();
  visible = items.filter(item =>
    (!filters.value || filters.value === item.category) &&
    [item.name, item.category, item.author, item.description].join(' ').toLocaleLowerCase().includes(query));
  if (sort.value === 'name') visible.sort((a, b) => a.name.localeCompare(b.name));
  if (sort.value === 'price') visible.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  page = 0;
  formatPage(true);
}

function openDetail(item, source) {
  opener = source;
  const before = source?.querySelector('.library-art');
  const projection = before?.getBoundingClientRect();
  detail.querySelector('#library-detail-name').textContent = item.name;
  detail.querySelector('[data-detail-category]').textContent = item.category;
  detail.querySelector('[data-detail-description]').textContent = item.description || '';
  detail.querySelector('[data-detail-author]').textContent = item.author || 'See source';
  detail.querySelector('[data-detail-license]').textContent = item.license || 'See upstream terms';
  detail.querySelector('[data-detail-price]').textContent = item.price > 0 ? 'From ' + price.format(item.price) : 'Discuss scope';
  detail.querySelector('[data-detail-source]').href = item.source;
  detail.querySelector('[data-detail-enquiry]').href = (document.body.dataset.root || './') + 'create/index.html?reference=' + encodeURIComponent(item.id);
  const record = detail.querySelector('[data-detail-record]');
  if (record) record.href = base + 'design/' + encodeURIComponent(item.id) + '/index.html';
  const art = drawArt(item);
  const holder = detail.querySelector('[data-detail-visual]');
  holder.replaceChildren(art);
  detail.showModal();
  document.body.classList.add('studio-dialog-open');
  detail.scrollTop = 0;
  window.VeloryzScroll?.engine?.stop();
  if (projection) expandCover(art, projection);
  presentContentStack([...detail.querySelectorAll('.library-project-meta > div')]);
}
for (const name of [...new Set(items.map(item => item.category))].sort()) {
  filters.append(new Option(name, name));
}
for (const field of [filters, sort]) field.addEventListener('change', updateFilters);
search.addEventListener('input', updateFilters);

document.addEventListener('click', event => {
  const card = event.target.closest('[data-detail],[data-catalog-detail]');
  const item = card && byId.get(card.dataset.detail || card.dataset.catalogDetail);
  if (item) openDetail(item, card);
});
detail.querySelector('[data-library-close]').addEventListener('click', () => detail.close());
detail.addEventListener('close', () => {
  if (!document.querySelector('dialog[open]')) {
    document.body.classList.remove('studio-dialog-open');
    window.VeloryzScroll?.engine?.start();
  }
  opener?.focus({ preventScroll: true });
});

function turnPage(amount) {
  const focusWas = document.activeElement;
  page += amount;
  formatPage(true);
  if (focusWas.disabled) {
    grid.querySelector('.library-card')?.focus({ preventScroll: true });
  }
  const heading = document.querySelector('.library-bar');
  heading.scrollIntoView({ block: 'start', behavior: 'instant' });
}
previous.addEventListener('click', () => turnPage(-1));
next.addEventListener('click', () => turnPage(1));
for (const button of document.querySelectorAll('[data-layout]:not(.library-grid)')) {
  button.addEventListener('click', () => {
    if (grid.dataset.layout === button.dataset.layout) return;
    transitionLayout([...grid.children], () => {
      clearDepthPreview(grid);
      grid.dataset.layout = button.dataset.layout;
      document.querySelectorAll('.library-views button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    });
  });
}
magneticLinks(document.querySelectorAll('.nav__cta,.motion-actions .m-btn'));
titleScramble(document.querySelector('#library-title'));
if (search.value || filters.value || sort.value) updateFilters();
else formatPage();
