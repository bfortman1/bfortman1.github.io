// The Ampersand-Interactive mark: one continuous stroke on a 100 × 100 grid.
// Drawn by hand for this site; every piece of artwork builds on this path.
export const AMPERSAND_PATH =
  'M82 88 C70 76 52 58 41 45 C30 32 32 13 48 12 C63 11 66 29 52 39 C42 46 33 51 28 58 C20 70 26 89 46 89 C61 89 71 77 78 60';

export const AMPERSAND_STROKE = 9;

/** Evenly spaced points along the mark (arc-length parameterised). */
export function ampersandPoints(count) {
  const nums = AMPERSAND_PATH.match(/-?\d+(\.\d+)?/g).map(Number);
  let cx = nums[0];
  let cy = nums[1];
  const dense = [[cx, cy]];
  for (let i = 2; i + 5 < nums.length; i += 6) {
    const [x1, y1, x2, y2, x, y] = nums.slice(i, i + 6);
    for (let s = 1; s <= 60; s++) {
      const t = s / 60;
      const mt = 1 - t;
      dense.push([
        mt * mt * mt * cx + 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t * x,
        mt * mt * mt * cy + 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t * y,
      ]);
    }
    cx = x;
    cy = y;
  }
  const lengths = [0];
  for (let i = 1; i < dense.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  }
  const total = lengths[lengths.length - 1];
  const out = [];
  let j = 1;
  for (let k = 0; k < count; k++) {
    const target = (k / (count - 1)) * total;
    while (j < lengths.length - 1 && lengths[j] < target) j++;
    const seg = lengths[j] - lengths[j - 1] || 1;
    const t = (target - lengths[j - 1]) / seg;
    out.push([
      dense[j - 1][0] + (dense[j][0] - dense[j - 1][0]) * t,
      dense[j - 1][1] + (dense[j][1] - dense[j - 1][1]) * t,
    ]);
  }
  return out;
}

/** Smooth an open polyline into an SVG path using Catmull-Rom splines. */
export function smoothPath(points) {
  if (points.length < 2) return '';
  const f = (n) => n.toFixed(2);
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}
