for (const tour of document.querySelectorAll('[data-project-tour]')) {
  const stages = Array.from(tour.querySelectorAll('details'));
  const controls = tour.querySelector('.trust-tour-controls');
  const play = controls.querySelector('button');
  const progress = controls.querySelector('progress');
  const stageSeconds = progress.max / stages.length;
  let selected = 0;
  let elapsed = 0;
  let started = 0;
  let timer;

  function show(index) {
    selected = index;
    stages.forEach((stage, position) => { stage.open = position === selected; });
  }

  function pause() {
    clearInterval(timer);
    timer = undefined;
    play.textContent = elapsed >= progress.max ? 'Replay tour' : elapsed > 0 ? 'Resume tour' : 'Play tour';
  }

  function tick() {
    const time = Math.min(progress.max, (performance.now() - started) / 1000);
    const next = Math.min(stages.length - 1, Math.floor(time / stageSeconds));
    const focus = document.activeElement;
    if (next !== selected && focus?.closest('details') === stages[selected] && focus.tagName !== 'SUMMARY') {
      pause();
      return;
    }
    elapsed = time;
    progress.value = elapsed;
    if (next !== selected) show(next);
    if (elapsed >= progress.max) pause();
  }

  for (const [index, stage] of stages.entries()) {
    stage.querySelector('summary').addEventListener('click', () => {
      selected = index;
      elapsed = index * stageSeconds;
      progress.value = elapsed;
      pause();
    });
  }

  play.addEventListener('click', () => {
    if (timer !== undefined) {
      tick();
      pause();
      return;
    }
    if (elapsed >= progress.max) {
      elapsed = 0;
      progress.value = 0;
      show(0);
    }
    if (!stages[selected].open) show(selected);
    started = performance.now() - elapsed * 1000;
    timer = setInterval(tick, 100);
    play.textContent = 'Pause tour';
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timer !== undefined) {
      tick();
      pause();
    }
  });
  controls.hidden = false;
}
