const { JSDOM } = require('jsdom');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dist = path.resolve(__dirname, '../dist');
const ref = 'os-dashboards-and-saas-refine';
const dom = new JSDOM(fs.readFileSync(path.join(dist, 'create/index.html'), 'utf8'), {
  url: 'https://studio.example/create/?reference=' + ref,
  runScripts: 'outside-only',
});
const w = dom.window;
const form = w.document.querySelector('[data-project-brief]');
w.sessionStorage.setItem('veloryz.blueprint.contact.v5', 'old contact field');
w.localStorage.setItem('veloryz.creator.v4', 'old answers');
w.localStorage.setItem('veloryz-motion-preference', 'paused');
w.eval(fs.readFileSync(path.join(dist, 'trust-pages.js'), 'utf8'));
assert.equal(w.sessionStorage.getItem('veloryz.blueprint.contact.v5'), null);
assert.equal(w.localStorage.getItem('veloryz.creator.v4'), null);
assert.equal(w.localStorage.getItem('veloryz-motion-preference'), 'paused');
assert.equal(form.elements.reference.value, ref);
assert.equal(form.hidden, false);
assert.equal(form.checkValidity(), false);
form.elements.name.value = 'Studio alias';
form.elements.email.value = 'invalid';
for (const name of ['projectType', 'timeline', 'budget']) form.elements[name].selectedIndex = 1;
assert.equal(form.checkValidity(), false);
form.elements.email.value = 'brief@example.test';
assert.equal(form.checkValidity(), true);

const open = form.querySelector('[data-brief-open]');
const status = form.querySelector('[data-brief-status]');
function prepare(button) {
  const event = new w.SubmitEvent('submit', { bubbles: true, cancelable: true, submitter: button });
  form.dispatchEvent(event);
  assert(event.defaultPrevented);
  assert.match(status.textContent, /send it there/);
  return new URL(open.href);
}
const email = prepare(form.querySelector('button[type="submit"]'));
assert.equal(email.protocol, 'mailto:');
assert.equal(email.pathname, 'contact@veloryz.online');
assert.match(email.searchParams.get('body'), /brief@example\.test/);
assert(email.searchParams.get('body').includes(ref));
const whatsapp = prepare(form.querySelector('button[value="whatsapp"]'));
assert.equal(whatsapp.host, 'wa.me');
assert(whatsapp.searchParams.get('text').includes(ref));
assert.equal(w.localStorage.length, 1);
assert.equal(w.sessionStorage.length, 0);
form.elements.name.dispatchEvent(new w.Event('input', { bubbles: true }));
assert.equal(open.getAttribute('href'), null);
assert.equal(form.querySelector('[data-brief-actions]').hidden, true);
dom.window.close();
console.log('Project enquiry checks passed.');
