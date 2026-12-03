// Adapted from portfolio-itom/src/hooks/useInfiniteCamera.js (MIT).
// The door positions are VELORYZ's; the proximity envelope and easing follow ITom.
export function doorGlance(z, doors, intensity = .15) {
  let bestStrength = 0;
  let bestDirection = 0;
  for (const door of doors) {
    const distance = z - door.z;
    let strength = 0;
    if (distance > 8 && distance < 15) strength = (15 - distance) / 7;
    else if (distance <= 8 && distance > -2) strength = (distance + 2) / 10;
    const eased = strength * (2 - strength);
    if (eased > bestStrength) {
      bestStrength = eased;
      bestDirection = door.side;
    }
  }
  return bestDirection * bestStrength * intensity * 3.5;
}
