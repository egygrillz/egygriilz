import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/laser-area.js';
import '../assets/calc-engine.js';
import '../assets/order-design.js';
import '../assets/order-file.js';

const D = globalThis.OrderDesign;
const layer = () => ({
  id: 'A',
  name: 'Ribbon work',
  mode: 'single',
  teeth: [21],
  materials: { 21: 'chrome' },
  details: {},
});
const fresh = () => ({ groups: [], services: [], ink: [], gems: [], icedTeeth: [] });
const circle = (id, cx, cy, r, extra = {}) => ({
  id,
  designId: 'A',
  tooth: 21,
  effect: 'laser',
  laserStyle: 'engrave',
  width: 2,
  ...extra,
  points: Array.from({ length: 17 }, (_, i) => {
    const a = (2 * Math.PI * i) / 16;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  }),
});
const openStroke = (id, extra = {}) => ({
  id,
  designId: 'A',
  tooth: 21,
  effect: 'laser',
  laserStyle: 'engrave',
  width: 2,
  points: [{ x: 0, y: 0 }, { x: 10, y: 8 }, { x: 22, y: 1 }],
  ...extra,
});
const straightStroke = (id, extra = {}) => ({
  id,
  designId: 'A',
  tooth: 21,
  effect: 'laser',
  laserStyle: 'engrave',
  width: 2,
  points: [{ x: 0, y: 50 }, { x: 10, y: 50 }, { x: 20, y: 50 }, { x: 30, y: 50 }],
  ...extra,
});
const fill = (extra) => ({
  id: 'F' + Math.random().toString(36).slice(2),
  designId: 'A',
  tooth: 21,
  effect: 'enamel',
  colors: ['#ff4400'],
  createdAt: 2,
  ...extra,
});
const colorsOf = (s, l) => [...D.inspect(s, l).get(21).colors].sort();

test('whole-tooth enamel behaves as before: last tap wins, priced by its palette', () => {
  const l = layer();
  const s = fresh();
  s.ink = [fill({ colors: ['#ff4400'] }), fill({ colors: ['#00aa44', '#0044dd'], createdAt: 3 })];
  assert.deepEqual(colorsOf(s, l), ['#0044dd', '#00aa44']);
});

test('laser-scoped tap fill counts only while its own boundary survives', () => {
  const l = layer();
  const s = fresh();
  s.ink = [
    circle('L1', 40, 100, 8),
    fill({ enamelScope: 'laser', laserSources: ['L1'], colors: ['#ff4400', '#00aa44'] }),
  ];
  assert.deepEqual(colorsOf(s, l), ['#00aa44', '#ff4400']);
  // Boundary undone: the fill leaves with it, even though the mark remains in ink.
  s.ink = s.ink.filter((m) => m.id !== 'L1');
  assert.deepEqual(colorsOf(s, l), []);
});

test('a surviving laser area elsewhere does not rescue a fill bound to another area', () => {
  const l = layer();
  const s = fresh();
  s.ink = [
    circle('L1', 30, 100, 6),
    circle('L2', 60, 100, 6),
    fill({ enamelScope: 'laser', laserSources: ['L1'], colors: ['#ff4400'] }),
  ];
  s.ink = s.ink.filter((m) => m.id !== 'L1'); // L2 remains a laser area on the same tooth
  assert.deepEqual(colorsOf(s, l), []);
});

test('laser brush strokes price as a union of painted colours while a laser area exists', () => {
  const l = layer();
  const s = fresh();
  s.ink = [
    circle('L1', 40, 100, 8),
    fill({ brush: true, kind: 'enamel', enamelScope: 'laser', colors: ['#ff4400'], createdAt: 3 }),
    fill({ brush: true, kind: 'enamel', enamelScope: 'laser', colors: ['#00aa44'], createdAt: 4 }),
  ];
  assert.deepEqual(colorsOf(s, l), ['#00aa44', '#ff4400']);
  // No laser area left on the layer: the strokes render nothing and bill nothing.
  s.ink = s.ink.filter((m) => m.id !== 'L1');
  assert.deepEqual(colorsOf(s, l), []);
});

test('an open laser stroke bounds its own area: the enamel scope applies without closing the line', () => {
  const l = layer();
  const s = fresh();
  s.ink = [
    openStroke('L1'),
    fill({ brush: true, kind: 'enamel', enamelScope: 'laser', colors: ['#ff4400'] }),
  ];
  assert.deepEqual(colorsOf(s, l), ['#ff4400']);
});

test('a perfectly straight laser stroke bounds no area, so nothing is billed', () => {
  const l = layer();
  const s = fresh();
  s.ink = [
    straightStroke('L1'),
    fill({ brush: true, kind: 'enamel', enamelScope: 'laser', colors: ['#ff4400'] }),
  ];
  assert.deepEqual(colorsOf(s, l), []);
});

test('the last visible fill wins; an unusable laser fill falls back to the whole-tooth fill below it', () => {
  const l = layer();
  const s = fresh();
  s.ink = [
    fill({ colors: ['#ff4400'], createdAt: 1 }),
    circle('L1', 40, 100, 8),
    fill({ enamelScope: 'laser', laserSources: ['L1'], colors: ['#00aa44'], createdAt: 3 }),
  ];
  assert.deepEqual(colorsOf(s, l), ['#00aa44']);
  s.ink = s.ink.filter((m) => m.id !== 'L1');
  assert.deepEqual(colorsOf(s, l), ['#ff4400']);
});

test('compiled group carries the laser-scoped enamel colours and tier for the order file', () => {
  const l = layer();
  const s = fresh();
  s.ink = [
    circle('L1', 40, 100, 8),
    fill({ enamelScope: 'laser', laserSources: ['L1'], colors: ['#ff4400', '#00aa44'] }),
  ];
  const groups = D.compile(l, D.inspect(s, l));
  assert.equal(groups.length, 1);
  assert.equal(groups[0].enamel, 'Multi-colour');
  assert.deepEqual(groups[0].enamelColors, ['#00aa44', '#ff4400']);
});

test('order file round-trips the enamel marks byte-identically', () => {
  const s = fresh();
  s.orderNo = 'EGZ-TEST-1';
  s.designLayers = [layer()];
  s.activeDesignId = 'A';
  s.ink = [
    circle('L1', 40, 100, 8, { createdAt: 1 }),
    fill({ brush: true, kind: 'enamel', enamelScope: 'laser', colors: ['#ff4400'], createdAt: 3 }),
    fill({ enamelScope: 'laser', laserSources: ['L1'], colors: ['#ff4400'], createdAt: 4 }),
  ];
  const back = globalThis.OrderFile.unpack(globalThis.OrderFile.pack(s));
  assert.deepEqual(
    back.ink.map((m) => [m.id, m.effect, m.enamelScope || '', m.laserSources || [], m.colors]),
    s.ink.map((m) => [m.id, m.effect, m.enamelScope || '', m.laserSources || [], m.colors]),
  );
  assert.equal(back.ink[0].points.length, 17);
});

test('a fill bound to an open (implicitly closed) laser stroke leaves with that stroke', () => {
  const l = layer();
  const s = fresh();
  s.ink = [
    openStroke('L1'),
    fill({ enamelScope: 'laser', laserSources: ['L1'], colors: ['#ff4400', '#00aa44'], createdAt: 3 }),
  ];
  assert.deepEqual(colorsOf(s, l), ['#00aa44', '#ff4400']);
  s.ink = s.ink.filter((m) => m.id !== 'L1');
  assert.deepEqual(colorsOf(s, l), []);
});

test('LaserArea: ray casting finds points inside open and closed laser areas', () => {
  const A = globalThis.LaserArea;
  const arc = [{ x: 0, y: 100 }, { x: 20, y: 70 }, { x: 40, y: 60 }, { x: 60, y: 70 }, { x: 80, y: 100 }];
  assert.equal(A.bounds(arc), true);
  assert.equal(A.contains(arc, 40, 85), true); // inside the implied circular segment
  assert.equal(A.contains(arc, 40, 40), false); // above the arc
  assert.equal(A.contains(arc, 5, 95), true);
  assert.equal(A.bounds([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 20, y: 0 }]), false); // straight line
});

test('LaserArea: nonzero winding matches canvas — a doubly-wound area still counts as inside', () => {
  const A = globalThis.LaserArea;
  // Trace the same square twice: two windings. Even-odd would see "outside", canvas nonzero sees "inside".
  const double = [
    { x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 },
    { x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 },
  ];
  assert.equal(A.contains(double, 5, 5), true);
  // A clockwise loop wound against a single counter-clockwise one cancels out.
  const cancelled = [
    { x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 },
    { x: 0, y: 0 }, { x: 0, y: 10 }, { x: 10, y: 10 }, { x: 10, y: 0 },
  ];
  assert.equal(A.contains(cancelled, 5, 5), false);
});

test('LaserArea: flattenSmooth keeps the same inside/outside answer as the raw curve', () => {
  const A = globalThis.LaserArea;
  const arc = [
    { x: 0, y: 100 }, { x: 20, y: 70 }, { x: 40, y: 60 }, { x: 60, y: 70 }, { x: 80, y: 100 },
  ];
  const flat = A.flattenSmooth(arc, 5);
  assert.ok(flat.length > arc.length);
  assert.equal(A.contains(flat, 40, 85), true);
  assert.equal(A.contains(flat, 40, 40), false);
  assert.equal(A.bounds(flat), true);
});

test('LaserArea: ribbonContains covers the painted stroke width, not just the centreline', () => {
  const A = globalThis.LaserArea;
  const line = [{ x: 0, y: 100 }, { x: 50, y: 100 }, { x: 100, y: 100 }];
  assert.equal(A.ribbonContains(line, 10, 50, 104, 0), true); // within half width
  assert.equal(A.ribbonContains(line, 10, 50, 106, 0), false); // beyond the ribbon
  assert.equal(A.ribbonContains(line, 10, 50, 106.4, 1.5), true); // slop covers finger jitter
  assert.equal(A.ribbonContains(line, 2, 50, 104, 0), false); // thin cut stays a cut
  assert.equal(A.ribbonContains([], 10, 0, 0), false);
});

test('LaserArea: decimate keeps endpoints and caps the segment count', () => {
  const A = globalThis.LaserArea;
  const pts = Array.from({ length: 500 }, (_, i) => ({ x: i * 0.3, y: Math.sin(i / 9) * 20 + 100 }));
  const thin = A.decimate(pts, 120);
  assert.equal(thin.length, 120);
  assert.deepEqual(thin[0], pts[0]);
  assert.deepEqual(thin[thin.length - 1], pts[pts.length - 1]);
  assert.equal(A.decimate(pts.slice(0, 10), 120).length, 10); // short strokes untouched
});
