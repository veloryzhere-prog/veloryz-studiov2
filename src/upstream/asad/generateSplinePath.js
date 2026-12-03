/* From Muhammad Asad, MIT. See bundle licenses. */
function generateSplinePath(cx, cy, radius, phase, numPoints = 14, wobble = 0.18) {
  if (radius <= 1) return '';
  const pts = [];
  const angleStep = (Math.PI * 2) / numPoints;

  for (let i = 0; i < numPoints; i++) {
    const angle = i * angleStep;
    const harmonic1 = Math.sin(angle * 3 + phase) * 0.55;
    const harmonic2 = Math.cos(angle * 5 - phase * 1.2) * 0.35;
    const harmonic3 = Math.sin(angle * 2 + phase * 0.7) * 0.25;
    const wobbleFactor = (harmonic1 + harmonic2 + harmonic3) * wobble;
    const r = Math.max(0, radius * (1 + wobbleFactor));

    pts.push({
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    });
  }

  if (pts.length < 3) return '';

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[(i - 1 + pts.length) % pts.length];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    const p3 = pts[(i + 2) % pts.length];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  d += ' Z';
  return d;
}


export { generateSplinePath };
