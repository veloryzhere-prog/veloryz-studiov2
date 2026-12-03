// CSS-pixel radius used to distinguish a deliberate tap from a pan or drag.
export const TAP_TOLERANCE = 11;

export function keepTap(origin, point, radius = TAP_TOLERANCE) {
  const dx = origin.x - point.clientX;
  const dy = origin.y - point.clientY;
  return dx * dx + dy * dy <= radius * radius;
}
