(() => {
  'use strict';

  const catalogue = window.VELORYZ_CATALOG;
  const items = catalogue.items.filter(item => item.enabled);
  const byId = new Map(items.map(item => [item.id, item]));
  const core = new Set(catalogue.marketCore);
  const localImages = new Set(catalogue.localPreviews);
  const featuredIds = new Set(catalogue.featured);
  const params = new URLSearchParams(location.search);
  const root = new URL(document.body.dataset.root, location.href);
  const app = document.getElementById('market-app');
  const currency = new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  });
  const categoryNames = [...new Set(items.map(item => item.category))].sort();
  const comparisonLimit = 3;

  function element(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...children);
    return node;
  }

  function link(href, label, className) {
    const node = element('a', className, label);
    node.href = href;
    return node;
  }

  function button(label, className, action) {
    const node = element('button', className, label);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  const url = path => new URL(path, root).href;
  const detailUrl = id => url('design/' + encodeURIComponent(id) + '/index.html');
  const previewUrl = id => url('design/preview/index.html?design=' + encodeURIComponent(id) + '&veloryz-studios');
  const briefUrl = id => url('create/index.html?reference=' + encodeURIComponent(id));
  const price = item => currency.format(item.price);

  function https(value) {
    try {
      const source = new URL(value);
      return source.protocol === 'https:' && !source.username && !source.password ? source.href : '';
    } catch {
      return '';
    }
  }

  function screenshot(item) {
    return https(item.referenceScreenshot) || (item.previewImageKind === 'upstream-screenshot' ? https(item.previewImage) : '');
  }

  function previewKind(item) {
    if (item.v2Archive || item.localSource || item.originalHtmlPath) return 'archive';
    if (!item.retiredDemo && https(item.liveDemo)) return 'publisher';
    if (item.originalChildren?.length) return 'collection';
    return screenshot(item) ? 'screenshot' : 'unavailable';
  }

  const kinds = {
    archive: ['Archived preview', 'Preview design'],
    publisher: ['Publisher demo · unverified', 'Open publisher preview'],
    collection: ['Design collection', 'Browse collection'],
    screenshot: ['Screenshot only', 'View screenshot'],
    unavailable: ['Preview unavailable', 'Inspect source'],
  };

  const kindLabel = item => kinds[previewKind(item)][0];
  const previewLabel = item => kinds[previewKind(item)][1];

  function badge(item) {
    const node = element('span', 'state', kindLabel(item));
    node.dataset.kind = previewKind(item);
    return node;
  }

  function readIds(key, limit = Infinity) {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      return new Set((Array.isArray(stored) ? stored : []).filter(id => byId.has(id)).slice(0, limit));
    } catch {
      return new Set();
    }
  }

  function writeIds(key, ids) {
    try { localStorage.setItem(key, JSON.stringify([...ids])); } catch { /* In-memory controls still work. */ }
  }

  const savedKey = 'veloryz-market-saved';
  const compareKey = 'veloryz-market-compare';
  const saved = readIds(savedKey);
  const compared = readIds(compareKey, comparisonLimit);
  const savedToggle = document.getElementById('saved-toggle');
  const savedCount = document.getElementById('saved-count');
  let onlySaved = params.get('saved') === '1';
  let renderResults = () => {};

  function syncSaved() {
    savedCount.textContent = saved.size;
    savedToggle.setAttribute('aria-pressed', String(onlySaved));
    document.querySelectorAll('[data-save-id]').forEach(control => {
      const active = saved.has(control.dataset.saveId);
      control.textContent = active ? '♥' : '♡';
      control.setAttribute('aria-pressed', String(active));
    });
  }

  function favorite(item) {
    const control = button(saved.has(item.id) ? '♥' : '♡', 'save', () => {
      if (saved.has(item.id)) saved.delete(item.id);
      else saved.add(item.id);
      writeIds(savedKey, saved);
      if (onlySaved) {
        renderResults();
        if (!control.isConnected) savedToggle.focus();
      }
      syncSaved();
    });
    control.dataset.saveId = item.id;
    control.setAttribute('aria-label', 'Save ' + item.name);
    control.setAttribute('aria-pressed', String(saved.has(item.id)));
    return control;
  }

  function artwork(item, eager = false) {
    const media = element('div', 'art');
    const sourceImage = screenshot(item);
    const cover = https(item.previewImage);
    const local = localImages.has(item.id) ? url('assets/library/' + item.id + '.webp') : '';
    const choices = [
      [sourceImage, 'Source screenshot'],
      [local, 'Catalogue image'],
      [cover, 'Publisher cover'],
    ].filter(([src], index, all) => src && all.findIndex(([value]) => value === src) === index);

    function load(index) {
      const choice = choices[index];
      if (!choice) {
        media.replaceChildren(element('span', 'art-empty', 'Design image unavailable'));
        return;
      }
      const [src, label] = choice;
      const img = element('img');
      img.alt = item.name + ' — ' + label.toLowerCase();
      img.loading = eager ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', () => load(index + 1), {once: true});
      media.replaceChildren(img, element('span', 'media-tag', label));
      img.src = src;
    }

    load(0);
    return media;
  }

  function priceLabel(item) {
    return element('p', 'price', element('small', '', 'From '), price(item));
  }

  const compareDialog = element('dialog', 'compare-dialog');
  compareDialog.setAttribute('aria-labelledby', 'comparison-title');
  const comparisonTitle = element('h2', '', 'Compare designs');
  comparisonTitle.id = 'comparison-title';
  const comparisonBody = element('div', 'comparison-body');
  const comparisonBar = element('aside', 'compare-bar');
  comparisonBar.setAttribute('aria-label', 'Design comparison');
  const compareCount = element('span', 'compare-count');
  const compareOpen = button('Compare designs', 'primary', () => compareDialog.showModal());
  const comparisonFeedback = element('span', 'compare-feedback');
  comparisonFeedback.setAttribute('role', 'status');
  const clearComparison = button('Clear', 'text-link', () => {
    compared.clear();
    comparisonFeedback.textContent = '';
    syncComparison();
    if (compareDialog.open) compareDialog.close();
    document.querySelector('[data-compare-id]')?.focus();
  });
  const closeComparison = button('Close', 'secondary', () => compareDialog.close());
  comparisonBar.append(compareCount, comparisonFeedback, clearComparison, compareOpen);
  compareDialog.append(element('div', 'comparison-top', comparisonTitle, closeComparison), comparisonBody);
  document.body.append(comparisonBar, compareDialog);
  compareDialog.addEventListener('close', () => {
    if (!comparisonBar.hidden) compareOpen.focus();
  });

  function syncComparison() {
    const list = [...compared].map(id => byId.get(id));
    comparisonBar.hidden = !list.length;
    document.body.classList.toggle('has-comparison', Boolean(list.length));
    compareCount.textContent = list.length + ' of ' + comparisonLimit + ' selected';
    compareOpen.disabled = list.length < 2;
    document.querySelectorAll('[data-compare-id]').forEach(control => {
      const active = compared.has(control.dataset.compareId);
      control.setAttribute('aria-pressed', String(active));
      control.textContent = active ? 'Added to compare' : 'Compare';
    });
    writeIds(compareKey, compared);

    const columns = element('tr', '', element('th', '', 'Design'));
    for (const item of list) {
      const header = element('th', '', link(detailUrl(item.id), item.name));
      header.scope = 'col';
      columns.append(header);
    }
    const rows = [
      ['Starting estimate', price],
      ['Scope', item => item.studioDeliverable || 'Design adaptation and setup, with scope agreed in writing.'],
      ['Recorded license', item => item.license || 'Review publisher terms'],
      ['Preview', kindLabel],
      ['Motion', item => item.motion || 'To be scoped'],
    ];
    const body = element('tbody');
    for (const [label, value] of rows) {
      const name = element('th', '', label);
      name.scope = 'row';
      body.append(element('tr', '', name, ...list.map(item => element('td', '', value(item)))));
    }
    const table = element('table', '', element('thead', '', columns), body);
    comparisonBody.replaceChildren(table);
  }

  function comparisonButton(item) {
    const control = button('Compare', 'compare-toggle', () => {
      if (compared.has(item.id)) compared.delete(item.id);
      else if (compared.size >= comparisonLimit) {
        comparisonFeedback.textContent = 'Remove a design before adding another.';
        return;
      } else compared.add(item.id);
      comparisonFeedback.textContent = '';
      syncComparison();
    });
    control.dataset.compareId = item.id;
    control.setAttribute('aria-label', 'Compare ' + item.name);
    return control;
  }

  function card(item) {
    const artLink = link(detailUrl(item.id), '', 'product-image');
    artLink.setAttribute('aria-label', 'View ' + item.name);
    artLink.replaceChildren(artwork(item));
    const copy = element('div', 'product-copy',
      element('div', 'card-meta', element('span', 'meta', item.category), badge(item)),
      element('h3', '', link(detailUrl(item.id), item.name)),
      element('p', 'byline', 'By ' + (item.author || 'the publisher')),
      element('p', 'product-description', item.description),
      element('div', 'card-bottom', priceLabel(item), comparisonButton(item)),
      link(previewUrl(item.id), previewLabel(item), 'secondary card-preview'),
    );
    return element('article', 'product', artLink, favorite(item), copy);
  }

  const grid = records => element('div', 'grid', ...records.map(card));
  const label = (text, control) => element('label', '', text, control);
  const select = options => {
    const node = element('select');
    options.forEach(([value, text]) => node.add(new Option(text, value)));
    return node;
  };

  function marketplaceHeading() {
    const featured = byId.get('os-template-libraries-start-bootstrap-agency');
    const intro = element('div', '', element('h1', '', 'Design Market'),
      element('p', '', 'Explore original design references and find a starting point for your project.'));
    const section = element('section', 'market-heading', intro);
    if (featured) {
      const image = artwork(featured, true);
      section.append(element('aside', 'featured-spot', image,
        element('div', '', element('span', 'meta', 'Featured archive'),
          element('strong', '', featured.name),
          link(previewUrl(featured.id), 'Preview design', 'text-link'))));
    }
    return section;
  }

  const form = document.getElementById('header-search');
  form.elements.q.value = params.get('q') || '';
  form.addEventListener('submit', event => {
    event.preventDefault();
    location.href = url('design/index.html?q=' + encodeURIComponent(form.elements.q.value.trim()));
  });

  savedToggle.addEventListener('click', () => {
    if (document.body.dataset.market !== 'catalog') {
      location.href = url('design/index.html?saved=1');
      return;
    }
    onlySaved = !onlySaved;
    renderResults();
    syncSaved();
  });

  function renderCatalogue() {
    const categories = element('div', 'category-band');
    const categoryControls = new Map();
    const collection = select([['core', 'Core collection · ' + core.size], ['all', 'Expanded catalogue · ' + items.length]]);
    const filter = select([['', 'Any preview type'], ...Object.entries(kinds).map(([kind, [name]]) => [kind, name])]);
    const motionOptions = [...new Set(items.map(item => item.motion).filter(Boolean))].sort();
    const motion = select([['', 'Any motion level'], ...motionOptions.map(value => [value, value])]);
    const sort = select([['featured', 'Recommended'], ['low', 'Price: low to high'], ['high', 'Price: high to low'], ['az', 'Name: A–Z']]);
    sort.setAttribute('aria-label', 'Sort designs');
    const max = element('input');
    max.type = 'range';
    max.min = '6000';
    max.max = '29900';
    max.step = '100';
    max.value = max.max;
    const budget = element('output', 'filter-budget');
    const resultsHeading = element('h2');
    resultsHeading.setAttribute('aria-live', 'polite');
    const list = element('div');
    let category = '';
    let limit = 24;
    const query = form.elements.q.value.trim().toLocaleLowerCase();
    if (query) collection.value = 'all';

    const rerender = () => { limit = 24; renderResults(); };
    for (const value of ['', ...categoryNames]) {
      const chip = button(value || 'All designs', 'category-chip', () => { category = value; rerender(); });
      categoryControls.set(value, chip);
      categories.append(chip);
    }
    categories.setAttribute('role', 'group');
    categories.setAttribute('aria-label', 'Design categories');

    const clearFilters = button('Clear filters', 'text-link', () => {
      if (query) { location.href = url('design/index.html'); return; }
      category = '';
      collection.value = 'core';
      sort.value = 'featured';
      filter.value = '';
      motion.value = '';
      max.value = max.max;
      onlySaved = false;
      syncSaved();
      rerender();
    });
    const filters = element('details', 'filters',
      element('summary', '', 'Filters'),
      element('div', 'filter-panel', label('Collection', collection), label('Preview type', filter),
        label('Motion level', motion), element('label', '', element('span', '', 'Maximum estimate ', budget), max), clearFilters));
    const compact = matchMedia('(max-width: 740px)');
    filters.open = !compact.matches;
    compact.addEventListener('change', event => { filters.open = !event.matches; });
    const more = button('Show more designs', 'more secondary', () => { limit += 24; renderResults(); });

    app.replaceChildren(marketplaceHeading(), categories, element('section', 'shopping',
      element('div', 'results-bar', resultsHeading, sort),
      element('div', 'results-layout', filters, element('div', 'results', list, more)),
    ));

    renderResults = () => {
      budget.value = currency.format(Number(max.value));
      for (const [value, control] of categoryControls) control.setAttribute('aria-pressed', String(category === value));
      const visible = items.filter(item =>
        (collection.value === 'all' || core.has(item.id) || onlySaved) &&
        (!onlySaved || saved.has(item.id)) && (!category || item.category === category) &&
        (!filter.value || previewKind(item) === filter.value) && (!motion.value || item.motion === motion.value) &&
        item.price <= Number(max.value) &&
        [item.name, item.category, item.author, item.description].join(' ').toLocaleLowerCase().includes(query));
      visible.sort((a, b) => {
        if (sort.value === 'low') return a.price - b.price;
        if (sort.value === 'high') return b.price - a.price;
        if (sort.value === 'az') return a.name.localeCompare(b.name);
        return Number(featuredIds.has(b.id)) - Number(featuredIds.has(a.id));
      });
      resultsHeading.textContent = (onlySaved ? 'Saved · ' : '') + visible.length + ' designs';
      list.replaceChildren(visible.length ? grid(visible.slice(0, limit)) :
        element('p', 'empty-results', 'No designs match. Try changing your filters.'));
      more.hidden = visible.length <= limit;
      syncSaved();
      syncComparison();
    };

    for (const control of [collection, filter, motion, sort, max]) {
      control.addEventListener(control === max ? 'input' : 'change', rerender);
    }
    renderResults();
  }

  function renderProduct() {
    const item = byId.get(document.body.dataset.design);
    if (!item) {
      app.replaceChildren(element('h1', '', 'Design unavailable'), link(url('design/index.html'), 'Back to Design Market', 'primary'));
      return;
    }
    document.title = item.name + ' · VELORYZ Design Market';
    const source = https(item.originalLicenseUrl) || https(item.source);
    const children = (item.originalChildren || []).map(id => byId.get(id)).filter(Boolean);
    const info = element('section', 'info',
      element('p', 'meta', item.category), element('h1', '', item.name),
      element('p', 'byline', 'By ' + (item.author || 'the publisher')),
      element('p', 'intro-description', item.description), badge(item),
    );
    const media = element('section', 'media-panel',
      artwork(item, true),
      element('div', 'media-actions',
        link(previewUrl(item.id), previewLabel(item), 'primary'),
        favorite(item), comparisonButton(item),
      ),
      item.sourceAvailabilityNote ? element('p', 'source-note', item.sourceAvailabilityNote) : '',
    );
    const quote = element('aside', 'buybox',
      priceLabel(item), element('p', 'quote-label', 'Starting estimate for studio customization'),
      link(briefUrl(item.id), 'Request a quote', 'primary'),
      element('h2', '', 'Starting scope'),
      element('ul', 'included',
        element('li', '', 'Review the chosen reference and the relevant source rights.'),
        element('li', '', item.studioDeliverable || 'Adapt the agreed design and set up the project.'),
        element('li', '', 'Confirm responsive requirements, deliverables and exclusions in writing.'),
      ),
      element('p', 'fine-print', 'Integrations, hosting, paid assets and maintenance are quoted separately when required. Payment follows an agreed scope and studio invoice.'),
      element('div', 'buy-links',
        source ? link(source, 'Original source and license', 'text-link') : '',
        link(url('payments/index.html'), 'Payment and milestones', 'text-link'),
        link(url('refunds/index.html'), 'Refunds and cancellations', 'text-link'),
      ),
    );
    const specifications = element('dl', 'specs');
    for (const [name, value] of [
      ['Recorded license', item.license || 'Review publisher terms'],
      ['Motion', item.motion || 'To be scoped'],
      ['Preview', kindLabel(item)],
    ]) specifications.append(element('div', '', element('dt', '', name), element('dd', '', value)));
    const details = element('section', 'details-box',
      element('h2', '', 'Source and usage'), specifications,
      element('p', '', item.studioLicense || 'Third-party code and assets retain the original publisher’s terms.'),
      item.caution ? element('p', '', item.caution) : '',
      link(previewUrl(item.id) + '&review=1', 'Review this design', 'text-link'),
    );
    const related = [...children, ...items.filter(candidate =>
      candidate.id !== item.id && candidate.category === item.category && !children.includes(candidate))].slice(0, 8);
    const mobileQuote = element('aside', 'mobile-quote', priceLabel(item),
      link(briefUrl(item.id), 'Request a quote', 'primary'));
    app.replaceChildren(
      element('nav', 'breadcrumb', link(url('design/index.html'), 'Design Market'), ' / ' + item.category),
      element('div', 'detail', info, media, quote, details),
      related.length ? element('section', 'related', element('h2', '', children.length ? 'Individual designs' : 'Related designs'), grid(related)) : '',
      mobileQuote,
    );
    syncSaved();
    syncComparison();
  }

  if (document.body.dataset.market === 'catalog') renderCatalogue();
  else renderProduct();
})();
