function mountWebsitePreview() {
  const panel = document.getElementById('showcase-preview');
  if (!panel) return;
  const video = panel.querySelector('[data-preview-src]');
  const toggle = panel.querySelector('[data-preview-toggle]');
  // The HTML interface lab replaces the old video on the V2 homepage.
  // Keep this legacy controller inert unless the entire video control exists.
  if (!(video instanceof HTMLVideoElement) || !toggle) return;
  const playIcon = toggle.querySelector('[data-preview-play]');
  const pauseIcon = toggle.querySelector('[data-preview-pause]');
  if (!playIcon || !pauseIcon) return;
  let userPaused = false;
  let userStarted = false;

  function syncButton() {
    const playing = !video.paused && !video.ended;
    toggle.setAttribute('aria-label', playing ? 'Pause website preview' : 'Play website preview');
    playIcon.toggleAttribute('hidden', playing);
    pauseIcon.toggleAttribute('hidden', !playing);
  }

  function reconcilePlayback() {
    const motionEnabled = window.StudioMotion?.enabled() ?? !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (panel.hidden || document.hidden || userPaused || (!motionEnabled && !userStarted)) {
      if (!video.paused) video.pause();
      return;
    }
    if (!video.hasAttribute('src')) video.src = video.dataset.previewSrc;
    if (video.paused) video.play().catch(syncButton);
  }

  toggle.addEventListener('click', () => {
    userPaused = !video.paused;
    if (!userPaused) {
      userStarted = true;
      if (video.error) video.load();
    }
    reconcilePlayback();
  });
  for (const event of ['play', 'pause', 'ended', 'error']) {
    video.addEventListener(event, syncButton);
  }
  document.addEventListener('veloryz:showcase-change', reconcilePlayback);
  document.addEventListener('visibilitychange', reconcilePlayback);
  window.addEventListener('pageshow', reconcilePlayback);
  toggle.hidden = false;
  reconcilePlayback();
}

(() => {
  const tabs = [...document.querySelectorAll('.hero-showcase-tabs [role="tab"]')];
  if (!tabs.length) return;
  const film = document.querySelector('.hero-film');
  function select(tab, focus = false) {
    tabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
    if (tab.id !== 'showcase-tab-motion' && film) {
      film.pause();
      film.muted = true;
    }
    document.dispatchEvent(new Event('veloryz:showcase-change'));
    if (focus) tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      select(tabs[next], true);
    });
  });
  document.addEventListener('DOMContentLoaded', () => {
    const motion = document.querySelector('.studio-motion-toggle');
    const destination = document.querySelector('.hero-editorial');
    if (motion && destination) {
      motion.classList.add('showcase-motion-control');
      motion.textContent = 'Motion settings';
      destination.append(motion);
    }
  });
  mountWebsitePreview();
})();
