(() => {
  const data = window.VELORYZ_CATALOG;
  const root = new URL(document.body.dataset.root, location.href);
  const app = document.getElementById('market-app');
  const items = data.items.filter(item => item.enabled);
  const byId = new Map(items.map(item => [item.id, item]));
  const core = new Set(data.marketCore);
  const localImages = new Set(data.localPreviews);
  const featured = new Set(data.featured);
  const categories = [...new Set(items.map(item => item.category))].sort();
  const currency = new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  });
  const compareLimit = 3;
  const compare = readSelection('veloryz-market-compare', compareLimit);
  const saved = readSelection('veloryz-market-saved');
  const savedToggle = document.getElementById('saved-toggle');
  const announcement = document.getElementById('market-announcement');
  const url = path => new URL(path, root).href;
  const catalogueUrl = 'design/index.html';
  const detail = id => url('design/' + encodeURIComponent(id) + '/index.html');
  const preview = id => url('design/preview/index.html?design=' + encodeURIComponent(id) + '&veloryz-studios');
  const brief = id => url('create/index.html?reference=' + encodeURIComponent(id));
  const hasSource = item => Boolean(item.v2Archive || item.localSource || item.originalHtmlPath || (!item.retiredDemo && safeExternal(item.liveDemo)));
  const hasChildren = item => Boolean(item.originalChildren?.some(id => byId.has(id)));
  const sourceLabel = item => {
    if (item.v2Archive) return 'Archived original';
    if (hasSource(item)) return 'Preview unverified';
    if (hasChildren(item)) return 'Collection';
    return item.retiredDemo || item.referenceScreenshot ? 'Screenshot only' : 'Source reference';
  };
  const sourceAction = (item, compact = false) => {
    if (hasSource(item)) return compact ? 'Preview' : 'Open preview';
    if (hasChildren(item)) return compact ? 'Examples' : 'Browse examples';
    if (item.referenceScreenshot) return compact ? 'Image' : 'View screenshot';
    return compact ? 'Source' : 'Inspect source';
  };
  const price = item => currency.format(item.price);

  function safeExternal(value) {
    try {
      const target = new URL(value);
      return target.protocol === 'https:' && !target.username && !target.password ? target.href : '';
    } catch {
      return '';
    }
  }

  function readSelection(key, limit = Infinity) {
    try {
      const ids = JSON.parse(localStorage.getItem(key) || '[]');
      return new Set(ids.filter(id => byId.has(id)).slice(0, limit));
    } catch {
      return new Set();
    }
  }

  function storeSelection(key, ids) {
    try { localStorage.setItem(key, JSON.stringify([...ids])); } catch {}
  }

  function element(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...children);
    return node;
  }

  function link(href, label, className = '') {
    const node = element('a', className, label);
    node.href = href;
    return node;
  }

  function button(label, className, handler) {
    const node = element('button', className, label);
    node.type = 'button';
    node.addEventListener('click', handler);
    return node;
  }

  function assignOptions(select, options) {
    for (const [value, label] of options) select.add(new Option(label, value));
    return select;
  }

  function selectField(label, control, className = '') {
    return element('label', className, element('span', '', label), control);
  }

  function artwork(item, { eager = false, showLabel = true } = {}) {
    const panel = element('div', 'art');
    const local = localImages.has(item.id);
    const remoteImage = safeExternal(item.referenceScreenshot) || safeExternal(item.previewImage);
    const localImage = local ? url('assets/library/' + item.id + '.webp') : '';
    const image = safeExternal(item.referenceScreenshot) || localImage || remoteImage;
    const isScreenshot = local || Boolean(safeExternal(item.referenceScreenshot)) || item.previewImageKind === 'upstream-screenshot';
    const kind = isScreenshot ? 'screenshot' : 'cover';
    const fallback = () => {
      panel.dataset.kind = 'missing';
      panel.replaceChildren(element('span', 'art-empty-label', 'No source image'));
    };
    if (!image) {
      fallback();
      return panel;
    }
    panel.dataset.kind = kind;
    const img = element('img', '');
    img.alt = showLabel ? item.name + (isScreenshot ? ' source image' : ' publisher artwork') : '';
    img.loading = eager ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => {
      const backup = [localImage, remoteImage].find(src => src && src !== img.src);
      if (backup) {
        img.addEventListener('error', fallback, { once: true });
        img.src = backup;
      } else {
        fallback();
      }
    }, { once: true });
    img.src = image;
    panel.append(img);
    if (showLabel) panel.append(element('span', 'image-note', isScreenshot ? 'Source image' : 'Publisher cover'));
    return panel;
  }

  function badge(item) {
    const node = element('span', 'state', sourceLabel(item));
    node.dataset.source = item.v2Archive ? 'archive' : hasSource(item) ? 'demo' : hasChildren(item) ? 'collection' : 'reference';
    return node;
  }

  const cost = item => element('div', 'price', price(item), element('small', '', 'customization from'));

  function updateSaved() {
    document.getElementById('saved-count').textContent = saved.size;
    document.querySelectorAll('[data-save]').forEach(control => {
      const selected = saved.has(control.dataset.save);
      control.textContent = control.classList.contains('detail-save') ? (selected ? 'Saved' : 'Save design') : (selected ? '♥' : '♡');
      control.setAttribute('aria-pressed', String(selected));
    });
  }

  let renderSaved = () => {};
  function saveButton(item, expanded = false) {
    const control = button('', expanded ? 'secondary detail-save' : 'save', () => {
      if (saved.has(item.id)) saved.delete(item.id);
      else saved.add(item.id);
      storeSelection('veloryz-market-saved', saved);
      updateSaved();
      if (renderSaved()) {
        const nextSave = app.querySelector('.save') || savedToggle;
        nextSave.focus({ preventScroll: true });
      }
      announcement.textContent = saved.has(item.id) ? item.name + ' saved.' : item.name + ' removed from saved designs.';
    });
    control.dataset.save = item.id;
    control.setAttribute('aria-label', 'Save ' + item.name);
    return control;
  }

  const compareItems = element('div', 'compare-items');
  const compareOpen = button('Compare designs', 'primary', () => compareDialog.showModal());
  const compareTray = element('aside', 'compare-tray', compareItems, compareOpen);
  compareTray.setAttribute('aria-label', 'Design comparison');
  const compareTitle = element('h2', '', 'Compare designs');
  compareTitle.id = 'compare-title';
  const compareTable = element('div', 'compare-content');
  compareTable.tabIndex = 0;
  compareTable.setAttribute('role', 'region');
  compareTable.setAttribute('aria-label', 'Side-by-side comparison');
  const compareDialog = element('dialog', 'compare-dialog',
    element('header', '', compareTitle, button('Close', 'secondary', () => compareDialog.close())),
    compareTable);
  compareDialog.setAttribute('aria-labelledby', compareTitle.id);
  document.body.append(compareTray, compareDialog);

  function updateCompare() {
    const selected = [...compare].map(id => byId.get(id));
    compareTray.hidden = !selected.length;
    document.body.classList.toggle('has-compare', selected.length > 0);
    compareOpen.textContent = 'Compare (' + selected.length + ')';
    compareOpen.disabled = selected.length < 2;
    compareItems.replaceChildren(element('span', 'compare-label', selected.length < 2 ? 'Select one more design' : 'Your comparison'),
      ...selected.map(item => {
        const remove = button('×', 'compare-remove', () => toggleCompare(item));
        remove.setAttribute('aria-label', 'Remove ' + item.name + ' from comparison');
        return element('span', 'compare-chip', element('span', '', item.name), remove);
      }));
    document.querySelectorAll('[data-compare]').forEach(control => {
      control.setAttribute('aria-pressed', String(compare.has(control.dataset.compare)));
    });
    if (selected.length < 2) return;
    const rows = [
      ['Category', item => item.category],
      ['Starting quote', price],
      ['Preview', sourceLabel],
      ['Motion', item => item.motion || 'To be scoped'],
      ['Recorded license', item => item.license || 'See source'],
    ];
    const heading = item => {
      const cell = element('th', '', link(detail(item.id), artwork(item, { showLabel: false })),
        link(detail(item.id), item.name));
      cell.scope = 'col';
      return cell;
    };
    const table = element('table', '',
      element('thead', '', element('tr', '', element('th', '', 'Design'), ...selected.map(heading))),
      element('tbody', '', ...rows.map(([label, value]) => {
        const rowTitle = element('th', '', label);
        rowTitle.scope = 'row';
        return element('tr', '', rowTitle, ...selected.map(item => element('td', '', value(item))));
      }), element('tr', '', element('td', ''), ...selected.map(item =>
        element('td', '', link(preview(item.id), sourceAction(item), 'secondary'))))));
    compareTable.replaceChildren(table);
  }

  function toggleCompare(item) {
    if (compare.has(item.id)) compare.delete(item.id);
    else if (compare.size < compareLimit) compare.add(item.id);
    else {
      announcement.textContent = 'You can compare up to three designs. Remove one from your comparison first.';
      compareItems.querySelector('.compare-label').textContent = 'Remove a design to add another';
      return;
    }
    storeSelection('veloryz-market-compare', compare);
    const focusedRemove = document.activeElement?.classList.contains('compare-remove');
    updateCompare();
    if (focusedRemove) (compareItems.querySelector('.compare-remove') || app.querySelector('[data-compare]'))?.focus();
  }

  function compareButton(item) {
    const control = button('Compare', 'secondary compare-button', () => toggleCompare(item));
    control.setAttribute('aria-label', 'Compare ' + item.name);
    control.dataset.compare = item.id;
    return control;
  }

  function card(item) {
    const cover = link(detail(item.id), artwork(item, { showLabel: true }), 'product-cover');
    cover.setAttribute('aria-label', 'View ' + item.name);
    const action = link(preview(item.id), sourceAction(item, true) + ' ↗', 'primary');
    action.setAttribute('aria-label', sourceAction(item) + ': ' + item.name);
    return element('article', 'product', cover, saveButton(item),
      element('div', 'product-copy', element('span', 'meta', item.category),
        element('h3', '', link(detail(item.id), item.name)),
        element('p', 'product-author', 'By ' + (item.author || 'Independent creator')),
        element('p', 'product-description', item.description),
        element('div', 'product-price', cost(item), badge(item)),
        element('div', 'card-actions', action, compareButton(item))));
  }

  const grid = list => element('div', 'grid', ...list.map(card));

  function feature(item) {
    return link(detail(item.id), element('div', 'feature-content',
      artwork(item, { eager: true, showLabel: false }),
      element('span', 'feature-caption', element('strong', '', item.name), element('span', '', item.category))),
    'feature-card');
  }

  function catalogue() {
    const quickCategories = [
      ['Ecommerce & B2B', 'Storefronts'],
      ['SaaS & Dashboards', 'Dashboards'],
      ['Portfolio & Agency', 'Portfolios'],
      ['Editorial & Publishing', 'Editorial'],
      ['Motion & Components', 'UI components'],
    ];
    const heroIds = ['os-portfolio-and-agencies-8b-architecture', 'os-dashboards-and-saas-tabler',
      'os-template-libraries-start-bootstrap-agency'];
    const selected = heroIds.map(id => byId.get(id)).filter(item => item && localImages.has(item.id));
    const featureRail = element('div', 'feature-wall', ...selected.map(feature));
    const form = element('form', 'search-form');
    form.id = 'header-search';
    form.setAttribute('role', 'search');
    const search = element('input', '');
    search.type = 'search';
    search.name = 'q';
    search.placeholder = 'Search designs';
    search.setAttribute('aria-label', 'Search design marketplace');
    const searchButton = element('button', '', 'Search');
    searchButton.type = 'submit';
    form.append(search, searchButton);
    const copy = element('div', 'market-heading-copy', element('h1', '', 'Design marketplace'),
      element('p', 'market-description', 'Explore original websites and interfaces. Find a starting point for your next project.'), element('p','market-edition', items.length + ' credited designs · Customization from ' + currency.format(Math.min(...items.map(item => item.price)))));
    const heading = element('section', 'market-heading', copy, form);
    const featuredTitle = element('h2', '', 'Editor’s selection');
    featuredTitle.id = 'market-featured-title';
    const featuredStrip = element('section', 'market-featured', featuredTitle, featureRail);
    featuredStrip.setAttribute('aria-labelledby', featuredTitle.id);
    const category = assignOptions(element('select', ''), [['', 'All categories'], ...categories.map(name => [name, name])]);
    const budget = assignOptions(element('select', ''), [['', 'Any budget'], [10000, 'Up to ₹10,000'],
      [15000, 'Up to ₹15,000'], [20000, 'Up to ₹20,000'], [25000, 'Up to ₹25,000']]);
    const collection = assignOptions(element('select', ''), [['all', 'Full catalogue (' + items.length + ')'],
      ['core', 'Core collection (' + core.size + ')']]);
    const source = assignOptions(element('select', ''), [['', 'All design sources'], ['demo', 'With original demo'],
      ['collection', 'Collections'], ['image', 'With source image']]);
    const sort = assignOptions(element('select', ''), [['featured', 'Recommended'], ['low', 'Price, low to high'],
      ['high', 'Price, high to low'], ['az', 'Name, A–Z']]);
    const resultsHeading = element('h2', '');
    resultsHeading.tabIndex = -1;
    const resultContent = element('div', '');
    const more = button('Show more designs', 'secondary more', () => {
      const firstNew = limit;
      limit += 24;
      render();
      resultContent.querySelectorAll('.product-cover')[firstNew]?.focus();
    });
    const filterToggle = element('summary', '', 'Filters', element('span', 'filter-count'));
    const filters = element('details', 'filters', filterToggle,
      element('div', 'filter-fields', selectField('Category', category), selectField('Collection', collection),
        selectField('Starting budget', budget), selectField('Preview type', source),
        button('Done', 'secondary filter-done', () => {
          filters.open = false;
          filterToggle.focus();
        })));
    document.addEventListener('click', event => {
      if (filters.open && !filters.contains(event.target)) filters.open = false;
    });
    filters.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !filters.open) return;
      filters.open = false;
      filterToggle.focus();
    });
    const categoryStrip = element('nav', 'category-strip');
    categoryStrip.setAttribute('aria-label', 'Popular design categories');
    const quickButtons = [['', 'All designs'], ...quickCategories].map(([value, label]) => {
      const control = button(label, 'category-chip', () => {
        category.value = value;
        onlySaved = false;
        resetPage();
      });
      control.dataset.category = value;
      return control;
    });
    categoryStrip.append(...quickButtons);
    const clear = button('Clear filters', 'text-link clear', reset);
    const scope = element('p', 'results-scope');
    const chips = element('div', 'active-filters');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', 'Active filters');
    const results = element('section', 'shopping', categoryStrip,
      element('div', 'results-bar', element('div', 'results-label', resultsHeading, scope),
        element('div', 'results-controls', filters, selectField('Sort by', sort, 'sort-control'), clear)),
      chips, resultContent, more);
    app.replaceChildren(heading, results);
    if (selected.length) app.append(featuredStrip);

    let limit = 24;
    let onlySaved = false;
    let editingSearch = false;
    function restoreFilters() {
      const params = new URLSearchParams(location.search);
      search.value = params.get('q') || '';
      for (const [control, key, fallback] of [
        [category, 'category', ''], [budget, 'budget', ''], [collection, 'collection', 'all'],
        [source, 'source', ''], [sort, 'sort', 'featured'],
      ]) {
        const value = params.get(key);
        control.value = [...control.options].some(option => option.value === value) ? value : fallback;
      }
      onlySaved = params.get('saved') === '1';
      editingSearch = false;
    }

    function reset() {
      category.value = source.value = search.value = '';
      collection.value = 'all';
      budget.value = '';
      sort.value = 'featured';
      onlySaved = false;
      resetPage();
    }

    function resetPage(historyMode = 'push') {
      limit = 24;
      render(historyMode);
    }

    function render(historyMode) {
      const query = search.value.trim().toLowerCase();
      const searchFull = collection.value === 'all' || onlySaved;
      const pool = items.filter(item => (searchFull || core.has(item.id))
        && (!onlySaved || saved.has(item.id))
        && (!category.value || item.category === category.value)
        && (!budget.value || item.price <= Number(budget.value))
        && (source.value !== 'demo' || hasSource(item))
        && (source.value !== 'collection' || hasChildren(item))
        && (source.value !== 'image' || localImages.has(item.id) || item.referenceScreenshot || item.previewImageKind === 'upstream-screenshot')
        && [item.name, item.category, item.author, item.description].join(' ').toLowerCase().includes(query));
      pool.sort((a, b) => {
        if (sort.value === 'low') return a.price - b.price;
        if (sort.value === 'high') return b.price - a.price;
        if (sort.value === 'az') return a.name.localeCompare(b.name);
        return Number(featured.has(b.id)) - Number(featured.has(a.id)) ||
          Number(localImages.has(b.id)) - Number(localImages.has(a.id));
      });
      const count = pool.length + (pool.length === 1 ? ' design' : ' designs');
      resultsHeading.textContent = (onlySaved ? 'Saved · ' : '') + count;
      scope.textContent = onlySaved ? 'Saved across the catalogue' : collection.selectedOptions[0].text;
      announcement.textContent = resultsHeading.textContent + '. ' + scope.textContent;
      resultContent.replaceChildren(pool.length ? grid(pool.slice(0, limit)) : element('div', 'empty',
        element('h3', '', onlySaved && !saved.size ? 'Your shortlist is empty' : 'No matching designs'),
        element('p', '', onlySaved && !saved.size ? 'Save a design to find it here later.' : 'Try another search or clear your filters.'),
        button('Browse all designs', 'secondary', reset)));
      more.hidden = pool.length <= limit;
      const activeFilters = [
        [category, '', 'Category'], [collection, 'all', 'Collection'],
        [budget, '', 'Starting budget'], [source, '', 'Preview type'],
      ].filter(([control, initial]) => control.value !== initial);
      const activeCount = activeFilters.length;
      const sortIsActive = sort.value !== 'featured';
      const removable = sortIsActive ? [...activeFilters, [sort, 'featured', 'Sort']] : activeFilters;
      const filterChips = removable.map(([control, initial, label], index) => {
        const value = control.selectedOptions[0].text;
        const chip = button(value + ' ×', 'category-chip', () => {
          control.value = initial;
          resetPage();
          (chips.children[index] || chips.lastElementChild || filterToggle).focus();
        });
        chip.setAttribute('aria-label', 'Remove ' + label.toLowerCase() + ' filter: ' + value);
        return chip;
      });
      if (query) {
        const searchChip = button('Search: ' + search.value.trim() + ' ×', 'category-chip', () => {
          search.value = '';
          resetPage();
          search.focus();
        });
        searchChip.setAttribute('aria-label', 'Remove search filter: ' + search.value.trim());
        filterChips.push(searchChip);
      }
      chips.replaceChildren(...filterChips);
      chips.hidden = !filterChips.length;
      filters.querySelector('.filter-count').textContent = activeCount ? ' (' + activeCount + ')' : '';
      clear.hidden = !filterChips.length && !onlySaved;
      savedToggle.setAttribute('aria-pressed', String(onlySaved));
      quickButtons.forEach(control => control.setAttribute('aria-pressed', String(!onlySaved && control.dataset.category === category.value)));
      const nextUrl = new URL(location.href);
      for (const [key, value] of Object.entries({
        q: search.value.trim(), category: category.value, collection: collection.value === 'core' ? 'core' : '',
        budget: budget.value, source: source.value,
        sort: sort.value !== 'featured' ? sort.value : '', saved: onlySaved ? '1' : '',
      })) {
        if (value) nextUrl.searchParams.set(key, value);
        else nextUrl.searchParams.delete(key);
      }
      if (nextUrl.href !== location.href && historyMode) {
        if (historyMode === 'push') history.pushState(null, '', nextUrl);
        else history.replaceState(null, '', nextUrl);
      }
      updateSaved();
      updateCompare();
    }

    for (const control of [category, budget, collection, source, sort]) {
      control.addEventListener('change', () => resetPage());
    }
    search.addEventListener('input', () => {
      resetPage(editingSearch ? 'replace' : 'push');
      editingSearch = true;
    });
    search.addEventListener('blur', () => { editingSearch = false; });
    window.addEventListener('popstate', () => {
      restoreFilters();
      resetPage(null);
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      resetPage();
      results.scrollIntoView();
      resultsHeading.focus({ preventScroll: true });
    });
    savedToggle.addEventListener('click', () => {
      if (onlySaved) reset();
      else {
        category.value = source.value = search.value = '';
        budget.value = '';
        onlySaved = true;
        resetPage();
      }
      results.scrollIntoView();
    });
    renderSaved = () => {
      if (onlySaved) resetPage(null);
      return onlySaved;
    };
    restoreFilters();
    render();
  }

  function product() {
    const item = byId.get(document.body.dataset.design);
    if (!item) {
      app.replaceChildren(element('h1', '', 'Design not found'), link(url(catalogueUrl), 'Browse designs', 'primary'));
      return;
    }
    savedToggle.removeAttribute('aria-pressed');
    savedToggle.addEventListener('click', () => location.assign(url(catalogueUrl + '?saved=1#browse-designs')));
    const categoryHref = url(catalogueUrl + '?category=' + encodeURIComponent(item.category) + '#browse-designs');
    const breadcrumbs = element('nav', 'breadcrumb', link(url(catalogueUrl), 'Marketplace'),
      link(categoryHref, item.category), element('span', '', item.name));
    breadcrumbs.setAttribute('aria-label', 'Breadcrumb');
    const info = element('section', 'info', element('p', 'eyebrow', item.category),
      element('h1', '', item.name),
      element('div', 'detail-byline', element('p', 'detail-author', 'By ' + (item.author || 'upstream creator')), badge(item)),
      element('p', 'detail-description', item.description));
    const media = element('section', 'media-panel', artwork(item, { eager: true }),
      element('div', 'media-actions', link(preview(item.id), sourceAction(item), 'primary'),
        link(preview(item.id) + '&review=1', 'Review and take notes', 'secondary')));
    const specs = element('dl', 'specs', ...[
      ['Category', item.category], ['Motion', item.motion || 'To be scoped'],
      ['Recorded license', item.license || 'See source'], ['Preview option', sourceLabel(item)],
    ].map(([term, value]) => element('div', '', element('dt', '', term), element('dd', '', value))));
    const sourceLinks = element('div', 'source-links');
    for (const [label, value] of [['Publisher demo', item.retiredDemo ? '' : item.liveDemo], ['Original source and license', item.source]]) {
      const href = safeExternal(value);
      if (href) sourceLinks.append(link(href, label, 'text-link'));
    }
    const scope = element('section', 'details-box', element('h2', '', 'Project scope'),
      element('p', '', item.studioDeliverable || 'Design adaptation, setup and the customization agreed in your brief.'),
      element('p', '', 'Confirm responsive layouts, integrations and asset rights during scoping.'),
      element('h2', '', 'Design specifications'), specs);
    const rights = element('details', 'source-facts', element('summary', '', 'Source rights and availability'),
      element('p', '', item.license || 'Check the original source for applicable terms.'));
    if (item.sourceAvailabilityNote || item.caution) rights.append(element('p', '', item.sourceAvailabilityNote || item.caution));
    if (item.studioLicense) rights.append(element('p', '', item.studioLicense));
    rights.append(sourceLinks);
    const quote = element('aside', 'buybox', element('p', 'eyebrow', 'STUDIO CUSTOMIZATION'),
      cost(item), element('p', '', 'Starting estimate for VELORYZ services, not a purchase of third-party rights. Final scope and price are agreed in writing.'),
      link(brief(item.id), 'Use in my project brief', 'primary'), rights,
      element('div', 'buy-actions', saveButton(item, true), compareButton(item)),
      link(url('payments/index.html'), 'Payments and milestones', 'text-link'),
      link(url('client-workspace/index.html'), 'Client workspace', 'text-link'));
    const children = (item.originalChildren || []).map(id => byId.get(id)).filter(Boolean);
    const recommendations = [...children, ...items.filter(candidate => candidate.id !== item.id
      && candidate.category === item.category && core.has(candidate.id) && !children.includes(candidate))]
      .slice(0, children.length ? Math.max(8, Math.min(children.length, 24)) : 6);
    const layout = element('div', 'detail', info, media, quote, scope);
    app.replaceChildren(breadcrumbs, layout);
    if (recommendations.length) app.append(element('section', 'related',
      element('div', 'related-head', element('h2', '', children.length ? 'Explore the collection' : 'More in this category'),
        link(categoryHref, 'View category', 'text-link')), grid(recommendations)));
    updateSaved();
    updateCompare();
  }

  if (document.body.dataset.market === 'catalog') catalogue();
  else product();
})();
