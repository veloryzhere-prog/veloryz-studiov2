import { keepTap } from './touch-gesture.js';

const root = document.documentElement;
const precise = matchMedia('(any-pointer: fine)');
const lowMotion = matchMedia('(prefers-reduced-motion: reduce)');
const interactive = 'a[href],button:not(:disabled),summary,label:has(input),[data-pointer-mode]';
const native = '.page-library,[data-native-pointer],input:not([type=range]),select,textarea,[contenteditable],iframe,canvas,[role=slider]';
const gestureControl = 'input,select,textarea,canvas,[contenteditable],[role=slider],[data-key],[data-pointer-mode="Rotate"],[data-pointer-mode="Scrub"]';
let hovered;
let cursor;
let cursorFrame = 0;
let pointerX = 0;
let pointerY = 0;

function guidePointer(x, y, target) {
  if (!cursor) {
    cursor = document.createElement('span');
    cursor.className = 'studio-pointer';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<svg width="31" height="34" viewBox="0 0 31 34"><path class="pointer-tip" d="M2 2 23 14l-9 2-5 10Z"/><path class="pointer-fold" d="m2 2 12 14-5 10Z"/><path class="pointer-spark" d="m23 21 5-2m-8 9 3 5"/></svg>';
  }
  const layer = target.closest('dialog[open]') || document.body;
  if (cursor.parentNode !== layer) layer.append(cursor);
  pointerX = x - 2;
  pointerY = y - 2;
  cursor.hidden = false;
  if (!cursorFrame) cursorFrame = requestAnimationFrame(() => {
    cursorFrame = 0;
    cursor.style.transform = `translate3d(${pointerX}px,${pointerY}px,0)`;
    root.dataset.studioPointer = '';
  });
}

function clear() {
  cancelAnimationFrame(cursorFrame);
  cursorFrame = 0;
  if (cursor) cursor.hidden = true;
  delete root.dataset.studioPointer;
  delete root.dataset.studioCursor;
  hovered?.removeAttribute('data-pointer-target');
  hovered = null;
}

function update(event) {
  if (event.pointerType !== 'mouse' || !event.target.closest) return;
  if (!precise.matches || root.dataset.motion === 'paused' || root.dataset.motion === 'reduced') { clear(); return; }
  if (event.target.closest(native)) { clear(); return; }
  const target = event.target.closest(interactive);
  if (target !== hovered) {
    hovered?.removeAttribute('data-pointer-target');
    hovered = target;
    if (hovered) hovered.dataset.pointerTarget = 'true';
  }
  const tone = event.target.closest('[data-cursor-tone]')?.dataset.cursorTone;
  root.dataset.studioCursor = target ? (tone === 'ink' ? 'mint' : 'rose') : (tone === 'ink' ? 'light' : 'indigo');
  guidePointer(event.clientX,event.clientY,event.target);
  cursor.dataset.mode = target?.dataset.pointerMode || '';
  if (!target) return;
  const rect = target.getBoundingClientRect();
  const percent = (point, edge, length) => `${Math.max(0, Math.min(100, (point - edge) / Math.max(1, length) * 100)).toFixed(1)}%`;
  target.style.setProperty('--pointer-light-x', percent(event.clientX, rect.left, rect.width));
  target.style.setProperty('--pointer-light-y', percent(event.clientY, rect.top, rect.height));
}

document.addEventListener('pointermove', update, { passive: true });
document.addEventListener('pointerout', event => { if (!event.relatedTarget) clear(); });
document.addEventListener('focusin', event => { if (!event.target.closest?.('dialog[open]') && cursor?.parentNode?.matches('dialog')) clear(); });
document.addEventListener('visibilitychange', () => { if(document.hidden) clear(); });
window.addEventListener('blur', clear);
precise.addEventListener('change', clear);

const presses = new Map();

function release(id) {
  const hit = presses.get(id);
  if (!hit) return;
  if (hit.target.dataset.pressId === String(id)) {
    delete hit.target.dataset.pressId;
    delete hit.target.dataset.touchPress;
  }
  if (!hit.touch) delete root.dataset.studioPress;
  presses.delete(id);
}
function startFeedback(event) {
  if (event.button !== 0 || !event.target.closest) return;
  if (event.isPrimary === false) {
    [...presses.keys()].forEach(release);
    return;
  }
  const target = event.target.closest(interactive);
  if (!target || target.matches('[aria-disabled=true]') || event.target.closest(gestureControl)) return;
  const touch = event.pointerType === 'touch' || event.pointerType === 'pen';
  if (!touch) update(event);
  presses.set(event.pointerId, { target, touch, x:event.clientX, y:event.clientY });
  target.dataset.pressId = String(event.pointerId);
  if (touch) {
    clear();
    target.dataset.touchPress = '';
  } else if (root.dataset.studioCursor) {
    root.dataset.studioPress = 'true';
  }
}

function playPressMark(event, target, touch) {
  if (lowMotion.matches || root.dataset.motion === 'paused') return;
  const mark = document.createElement('span');
  mark.className = 'atlas-touch touchx-mark';
  mark.dataset.input = touch ? 'touch' : 'mouse';
  mark.setAttribute('aria-hidden', 'true');
  mark.style.cssText = `left:${event.clientX}px;top:${event.clientY}px`;
  for (let index = 0; index < 4; index++) mark.append(document.createElement('i'));
  (target.closest('dialog[open]') || document.body).append(mark);
  mark.addEventListener('animationend', () => mark.remove(), { once:true });
  setTimeout(() => mark.remove(), 350);
}

document.addEventListener('pointerdown', startFeedback, { passive:true });
window.addEventListener('pointermove', event => {
  const hit = presses.get(event.pointerId);
  if (hit && !keepTap(hit,event,hit.touch ? undefined : 7)) release(event.pointerId);
}, { passive:true });
window.addEventListener('pointerup', event => {
  const hit = presses.get(event.pointerId);
  release(event.pointerId);
  if (!hit || !keepTap(hit,event,hit.touch ? undefined : 7) || !hit.target.isConnected) return;
  const at = document.elementFromPoint(event.clientX,event.clientY);
  if (at && hit.target.contains(at)) playPressMark(event,hit.target,hit.touch);
}, { passive:true });
for (const name of ['pointercancel','lostpointercapture']) {
  window.addEventListener(name, event=>release(event.pointerId), { passive:true });
}
window.addEventListener('blur', () => [...presses.keys()].forEach(release));
