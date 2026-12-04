export function canRunHeavyMotion() {
  const { connection, deviceMemory, hardwareConcurrency } = navigator;
  return !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !matchMedia('(pointer: coarse) and (hover: none)').matches &&
    !connection?.saveData && !(deviceMemory && deviceMemory <= 4) &&
    !(hardwareConcurrency && hardwareConcurrency <= 4) &&
    !['paused', 'reduced'].includes(document.documentElement.dataset.motion);
}
