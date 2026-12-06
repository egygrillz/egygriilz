/* Laser-drawn areas: pure geometry shared by the canvas, the pricing inspector
   and the unit tests. A stroke bounds an area whenever its points enclose a
   non-degenerate polygon, implicitly closed end-to-start — an open drawing
   bounds its own area. No canvas, SVG, DOM or Path2D involved.

   contains() uses the nonzero winding rule, matching the canvas's default
   clip/fill rule for Path2D, so a tap always lands inside the same region the
   canvas will paint. Points are expected to be the flattened smooth curve
   (see flattenSmooth), which is exactly what the canvas renders and clips to. */
(function (root) {
  'use strict';
  const MIN_REGION_AREA = 3;
  const polygonArea = (pts) => {
    let a = 0;
    for (let i = 0, n = pts.length; i < n; i++) {
      const p = pts[i],
        q = pts[(i + 1) % n];
      a += (Number(p?.x) || 0) * (Number(q?.y) || 0) - (Number(q?.x) || 0) * (Number(p?.y) || 0);
    }
    return a / 2;
  };
  // Nonzero winding rule: inside iff winding number != 0 (same as canvas nonzero).
  const isLeft = (xi, yi, xj, yj, x, y) => (xj - xi) * (y - yi) - (x - xi) * (yj - yi);
  const contains = (pts, x, y) => {
    if (!Array.isArray(pts) || pts.length < 3) return false;
    let winding = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = Number(pts[i]?.x) || 0,
        yi = Number(pts[i]?.y) || 0,
        xj = Number(pts[j]?.x) || 0,
        yj = Number(pts[j]?.y) || 0;
      if (yi <= y) {
        if (yj > y && isLeft(xi, yi, xj, yj, x, y) > 0) winding++;
      } else if (yj <= y && isLeft(xi, yi, xj, yj, x, y) < 0) winding--;
    }
    return winding !== 0;
  };
  // Only strokes worth clipping to: enough points and a real polygon area.
  const bounds = (pts) =>
    Array.isArray(pts) && pts.length >= 3 && Math.abs(polygonArea(pts)) >= MIN_REGION_AREA;
  // Flatten the exact quadratic-Bézier sequence that smoothD() renders, so the
  // hit-tested polygon is the same curve the user sees: dense brush strokes
  // sample cheaper, smooth arcs stay accurate.
  const flattenSmooth = (pts, samples = 5) => {
    if (!Array.isArray(pts) || !pts.length) return [];
    if (pts.length < 3) return pts.map((p) => ({ x: Number(p?.x) || 0, y: Number(p?.y) || 0 }));
    const out = [{ x: Number(pts[0]?.x) || 0, y: Number(pts[0]?.y) || 0 }];
    let cx = out[0].x,
      cy = out[0].y;
    for (let i = 1; i < pts.length - 1; i++) {
      const px = Number(pts[i]?.x) || 0,
        py = Number(pts[i]?.y) || 0,
        mx = px + ((Number(pts[i + 1]?.x) || 0) - px) / 2,
        my = py + ((Number(pts[i + 1]?.y) || 0) - py) / 2;
      for (let s = 1; s <= samples; s++) {
        const t = s / samples,
          mt = 1 - t;
        out.push({
          x: mt * mt * cx + 2 * mt * t * px + t * t * mx,
          y: mt * mt * cy + 2 * mt * t * py + t * t * my,
        });
      }
      cx = mx;
      cy = my;
    }
    const last = pts[pts.length - 1];
    out.push({ x: Number(last?.x) || 0, y: Number(last?.y) || 0 });
    return out;
  };
  root.LaserArea = { polygonArea, contains, bounds, flattenSmooth, MIN_REGION_AREA };
})(globalThis);
