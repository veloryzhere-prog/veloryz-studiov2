(() => {
  const bar = document.querySelector('[data-legal-language]');
  if (!bar) return;
  const select = bar.querySelector('[data-legal-language-select]');
  const status = bar.querySelector('[data-legal-language-status]');
  const allowed = new Set(Array.from(select.options, o => o.value));
  bar.querySelector('[data-legal-translate]').addEventListener('click', () => {
    const lang = select.value;
    if (!allowed.has(lang)) return;
    if (lang === 'en') { status.textContent = 'You are reading the original English policy.'; return; }
    if (lang === 'request-kota') { location.href = 'mailto:help@veloryz.online?subject=Kota%20policy%20language%20assistance'; return; }
    if (!['https:','http:'].includes(location.protocol) || ['localhost','127.0.0.1'].includes(location.hostname)) {
      status.textContent = 'External translation requires a publicly accessible policy URL.'; return;
    }
    const source = new URL(location.href); source.search = ''; source.hash = '';
    const url = new URL('https://translate.google.com/translate');
    url.search = new URLSearchParams({sl:'en',tl:lang,u:source.href}).toString();
    window.open(url.href,'_blank','noopener,noreferrer');
    status.textContent = 'Opening an external machine translation. This original policy remains open.';
  });
})();
