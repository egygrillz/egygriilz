/* Laser-drawn areas: pure geometry shared by the canvas, the pricing inspector
   and the unit tests. A stroke bounds an area whenever its points enclose a
   non-degenerate polygon, implicitly closed end-to-start — an open drawing
   bounds its own area. No canvas, SVG, DOM or Path2D involved. */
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
  // Even-odd ray casting against the implicitly closed polygon.
  const contains = (pts, x, y) => {
    if (!Array.isArray(pts) || pts.length < 3) return false;
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = Number(pts[i]?.x) || 0,
        yi = Number(pts[i]?.y) || 0,
        xj = Number(pts[j]?.x) || 0,
        yj = Number(pts[j]?.y) || 0;
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  // Only strokes worth clipping to: enough points and a real polygon area.
  const bounds = (pts) =>
    Array.isArray(pts) && pts.length >= 3 && Math.abs(polygonArea(pts)) >= MIN_REGION_AREA;
  root.LaserArea = { polygonArea, contains, bounds, MIN_REGION_AREA };
})(globalThis);
