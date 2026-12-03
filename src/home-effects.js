import { modelStage } from './model-stage.js';
import { mountField } from './home-field.js';

const mounted = new WeakSet();
function mountOnce(host, setup) {
  if (mounted.has(host)) return;
  setup();
  mounted.add(host);
}

window.VeloryzHomeEffects = {
  mark(host) {
    mountOnce(host, () => modelStage(host, { controlled: true, isHero: true }));
  },
  field(host, isHero = false) {
    mountOnce(host, () => mountField(host, host.querySelector('canvas'), isHero));
  },
};
