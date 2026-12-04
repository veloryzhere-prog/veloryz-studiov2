(() => {
  const root = document.body;
  const kind = [...root.classList].find(name => name !== 'demo' && !name.startsWith('layout-'));
  const demo = root.dataset.demoId;
  const dialog = document.querySelector('.demo-dialog');
  const panel = dialog.querySelector('[data-dialog-content]');
  const status = document.querySelector('[data-action-status]');
  const basket = new Map();
  let opener;
  const announce = message => { status.textContent = message; };

  function element(tag, content) {
    const node = document.createElement(tag);
    node.textContent = content;
    return node;
  }
  function action(label, callback) {
    const control = element('button', label);
    control.type = 'button';
    control.addEventListener('click', callback);
    return control;
  }
  function open(title, ...contents) {
    opener = document.activeElement;
    dialog.querySelector('h2').textContent = title;
    panel.replaceChildren(...contents);
    dialog.showModal();
  }

  function updateBasket() {
    document.querySelector('[data-basket]').textContent = 'Basket · ' +
      [...basket.values()].reduce((total, item) => total + item.count, 0);
  }
  function showBasket() {
    const list = document.createElement('ul');
    let total = 0;
    for (const [id, item] of basket) {
      const line = element('li', item.count + ' × ' + item.name + ' ');
      line.append(action('Remove one', () => {
        if (item.count === 1) basket.delete(id);
        else item.count -= 1;
        updateBasket();
        dialog.close();
        showBasket();
      }));
      list.append(line);
      total += item.price * item.count;
    }
    if (!total) open('Sample basket', element('p','Your basket is empty.'));
    else open('Sample basket', list, element('p','Subtotal ₹'+total.toLocaleString('en-IN')),
      action('Try checkout', () => {
        panel.replaceChildren(element('p','Sample order complete. No payment was taken.'));
        basket.clear();
        updateBasket();
      }));
  }

  const surface = document.querySelector('[data-motion-demo]');
  const motionToggle = document.querySelector('[data-toggle-motion]');
  function pauseMotion(paused) {
    surface.toggleAttribute('data-paused',paused);
    motionToggle.textContent = paused ? 'Play' : 'Pause';
    motionToggle.setAttribute('aria-pressed',String(paused));
  }
  if (surface) {
    const preference = new URLSearchParams(location.search).get('motion');
    pauseMotion(preference === 'reduced' || matchMedia('(prefers-reduced-motion: reduce)').matches);
    motionToggle.addEventListener('click', () => pauseMotion(!surface.hasAttribute('data-paused')));
    document.querySelector('[data-speed]').addEventListener('input', event => {
      const speed = Number(event.target.value);
      surface.querySelector('.motion-object').style.setProperty('--speed',2.4 / speed + 's');
      document.querySelector('[data-speed-label]').value = speed + '×';
    });
  }

  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  filterButtons.forEach((button, index) => button.addEventListener('click', () => {
    filterButtons.forEach(tab => tab.setAttribute('aria-pressed',String(tab === button)));
    if (surface) {
      surface.dataset.effect = button.dataset.filter.toLowerCase();
      return;
    }
    if (kind === 'dashboard') {
      document.querySelectorAll('[data-metric]').forEach(metric => {
        metric.textContent = Math.round(Number(metric.dataset.metric) * [1,3.7,10][index]).toLocaleString('en-IN');
      });
      document.querySelectorAll('[data-bar]').forEach((bar, i) =>
        bar.style.setProperty('--bar',(14 + (Number(bar.dataset.bar) + index * (22 + i * 3)) % 81) + '%'));
      return;
    }
    document.querySelectorAll('[data-group]').forEach(item => {
      item.hidden = index !== 0 && item.dataset.group !== button.dataset.filter;
    });
  }));

  const followUps = {
    learning:['Mark lesson complete','Lesson marked complete.'],
    jobs:['Save sample role','Role saved for this session.'],
    travel:['Try a stay enquiry','Sample stay enquiry complete. No reservation was made.'],
    property:['Try a viewing enquiry','Sample viewing request complete.'],
    community:['Register sample interest','Sample interest recorded.'],
    forms:['Try sample submission','Sample form complete. No information was sent.'],
  };
  document.querySelectorAll('[data-open]').forEach(control => control.addEventListener('click', () => {
    const {open:id,title,price} = control.dataset;
    if (kind === 'shop' || kind === 'grocery') {
      const item = basket.get(id) || {name:title,price:Number(price),count:0};
      item.count += 1;
      basket.set(id,item);
      updateBasket();
      announce(title + ' added to your sample basket.');
      return;
    }
    const description = control.closest('article').querySelector('.item-body p').textContent;
    const contents = [element('p',description)];
    if (kind === 'editorial') contents.push(element('p','The first draft is a way of looking. A visit, a conversation and a small observation can change the shape of the whole story. The aim is to leave the reader with one clear thing to notice on the next walk.'));
    if (kind === 'portfolio' || kind === 'collection') contents.push(element('p','The example pairs clear type with a small set of reusable sections. The visual system scales from an introduction to a deeper project or service page.'));
    const next = followUps[kind];
    if (next) contents.push(action(next[0], () => { dialog.close(); announce(title + ' · ' + next[1]); }));
    open(title,...contents);
  }));
  document.querySelector('[data-basket]')?.addEventListener('click',showBasket);
  document.querySelector('[data-close]').addEventListener('click',() => dialog.close());
  dialog.addEventListener('close',() => { if (opener?.isConnected) opener.focus(); });

  const containers = [...document.querySelectorAll('.lane ul')];
  document.querySelectorAll('[data-move]').forEach(control => control.addEventListener('click', () => {
    const task = control.closest('[data-task]');
    const target = containers[(containers.indexOf(task.parentNode) + 1) % containers.length];
    target.append(task);
    control.focus();
    announce(task.querySelector('strong').textContent + ' moved to ' + target.previousElementSibling.textContent + '.');
  }));
  document.querySelector('[data-track]')?.addEventListener('click', () => {
    const found = document.getElementById('tracking-id').value.trim().toUpperCase() === 'DEMO-101';
    document.querySelector('[data-tracking]').hidden = !found;
    document.querySelector('[data-track-message]').textContent = found ? 'DEMO-101 · delivered at 14:20' : 'Use the sample reference DEMO-101.';
  });

  if (parent !== window) {
    const signal = type => parent.postMessage({type,id:demo,ok:true},location.origin);
    window.addEventListener('message', event => {
      if (event.source !== parent || event.origin !== location.origin || event.data?.id !== demo) return;
      if (event.data.type !== 'veloryz:preview-command') return;
      if (event.data.command === 'report') signal('veloryz:preview-ready');
      if (event.data.command === 'top') window.scrollTo({top:0,behavior:'instant'});
    });
    signal('veloryz:preview-ready');
  }
})();
