'use strict';

const SCENE_EL = {
  moon: { name: 'Місяць / сонце', props: [['x', 'Позиція X', 'range', 0, 100, 1, 78], ['y', 'Висота', 'range', 0, 70, 1, 16], ['size', 'Розмір', 'range', 20, 260, 2, 70], ['color', 'Колір', 'color', '#f4eccb'], ['glow', 'Сяйво', 'range', 0, 1, 0.05, 0.55], ['craters', 'Кратери', 'check', true]] },
  clouds: { name: 'Хмари', props: [['density', 'Кількість', 'range', 1, 14, 1, 5], ['y', 'Висота', 'range', 0, 60, 1, 18], ['speed', 'Швидкість', 'range', 0, 4, 0.1, 1], ['color', 'Колір', 'color', '#ffffff'], ['opacity', 'Прозорість', 'range', 0.05, 1, 0.05, 0.3]] },
  mountains: { name: 'Гори', props: [['height', 'Висота', 'range', 10, 90, 1, 50], ['layers', 'Шари', 'range', 1, 3, 1, 2], ['color', 'Колір', 'color', '#26323f'], ['snow', 'Сніг на вершинах', 'check', false], ['seed', 'Форма', 'range', 1, 50, 1, 7]] },
  castle: { name: 'Замок', props: [['x', 'Позиція X', 'range', 0, 100, 1, 64], ['y', 'Підйом', 'range', 0, 50, 1, 12], ['size', 'Розмір', 'range', 30, 220, 2, 100], ['color', 'Колір', 'color', '#15141f'], ['windows', 'Світло у вікнах', 'color', '#ffd27a']] },
  hills: { name: 'Пагорби / земля', props: [['height', 'Висота', 'range', 3, 50, 1, 14], ['color', 'Колір', 'color', '#18291d'], ['seed', 'Форма', 'range', 1, 50, 1, 3]] },
  trees: { name: 'Дерева', props: [['kind', 'Вид', 'select', [['pine', 'Ялини'], ['round', 'Листяні'], ['sakura', 'Сакура'], ['dead', 'Голі / болотні'], ['palm', 'Пальми']], 'pine'], ['density', 'Кількість', 'range', 0, 70, 1, 26], ['size', 'Розмір', 'range', 30, 220, 2, 110], ['y', 'Глибина', 'range', 0, 30, 1, 10], ['color', 'Колір', 'color', '#10241a'], ['sway', 'Гойдання', 'range', 0, 4, 0.1, 1], ['seed', 'Розстановка', 'range', 1, 50, 1, 11]] },
  sea: { name: 'Море', props: [['height', 'Висота', 'range', 4, 45, 1, 18], ['color', 'Колір', 'color', '#123247'], ['speed', 'Хвилі', 'range', 0, 4, 0.1, 1], ['shine', 'Відблиск місяця', 'check', true]] },
  lighthouse: { name: 'Маяк', props: [['x', 'Позиція X', 'range', 0, 100, 1, 80], ['y', 'Підйом', 'range', 0, 50, 1, 3], ['size', 'Розмір', 'range', 40, 220, 2, 100], ['color', 'Вежа', 'color', '#e8e0cf'], ['stripe', 'Смуги', 'color', '#a8382c'], ['beam', 'Промінь', 'range', 0, 1, 0.05, 0.75], ['speed', 'Швидкість променя', 'range', 0.2, 4, 0.1, 1]] },
  campfire: { name: 'Багаття', props: [['x', 'Позиція X', 'range', 0, 100, 1, 50], ['y', 'Підйом', 'range', 0, 40, 1, 5], ['size', 'Розмір', 'range', 30, 220, 2, 90], ['fire', 'Полум’я (частинки)', 'range', 0, 120, 1, 45], ['glow', 'Відсвіт', 'range', 0, 1, 0.05, 0.7]] },
  fireplace: { name: 'Камін', props: [['x', 'Позиція X', 'range', 0, 100, 1, 50], ['size', 'Розмір', 'range', 40, 200, 2, 110], ['color', 'Камінь', 'color', '#4b3b33'], ['fire', 'Полум’я (частинки)', 'range', 0, 140, 1, 60], ['glow', 'Відсвіт', 'range', 0, 1, 0.05, 0.75]] }
};
const SCENE_ORDER = ['moon', 'clouds', 'mountains', 'castle', 'hills', 'sea', 'lighthouse', 'trees', 'campfire', 'fireplace'];

const PARTICLE_TYPES = [['stars', 'Зорі'], ['shoot', 'Падаючі зорі'], ['fireflies', 'Світлячки'], ['motes', 'Пилинки / іскорки'], ['leaves', 'Листя'], ['petals', 'Пелюстки'],
  ['snow', 'Сніг'], ['rain', 'Дощ'], ['embers', 'Жарини'], ['sparks', 'Іскри'], ['smoke', 'Дим / туман'], ['bubbles', 'Бульбашки'], ['sand', 'Піщана буря'], ['notes', 'Ноти'], ['runes', 'Руни']];
const OVERLAYS = [['aurora', 'Північне сяйво'], ['beam', 'Промінь маяка (екран)'], ['mist', 'Туман'], ['heat', 'Жар знизу'], ['candle', 'Свічки / віньєтка'], ['waves', 'Відблиски води']];

const SCENE_PRESETS = {
  forest: { name: 'Ліс уночі', el: { moon: {}, mountains: { color: '#1d3530', height: 42 }, hills: { color: '#10221a' }, trees: { density: 30 } },
    particles: [{ type: 'fireflies', n: 38, color: '#d9ff7a' }, { type: 'leaves', n: 10, color: '#6f8f3a' }], overlays: ['mist'] },
  lighthouse: { name: 'Маяк біля моря', el: { moon: { x: 24, y: 14, size: 56 }, clouds: { density: 4, opacity: 0.22, color: '#cfd8e3' }, sea: {}, lighthouse: {} },
    particles: [{ type: 'stars', n: 110, color: '#ffffff' }], overlays: ['mist'] },
  campfire: { name: 'Багаття під зорями', el: { moon: { x: 82, size: 44, glow: 0.35 }, mountains: { color: '#151d2b', height: 34, layers: 1 }, hills: { color: '#0d1510', height: 12 }, trees: { density: 18, y: 6 }, campfire: {} },
    particles: [{ type: 'stars', n: 140, color: '#fff7e0' }, { type: 'fireflies', n: 14, color: '#ffd27a' }], overlays: [] },
  fireplace: { name: 'Камін у таверні', el: { fireplace: {} }, particles: [{ type: 'motes', n: 26, color: '#ffcc88' }], overlays: ['candle'] },
  stars: { name: 'Зоряна ніч', el: { mountains: { color: '#0b1020', height: 28, layers: 2 }, hills: { color: '#080b14', height: 8 } },
    particles: [{ type: 'stars', n: 230, color: '#ffffff' }, { type: 'shoot', n: 3, color: '#cfe3ff' }], overlays: ['aurora'] },
  volcano: { name: 'Вулкан', el: { mountains: { color: '#2a0f0b', height: 72, layers: 2, seed: 19 }, hills: { color: '#160807', height: 10 } },
    particles: [{ type: 'embers', n: 70, color: '#ff7a1a' }, { type: 'smoke', n: 8, color: '#3a2a2a' }, { type: 'sparks', n: 10, color: '#ffb347' }], overlays: ['heat'] },
  winter: { name: 'Зимовий ліс', el: { moon: { color: '#eef4ff' }, mountains: { color: '#8ea4ba', height: 52, snow: true }, hills: { color: '#dce7f1', height: 12 }, trees: { color: '#1d3944', density: 26 } },
    particles: [{ type: 'snow', n: 150, color: '#ffffff' }], overlays: [] },
  sakura: { name: 'Сакура', el: { moon: { x: 22, y: 18, size: 120, color: '#ffd5de', glow: 0.7, craters: false }, mountains: { color: '#7d5f80', height: 40 }, hills: { color: '#5b4460' }, trees: { kind: 'sakura', color: '#f0a3c2', density: 12, size: 130 } },
    particles: [{ type: 'petals', n: 45, colors: ['#ffc0d9', '#ffe3ef', '#f7a1c4'] }], overlays: [] },
  castle: { name: 'Замок на пагорбі', el: { moon: { x: 30, size: 110, y: 18 }, clouds: { density: 6, opacity: 0.2, color: '#b9b4d8' }, hills: { color: '#16151f', height: 16 }, castle: {} },
    particles: [{ type: 'stars', n: 90, color: '#ffffff' }], overlays: ['mist'] },
  sea: { name: 'Відкрите море', el: { moon: { color: '#ffe7b0', y: 26, size: 90, craters: false, glow: 0.8 }, clouds: { density: 5, opacity: 0.35 }, sea: { height: 30, color: '#0f3a55' } },
    particles: [{ type: 'motes', n: 20, color: '#bfe8ff' }], overlays: ['waves'] },
  desert: { name: 'Пустеля', el: { moon: { color: '#fff1c1', size: 120, y: 20, glow: 0.85, craters: false }, mountains: { color: '#8a5a33', height: 28, layers: 1, seed: 31 }, hills: { color: '#b9874a', height: 20, seed: 9 }, trees: { kind: 'palm', density: 3, color: '#3a2a18', size: 120 } },
    particles: [{ type: 'sand', n: 60, color: '#e8c58c' }], overlays: [] },
  swamp: { name: 'Болото', el: { moon: { color: '#d8e6b0', size: 60 }, hills: { color: '#16231a', height: 10 }, trees: { kind: 'dead', color: '#1b281a', density: 16 } },
    particles: [{ type: 'fireflies', n: 30, color: '#b8ff7a' }, { type: 'smoke', n: 6, color: '#4a5a3a' }], overlays: ['mist'] },
  empty: { name: 'Без силуетів', el: {}, particles: [], overlays: [] }
};
const THEME_SCENE = { forest: ['forest', 0.95], ocean: ['sea', 0.7], volcano: ['volcano', 0.95], lighthouse: ['lighthouse', 1], frost: ['winter', 0.8], desert: ['desert', 0.55],
  astral: ['stars', 0.9], swamp: ['swamp', 0.95], tavern: ['fireplace', 1], castle: ['castle', 1], sakura: ['sakura', 0.6], underdark: ['empty', 1], parchment: ['empty', 1] };

const Scene = (() => {
  const H = 900; let W = 1600; let svg = null; let cfg = null; let fires = [];
  const mul = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const attr = s => String(s).replace(/[^#a-zA-Z0-9.,() %-]/g, '');

  function defaults(id) { const o = { on: false }; SCENE_EL[id].props.forEach(p => { o[p[0]] = p[2] === 'select' ? p[4] : p[2] === 'color' ? p[3] : p[2] === 'check' ? p[3] : p[6]; }); return o; }
  function fromPreset(key) {
    const pr = SCENE_PRESETS[key] || SCENE_PRESETS.empty; const elements = {};
    SCENE_ORDER.forEach(id => { elements[id] = { ...defaults(id), ...(pr.el[id] || {}), on: !!pr.el[id] }; });
    return { custom: true, preset: key, elements, particles: clone(pr.particles), overlays: [...pr.overlays], speed: 1, density: 1, opacity: 1, sheetAlpha: 72, boxAlpha: 93 };
  }
  const hex = (v, d) => (/^#[0-9a-f]{3,8}$/i.test(String(v ?? '')) ? v : d);
  const between = (v, lo, hi, d) => (v !== null && v !== '' && Number.isFinite(Number(v)) ? Math.max(lo, Math.min(hi, Number(v))) : d);
  function clean(s) {
    const out = { custom: !!s.custom, preset: Object.hasOwn(SCENE_PRESETS, s.preset) ? s.preset : 'empty' };
    [['speed', 0.05, 5], ['density', 0, 5], ['opacity', 0, 1], ['sheetAlpha', 0, 100], ['boxAlpha', 0, 100]].forEach(([k, lo, hi]) => { const v = between(s[k], lo, hi, null); if (v !== null) out[k] = v; });
    if (s.elements && typeof s.elements === 'object') {
      out.elements = {};
      SCENE_ORDER.forEach(id => {
        const e = s.elements[id]; if (!e || typeof e !== 'object') return;
        const o = { on: !!e.on }; const d = defaults(id);
        SCENE_EL[id].props.forEach(p => {
          const v = e[p[0]]; if (v === undefined) return;
          o[p[0]] = p[2] === 'range' ? between(v, p[3], p[4], d[p[0]]) : p[2] === 'color' ? hex(v, d[p[0]]) : p[2] === 'check' ? !!v : p[3].some(x => x[0] === v) ? v : d[p[0]];
        });
        out.elements[id] = o;
      });
    }
    if (Array.isArray(s.particles)) out.particles = s.particles.filter(p => p && PARTICLE_TYPES.some(t => t[0] === p.type)).slice(0, 12).map(p => {
      const o = { type: p.type, n: between(p.n, 0, 600, 20) };
      if (Array.isArray(p.colors)) o.colors = p.colors.map(c => hex(c, '#ffffff')).slice(0, 12);
      if (p.color !== undefined) o.color = hex(p.color, '#ffffff');
      if (p.rain) o.rain = true; if (p.rise) o.rise = true;
      return o;
    });
    if (Array.isArray(s.overlays)) out.overlays = s.overlays.filter(v => OVERLAYS.some(t => t[0] === v));
    return out;
  }
  function normalizeScene(s) {
    const base = fromPreset(s?.preset || 'empty');
    if (!s) return { ...base, custom: false };
    const out = { ...base, ...s, elements: {} };
    SCENE_ORDER.forEach(id => { out.elements[id] = { ...defaults(id), ...(s.elements?.[id] || {}) }; });
    out.particles = Array.isArray(s.particles) ? s.particles : base.particles;
    out.overlays = Array.isArray(s.overlays) ? s.overlays : base.overlays;
    return out;
  }

  const R = {
    moon(p) {
      const cx = p.x / 100 * W, cy = p.y / 100 * H, r = p.size / 2;
      let s = `<defs><radialGradient id="scMoonG"><stop offset="0" stop-color="${attr(p.color)}" stop-opacity="${0.55 * p.glow}"/><stop offset="1" stop-color="${attr(p.color)}" stop-opacity="0"/></radialGradient></defs>`;
      s += `<circle cx="${cx}" cy="${cy}" r="${r * 4}" fill="url(#scMoonG)" class="sc-pulse"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${attr(p.color)}"/>`;
      if (p.craters) { const rn = mul(5); for (let i = 0; i < 5; i++) s += `<circle cx="${cx + (rn() - 0.5) * r * 1.1}" cy="${cy + (rn() - 0.5) * r * 1.1}" r="${r * (0.08 + rn() * 0.14)}" fill="#000" opacity=".07"/>`; }
      return s;
    },
    clouds(p) {
      const rn = mul(21); let s = '';
      for (let i = 0; i < p.density; i++) {
        const y = p.y / 100 * H + (rn() - 0.5) * 140; const sc = 0.6 + rn() * 1.1; const dur = (80 + rn() * 90) / Math.max(0.05, p.speed);
        const blobs = Array.from({ length: 4 }, (_, k) => `<ellipse cx="${k * 55 * sc}" cy="${(k % 2 ? -18 : 0) * sc}" rx="${(60 + rn() * 40) * sc}" ry="${(22 + rn() * 16) * sc}"/>`).join('');
        s += `<g class="sc-cloud" style="animation-duration:${dur.toFixed(1)}s;animation-delay:-${(rn() * dur).toFixed(1)}s;--sc-w:${W + 500}px" fill="${attr(p.color)}" opacity="${p.opacity}"><g transform="translate(-250 ${y.toFixed(0)})">${blobs}</g></g>`;
      }
      return s;
    },
    mountains(p) {
      let s = ''; const L = Math.round(p.layers);
      for (let l = 0; l < L; l++) {
        const rn = mul(p.seed * 97 + l * 13); const back = L - 1 - l; const hmax = p.height / 100 * H * (1 - back * 0.18);
        const base = H - (back * 30); let d = `M0 ${H} L0 ${base - hmax * 0.4}`; let x = 0;
        while (x < W) { const step = 60 + rn() * 140; x = Math.min(W, x + step); const y = base - hmax * (0.35 + rn() * 0.65); d += ` L${x.toFixed(0)} ${y.toFixed(0)}`; }
        d += ` L${W} ${H} Z`;
        const op = L === 1 ? 1 : 0.45 + 0.55 * (l / (L - 1));
        s += `<path d="${d}" fill="${attr(p.color)}" opacity="${op.toFixed(2)}"/>`;
        if (p.snow) {
          const pts = d.match(/L\d+ \d+/g).map(m => m.slice(1).split(' ').map(Number)).filter(([, y]) => y < base - hmax * 0.8);
          pts.forEach(([px, py]) => { s += `<path d="M${px - 22} ${py + 26} L${px} ${py} L${px + 22} ${py + 26} L${px + 8} ${py + 20} L${px} ${py + 28} L${px - 9} ${py + 19} Z" fill="#f4f8ff" opacity="${(op * 0.9).toFixed(2)}"/>`; });
        }
      }
      return s;
    },
    hills(p) {
      const rn = mul(p.seed * 31); const hh = p.height / 100 * H; let d = `M0 ${H} L0 ${H - hh * (0.6 + rn() * 0.4)}`; let x = 0;
      while (x < W) { const step = 250 + rn() * 300; const cx = x + step / 2; x = Math.min(W + 50, x + step); d += ` Q${cx.toFixed(0)} ${(H - hh * (0.7 + rn() * 0.6)).toFixed(0)} ${x.toFixed(0)} ${(H - hh * (0.5 + rn() * 0.5)).toFixed(0)}`; }
      return `<path d="${d} L${W + 50} ${H} Z" fill="${attr(p.color)}"/>`;
    },
    castle(p) {
      const k = p.size / 100; const bx = p.x / 100 * W; const by = H - p.y / 100 * H; const c = attr(p.color); const wc = attr(p.windows);
      const tower = (x, w, hgt) => { let t = `<rect x="${x}" y="${-hgt}" width="${w}" height="${hgt}"/>`; for (let i = 0; i < w; i += 12) t += `<rect x="${x + i}" y="${-hgt - 10}" width="7" height="10"/>`; return t; };
      let g = tower(-120, 50, 190) + tower(70, 50, 190) + tower(-25, 50, 260) + `<rect x="-75" y="-140" width="150" height="140"/>` + `<path d="M-25 -260 L0 -310 L25 -260 Z"/><path d="M-120 -200 L-95 -240 L-70 -200 Z"/><path d="M70 -200 L95 -240 L120 -200 Z"/>`;
      for (let i = -60; i <= 50; i += 22) g += `<rect x="${i}" y="-152" width="12" height="12"/>`;
      g += `<path d="M-14 0 V-36 a14 14 0 0 1 28 0 V0 Z" fill="#000" opacity=".5"/>`;
      const win = [[-105, -150], [85, -150], [-10, -220], [-10, -180], [-50, -100], [40, -100]].map(([x, y], i) => `<rect class="sc-win" style="animation-delay:-${i * 1.3}s" x="${x}" y="${y}" width="9" height="14" rx="4" fill="${wc}"/>`).join('');
      return `<g transform="translate(${bx} ${by}) scale(${k})" fill="${c}">${g}${win}</g>`;
    },
    trees(p) {
      const rn = mul(p.seed * 7 + 3); const n = Math.round(p.density * W / 1600); const trees = [];
      for (let i = 0; i < n; i++) trees.push({ x: rn() * W, d: rn(), s: 0.55 + rn() * 0.6, r: rn() });
      trees.sort((a, b) => a.d - b.d);
      return trees.map(t => {
        const sz = p.size * t.s * (0.75 + t.d * 0.35); const y = H - (1 - t.d) * p.y / 100 * H; const op = (0.55 + t.d * 0.45).toFixed(2); const c = attr(p.color);
        const sw = p.sway > 0 ? `class="sc-tree" style="transform-origin:${t.x.toFixed(0)}px ${y.toFixed(0)}px;animation-duration:${(4 + t.r * 4).toFixed(1)}s;animation-delay:-${(t.r * 6).toFixed(1)}s;--sw:${(p.sway * (0.6 + t.r * 0.8)).toFixed(2)}deg"` : '';
        let body = '';
        const x = t.x, w = sz * 0.42;
        if (p.kind === 'pine') {
          body = `<rect x="${x - sz * 0.04}" y="${y - sz * 0.18}" width="${sz * 0.08}" height="${sz * 0.18}"/>`;
          for (let k = 0; k < 3; k++) { const top = y - sz * (0.45 + k * 0.27); const bw = w * (1 - k * 0.24); body += `<path d="M${x - bw} ${top + sz * 0.36} L${x} ${top} L${x + bw} ${top + sz * 0.36} Z"/>`; }
        } else if (p.kind === 'round' || p.kind === 'sakura') {
          body = `<path d="M${x - sz * 0.05} ${y} L${x - sz * 0.03} ${y - sz * 0.5} L${x + sz * 0.03} ${y - sz * 0.5} L${x + sz * 0.05} ${y} Z" fill="${p.kind === 'sakura' ? '#3b2630' : c}"/>`;
          const blobs = [[0, -0.62, 0.3], [-0.22, -0.52, 0.22], [0.22, -0.52, 0.22], [-0.12, -0.78, 0.2], [0.14, -0.8, 0.19]];
          body += blobs.map(([bx, by, br]) => `<circle cx="${x + bx * sz}" cy="${y + by * sz}" r="${br * sz}"/>`).join('');
        } else if (p.kind === 'palm') {
          body = `<path d="M${x} ${y} Q${x + sz * 0.12} ${y - sz * 0.5} ${x + sz * 0.05} ${y - sz * 0.95}" stroke="${c}" stroke-width="${sz * 0.06}" fill="none"/>`;
          const tx = x + sz * 0.05, ty = y - sz * 0.95;
          body += [-150, -110, -60, -20, 20].map(a => { const rad = a * Math.PI / 180; const ex = tx + Math.cos(rad) * sz * 0.45, ey = ty + Math.sin(rad) * sz * 0.45 + sz * 0.15; return `<path d="M${tx} ${ty} Q${(tx + ex) / 2} ${ty + Math.sin(rad) * sz * 0.3 - sz * 0.08} ${ex} ${ey}" stroke="${c}" stroke-width="${sz * 0.05}" fill="none" stroke-linecap="round"/>`; }).join('');
        } else {
          body = `<g stroke="${c}" stroke-linecap="round" fill="none"><path d="M${x} ${y} L${x} ${y - sz * 0.7}" stroke-width="${sz * 0.07}"/><path d="M${x} ${y - sz * 0.35} L${x - sz * 0.25} ${y - sz * 0.6}" stroke-width="${sz * 0.04}"/><path d="M${x} ${y - sz * 0.5} L${x + sz * 0.22} ${y - sz * 0.72}" stroke-width="${sz * 0.035}"/><path d="M${x - sz * 0.15} ${y - sz * 0.5} L${x - sz * 0.2} ${y - sz * 0.75}" stroke-width="${sz * 0.025}"/></g>`;
        }
        return `<g fill="${c}" opacity="${op}" ${sw}>${body}</g>`;
      }).join('');
    },
    sea(p, all) {
      const hh = p.height / 100 * H; const top = H - hh; const c = attr(p.color); let s = '';
      for (let i = 0; i < 3; i++) {
        const y = top + i * hh * 0.28; const amp = 6 + i * 3; const len = 160 + i * 40; let d = `M0 ${y}`;
        for (let x = 0; x < W * 2 + len; x += len) d += ` q${len / 4} ${-amp} ${len / 2} 0 t${len / 2} 0`;
        d += ` V${H} H0 Z`;
        const dur = p.speed > 0 ? (14 + i * 6) / p.speed : 0;
        s += `<g class="${dur ? 'sc-wave' : ''}" style="animation-duration:${dur.toFixed(1)}s;--wl:${len * 2}px"><path d="${d}" fill="${c}" opacity="${(0.55 + i * 0.22).toFixed(2)}"/></g>`;
      }
      const m = all.moon;
      if (p.shine && m && m.on) { const mx = m.x / 100 * W; s += `<g class="sc-shine" fill="${attr(m.color)}">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${mx - (40 - i * 6)}" y="${top + 8 + i * hh * 0.13}" width="${80 - i * 12}" height="2.5" rx="1.2" opacity="${0.5 - i * 0.06}" style="animation-delay:-${i * 0.7}s"/>`).join('')}</g>`; }
      return s;
    },
    lighthouse(p, all) {
      const k = p.size / 100; const bx = p.x / 100 * W; const seaTop = all.sea?.on ? H - all.sea.height / 100 * H : H; const by = Math.min(H, seaTop + 30) - p.y / 100 * H;
      const lampY = -300; const lx = bx, ly = by + lampY * k;
      let tower = `<path d="M-90 30 L-70 -10 L70 -10 L95 30 Z" fill="#1b1f27"/><path d="M-34 0 L-22 -250 L22 -250 L34 0 Z" fill="${attr(p.color)}"/>`;
      [[-30, -40], [-27, -110], [-24, -180]].forEach(([x, y]) => { tower += `<path d="M${x} ${y} L${-x} ${y} L${-x - 1.5} ${y + 34} L${x + 1.5} ${y + 34} Z" fill="${attr(p.stripe)}"/>`; });
      tower += `<rect x="-32" y="-262" width="64" height="12" fill="#2a2f38"/><rect x="-18" y="-300" width="36" height="38" fill="#fff6c8" class="sc-lamp"/><path d="M-26 -300 L0 -330 L26 -300 Z" fill="${attr(p.stripe)}"/><rect x="-14" y="-90" width="10" height="16" rx="5" fill="#ffd27a" opacity=".85"/>`;
      const dur = 9 / Math.max(0.1, p.speed);
      let beam = '';
      if (p.beam > 0) {
        beam = `<defs><linearGradient id="scBeamG" x1="0" x2="1"><stop offset="0" stop-color="#fff6c8" stop-opacity="${0.75 * p.beam}"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></linearGradient>
          <radialGradient id="scLampG"><stop offset="0" stop-color="#fff6c8" stop-opacity="${0.9 * p.beam}"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient></defs>
          <g class="sc-beam" style="transform-origin:${lx}px ${ly}px;animation-duration:${dur.toFixed(1)}s"><path d="M${lx} ${ly - 6 * k} L${lx + 1500 * k} ${ly - 150 * k} L${lx + 1500 * k} ${ly + 130 * k} L${lx} ${ly + 6 * k} Z" fill="url(#scBeamG)"/></g>
          <circle class="sc-flare" style="animation-duration:${dur.toFixed(1)}s" cx="${lx}" cy="${ly}" r="${80 * k}" fill="url(#scLampG)"/>`;
      }
      return `${beam}<g transform="translate(${bx} ${by}) scale(${k})">${tower}</g>`;
    },
    campfire(p) {
      const k = p.size / 100; const bx = p.x / 100 * W; const by = H - p.y / 100 * H;
      fires.push({ vx: bx, vy: by - 22 * k, k, n: p.fire });
      const glow = `<defs><radialGradient id="scFireG"><stop offset="0" stop-color="#ffb347" stop-opacity="${0.55 * p.glow}"/><stop offset=".5" stop-color="#ff6a1a" stop-opacity="${0.16 * p.glow}"/><stop offset="1" stop-color="#ff6a1a" stop-opacity="0"/></radialGradient></defs>
        <ellipse class="sc-glow" cx="${bx}" cy="${by - 30 * k}" rx="${320 * k}" ry="${200 * k}" fill="url(#scFireG)"/>`;
      const logs = `<rect x="-55" y="-14" width="110" height="16" rx="8" fill="#3b2416" transform="rotate(14)"/><rect x="-55" y="-14" width="110" height="16" rx="8" fill="#4a2d1a" transform="rotate(-14)"/>`
        + [-62, -40, -15, 12, 38, 60].map((x, i) => `<ellipse cx="${x}" cy="${4 + (i % 2) * 3}" rx="13" ry="9" fill="#2b2a2e"/>`).join('');
      const flame = (sx, h2, col, d) => `<path class="sc-flame" style="animation-delay:-${d}s" d="M${sx - 18} -8 Q${sx - 22} ${-h2 * 0.5} ${sx} ${-h2} Q${sx + 22} ${-h2 * 0.5} ${sx + 18} -8 Z" fill="${col}"/>`;
      const fl = flame(-14, 70, '#ff6a1a', 0.3) + flame(14, 80, '#ff6a1a', 0.9) + flame(0, 105, '#ff8c2a', 0.5) + flame(0, 70, '#ffd25a', 0.1) + flame(0, 40, '#fff1b0', 0.7);
      return `${glow}<g transform="translate(${bx} ${by}) scale(${k})">${logs}<g class="sc-flames">${fl}</g></g>`;
    },
    fireplace(p) {
      const k = p.size / 100; const bx = p.x / 100 * W; const by = H; const c = attr(p.color);
      fires.push({ vx: bx, vy: by - 40 * k, k: k * 1.2, n: p.fire });
      const glow = `<defs><radialGradient id="scHearthG"><stop offset="0" stop-color="#ffb347" stop-opacity="${0.6 * p.glow}"/><stop offset=".55" stop-color="#ff6a1a" stop-opacity="${0.15 * p.glow}"/><stop offset="1" stop-color="#ff6a1a" stop-opacity="0"/></radialGradient></defs>
        <ellipse class="sc-glow" cx="${bx}" cy="${by - 120 * k}" rx="${620 * k}" ry="${420 * k}" fill="url(#scHearthG)"/>`;
      let stones = '';
      const rn = mul(77);
      for (let y = -10; y > -330; y -= 34) for (let x = -230 + (Math.abs(y / 34) % 2) * 30; x < 230; x += 62) { if (x > -150 && x < 150 && y > -230) continue; stones += `<rect x="${x}" y="${y - 30}" width="58" height="30" rx="5" fill="${c}" opacity="${(0.75 + rn() * 0.25).toFixed(2)}"/>`; }
      const arch = `<path d="M-150 0 V-160 Q-150 -240 0 -240 Q150 -240 150 -160 V0 Z" fill="#120a07"/><rect x="-260" y="-380" width="520" height="40" rx="6" fill="#3a271c"/><rect x="-240" y="-345" width="480" height="14" fill="#2a1b13"/>`;
      const flame = (sx, h2, col, d) => `<path class="sc-flame" style="animation-delay:-${d}s" d="M${sx - 26} -24 Q${sx - 30} ${-24 - h2 * 0.5} ${sx} ${-24 - h2} Q${sx + 30} ${-24 - h2 * 0.5} ${sx + 26} -24 Z" fill="${col}"/>`;
      const fl = flame(-50, 90, '#ff6a1a', 0.2) + flame(50, 95, '#ff6a1a', 0.8) + flame(-20, 125, '#ff8c2a', 0.5) + flame(22, 115, '#ff8c2a', 1.1) + flame(0, 80, '#ffd25a', 0.3) + flame(0, 45, '#fff1b0', 0.9);
      const logs = `<rect x="-90" y="-26" width="180" height="22" rx="11" fill="#3b2416"/><rect x="-70" y="-40" width="140" height="18" rx="9" fill="#4a2d1a" transform="rotate(-6)"/>`;
      return `${glow}<g transform="translate(${bx} ${by}) scale(${k})">${stones}${arch}<g class="sc-flames">${fl}</g>${logs}</g>`;
    }
  };

  function toScreen(vx, vy) { const sc = window.innerHeight / H; return { x: vx * sc, y: vy * sc, s: sc }; }

  function render() {
    if (!svg || !cfg) return;
    W = Math.max(320, Math.round(H * window.innerWidth / Math.max(1, window.innerHeight)));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    fires = [];
    const els = cfg.elements; let out = '';
    SCENE_ORDER.forEach(id => { const p = els[id]; if (p && p.on && R[id]) out += `<g class="sc-el sc-${id}">${R[id](p, els)}</g>`; });
    svg.innerHTML = out;
    svg.style.opacity = cfg.opacity ?? 1;
  }

  return {
    init() {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.id = 'scene'; svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('preserveAspectRatio', 'xMinYMax slice');
      document.getElementById('bgCustom').after(svg);
      let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { render(); }, 160); });
    },
    apply(sceneCfg) { cfg = sceneCfg; render(); return this.fireLayers(); },
    fireLayers() { return fires.filter(f => f.n > 0).map((f, i) => ({ type: 'fire', n: Math.round(f.n), anchor: () => { const g = fires[i] || f; const p = toScreen(g.vx, g.vy); return { x: p.x, y: p.y, s: p.s * g.k }; }, key: 'fire' + i })); },
    fromPreset, normalizeScene, clean, defaults,
    signature: c => JSON.stringify(c)
  };
})();
