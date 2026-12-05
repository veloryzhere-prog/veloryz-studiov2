document.addEventListener('DOMContentLoaded', () => {
  const motion = document.querySelector('.studio-motion-toggle');
  const headerActions = document.querySelector('.studio-header-actions');
  const menuBottom = document.querySelector('.studio-menu-bottom');
  const settings = document.querySelector('.studio-motion-prompt');
  if (motion && headerActions && menuBottom && settings) {
    const compact = matchMedia('(max-width: 900px)');
    const placeMotionControl = () => (compact.matches ? menuBottom : headerActions).prepend(motion);
    placeMotionControl();
    compact.addEventListener('change', placeMotionControl);
    settings.addEventListener('close', () => {
      if (motion.getClientRects().length) motion.focus();
    });
  }

  const form = document.querySelector('[data-v2-report]');
  if (form) {
    const review = document.getElementById('report-review');
    const copy = document.getElementById('report-copy');
    const email = document.getElementById('report-email');
    form.addEventListener('input', () => {
      review.hidden = true;
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const values = new FormData(form);
      const subject = 'VELORYZ issue · ' + values.get('route');
      const body = [
        'Page or feature: ' + values.get('route'), 'Browser and device: ' + values.get('device'),
        '', 'Steps to reproduce', values.get('steps'), '',
        'What happened', values.get('observed'), '', 'What you expected', values.get('expected'),
      ].join('\n');
      copy.textContent = body;
      email.href = 'mailto:' + form.dataset.v2Report + '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
      review.hidden = false;
      review.focus();
    });
  }
});
