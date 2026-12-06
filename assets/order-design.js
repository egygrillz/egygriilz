/* Drawing facts -> review form -> priced specification. Geometry and unfinished
   work never become calculator input. One charge per applicable FDI tooth. */
(function (root) {
  'use strict';
  const materials = {
    chrome: 'Cobalt Chrome',
    silver: 'Sterling Silver 925',
    gold: 'Gold',
    titanium: 'Titanium',
  };
  const hex = (v) => (/^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : null);
  const tier = (n) => (n < 1 ? 'None' : n === 1 ? 'Single colour' : n === 2 ? 'Multi-colour' : 'Master work');
  // A freehand laser stroke encloses its own area: for enamel purposes its path is
  // implicitly closed end-to-start, so an open drawing bounds that area too.
  // Degenerate (near-straight) strokes bound nothing.
  const MIN_REGION_AREA = 3;
  const polygonArea = (pts) => {
    let a = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      a += (p.x || 0) * (q.y || 0) - (q.x || 0) * (p.y || 0);
    }
    return a / 2;
  };
  const isClosedStroke = (s) => {
    const pts = s?.points;
    if (!Array.isArray(pts) || pts.length < 3) return false;
    return Math.abs(polygonArea(pts)) >= MIN_REGION_AREA;
  };
  const defaults = {
    karat: '18K',
    level: '1',
    plating: 'None',
    engraving: 'Small',
    accentType: 'CZ',
    setting: 'Flush',
    diamondType: 'Moissanite',
    coverage: 'Standard pavé',
    accentCustomPrice: '',
    fullCustomPrice: '',
  };
  function detailFor(layer, tooth) {
    return { ...defaults, ...layer.details?.[layer.mode === 'mix' || layer.recipe ? tooth : 'all'] };
  }
  const isBar = (level) => root.CalcEngine.levelKey(level) === '0.5';
  function inspect(state, layer) {
    const ink = state.ink || [];
    // Laser-drawn areas on this layer decide whether laser-scoped enamel is
    // actually visible, so they also decide whether its colours are billed.
    const closedLaserIds = new Set();
    let closedLaserAny = false;
    for (const s of ink) {
      if (!s || s.designId !== layer.id || s.effect !== 'laser' || !isClosedStroke(s)) continue;
      closedLaserAny = true;
      if (s.id) closedLaserIds.add(s.id);
    }
    const enamelIntact = (s) => {
      if (s.enamelScope !== 'laser') return true;
      const sources = s.laserSources || [];
      if (sources.length) return sources.some((id) => closedLaserIds.has(id));
      return closedLaserAny; // older laser-scoped fills without recorded sources
    };
    // What the tooth shows is what the studio bills: the last visible fill wins,
    // then every brush stroke that painted inside the laser shapes adds its own colour.
    const fillMarks = new Map(),
      brushColors = new Map();
    for (const s of ink) {
      if (!s || s.designId !== layer.id || s.effect !== 'enamel') continue;
      const ids = s.touchedTeeth?.length ? s.touchedTeeth.map(Number) : [Number(s.tooth)];
      if (s.brush === true || s.kind === 'enamel') {
        for (const id of ids) {
          const set = brushColors.get(id) || new Set();
          for (const c of s.colors || []) {
            const h = hex(c);
            if (h) set.add(h);
          }
          brushColors.set(id, set);
        }
      } else
        for (const id of ids) {
          if (!fillMarks.has(id)) fillMarks.set(id, []);
          fillMarks.get(id).push(s);
        }
    }
    const teeth = new Map(
      layer.teeth.map((t) => [
        Number(t),
        { colors: new Set(), laser: false, emboss: false, stones: [], ice: null },
      ]),
    );
    for (const s of ink) {
      if (s.designId !== layer.id) continue;
      for (const id of s.touchedTeeth?.length ? s.touchedTeeth : [s.tooth]) {
        const tooth = teeth.get(Number(id));
        if (!tooth) continue;
        if (s.effect === 'laser') tooth.laser = true;
        if (s.effect === 'emboss') tooth.emboss = true;
      }
    }
    for (const [id, tooth] of teeth) {
      const colors = new Set();
      const marks = fillMarks.get(id) || [];
      for (let i = marks.length - 1; i >= 0; i--) {
        const m = marks[i];
        if (!enamelIntact(m)) continue;
        for (const c of m.colors || []) {
          const h = hex(c);
          if (h) colors.add(h);
        }
        break; // only the last visible fill counts
      }
      if (closedLaserAny) for (const c of brushColors.get(id) || []) colors.add(c);
      tooth.colors = colors;
    }
    for (const g of state.gems || []) {
      const t = teeth.get(Number(g.tooth));
      if (!t || g.designId !== layer.id) continue;
      if (g.kind === 'iced' || (g.kind === 'pave' && isBar(detailFor(layer, g.tooth).level))) t.ice ||= g;
      else t.stones.push(g);
    }
    for (const i of state.icedTeeth || []) {
      const t = teeth.get(Number(i.tooth));
      if (t && i.designId === layer.id && i.count !== 0) t.ice ||= {};
    }
    return teeth;
  }
  function compile(layer, facts) {
    const groups = new Map();
    const designColors = new Set([...facts.values()].flatMap((f) => [...f.colors]));
    for (const [tooth, f] of facts) {
      const d = detailFor(layer, tooth);
      const colors = [...f.colors].sort();
      const material = materials[layer.materials[tooth]] || layer.materials[tooth] || materials.chrome;
      const spec = {
        material,
        karat: d.karat || '18K',
        level: d.level,
        plating: d.plating,
        enamel: tier(colors.length && layer.mode !== 'mix' ? designColors.size : colors.length),
        enamelColors: colors,
        engraving: f.laser ? d.engraving : 'None',
        productionEffect: f.emboss ? 'emboss' : f.laser ? 'laser' : 'standard',
        stoneMode: f.ice ? 'full' : 'none',
        ...(f.ice && {
          diamondType: d.diamondType,
          coverage: d.coverage,
          fullCustomPrice: d.fullCustomPrice,
          fullCut: f.ice.cut || 'round',
          fullSize: f.ice.sizeMm || '1',
        }),
        ...(f.stones.length && { setting: d.setting }),
      };
      const batches = new Map();
      for (const gem of f.stones) {
        const stone = {
          tooth,
          stoneType: d.accentType,
          customPrice: d.accentCustomPrice,
          cut: gem.cut || 'round',
          color: gem.color || 'clear',
          sizeMm: gem.sizeMm || '1',
        };
        const k = JSON.stringify(stone);
        if (!batches.has(k)) batches.set(k, { ...stone, count: 0 });
        batches.get(k).count++;
      }
      // A different hand-set batch is a different tooth detail, not a new design.
      const handSet = [...batches.values()].map(({ tooth, ...b }) => JSON.stringify(b)).sort();
      const key = JSON.stringify([spec, handSet]);
      if (!groups.has(key)) groups.set(key, { name: layer.name, ...spec, teeth: [], pricedStones: [] });
      const g = groups.get(key);
      g.teeth.push(tooth);
      g.pricedStones.push(...batches.values());
    }
    return [...groups.values()];
  }
  // Old local drafts/templates priced the canvas directly. Freeze that exact
  // breakdown once (including partial ice and preset accents), not every render.
  function migrateLegacy(state) {
    for (const g of state.groups) {
      if (Array.isArray(g.pricedStones)) continue;
      g.pricedStones = [];
      g.pricedIce = {};
      for (const gem of state.gems || []) {
        if (gem.designId !== g.layerId || !g.teeth.includes(Number(gem.tooth))) continue;
        const { tooth, stoneType, cut, color, sizeMm, customPrice } = gem;
        const spec = { tooth: Number(tooth), stoneType, cut, color, sizeMm, customPrice };
        if (gem.kind === 'iced') g.pricedIce[tooth] ||= spec;
        else g.pricedStones.push({ ...spec, count: 1 });
      }
      for (const i of state.icedTeeth || [])
        if (i.designId === g.layerId && g.teeth.includes(Number(i.tooth)) && i.count !== 0)
          g.pricedIce[i.tooth] ||= {};
    }
  }
  // A pre-recipe draft might have priced its Bars line by the stone. Never
  // change an issued snapshot; require review before issuing NEW terms for it.
  function oldBarCharges(state, layer, groups) {
    const gems = state.gems.filter((g) => g.designId === layer.id);
    return groups.some(
      (g) =>
        isBar(g.level) &&
        g.teeth.some((tooth) => {
          const on = gems.filter((s) => s.tooth === tooth);
          if (!on.some((s) => s.kind === 'pave')) return false;
          const oldCount = g.pricedStones
            .filter((s) => s.tooth === tooth)
            .reduce((n, s) => n + (s.count || 1), 0);
          return (
            !(g.pricedIce?.[tooth] || ['full', 'both'].includes(g.stoneMode)) ||
            oldCount > on.filter((s) => s.kind !== 'pave' && s.kind !== 'iced').length
          );
        }),
    );
  }
  // Compress identical per-tooth pricing facts, not image pixels, for change detection.
  const revision = (state, layer) => JSON.stringify(compile(layer, inspect(state, layer)));
  root.OrderDesign = {
    detailFor,
    isBar,
    inspect,
    compile,
    revision,
    defaults,
    tier,
    hex,
    migrateLegacy,
    oldBarCharges,
  };
})(globalThis);
