const preference = matchMedia('(prefers-reduced-motion: reduce)');
let stage;

document.addEventListener('veloryz:creator-render', () => {
  const root = document.querySelector('.v4-root');
  const next = root?.dataset.v2Stage;
  if (!next || next === stage) return;
  stage = next;
  if (preference.matches || !window.Motion?.animate) return;
  const heading = root.querySelector('h1');
  const body = root.querySelector('.v4-question-inner,.v2-create-overview,.v4-success');
  if (heading) window.Motion.animate(heading, { y: [10,0], opacity: [.7,1] }, { duration:.39, ease:[.2,.7,.25,1] });
  if (body) window.Motion.animate(body, { opacity: [.84,1] }, { duration:.42, ease:'easeOut' });
});
