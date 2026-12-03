(() => {
  const reader = document.querySelector('[data-legal-reader]');
  if (!reader) return;
  const search = reader.querySelector('[data-legal-search]');
  const status = reader.querySelector('[data-legal-search-status]');
  const items = [...reader.querySelectorAll('[data-legal-toc-item]')];
  const links = [...reader.querySelectorAll('[data-legal-toc]')];
  const sections = [...reader.querySelectorAll('[data-legal-section]')];
  const progress = document.querySelector('[data-legal-progress]');
  const article = reader.querySelector('.legal-content');
  const motion = () => window.StudioMotion?.enabled?.() ?? !matchMedia('(prefers-reduced-motion: reduce)').matches;

  search?.addEventListener('input', () => {
    const query = search.value.trim().toLocaleLowerCase();
    let matches = 0;
    items.forEach(item => {
      const visible = !query || item.textContent.toLocaleLowerCase().includes(query);
      item.hidden = !visible;
      if (visible) matches++;
    });
    status.textContent = query ? (matches ? `${matches} matching ${matches === 1 ? 'section' : 'sections'}.` : 'No section title matches. Try a different word.') : '';
  });
  reader.querySelector('[data-legal-print]')?.addEventListener('click', () => window.print());
  document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable) return;
    event.preventDefault();
    search?.focus();
  });

  let queued = false;
  function updateReading() {
    queued = false;
    let active = sections[0]?.id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= 155) active = section.id;
    }
    links.forEach(link => {
      if (link.hash === '#' + active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (article && progress) {
      const box = article.getBoundingClientRect();
      const amount = Math.max(0, Math.min(1, (110 - box.top) / Math.max(1, box.height - innerHeight + 110)));
      progress.style.transform = `scaleX(${amount})`;
    }
  }
  const queueReading = () => {
    if (!queued) { queued = true; requestAnimationFrame(updateReading); }
  };
  addEventListener('scroll', queueReading, { passive: true });
  addEventListener('resize', queueReading, { passive: true });
  updateReading();

  if (motion() && reader.querySelector('.legal-document-stamp')?.animate) {
    reader.querySelector('.legal-document-stamp').animate([
      { transform: 'translateY(12px) rotate(1deg)', opacity: .7 },
      { transform: 'translateY(0) rotate(0)', opacity: 1 },
    ], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
})();
