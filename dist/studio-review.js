(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canMove = () => !reduced.matches && !['paused', 'reduced'].includes(root.dataset.motion);
  const switcher = document.querySelector('[data-review-switch]');
  if (switcher && root.hasAttribute('data-design-review')) {
    switcher.hidden = false;
    for (const link of switcher.querySelectorAll('a')) {
      if (new URL(link.href).searchParams.get('direction') === root.dataset.studioDirection) {
        link.setAttribute('aria-current', 'true');
      }
    }
  }

  document.querySelectorAll('[data-project-tour]').forEach(tour => {
    const tabs = [...tour.querySelectorAll('[role=tab]')];
    const panels = [...tour.querySelectorAll('[role=tabpanel]')];
    const progress = tour.querySelector('[data-tour-progress]');
    const count = tour.querySelector('[data-tour-count]');
    const play = tour.querySelector('[data-tour-play]');
    const previous = tour.querySelector('[data-tour-prev]');
    const next = tour.querySelector('[data-tour-next]');
    const stepSeconds = progress.max / tabs.length;
    let selected = 0;
    let elapsed = 0;
    let timer = null;
    let started = 0;

    function select(index, animate = false) {
      selected = Math.max(0, Math.min(tabs.length - 1, index));
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === selected));
        tab.tabIndex = i === selected ? 0 : -1;
        panels[i].hidden = i !== selected;
      });
      if (animate && canMove()) {
        panels[selected].animate([{opacity:.55, transform:'translateY(8px)'},{opacity:1, transform:'none'}],
          {duration:280, easing:'cubic-bezier(.22,.8,.26,1)'});
      }
      count.textContent = (selected + 1) + ' of ' + tabs.length;
      previous.disabled = selected === 0;
      next.disabled = selected === tabs.length - 1;
    }

    function stop() {
      clearInterval(timer);
      timer = null;
      play.textContent = elapsed >= progress.max ? 'Replay tour' : elapsed > 0 ? 'Resume tour' : 'Play tour';
    }

    function seek(index) {
      stop();
      select(index, true);
      elapsed = selected * stepSeconds;
      progress.value = elapsed;
      play.textContent = selected ? 'Play from here' : 'Play tour';
    }

    function advance() {
      elapsed = Math.min(progress.max, (performance.now() - started) / 1000);
      progress.value = elapsed;
      const step = Math.min(tabs.length - 1, Math.floor(elapsed / stepSeconds));
      if (step !== selected) {
        // Leave a visitor's focused staging link or selection in place until they choose to continue.
        if (panels[selected].contains(document.activeElement) || tabs.includes(document.activeElement)) {
          stop();
          seek(selected);
          return;
        }
        select(step, true);
      }
      if (elapsed >= progress.max) stop();
    }

    play.addEventListener('click', () => {
      if (timer !== null) { advance(); stop(); return; }
      if (elapsed >= progress.max) seek(0);
      started = performance.now() - elapsed * 1000;
      timer = setInterval(advance, 120);
      play.textContent = 'Pause tour';
    });
    previous.addEventListener('click', () => seek(selected - 1));
    next.addEventListener('click', () => seek(selected + 1));
    tabs.forEach((tab, i) => tab.addEventListener('click', () => seek(i)));
    tour.querySelector('[role=tablist]').addEventListener('keydown', event => {
      const position = tabs.indexOf(event.target);
      if (position < 0) return;
      const destinations = {ArrowRight:(position+1)%tabs.length, ArrowLeft:(position+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1};
      if (!Object.hasOwn(destinations,event.key)) return;
      event.preventDefault();
      const index = destinations[event.key];
      seek(index);
      tabs[index].focus();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && timer !== null) { advance(); stop(); } });
    select(0);
  });

  const scarf = document.querySelector('[data-hero-scarf]');
  if (!scarf) return;
  const stage = scarf.querySelector('[data-scarf-stage]');
  const video = scarf.querySelector('video');
  const play = scarf.querySelector('[data-hero-play]');
  const rotate = scarf.querySelector('[data-hero-rotate]');
  const surface = scarf.querySelector('[data-scarf-orbit]');
  const angleLabel = scarf.querySelector('[data-hero-angle]');
  const angle = angleLabel.querySelector('input');
  let visible = true;
  let autoplay = !navigator.connection?.saveData;
  let manualPlay = false;
  let orbit = false;
  let drag;
  let pitch = .22;
  let frame = 0;
  const strips = 43;
  const across = 8;

  // The Hub's cloth twist is projected onto a two-axis orbit. Only draw on interaction.
  function draw() {
    frame = 0;
    if (!orbit) return;
    const ctx = surface.getContext('2d');
    if (!ctx) return;
    const bounds = stage.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio || 1, 1.65);
    surface.width = Math.max(1,Math.round(bounds.width * scale));
    surface.height = Math.max(1,Math.round(bounds.height * scale));
    const width = surface.width;
    const height = surface.height;
    const yaw = Number(angle.value) * Math.PI / 180;
    const size = Math.min(width * .21, height * .38);
    const rows = [];
    for (let row = 0; row <= strips; row++) {
      const t = row / strips;
      const twist = t * 8.6 + .8;
      const foldWidth = .38 * (1 - .45 * Math.pow(Math.max(0, t - .7) / .3, 2));
      const points = [];
      for (let cell = 0; cell <= across; cell++) {
        const offset = (cell / across - .5) * 2 * foldWidth;
        const x = (t - .5) * 3.85;
        const y = .32 * Math.sin(t * 7.5 - .8) + Math.cos(twist) * offset;
        const z = .39 * Math.sin(t * 5.7) + Math.sin(twist) * offset + .09 * Math.sin(cell * .85 + t * 10);
        const sx = x * Math.cos(yaw) + z * Math.sin(yaw);
        const rz = -x * Math.sin(yaw) + z * Math.cos(yaw);
        const sy = y * Math.cos(pitch) - rz * Math.sin(pitch);
        const dz = y * Math.sin(pitch) + rz * Math.cos(pitch);
        const depth = 5 / (5 - dz);
        points.push([width / 2 + sx * size * depth, height / 2 - sy * size * depth, dz]);
      }
      rows.push(points);
    }
    const tiles = [];
    for (let row = 0; row < strips; row++) {
      for (let cell = 0; cell < across; cell++) {
        const poly = [rows[row][cell], rows[row + 1][cell], rows[row + 1][cell + 1], rows[row][cell + 1]];
        const [a,b,c] = poly;
        const face = (b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);
        const light = Math.abs(Math.cos(row / strips * 8.6 + yaw + .8));
        const stripe = cell === 1 || cell === across - 2;
        const base = stripe ? [236,163,75] : face > 0 ? [200,70,34] : [165,45,38];
        tiles.push({poly, z:poly.reduce((sum,p) => sum + p[2],0) / poly.length, color:
          'rgb(' + base.map(component => Math.round(component * (.68 + .32 * light))).join(',') + ')'});
      }
    }
    tiles.sort((a,b) => a.z-b.z);
    for (const {poly,color} of tiles) {
      ctx.fillStyle = ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(poly[0][0],poly[0][1]);
      for (const p of poly.slice(1)) ctx.lineTo(p[0],p[1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = '#e8a66a';
    ctx.lineWidth = Math.max(1,scale);
    const end = rows[strips];
    for (let i = 0; i <= across; i++) {
      const [x,y] = end[i];
      const [px,py] = rows[strips-2][i];
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(x-px)*1.4-(i-across/2)*.85,y+(y-py)*1.4+5*scale);ctx.stroke();
    }
  }

  function queueOrbit() {
    if (orbit && !frame) frame = requestAnimationFrame(draw);
  }

  function loadFilm() {
    if (video.getAttribute('src')) return;
    const compact = matchMedia('(max-width:700px)').matches;
    const supportsMp4 = video.canPlayType('video/mp4; codecs="avc1.64001f"');
    video.src = !compact && supportsMp4 ? video.dataset.scarfMp4 : video.dataset.scarfWebm;
  }

  function syncFilm() {
    if (orbit || !visible || document.hidden || (!manualPlay && (!autoplay || !canMove()))) {
      video.pause();
      return;
    }
    loadFilm();
    video.play().catch(() => {
      play.textContent = 'Play film';
      if (!manualPlay) autoplay = false;
    });
  }

  function setOrbit(next) {
    orbit = next;
    stage.toggleAttribute('data-orbit-active', orbit);
    surface.hidden = angleLabel.hidden = !orbit;
    rotate.setAttribute('aria-pressed', String(orbit));
    rotate.textContent = orbit ? 'Show film' : 'Rotate scarf';
    if (orbit) queueOrbit();
    syncFilm();
  }

  video.addEventListener('playing', () => {
    stage.dataset.scarfPlaying = 'true';
    play.textContent = 'Pause film';
  });
  video.addEventListener('pause', () => { play.textContent = 'Play film'; });
  video.addEventListener('error', () => {
    delete stage.dataset.scarfPlaying;
    if (video.src.endsWith('.mp4')) { video.src = video.dataset.scarfWebm; syncFilm(); }
    else play.textContent = 'Retry film';
  });
  play.addEventListener('click', () => {
    if (!video.paused && !orbit) { manualPlay = autoplay = false; syncFilm(); return; }
    manualPlay = true;
    if (video.error) video.removeAttribute('src');
    setOrbit(false);
  });
  rotate.addEventListener('click', () => setOrbit(!orbit));
  angle.addEventListener('input', queueOrbit);
  surface.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    surface.setPointerCapture(event.pointerId);
    drag = {x:event.clientX, y:event.clientY, yaw:Number(angle.value), pitch};
  });
  surface.addEventListener('pointermove', event => {
    if (!drag) return;
    angle.value = ((drag.yaw + (event.clientX - drag.x) * .7 + 540) % 360) - 180;
    pitch = Math.max(-.65,Math.min(.95,drag.pitch + (event.clientY - drag.y) / 160));
    queueOrbit();
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(event => surface.addEventListener(event, () => { drag = null; }));
  new ResizeObserver(queueOrbit).observe(stage);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncFilm(); }, {threshold:.12}).observe(stage);
  reduced.addEventListener('change', () => { manualPlay = false; syncFilm(); });
  document.addEventListener('visibilitychange', syncFilm);
  syncFilm();
})();
