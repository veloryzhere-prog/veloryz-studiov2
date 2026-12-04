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
    const destination = document.querySelector('.hero-art');
    if (motion && destination) {
      motion.classList.add('showcase-motion-control');
      motion.textContent = 'Motion settings';
      destination.append(motion);
    }
  });
})();
