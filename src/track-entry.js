import { canRunHeavyMotion } from './motion-budget.js';

const host = document.querySelector('[data-track-host]');
const status = document.querySelector('#status');

function showPreview() {
  host.setAttribute('data-mobile-poster', '');
  document.querySelectorAll('[data-key], #reset').forEach(button => { button.disabled = true; });
  status.textContent = 'Static track preview. Interactive driving is available on supported desktop devices.';
}

if (canRunHeavyMotion()) {
  const drive = document.createElement('script');
  drive.src = new URL('drive.js?v=trust-v2', document.baseURI);
  drive.addEventListener('error', showPreview, { once: true });
  document.head.append(drive);
} else {
  showPreview();
}
