const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const search = document.querySelector('[data-guide-search]');
const documentReader = document.querySelector('[data-document]');
const clock = window.VeloryzMotionClock;
const scrollKey = Symbol('page progress');

function progress() {
  const limit = root.scrollHeight - innerHeight;
  root.style.setProperty('--page-progress', limit > 0 ? Math.min(1, Math.max(0, scrollY / limit)) : 0);
}
if (document.querySelector('.atlas-progress')) {
  const redraw = () => clock ? clock.request(scrollKey,progress) : progress();
  window.addEventListener('scroll', redraw, { passive: true });
  window.addEventListener('resize', redraw, { passive: true });
  redraw();
}

if (search) {
  const input = search.querySelector('input');
  const panel = search.querySelector('.search-results');
  const status = search.querySelector('[role=status]');
  const entries = (window.VELORYZ_GUIDES || []).filter(entry => (
    search.dataset.guideSearch === 'help' ? entry.path.startsWith('help/') :
    search.dataset.guideSearch === 'studio' ? entry.path.startsWith('docs/studio/') :
    search.dataset.guideSearch === 'field' ? entry.path.startsWith('docs/field-notes/') :
    search.dataset.guideSearch === 'project' ? /^docs\/[^/]+\.html$/.test(entry.path) : true
  )).map(entry => ({
    ...entry,
    key: [entry.title, entry.category, entry.summary].join(' ').toLowerCase(),
    titleKey: entry.title.toLowerCase(),
  }));
  function results() {
    const query = input.value.trim().toLowerCase();
    const terms = query.split(/\s+/);
    panel.replaceChildren();
    panel.hidden = true;
    if (!query) { status.textContent = ''; return; }
    const matches = entries.filter(entry => terms.every(word => entry.key.includes(word)));
    matches.sort((one,two) => Number(two.titleKey.includes(query)) - Number(one.titleKey.includes(query)) || one.title.localeCompare(two.title));
    status.textContent = matches.length ? `${matches.length} ${matches.length === 1 ? 'guide' : 'guides'} found` : 'No guides match. Try another word.';
    for (const entry of matches.slice(0, 16)) {
      const link = document.createElement('a');
      link.href = document.body.dataset.root + entry.path;
      link.dataset.fileOpen = '';
      const title = document.createElement('strong');
      title.textContent = entry.title;
      const meta = document.createElement('small');
      meta.textContent = entry.category;
      link.append(title,meta);
      panel.append(link);
    }
    panel.hidden = matches.length === 0;
  }
  input.addEventListener('input', results);
  search.addEventListener('keydown', event => {
    if (event.key === 'Escape') { input.value = ''; results(); input.focus(); }
  });
}
if (documentReader) {
  function revealHeading(hash) {
    if (!hash) return;
    try {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      const disclosure = target?.closest('.doc-continuation');
      if (disclosure) disclosure.open = true;
    } catch { /* An invalid fragment does not affect reading. */ }
  }
  revealHeading(location.hash);
  window.addEventListener('hashchange', () => revealHeading(location.hash));
  document.addEventListener('click',event=>{
    const link=event.target.closest?.('a[href^="#"]');
    if (link) revealHeading(link.hash);
  });
  const toc = new Map([...document.querySelectorAll('.article-toc a')].map(link => [decodeURIComponent(link.hash.slice(1)),link]));
  if (toc.size) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        toc.forEach((anchor,id) => anchor.classList.toggle('active', id === entry.target.id));
      }
    }, { rootMargin:'-94px 0px -60% 0px' });
    documentReader.querySelectorAll('h2[id]').forEach(heading => observer.observe(heading));
  }
}
const report = document.querySelector('form[data-report]');
report?.addEventListener('submit', event => {
  event.preventDefault();
  const values = new FormData(report);
  const subject = 'VELORYZ issue · '+values.get('page');
  const body = ['Page or feature: '+values.get('page'),'Browser and device: '+values.get('device'),'','What happened',values.get('observed'),'','What I expected',values.get('expected')].join('\n');
  location.href = 'mailto:help@veloryz.online?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
});

document.querySelectorAll('[data-copy-email]').forEach(button => {
  button.addEventListener('click', async () => {
    const status = document.getElementById(button.getAttribute('aria-describedby'));
    const email = button.dataset.copyEmail;
    if (!status || !email) return;
    try {
      await navigator.clipboard.writeText(email);
      status.textContent = 'Email address copied.';
    } catch {
      status.textContent = 'Copy unavailable. Select the email address above to copy it.';
    }
  });
});

document.addEventListener('click', event => {
  const link = event.target.closest?.('a[data-file-open]');
  if (!link || reduced.matches || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target) return;
  if (!/^(file:|https?:)$/.test(link.protocol) || link.origin !== location.origin) return;
  const image = link.querySelector('img');
  if (image && link.pathname.includes('/design/')) {
    link.style.viewTransitionName = 'file-art';
    window.setTimeout(() => link.style.removeProperty('view-transition-name'), 900);
  }
});
