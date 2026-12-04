(() => {
  const names = ['saffron', 'paper', 'foundry'];
  const requested = new URLSearchParams(location.search).get('direction');
  let saved;
  try {
    if (names.includes(requested)) sessionStorage.setItem('veloryz-design-direction', requested);
    saved = sessionStorage.getItem('veloryz-design-direction');
  } catch {}
  document.documentElement.dataset.studioDirection = names.includes(requested)
    ? requested : names.includes(saved) ? saved : 'saffron';
  document.documentElement.toggleAttribute('data-design-review', names.includes(requested));
})();
