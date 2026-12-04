(() => {
  const names = ['saffron', 'paper', 'foundry'];
  const requested = new URLSearchParams(location.search).get('direction');
  const reviewKey = 'veloryz-design-review-direction';
  let saved;
  try {
    if (names.includes(requested)) sessionStorage.setItem(reviewKey, requested);
    saved = sessionStorage.getItem(reviewKey);
  } catch {}
  document.documentElement.dataset.studioDirection = names.includes(requested)
    ? requested : names.includes(saved) ? saved : 'paper';
  document.documentElement.toggleAttribute('data-design-review', names.includes(requested));
})();
