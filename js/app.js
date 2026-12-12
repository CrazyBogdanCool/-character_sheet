'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
const fmtMod = n => (n >= 0 ? '+' : '') + n;
const modOf = score => Math.floor((num(score, 10) - 10) / 2);
const round1 = n => Math.round(n * 10) / 10;
const today = () => new Date().toISOString().slice(0, 10);
const clone = o => (typeof structuredClone === 'function' ? structuredClone(o) : JSON.parse(JSON.stringify(o)));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const FIELD_SIZING = !!(window.CSS && CSS.supports && CSS.supports('field-sizing', 'content'));
const ICONS = {
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  cup: '<path d="M5 9h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5v3M11.5 3.5v3"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.4-2-.4-1.1.3-2 1.5-2H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10.5" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
  export: '<path d="M12 15V3M7 8l5-5 5 5M5 13v7h14v-7"/>',
  dice: '<path d="M12 2.5l8.5 5v9l-8.5 5-8.5-5v-9z"/><path d="M12 7.5l4.5 7.5h-9zM3.5 7.5l4 7.5M20.5 7.5l-4 7.5M12 2.5v5M7.5 15l4.5 6.5 4.5-6.5"/>',
  sword: '<path d="M20 4l-9.5 9.5M20 4h-4.5M20 4v4.5M7 12l5 5M5.5 18.5l3-3M4 16l4 4"/>',
  bag: '<path d="M6 8h12l-1 12H7z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  spark: '<path d="M12 3l2 6.5 6.5 2.5-6.5 2-2 7-2-7-6.5-2 6.5-2.5z"/>',
  book: '<path d="M6 4h11a2 2 0 0 1 2 2v13H8a2 2 0 0 1-2-2z"/><path d="M6 17a2 2 0 0 0 2 2M10 8h6M10 11h6M10 14h4"/>',
  hourglass: '<path d="M7 3h10M7 21h10M8 3c0 6 8 6 8 9s-8 3-8 9M16 3c0 6-8 6-8 9s8 3 8 9"/>',
  pen: '<path d="M4 20l4-1L19 8l-3-3L5 16z"/><path d="M14 7l3 3"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'
};
function ico(name) { return `<svg class="ico-svg" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`; }

function getPath(o, p) { return p.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o); }
function setPath(o, p, v) {
  const ks = p.split('.'); let cur = o;
  for (let i = 0; i < ks.length - 1; i++) { if (cur[ks[i]] == null || typeof cur[ks[i]] !== 'object') cur[ks[i]] = {}; cur = cur[ks[i]]; }
  cur[ks[ks.length - 1]] = v;
}
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  kids.flat().forEach(c => { if (c == null || c === false) return; el.append(c.nodeType ? c : document.createTextNode(String(c))); });
  return el;
}
function download(filename, text, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' }));
  const a = h('a', { href: url, download: filename }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
const fileSlug = s => (String(s || '').trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '_') || 'character');

const HOUSE_DEF = () => ({
  maxLevel: 20, abilityCap: 20, pbBudget: 27, pbMin: 8, pbMax: 15, array: '15, 14, 13, 12, 10, 8',
  hpFirst: 'max', hpLevel: 'avg', carryMul: 15, attune: '', capacity: '', passiveInv: '', passiveIns: '',
  hdLong: 'half', deathDC: 10, deathSaves: 3, profBonus: 0
});
const HR = () => state?.house || HOUSE_DEF();
const maxLvl = () => Math.max(1, num(HR().maxLevel, 20));
const optNum = v => (v === '' || v == null || String(v).trim() === '' ? null : num(v));

function newCharacter() {
  const slots = {}; for (let i = 1; i <= 9; i++) slots[i] = { max: 0, used: 0 };
  return {
    version: 3, id: uid(), created: Date.now(), updated: Date.now(),
    name: '', player: '', avatar: '', race: '', background: '', alignment: '', xp: 0, size: 'Середній',
    classes: [{ id: uid(), cls: 'fighter', custom: '', subclass: '', level: 1, die: 10, caster: '' }],
    house: HOUSE_DEF(),
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    saves: { str: true, dex: false, con: true, int: false, wis: false, cha: false },
    skills: {},
    auto: { stats: true, prof: true, init: true, passive: true, ac: true, hp: true, magic: true, slots: true, res: true },
    ov: { prof: 2, mods: {}, saves: {}, skills: {}, init: 0, passive: 10, ac: 10, hpMax: 10, spellDC: 10, spellAtk: 0 },
    combat: {
      speed: tr('9 м (30 фт)'), senses: '', inspiration: false, initBonus: 0, concentration: '',
      ac: { base: 10, dex: 'full', unarmored: 'none', shield: 0, magic: 0, misc: 0 },
      hp: { current: 10, temp: 0, perLevel: 0, misc: 0 },
      hdSpent: {}, death: { s: 0, f: 0 }, conditions: [], exhaustion: 0, buffs: '', debuffs: ''
    },
    attacks: [], resources: [], features: [],
    profs: { armor: { light: false, medium: false, heavy: false, shields: false }, weapons: '', tools: '', languages: '', other: '' },
    coins: { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0, countWeight: false, names: { cp: { abbr: '', name: '' }, sp: { abbr: '', name: '' }, ep: { abbr: '', name: '' }, gp: { abbr: '', name: '' }, pp: { abbr: '', name: '' } } }, items: [],
    spellcasting: { ability: 'none', slots, pact: false, onlyPrepared: false, pactSlot: { max: 0, used: 0 } },
    spells: [], levelLog: [],
    tracker: { round: 1, active: false, currentId: null, combatants: [], effects: [] },
    bio: { age: '', height: '', weight: '', eyes: '', skin: '', hair: '', faith: '', traits: '', ideals: '', bonds: '', flaws: '', appearance: '', backstory: '', allies: '', treasure: '' },
    notes: [],
    meta: { theme: 'parchment', themeByClass: false, accent: '', bg: '', layout: {}, collapsed: [], scene: null }
  };
}

const LISTS = {
  classes: s => s.classes, attacks: s => s.attacks, resources: s => s.resources, features: s => s.features,
  items: s => s.items, spells: s => s.spells, notes: s => s.notes,
  combatants: s => s.tracker.combatants, effects: s => s.tracker.effects
};
const NEW = {
  classes: () => ({ id: uid(), cls: 'fighter', custom: '', subclass: '', level: 1, die: 10, caster: '' }),
  attacks: () => ({ id: uid(), name: '', ability: 'str', prof: true, bonus: 0, dmg: '1d6', addMod: true, dmgType: '', notes: '', collapsed: false }),
  resources: () => ({ id: uid(), name: '', cur: 1, max: 1, reset: 'long', key: '', manual: false }),
  features: () => ({ id: uid(), name: '', source: '', desc: '', collapsed: false }),
  items: () => ({ id: uid(), name: '', qty: 1, weight: 0, equipped: false, attuned: false, desc: '', collapsed: false }),
  spells: (lvl = 0) => ({ id: uid(), level: num(lvl), name: '', prepared: false, conc: false, ritual: false, time: tr('1 дія'), range: '', comp: '', dur: '', desc: '', collapsed: false }),
  notes: () => ({ id: uid(), title: '', date: today(), text: '', collapsed: false }),
  combatants: () => ({ id: uid(), name: '', init: 0, initMod: 0, hp: '', ac: '', note: '' }),
  effects: () => ({ id: uid(), name: '', rounds: 10, conc: false })
};

function deepMerge(def, obj) {
  if (Array.isArray(def)) return Array.isArray(obj) ? obj : def;
  if (def && typeof def === 'object') {
    const out = { ...def };
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) for (const k of Object.keys(obj)) out[k] = k in def ? deepMerge(def[k], obj[k]) : obj[k];
    return out;
  }
  return obj === undefined || obj === null ? def : obj;
}
const safeHex = v => (/^#[0-9a-f]{3,8}$/i.test(String(v ?? '')) ? v : '');
const safeImage = v => (/^data:image\/(png|jpe?g|webp|gif|avif|svg\+xml);base64,[a-z0-9+/=]+$/i.test(String(v ?? '')) ? v : '');
function safeTypes(def, obj) {
  for (const k of Object.keys(def)) {
    const d = def[k], v = obj[k];
    if (v === undefined || v === null) continue;
    if (typeof d === 'number') { if (v !== '' && !Number.isFinite(Number(v))) obj[k] = d; else if (typeof v === 'object' || typeof v === 'boolean') obj[k] = d; }
    else if (typeof d === 'boolean') obj[k] = !!v;
    else if (typeof d === 'string') { if (typeof v === 'object') obj[k] = d; }
    else if (d && typeof d === 'object' && !Array.isArray(d)) safeTypes(d, v);
  }
}
function normalize(o) {
  const src = o || {};
  const def = newCharacter(); const c = deepMerge(def, src); const limit = (v, max) => Math.max(0, Math.min(max, Math.floor(num(v))));
  safeTypes(def, c);
  Object.entries(LISTS).forEach(([name, get]) => { const list = get(c); const good = list.filter(it => it && typeof it === 'object' && !Array.isArray(it)); list.splice(0, list.length, ...good); const d = NEW[name](1); good.forEach(it => safeTypes(d, it)); });
  c.avatar = safeImage(c.avatar); c.meta.bg = safeImage(c.meta.bg); c.meta.accent = safeHex(c.meta.accent);
  c.meta.colors = Object.fromEntries(Object.entries(c.meta.colors || {}).filter(([k, v]) => COLOR_FIELDS.some(f => f[0] === k) && safeHex(v)));
  if (c.meta.scene) c.meta.scene = typeof c.meta.scene === 'object' ? Scene.clean(c.meta.scene) : null;
  [...Object.values(c.spellcasting.slots), c.spellcasting.pactSlot].forEach(s => { s.max = limit(s.max, 30); s.used = limit(s.used, 30); });
  c.house.deathSaves = limit(c.house.deathSaves, 20) || 3;
  const safeId = v => /^[\w-]{1,64}$/.test(String(v ?? ''));
  if (!safeId(c.id)) c.id = uid();
  Object.values(LISTS).forEach(get => get(c).forEach(it => { if (!safeId(it.id)) it.id = uid(); }));
  if (!c.classes.length) c.classes = [NEW.classes()];
  c.classes.forEach(k => {
    if (k.cls === 'artificer') { k.custom = k.custom || 'Винахідник'; k.caster = k.caster || 'artificer'; }
    if (!Object.hasOwn(CLASSES, k.cls)) { k.custom = k.custom || String(k.cls || ''); k.cls = 'custom'; } k.level = Math.max(1, Math.min(Math.max(1, num(c.house.maxLevel, 20)), num(k.level, 1))); });
  if (num(src.version) < 3) {
    const calc = Rules.slots(c.classes);
    const same = calc.regular.every((m, i) => num(c.spellcasting.slots[i + 1]?.max) === m) && calc.pact.max === 0;
    c.auto.slots = same;
  }
  c.version = 3;
  if (c.combat.hp.current === null || c.combat.hp.current === '' || c.combat.hp.current === undefined) c.combat.hp.current = compute(c).hpMax;
  return c;
}

function migrateV1(o) {
  const c = newCharacter();
  const g = k => o[k]; const n = (k, d = 0) => num(o[k], d);
  c.name = g('charName') || ''; c.race = g('charRace') || ''; c.background = g('charBackground') || '';
  c.alignment = g('charAlignment') || ''; c.xp = n('charXP'); c.size = g('charSize') || c.size;
  const clsText = String(g('charClass') || '').trim().toLowerCase();
  const clsKey = Object.keys(CLASSES).find(k => k !== 'custom' && clsText && clsText.includes(CLASSES[k].name.toLowerCase())) || (clsText ? 'custom' : 'fighter');
  c.classes = [{ id: uid(), cls: clsKey, custom: clsKey === 'custom' ? g('charClass') : '', subclass: g('charSubclass') || '', level: Math.max(1, n('charLevel', 1)), die: n('hitDieSize', CLASSES[clsKey].die) }];
  ABILITIES.forEach(a => { c.abilities[a.id] = n('score_' + a.id, 10); c.saves[a.id] = !!g('save_prof_' + a.id); });
  SKILLS.forEach(s => { c.skills[s.id] = g('skill_exp_' + s.id) ? 2 : g('skill_prof_' + s.id) ? 1 : 0; });
  const autoKeys = { stats: 'autoCalcStats', init: 'autoCalcInit', passive: 'autoCalcPassive', ac: 'autoCalcAc', hp: 'autoCalcHp', magic: 'autoCalcMagic' };
  Object.entries(autoKeys).forEach(([k, old]) => { c.auto[k] = g(old) !== false; });
  const lvl = c.classes[0].level;
  c.ov.prof = n('profBonus', 2); c.auto.prof = c.ov.prof === Math.ceil(lvl / 4) + 1;
  ABILITIES.forEach(a => { c.ov.mods[a.id] = parseInt(g('mod_' + a.id)) || 0; c.ov.saves[a.id] = parseInt(g('save_val_' + a.id)) || 0; });
  SKILLS.forEach(s => { c.ov.skills[s.id] = parseInt(g('skill_val_' + s.id)) || 0; });
  c.ov.init = parseInt(g('initiative')) || 0; c.ov.passive = n('passivePerception', 10); c.ov.ac = n('armorClass', 10);
  c.ov.hpMax = n('hpMax', 10); c.ov.spellDC = n('spellDC', 10); c.ov.spellAtk = parseInt(g('spellAttackBonus')) || 0;
  c.combat.speed = g('speed') || ''; c.combat.senses = g('senses') || ''; c.combat.inspiration = n('inspiration') > 0;
  const dexMod = modOf(c.abilities.dex);
  c.combat.ac = { base: n('acBase', 10), dex: 'full', unarmored: 'none', shield: n('acShield'), magic: n('acMagic'), misc: n('acMisc') + (n('acDex') - dexMod) };
  c.combat.hp = { current: g('hpCurrent') === '' || g('hpCurrent') == null ? null : n('hpCurrent'), temp: n('hpTemp'), perLevel: n('hpBonusPerLevel'), misc: n('hpMiscBonus') };
  c.combat.hdSpent = { [c.classes[0].die]: parseInt(g('hdSpent')) || 0 };
  c.combat.death = { s: [1, 2, 3].filter(i => g('death_succ_' + i)).length, f: [1, 2, 3].filter(i => g('death_fail_' + i)).length };
  c.combat.buffs = g('combatBuffs') || ''; c.combat.debuffs = g('combatDebuffs') || '';
  const otherProfs = [];
  for (const k of Object.keys(o)) {
    const title = o['title_' + k] || ''; const text = o[k] || ''; const collapsed = !!o['is_collapsed_wrapper_' + k];
    if (k.startsWith('dyn_spell_')) c.spells.push({ ...NEW.spells(num(k.split('_')[2])), name: title, desc: text, prepared: !!o['cb_' + k], collapsed });
    else if (k.startsWith('dyn_atk_')) c.attacks.push({ ...NEW.attacks(), name: title, notes: text, dmg: '', collapsed });
    else if (k.startsWith('dyn_feat_')) c.features.push({ ...NEW.features(), name: title, desc: text, collapsed });
    else if (k.startsWith('dyn_prof_')) { if (title || text) otherProfs.push([title, text].filter(Boolean).join(': ')); }
    else if (k.startsWith('dyn_item_')) c.items.push({ ...NEW.items(), name: title, desc: text, equipped: !!o['cb_' + k], collapsed });
    else if (k.startsWith('dyn_note_')) c.notes.push({ ...NEW.notes(), title, text, date: '', collapsed });
    else if (k.startsWith('dyn_counter_')) c.resources.push({ ...NEW.resources(), name: o['name_' + k] || '', cur: num(text), max: num(text), reset: 'none' });
  }
  c.profs.other = otherProfs.join('\n');
  c.profs.armor = { light: !!g('profArmorLight'), medium: !!g('profArmorMedium'), heavy: !!g('profArmorHeavy'), shields: !!g('profShields') };
  for (let i = 1; i <= 9; i++) c.spellcasting.slots[i] = { max: n('spell_slots_max_' + i), used: n('spell_slots_exp_' + i) };
  c.spellcasting.ability = g('spellAbilityAttr') || 'none';
  ['cp', 'sp', 'ep', 'gp', 'pp'].forEach(k => { c.coins[k] = n('coin' + k.toUpperCase()); });
  [1, 2, 3].forEach(i => { const nm = g(`attune${i}_name`); if (nm) c.items.push({ ...NEW.items(), name: nm, attuned: !!g(`attune${i}_chk`), equipped: true }); });
  Object.assign(c.bio, { traits: g('bioTraits') || '', ideals: g('bioIdeals') || '', bonds: g('bioBonds') || '', flaws: g('bioFlaws') || '', backstory: g('backstoryDetails') || '' });
  c.meta.theme = g('isDarkMode') ? 'astral' : 'parchment';
  if (g('themeColor') && g('themeColor') !== '#8b5cf6') c.meta.accent = g('themeColor');
  if (String(g('customBgData') || '').startsWith('data:image')) c.meta.bg = g('customBgData');
  if (String(g('charAvatar') || '').startsWith('data:image')) c.avatar = g('charAvatar');
  c.version = 1; return normalize(c);
}

const DB = {
  db: null, fallback: false,
  async open() {
    try {
      this.db = await new Promise((res, rej) => {
        const r = indexedDB.open('dnd-sheet', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('characters', { keyPath: 'id' });
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
      });
    } catch (e) { console.warn('IndexedDB недоступна, використовую localStorage', e); this.fallback = true; }
  },
  store(mode) { return this.db.transaction('characters', mode).objectStore('characters'); },
  wrap(req) { return new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); }); },
  async all() {
    if (this.fallback) return Object.keys(localStorage).filter(k => k.startsWith('dnd.char.')).map(k => JSON.parse(localStorage.getItem(k)));
    return this.wrap(this.store('readonly').getAll());
  },
  async put(c) {
    if (this.fallback) { localStorage.setItem('dnd.char.' + c.id, JSON.stringify(c)); return; }
    return this.wrap(this.store('readwrite').put(clone(c)));
  },
  async del(id) {
    if (this.fallback) { localStorage.removeItem('dnd.char.' + id); return; }
    return this.wrap(this.store('readwrite').delete(id));
  }
};
const settings = Object.assign({ animations: true, tab: 'main', currentId: null, diceMode: 'normal' }, JSON.parse(localStorage.getItem('dnd.settings') || '{}'));
const saveSettings = () => localStorage.setItem('dnd.settings', JSON.stringify(settings));

let state = null;
let C = null;
let booting = true;

function compute(c) {
  const r = {};
  r.level = c.classes.reduce((s, k) => s + Math.max(0, num(k.level)), 0) || 1;
  const hr = c.house || HOUSE_DEF();
  r.prof = c.auto.prof ? Math.ceil(r.level / 4) + 1 + num(hr.profBonus) : num(c.ov.prof, 2);
  r.mods = {}; r.saves = {}; r.skills = {};
  ABILITIES.forEach(a => {
    r.mods[a.id] = c.auto.stats ? modOf(c.abilities[a.id]) : num(c.ov.mods[a.id], modOf(c.abilities[a.id]));
  });
  ABILITIES.forEach(a => {
    r.saves[a.id] = c.auto.stats ? r.mods[a.id] + (c.saves[a.id] ? r.prof : 0) : num(c.ov.saves[a.id], r.mods[a.id]);
  });
  const hp2 = Rules.halfProf(c);
  r.half = () => hp2.joat ? Math.floor(r.prof / 2) : 0;
  r.joat = hp2.joat;
  r.checks = {}; ABILITIES.forEach(a => { r.checks[a.id] = r.mods[a.id] + (c.auto.stats ? r.half(a.id) : 0); });
  SKILLS.forEach(s => {
    const lvl = num(c.skills[s.id]);
    r.skills[s.id] = c.auto.stats ? r.mods[s.attr] + (lvl ? r.prof * lvl : r.half(s.attr)) : num(c.ov.skills[s.id], r.mods[s.attr]);
  });
  r.init = c.auto.init ? r.mods.dex + r.half('dex') + num(c.combat.initBonus) : num(c.ov.init);
  r.passive = c.auto.passive ? 10 + r.skills.perception : num(c.ov.passive, 10);
  r.passiveInv = optNum(hr.passiveInv) ?? 10 + r.skills.investigation; r.passiveIns = optNum(hr.passiveIns) ?? 10 + r.skills.insight;
  const a = c.combat.ac; const dex = r.mods.dex;
  const dexPart = a.dex === 'full' ? dex : a.dex === 'max2' ? Math.min(2, dex) : 0;
  const unarm = a.unarmored === 'con' ? r.mods.con : a.unarmored === 'wis' ? r.mods.wis : 0;
  r.ac = c.auto.ac ? num(a.base, 10) + dexPart + unarm + num(a.shield) + num(a.magic) + num(a.misc) : num(c.ov.ac, 10);
  r.hdPool = {};
  let hp = 0;
  c.classes.forEach((k, i) => {
    const lv = Math.max(0, num(k.level)); const die = num(k.die, 8);
    const per = hr.hpLevel === 'max' ? die : die / 2 + 1;
    const first = hr.hpFirst === 'avg' ? die / 2 + 1 : die;
    if (lv > 0) { hp += i === 0 ? first + (lv - 1) * per : lv * per; r.hdPool[die] = (r.hdPool[die] || 0) + lv; }
  });
  hp += r.level * (r.mods.con + num(c.combat.hp.perLevel)) + num(c.combat.hp.misc);
  r.hpMax = c.auto.hp ? Math.max(1, Math.floor(hp)) : num(c.ov.hpMax, 1);
  r.hdText = Object.keys(r.hdPool).sort((x, y) => y - x).map(d => `${r.hdPool[d]}d${d}`).join(' + ') || '—';
  const sa = c.spellcasting.ability;
  if (sa === 'none') { r.spellDC = c.auto.magic ? null : num(c.ov.spellDC); r.spellAtk = c.auto.magic ? null : num(c.ov.spellAtk); r.spellMod = 0; }
  else { r.spellMod = r.mods[sa]; r.spellDC = c.auto.magic ? 8 + r.prof + r.spellMod : num(c.ov.spellDC); r.spellAtk = c.auto.magic ? r.prof + r.spellMod : num(c.ov.spellAtk); }
  const co = c.coins;
  r.coinCount = num(co.cp) + num(co.sp) + num(co.ep) + num(co.gp) + num(co.pp);
  r.coinGp = num(co.cp) / 100 + num(co.sp) / 10 + num(co.ep) / 2 + num(co.gp) + num(co.pp) * 10;
  r.weight = c.items.reduce((s, it) => s + num(it.qty) * num(it.weight), 0) + (co.countWeight ? r.coinCount / 50 : 0);
  const sizeMul = (SIZES.find(s => s.id === c.size) || { carry: 1 }).carry;
  r.capacity = optNum(hr.capacity) ?? num(c.abilities.str, 10) * num(hr.carryMul, 15) * sizeMul;
  r.attuned = c.items.filter(i => i.attuned).length;
  r.attuneLimit = optNum(hr.attune) ?? 3;
  r.slotCalc = Rules.slots(c.classes);
  r.spellCounts = c.classes.map(k => Rules.spellCounts(k, r.mods)).filter(Boolean);
  r.classInfo = Rules.info(c, r.mods, r.prof);
  r.cantripsHave = c.spells.filter(s => num(s.level) === 0).length;
  r.preparedHave = c.spells.filter(s => num(s.level) > 0 && s.prepared).length;
  r.spellsHave = c.spells.filter(s => num(s.level) > 0).length;
  r.xpLevel = XP_TABLE.filter(x => num(c.xp) >= x).length;
  return r;
}
function attackHit(atk) {
  const m = atk.ability === 'spell' ? C.spellMod : atk.ability === 'none' ? 0 : C.mods[atk.ability] || 0;
  return { hit: m + (atk.prof ? C.prof : 0) + num(atk.bonus), mod: m };
}
function damageExpr(atk) {
  const { mod } = attackHit(atk); const base = String(atk.dmg || '').trim();
  if (!base) return '';
  return atk.addMod && mod ? `${base}${mod > 0 ? '+' : ''}${mod}` : base;
}
const classSummary = c => c.classes.map(k => `${k.cls === 'custom' ? (k.custom || tr('Клас')) : tr(CLASSES[k.cls]?.name || 'Клас')}${k.subclass ? ` (${k.subclass})` : ''} ${k.level}`).join(' / ');

function buildStatic() {
  $('#abilities').innerHTML = ABILITIES.map(a => `
    <div class="ability" data-ab="${a.id}">
      <button type="button" class="ab-name roll-btn" data-roll="check" data-key="${a.id}" title="Перевірка ${a.gen}. Shift — перевага, Ctrl — завада">${a.name}</button>
      <input class="ab-mod calc" data-calc="mod.${a.id}" data-ov="mods.${a.id}" data-auto="stats" aria-label="Модифікатор ${a.gen}" inputmode="numeric">
      <input class="ab-score" type="number" min="1" max="30" data-bind="abilities.${a.id}" aria-label="Значення ${a.gen}">
    </div>`).join('');
  $('#savesList').innerHTML = ABILITIES.map(a => `
    <div class="srow" data-save="${a.id}">
      <button type="button" class="bubble" data-action="toggle-save" data-key="${a.id}" aria-label="Майстерність у рятівних кидках ${a.gen}"></button>
      <input class="sval calc" data-calc="save.${a.id}" data-ov="saves.${a.id}" data-auto="stats" aria-label="Рятівний кидок ${a.gen}">
      <button type="button" class="sname roll-btn" data-roll="save" data-key="${a.id}">${a.name}</button>
    </div>`).join('');
  const skillLoc = LANG === 'en' ? 'en' : 'uk';
  $('#skillsList').innerHTML = ABILITIES.filter(a => SKILLS.some(s => s.attr === a.id)).map(a => `
    <div class="sgroup" data-skill-group="${a.id}">
      <div class="sgroup-h">${a.name} <small>${a.short}</small></div>
      ${SKILLS.filter(s => s.attr === a.id).sort((x, y) => tr(x.name).localeCompare(tr(y.name), skillLoc)).map(s => `
      <div class="srow" data-skill="${s.id}">
        <button type="button" class="bubble" data-action="cycle-skill" data-key="${s.id}" aria-label="${s.name}: майстерність або експертиза" title="Клік: немає → майстерність → експертиза"></button>
        <input class="sval calc" data-calc="skill.${s.id}" data-ov="skills.${s.id}" data-auto="stats" aria-label="Бонус навички ${s.name}">
        <button type="button" class="sname roll-btn" data-roll="skill" data-key="${s.id}" title="${s.eng}">${s.name}</button>
      </div>`).join('')}
    </div>`).join('');
  $('#conditions').innerHTML = CONDITIONS.map(c => `<button type="button" class="chip" data-action="toggle-condition" data-key="${c.id}" title="${esc(c.desc)}" aria-pressed="false">${c.name}</button>`).join('');
  $('#exhaustion').innerHTML = [1, 2, 3, 4, 5, 6].map(i => `<button type="button" class="pip bad" data-action="exhaustion" data-n="${i}" aria-label="Виснаження ${i}: ${EXHAUSTION[i]}" title="${i}: ${EXHAUSTION[i]}"></button>`).join('');
  $('#spellBook').innerHTML = Array.from({ length: 10 }, (_, i) => `
    <section class="box spell-level" data-spell-level="${i}">
      <header class="sl-head">
        <h3>${i === 0 ? 'Замовляння' : `${i} рівень`}</h3>
        ${i > 0 ? `<div class="slots">
          <div class="pips" data-slots="${i}" aria-label="Комірки ${i} рівня"></div>
          <div class="slot-max"><button type="button" class="icon-btn" data-action="slot-max" data-level="${i}" data-delta="-1" aria-label="Менше комірок">−</button><span data-slot-count="${i}">0</span><button type="button" class="icon-btn" data-action="slot-max" data-level="${i}" data-delta="1" aria-label="Більше комірок">+</button></div>
        </div>` : '<span class="muted small">необмежено</span>'}
      </header>
      <div class="rows" data-list="spells" data-level="${i}" data-empty="${i === 0 ? 'Немає замовлянь' : 'Немає заклинань цього рівня'}"></div>
      <div class="add-pair"><button type="button" class="add-btn" data-action="add-row" data-add="spells" data-level="${i}">+ Додати ${i === 0 ? 'замовляння' : 'заклинання'}</button><button type="button" class="add-btn" data-action="open-lib" data-lib="spells" data-level="${i}">${ico('search')} Знайти в базі</button></div>
    </section>`).join('');
  const fill = (id, arr) => { $(id).innerHTML = arr.map(v => `<option value="${esc(tr(v))}">`).join(''); };
  fill('#dlAlign', ALIGNMENTS); fill('#dlDamage', DAMAGE_TYPES);
  $('#sizeSelect').innerHTML = SIZES.map(s => `<option value="${s.id}">${s.id}</option>`).join('');
}

const sel = (v, opts) => opts.map(([k, l]) => `<option value="${esc(k)}" ${String(v) === String(k) ? 'selected' : ''}>${esc(l)}</option>`).join('');
const DEL = `<button type="button" class="icon-btn del" data-action="del-row" aria-label="Видалити">✕</button>`;
const BR = '<i class="row-br" aria-hidden="true"></i>';
const HANDLE = `<span class="drag-handle" title="Перетягніть, щоб змінити порядок" aria-hidden="true">⠿</span>`;
const COLLAPSE = it => `<button type="button" class="icon-btn collapse" data-action="toggle-row" aria-label="Згорнути або розгорнути" aria-expanded="${!it.collapsed}">▾</button>`;
const flagBtn = (it, flag, label, title, cls = 'tag-btn') => `<button type="button" class="${cls} ${it[flag] ? 'on' : ''}" data-action="toggle-flag" data-flag="${flag}" aria-pressed="${!!it[flag]}" title="${title}">${label}</button>`;

const TPL = {
  classes: it => `
    <div class="class-row ${it.cls === 'custom' ? 'is-custom' : ''}" data-id="${it.id}">
      <select data-field="cls" aria-label="Клас">${sel(it.cls, Object.entries(CLASSES).map(([k, v]) => [k, v.name]))}</select>
      <input data-field="custom" class="custom-name" placeholder="Назва класу" value="${esc(it.custom)}" aria-label="Назва класу">
      <input data-field="subclass" placeholder="Підклас" value="${esc(it.subclass)}" aria-label="Підклас" title="${esc(RULES[it.cls] ? `Підклас — з ${RULES[it.cls].subLevel} рівня` : 'Підклас')}">
      <label class="lvl-wrap" title="Рівень"><span>рів.</span><input type="number" min="1" max="${maxLvl()}" data-field="level" value="${esc(it.level)}" aria-label="Рівень класу"></label>
      <select data-field="die" data-num aria-label="Кістка хітів" title="Кістка хітів (будь-яку іншу — у «Домашніх правилах»)">${sel(it.die, [...new Set([4, 6, 8, 10, 12, 20, num(it.die, 8)])].sort((a, b) => a - b).map(d => [d, 'd' + d]))}</select>
      ${state.classes.length > 1 ? DEL : ''}
    </div>`,
  attacks: it => `
    <div class="row atk-row ${it.collapsed ? 'collapsed' : ''}" data-id="${it.id}">
      <div class="row-head">
        ${HANDLE}
        <textarea class="row-title" rows="1" data-field="name" placeholder="Зброя або дія" aria-label="Назва атаки">${esc(it.name)}</textarea>
        ${BR}
        <button type="button" class="chip-btn" data-action="roll-attack" title="Кидок атаки (Shift — перевага, Ctrl — завада)"><small>влуч.</small> <b data-atk-hit>+0</b></button>
        <button type="button" class="chip-btn" data-action="roll-damage" title="Кидок шкоди"><small>шкода</small> <b data-atk-dmg>—</b></button>
        <button type="button" class="icon-btn collapse gear" data-action="toggle-row" aria-label="Налаштування атаки" aria-expanded="${!it.collapsed}">${ico('sliders')}</button>
        ${DEL}
      </div>
      <div class="row-body atk-body">
        <label class="field"><select data-field="ability">${sel(it.ability, [...ABILITIES.map(a => [a.id, a.name]), ['spell', 'Заклинальна'], ['none', 'Без модифікатора']])}</select><span class="cap">Характеристика</span></label>
        <label class="field"><input type="number" data-field="bonus" value="${esc(it.bonus)}"><span class="cap">Дод. бонус влучання</span></label>
        <label class="field"><input data-field="dmg" value="${esc(it.dmg)}" placeholder="1d8"><span class="cap">Кубики шкоди</span></label>
        <label class="field"><input data-field="dmgType" list="dlDamage" value="${esc(it.dmgType)}"><span class="cap">Тип шкоди</span></label>
        <label class="check"><input type="checkbox" data-field="prof" ${it.prof ? 'checked' : ''}> Майстерність</label>
        <label class="check"><input type="checkbox" data-field="addMod" ${it.addMod ? 'checked' : ''}> + модифікатор до шкоди</label>
        <label class="field wide"><textarea data-field="notes" rows="1" placeholder="Дальність, властивості…">${esc(it.notes)}</textarea><span class="cap">Примітки</span></label>
      </div>
    </div>`,
  resources: it => `
    <div class="row res-row" data-id="${it.id}">
      <div class="row-head">
        ${HANDLE}
        <textarea class="row-title" rows="1" data-field="name" placeholder="Лють, Ki, Канал божественності…" aria-label="Назва ресурсу">${esc(it.name)}</textarea>
        ${BR}
        ${it.key ? `<span class="res-auto ${it.manual ? 'off' : ''}" title="${it.manual ? 'Змінено вручну — не оновлюється автоматично' : 'Максимум оновлюється з рівнем класу'}">${it.manual ? '✎' : '⟳'}</span>` : ''}
        <div class="stepper">
          <button type="button" data-action="res-delta" data-delta="-1" aria-label="Зменшити">−</button>
          <input type="number" data-field="cur" value="${esc(it.cur)}" aria-label="Поточне значення">
          <span>/</span>
          <input type="number" data-field="max" value="${esc(it.max)}" aria-label="Максимум">
          <button type="button" data-action="res-delta" data-delta="1" aria-label="Збільшити">+</button>
        </div>
        <select data-field="reset" aria-label="Коли відновлюється" title="Коли відновлюється">${sel(it.reset, [['none', '—'], ['short', 'Кор. відпочинок'], ['long', 'Довг. відпочинок']])}</select>
        ${DEL}
      </div>
      <div class="res-bar" aria-hidden="true"><i data-res-bar></i></div>
    </div>`,
  features: it => `
    <div class="row ${it.collapsed ? 'collapsed' : ''}" data-id="${it.id}">
      <div class="row-head">${HANDLE}${COLLAPSE(it)}
        <textarea class="row-title" rows="1" data-field="name" placeholder="Назва риси чи здібності" aria-label="Назва">${esc(it.name)}</textarea>
        ${BR}
        <input class="row-tag" data-field="source" value="${esc(it.source)}" placeholder="Джерело" aria-label="Джерело (клас, раса…)">
        ${DEL}</div>
      <div class="row-body"><textarea data-field="desc" rows="2" placeholder="Опис…" aria-label="Опис">${esc(it.desc)}</textarea></div>
    </div>`,
  items: it => `
    <div class="row item-row ${it.collapsed ? 'collapsed' : ''} ${it.equipped ? 'is-on' : ''}" data-id="${it.id}">
      <div class="row-head">${HANDLE}${COLLAPSE(it)}
        <textarea class="row-title" rows="1" data-field="name" placeholder="Предмет" aria-label="Назва предмета">${esc(it.name)}</textarea>
        ${BR}
        <label class="mini-num" title="Кількість"><span>шт</span><input type="number" min="0" data-field="qty" value="${esc(it.qty)}" aria-label="Кількість"></label>
        <label class="mini-num" title="Вага однієї штуки, фунти"><span>фнт</span><input type="number" min="0" step="0.1" data-field="weight" value="${esc(it.weight)}" aria-label="Вага"></label>
        ${flagBtn(it, 'equipped', ico('shield'), 'Екіпіровано', 'toggle-ico')}
        ${flagBtn(it, 'attuned', '✦', 'Налаштовано (attunement)', 'toggle-ico')}
        ${DEL}</div>
      <div class="row-body"><textarea data-field="desc" rows="2" placeholder="Опис, властивості…" aria-label="Опис">${esc(it.desc)}</textarea></div>
    </div>`,
  spells: it => `
    <div class="row spell-row ${it.collapsed ? 'collapsed' : ''} ${it.prepared || it.level === 0 ? 'is-on' : ''}" data-id="${it.id}">
      <div class="row-head">${HANDLE}${COLLAPSE(it)}
        ${it.level > 0 ? flagBtn(it, 'prepared', '', 'Підготовлено', 'prep-dot') : '<span class="prep-dot on static" title="Замовляння завжди доступні"></span>'}
        <textarea class="row-title" rows="1" data-field="name" placeholder="Назва заклинання" aria-label="Назва заклинання">${esc(it.name)}</textarea>
        ${BR}
        ${flagBtn(it, 'conc', 'К', 'Концентрація')}${flagBtn(it, 'ritual', 'Р', 'Ритуал')}
        ${it.level > 0 ? '<button type="button" class="chip-btn" data-action="cast-spell" title="Створити: витратити комірку">Створити</button>' : ''}
        ${DEL}</div>
      <div class="row-body">
        <div class="spell-meta">
          <label class="field"><input data-field="time" value="${esc(it.time)}"><span class="cap">Час</span></label>
          <label class="field"><input data-field="range" value="${esc(it.range)}"><span class="cap">Дистанція</span></label>
          <label class="field"><input data-field="comp" value="${esc(it.comp)}"><span class="cap">Компоненти</span></label>
          <label class="field"><input data-field="dur" value="${esc(it.dur)}"><span class="cap">Тривалість</span></label>
          <label class="field"><select data-field="level" data-num>${sel(it.level, Array.from({ length: 10 }, (_, i) => [i, i === 0 ? 'Замовляння' : `${i} рівень`]))}</select><span class="cap">Рівень</span></label>
        </div>
        <textarea data-field="desc" rows="2" placeholder="Опис…" aria-label="Опис">${esc(it.desc)}</textarea>
      </div>
    </div>`,
  notes: it => `
    <div class="row ${it.collapsed ? 'collapsed' : ''}" data-id="${it.id}">
      <div class="row-head">${HANDLE}${COLLAPSE(it)}
        <textarea class="row-title" rows="1" data-field="title" placeholder="Сесія або подія" aria-label="Заголовок">${esc(it.title)}</textarea>
        ${BR}
        <input type="date" class="row-date" data-field="date" value="${esc(it.date)}" aria-label="Дата">
        ${DEL}</div>
      <div class="row-body"><textarea data-field="text" rows="3" placeholder="Що сталося…" aria-label="Текст запису">${esc(it.text)}</textarea></div>
    </div>`,
  combatants: it => `
    <div class="row cmb-row ${it.me ? 'is-me' : ''} ${state.tracker.currentId === it.id ? 'current' : ''}" data-id="${it.id}">
      <div class="row-head">${HANDLE}
        <span class="turn-mark" aria-hidden="true">▶</span>
        <input type="number" class="init-in" data-field="init" value="${esc(it.init)}" aria-label="Ініціатива">
        <button type="button" class="icon-btn" data-action="cmb-roll" title="Кинути ініціативу" aria-label="Кинути ініціативу">${ico('dice')}</button>
        <textarea class="row-title" rows="1" data-field="name" placeholder="Учасник" aria-label="Ім'я учасника">${esc(it.name)}</textarea>
        ${BR}
        ${it.me ? '<span class="me-hp" data-me-hp></span>' : `
          <label class="mini-num"><span>ХП</span><input type="number" data-field="hp" value="${esc(it.hp)}" aria-label="Хіти"></label>
          <label class="mini-num"><span>КБ</span><input type="number" data-field="ac" value="${esc(it.ac)}" aria-label="Клас броні"></label>`}
        <input class="row-note" data-field="note" value="${esc(it.note)}" placeholder="Стан, нотатка" aria-label="Нотатка">
        ${DEL}</div>
    </div>`,
  effects: it => `
    <div class="row eff-row ${num(it.rounds) <= 0 ? 'expired' : ''}" data-id="${it.id}">
      <div class="row-head">${HANDLE}
        <textarea class="row-title" rows="1" data-field="name" placeholder="Ефект (Благословення, Прискорення…)" aria-label="Назва ефекту">${esc(it.name)}</textarea>
        ${BR}
        ${flagBtn(it, 'conc', 'К', 'Концентрація')}
        <div class="stepper">
          <button type="button" data-action="eff-delta" data-delta="-1" aria-label="Мінус раунд">−</button>
          <input type="number" data-field="rounds" value="${esc(it.rounds)}" aria-label="Залишилось раундів">
          <button type="button" data-action="eff-delta" data-delta="1" aria-label="Плюс раунд">+</button>
        </div>
        <span class="muted small">раундів</span>
        ${DEL}</div>
    </div>`
};

function readValue(el) {
  if (el.type === 'checkbox') return el.checked;
  if (el.type === 'number' || 'num' in el.dataset) return el.value === '' ? 0 : num(el.value);
  if (el.classList.contains('row-title') && /\n/.test(el.value)) { const s = el.selectionStart; el.value = el.value.replace(/\r?\n/g, ' '); el.setSelectionRange(s, s); }
  return el.value;
}
function renderBound(root = document) {
  $$('[data-bind]', root).forEach(el => {
    if (el === document.activeElement) return;
    const v = getPath(state, el.dataset.bind);
    if (el.type === 'checkbox') el.checked = !!v; else el.value = v ?? '';
  });
}
function renderList(name, enterId) {
  const arr = LISTS[name](state);
  $$(`[data-list="${name}"]`).forEach(cont => {
    const items = name === 'spells' ? arr.filter(s => num(s.level) === num(cont.dataset.level)) : arr;
    cont.innerHTML = items.map(TPL[name]).join('');
  });
  if (enterId) { const row = $(`[data-list="${name}"] [data-id="${enterId}"]`); if (row) row.classList.add('enter'); }
  growAll();
}
function renderAllLists() { Object.keys(LISTS).forEach(n => renderList(n)); }

function calcDisplay(key) {
  const [k, sub] = key.split('.');
  switch (k) {
    case 'level': return C.level;
    case 'prof': return fmtMod(C.prof);
    case 'mod': return fmtMod(C.mods[sub]);
    case 'save': return fmtMod(C.saves[sub]);
    case 'skill': return fmtMod(C.skills[sub]);
    case 'init': return fmtMod(C.init);
    case 'passive': return C.passive;
    case 'passiveInv': return C.passiveInv;
    case 'passiveIns': return C.passiveIns;
    case 'ac': return C.ac;
    case 'hpMax': return C.hpMax;
    case 'spellDC': return C.spellDC ?? '—';
    case 'spellAtk': return C.spellAtk == null ? '—' : fmtMod(C.spellAtk);
    case 'spellMod': return state.spellcasting.ability === 'none' ? '—' : fmtMod(C.spellMod);
    case 'xpHint': return C.xpLevel > C.level ? `↑ рівень ${C.xpLevel}` : '';
    case 'hdTotal': return C.hdText;
    case 'carry': return `${round1(C.weight)} / ${C.capacity} фнт`;
    case 'coinTotal': return `${round1(C.coinGp)} ${coinAbbr('gp', true)}`;
    case 'attuned': return `${C.attuned} / ${C.attuneLimit}`;
    case 'round': return state.tracker.round;
    case 'classSummary': return classSummary(state);
    default: return '';
  }
}
function bump(el) {
  if (booting || reduceMotion.matches) return;
  el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
}
let prevHpMax = null, advTimer = 0;
const COIN_DEF = { cp: ['ММ', 'мідь', 'мм'], sp: ['СМ', 'срібло', 'см'], ep: ['ЕМ', 'електрум', 'ем'], gp: ['ЗМ', 'золото', 'зм'], pp: ['ПМ', 'платина', 'пм'] };
function coinAbbr(k, lower) { const v = String(state.coins.names?.[k]?.abbr || '').trim(); return v || tr(COIN_DEF[k][lower ? 2 : 0]); }
function coinName(k) { const v = String(state.coins.names?.[k]?.name || '').trim(); return v || tr(COIN_DEF[k][1]); }
function renderCoinNames() {
  Object.keys(COIN_DEF).forEach(k => {
    const a = $(`[data-coin-abbr="${k}"]`), n = $(`[data-coin-name="${k}"]`);
    if (a.textContent !== coinAbbr(k)) a.textContent = coinAbbr(k);
    if (n.textContent !== coinName(k)) n.textContent = coinName(k);
  });
  $('#coinNamesReset').hidden = !Object.values(state.coins.names || {}).some(x => String(x?.abbr || '').trim() || String(x?.name || '').trim());
}
function refresh() {
  C = compute(state);
  renderCoinNames();
  if (prevHpMax != null && C.hpMax !== prevHpMax && num(state.combat.hp.current) === prevHpMax) {
    state.combat.hp.current = C.hpMax; renderBound($('#hpBox'));
  }
  prevHpMax = C.hpMax;
  $$('[data-calc]').forEach(el => {
    const v = String(calcDisplay(el.dataset.calc));
    const auto = el.dataset.auto ? !!state.auto[el.dataset.auto] : true;
    if (el.tagName === 'INPUT') {
      el.readOnly = auto; el.classList.toggle('manual', !auto);
      if (el !== document.activeElement && el.value !== v) { el.value = v; bump(el); }
    } else if (el.textContent !== v) { el.textContent = v; bump(el); }
  });
  $$('[data-action="toggle-auto"]').forEach(b => b.setAttribute('aria-pressed', String(!!state.auto[b.dataset.key])));
  ABILITIES.forEach(a => { const b = $(`[data-action="toggle-save"][data-key="${a.id}"]`); b.dataset.level = state.saves[a.id] ? 1 : 0; b.setAttribute('aria-pressed', String(!!state.saves[a.id])); });
  SKILLS.forEach(s => { const b = $(`[data-action="cycle-skill"][data-key="${s.id}"]`); const l = num(state.skills[s.id]); b.dataset.level = l; b.title = ['Без майстерності', 'Майстерність', 'Експертиза'][l] + ' (клік, щоб змінити)'; });
  $('#inspirationBtn').setAttribute('aria-pressed', String(!!state.combat.inspiration));

  const conds = state.combat.conditions;
  $$('#conditions .chip').forEach(ch => ch.setAttribute('aria-pressed', String(conds.includes(ch.dataset.key))));
  const exh = num(state.combat.exhaustion);
  $$('#exhaustion .pip').forEach(p => p.classList.toggle('on', num(p.dataset.n) <= exh));
  $('#exhText').textContent = EXHAUSTION[exh];
  const active = CONDITIONS.filter(c => conds.includes(c.id));
  $('#condActive').innerHTML = active.map(c => `<li><b>${c.name}.</b> ${esc(c.desc)}</li>`).join('');

  const d = state.combat.death;
  $('#dsS').innerHTML = deathPips().map(i => `<button type="button" class="pip ok ${i <= d.s ? 'on' : ''}" data-action="death" data-kind="s" data-n="${i}" aria-label="Успіх ${i}"></button>`).join('');
  $('#dsF').innerHTML = deathPips().map(i => `<button type="button" class="pip bad ${i <= d.f ? 'on' : ''}" data-action="death" data-kind="f" data-n="${i}" aria-label="Провал ${i}"></button>`).join('');

  const hp = state.combat.hp; const cur = num(hp.current); const tmp = num(hp.temp);
  const pct = Math.max(0, Math.min(100, (cur / C.hpMax) * 100));
  const fill = $('#hpFill'); fill.style.width = pct + '%';
  fill.dataset.state = pct <= 0 ? 'down' : pct < 30 ? 'low' : pct < 60 ? 'mid' : 'ok';
  $('#hpTempFill').style.width = Math.min(100, (tmp / C.hpMax) * 100) + '%';
  $('#hpText').textContent = `${cur} / ${C.hpMax}${tmp ? ` (+${tmp})` : ''}`;
  $('#deathBox').classList.toggle('alert', cur <= 0);

  $('#hdList').innerHTML = Object.keys(C.hdPool).sort((a, b) => b - a).map(die => {
    const total = C.hdPool[die]; const spent = Math.min(total, num(state.combat.hdSpent[die])); const left = total - spent;
    return `<div class="hd-row"><b>d${die}</b>
      <button type="button" class="icon-btn" data-action="hd-delta" data-die="${die}" data-delta="1" aria-label="Витратити d${die}">−</button>
      <span><b>${left}</b> / ${total}</span>
      <button type="button" class="icon-btn" data-action="hd-delta" data-die="${die}" data-delta="-1" aria-label="Повернути d${die}">+</button></div>`;
  }).join('');

  const sc = state.spellcasting; const calc = C.slotCalc;
  if (state.auto.slots) {
    for (let i = 1; i <= 9; i++) { const s = sc.slots[i]; s.max = calc.regular[i - 1]; s.used = Math.min(num(s.used), s.max); }
    sc.pactSlot.max = calc.pact.max; sc.pactSlot.used = Math.min(num(sc.pactSlot.used), calc.pact.max);
  }
  const pactMax = num(sc.pactSlot.max); const pactBox = $('#pactBox');
  pactBox.hidden = pactMax <= 0;
  if (pactMax > 0) {
    const pips = $('#pactPips');
    if (pips.children.length !== pactMax) pips.innerHTML = Array.from({ length: pactMax }, (_, k) => `<button type="button" class="pip" data-action="pact-slot" data-n="${k + 1}" aria-label="Комірка договору ${k + 1}"></button>`).join('');
    $$('.pip', pips).forEach((p, k) => p.classList.toggle('on', k < num(sc.pactSlot.used)));
    $('#pactLevel').textContent = calc.pact.level || '—';
    $('#pactCount').textContent = `${Math.max(0, pactMax - num(sc.pactSlot.used))}/${pactMax}`;
  }
  $('#spellBook').classList.toggle('auto-slots', !!state.auto.slots);
  renderSpellCounts();
  if (state.auto.res) syncKeyedResources(false);
  for (let i = 1; i <= 9; i++) {
    const s = state.spellcasting.slots[i]; const box = $(`[data-slots="${i}"]`);
    if (box.children.length !== num(s.max)) box.innerHTML = Array.from({ length: num(s.max) }, (_, k) => `<button type="button" class="pip" data-action="slot" data-level="${i}" data-n="${k + 1}" aria-label="Комірка ${k + 1}"></button>`).join('');
    $$('.pip', box).forEach((p, k) => p.classList.toggle('on', k < num(s.used)));
    $(`[data-slot-count="${i}"]`).textContent = `${Math.max(0, num(s.max) - num(s.used))}/${num(s.max)}`;
    $(`[data-spell-level="${i}"]`).classList.toggle('has-slots', num(s.max) > 0);
  }
  $('#spellBook').classList.toggle('only-prepared', !!state.spellcasting.onlyPrepared);

  $$('[data-list="attacks"] [data-id]').forEach(row => {
    const atk = state.attacks.find(a => a.id === row.dataset.id); if (!atk) return;
    row.querySelector('[data-atk-hit]').textContent = fmtMod(attackHit(atk).hit);
    row.querySelector('[data-atk-dmg]').textContent = (damageExpr(atk) || '—') + (atk.dmgType ? ` ${atk.dmgType}` : '');
  });
  $$('[data-list="resources"] [data-id]').forEach(row => {
    const r = state.resources.find(x => x.id === row.dataset.id); if (!r) return;
    row.querySelector('[data-res-bar]').style.width = (num(r.max) > 0 ? Math.max(0, Math.min(100, num(r.cur) / num(r.max) * 100)) : 0) + '%';
  });
  $$('[data-me-hp]').forEach(el => { el.textContent = `ХП ${cur}/${C.hpMax}${tmp ? ` +${tmp}` : ''} · КБ ${C.ac}`; });
  $$('[data-list="combatants"] [data-id]').forEach(row => row.classList.toggle('current', row.dataset.id === state.tracker.currentId));
  $('#trkStart').hidden = state.tracker.active; $('#trkNext').hidden = !state.tracker.active; $('#trkEnd').hidden = !state.tracker.active;

  const load = C.weight / C.capacity;
  const cf = $('#carryFill'); cf.style.width = Math.min(100, load * 100) + '%'; cf.dataset.state = load > 1 ? 'down' : load > 0.66 ? 'low' : 'ok';
  $('#carryNote').textContent = load > 1 ? 'Перевантаження! Швидкість суттєво знижена.' : load > 0.66 ? 'Важка ноша — варто розвантажитися.' : '';
  $('#attuneBox').classList.toggle('alert', C.attuned > 3);

  $('#csName').textContent = state.name || tr('Новий персонаж');
  $('#csClass').textContent = `${classSummary(state)} · ${tr('рів.')} ${C.level}`;
  document.title = `${state.name || tr('Новий персонаж')} — ${tr('Лист персонажа 5E')}`;
  renderAvatar();
  clearTimeout(advTimer); advTimer = setTimeout(() => { if (typeof updateAdvBadge === "function") updateAdvBadge(); }, 250);
}
function renderSpellCounts() {
  const box = $('#spellCounts'); if (!box) return;
  const parts = C.spellCounts.map(o => {
    const name = CLASSES[o.cls]?.name || o.cls; const bits = [];
    if (o.cantrips != null) bits.push(`замовлянь <b>${o.cantrips}</b>`);
    if (o.known != null) bits.push(`відомих заклинань <b>${o.known}</b>`);
    if (o.prepared != null) bits.push(`підготовлених <b>${o.prepared}</b>`);
    if (o.book != null) bits.push(`у книзі ≥ <b>${o.book}</b>`);
    return bits.length ? `<span class="sc-cls"><em>${esc(name)}:</em> ${bits.join(' · ')}</span>` : '';
  }).filter(Boolean);
  const sum = (k) => C.spellCounts.reduce((s, o) => s + (num(o[k]) || 0), 0);
  const have = [];
  if (C.spellCounts.some(o => o.cantrips != null)) have.push(cmpTag('замовлянь', C.cantripsHave, sum('cantrips')));
  if (C.spellCounts.some(o => o.prepared != null)) have.push(cmpTag('підготовлено', C.preparedHave, sum('prepared') + C.spellCounts.reduce((s, o) => s + (o.prepared == null ? num(o.known) : 0), 0)));
  else if (C.spellCounts.some(o => o.known != null)) have.push(cmpTag('заклинань', C.spellsHave, sum('known')));
  box.innerHTML = parts.length ? `<div class="sc-rules">${parts.join('')}</div><div class="sc-have">У вас: ${have.join(' ')}</div>` : '<span class="muted small">Клас без заклинань (або оберіть підклас-заклинатель).</span>';
}
const cmpTag = (label, have, need) => `<span class="sc-tag ${have > need ? 'over' : have < need ? 'under' : 'ok'}">${label} ${have}/${need}</span>`;

function syncKeyedResources(addMissing) {
  const defs = Rules.resources(state, C.mods); let changedAny = false, added = 0;
  defs.forEach(d => {
    let r = state.resources.find(x => x.key === d.key);
    if (!r && addMissing) {
      r = state.resources.find(x => !x.key && x.name && [d.name, tr(d.name)].some(n => x.name.toLowerCase().startsWith(n.split(' (')[0].toLowerCase())));
      if (r) { r.key = d.key; } else { r = { ...NEW.resources(), key: d.key, name: tr(d.name), cur: d.max, max: d.max, reset: d.reset }; state.resources.push(r); added++; changedAny = true; return; }
    }
    if (!r || r.manual) return;
    if (r.max !== d.max || r.name !== tr(d.name) || r.reset !== d.reset) {
      const wasFull = num(r.cur) >= num(r.max);
      r.max = d.max; r.name = tr(d.name); r.reset = d.reset; r.cur = wasFull ? d.max : Math.min(num(r.cur), d.max); changedAny = true;
      const row = $(`[data-list="resources"] [data-id="${r.id}"]`);
      if (row) { ['name', 'max', 'cur', 'reset'].forEach(f => { const el = row.querySelector(`[data-field="${f}"]`); if (el && el !== document.activeElement) el.value = r[f]; }); }
    }
  });
  if (added) renderList('resources');
  return { changedAny, added };
}

function renderAvatar() {
  const src = state.avatar;
  $$('.avatar-img').forEach(img => { if (src) { if (img.getAttribute('src') !== src) img.src = src; img.hidden = false; } else { img.removeAttribute('src'); img.hidden = true; } });
  $$('.avatar-ph').forEach(p => { p.hidden = !!src; });
}
function renderAll() {
  renderBound(); renderAllLists(); applyLayout(); refresh(); applyTheme();
  growAll();
}

let saveTimer = 0, dirty = false;
function setStatus(text, bad) { const el = $('#saveStatus'); el.textContent = text; el.classList.toggle('bad', !!bad); el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); }
function scheduleSave() { dirty = true; setStatus('Зберігаю…'); clearTimeout(saveTimer); saveTimer = setTimeout(flushSave, 450); }
async function flushSave() {
  clearTimeout(saveTimer); if (!dirty || !state) return; dirty = false;
  state.updated = Date.now();
  try { await DB.put(state); setStatus('Збережено ✓'); }
  catch (e) { console.error(e); dirty = true; setStatus('Помилка збереження', true); toast('Не вдалося зберегти: ' + (e.message || e), { type: 'bad' }); }
}
function changed() { refresh(); scheduleSave(); }

function undoable(message, fn) {
  const snap = clone(state);
  fn(); renderAll(); scheduleSave();
  toast(message, { action: 'Скасувати', timeout: 6500, onAction: () => { state = snap; prevHpMax = null; renderAll(); scheduleSave(); toast('Скасовано'); } });
}

function toast(msg, { type = 'info', action, onAction, timeout = 3800 } = {}) {
  const el = h('div', { class: `toast ${type}`, role: 'status' }, h('span', {}, msg));
  let timer;
  const dismiss = () => { clearTimeout(timer); el.classList.remove('show'); setTimeout(() => el.remove(), 350); };
  if (action) el.append(h('button', { type: 'button', class: 'toast-act', onclick: () => { onAction && onAction(); dismiss(); } }, action));
  el.append(h('button', { type: 'button', class: 'toast-x', 'aria-label': 'Закрити', onclick: dismiss }, '✕'));
  const box = $('#toasts'); const host = $$('dialog[open]').pop() || document.body;
  if (box.parentNode !== host) host.append(box);
  box.append(el);
  requestAnimationFrame(() => el.classList.add('show'));
  timer = setTimeout(dismiss, timeout);
  el.addEventListener('pointerenter', () => clearTimeout(timer));
  el.addEventListener('pointerleave', () => { timer = setTimeout(dismiss, 2000); });
}
function confirmDialog(title, body, { ok = 'Так', danger = false } = {}) {
  return new Promise(res => {
    const d = $('#dlgConfirm');
    $('#confirmTitle').textContent = title;
    const b = $('#confirmBody'); b.innerHTML = ''; b.append(typeof body === 'string' ? h('p', {}, body) : body);
    const okBtn = $('#confirmOk'); okBtn.textContent = ok; okBtn.classList.toggle('bad', danger);
    const done = v => { d.removeEventListener('close', onClose); okBtn.onclick = null; res(v); };
    const onClose = () => done(d.returnValue === 'ok');
    d.returnValue = ''; d.addEventListener('close', onClose);
    okBtn.onclick = () => d.close('ok');
    d.showModal();
  });
}
function openDialog(id) { const d = $(id); if (!d.open) d.showModal(); }

const DEFAULT_ORDER = {};
function initSections() {
  $$('[data-stack]').forEach(st => { DEFAULT_ORDER[st.dataset.stack] = $$(':scope > .sec', st).map(s => s.dataset.sec); });
  $$('.sec').forEach(sec => {
    const head = $(':scope > .sec-head', sec); if (!head) return;
    head.append(h('div', { class: 'sec-ctrl' },
      h('button', { type: 'button', class: 'icon-btn', 'data-action': 'sec-move', 'data-dir': '-1', 'aria-label': 'Перемістити розділ вище', title: 'Вище' }, '▴'),
      h('button', { type: 'button', class: 'icon-btn', 'data-action': 'sec-move', 'data-dir': '1', 'aria-label': 'Перемістити розділ нижче', title: 'Нижче' }, '▾'),
      h('button', { type: 'button', class: 'icon-btn sec-toggle', 'data-action': 'sec-collapse', 'aria-expanded': 'true', 'aria-label': 'Згорнути розділ', title: 'Згорнути' }, '−')));
  });
}
function applyLayout() {
  $$('[data-stack]').forEach(st => {
    const key = st.dataset.stack;
    const order = [...(state.meta.layout[key] || []), ...DEFAULT_ORDER[key]];
    const seen = new Set();
    order.forEach(id => { if (seen.has(id)) return; seen.add(id); const s = $(`:scope > [data-sec="${id}"]`, st); if (s) st.append(s); });
  });
  $$('.sec').forEach(sec => setSectionCollapsed(sec, state.meta.collapsed.includes(sec.dataset.sec)));
}
function setSectionCollapsed(sec, v) {
  sec.classList.toggle('collapsed', v);
  const b = $(':scope > .sec-head .sec-toggle', sec);
  if (b) { b.setAttribute('aria-expanded', String(!v)); b.textContent = v ? '+' : '−'; b.title = v ? 'Розгорнути' : 'Згорнути'; }
}
function saveLayout(stack) {
  state.meta.layout[stack.dataset.stack] = $$(':scope > .sec', stack).map(s => s.dataset.sec);
  scheduleSave();
}

function switchTab(id) {
  $$('.tab').forEach(t => { const on = t.dataset.tab === id; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
  $$('.tab-panel').forEach(p => p.classList.toggle('active', p.dataset.panel === id));
  settings.tab = id; saveSettings();
  requestAnimationFrame(() => growAll());
}

function grow(t) { if (FIELD_SIZING) return; t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }
function growAll() { if (FIELD_SIZING) return; $$('textarea').forEach(t => { if (t.offsetParent) grow(t); }); }

let appliedTheme = null; const appliedScene = { el: null, fx: null };
function sceneConfig() {
  const t = currentTheme(); const s = state.meta.scene;
  if (s && s.custom) return Scene.normalizeScene(s);
  const [key, op] = THEME_SCENE[t.id] || ['empty', 1];
  const base = Scene.fromPreset(key);
  base.custom = false; base.opacity = op; base.particles = t.fx || []; base.overlays = String(t.overlay || '').split(' ').filter(Boolean);
  if (s) ['speed', 'density', 'sheetAlpha', 'boxAlpha'].forEach(k => { if (s[k] != null) base[k] = s[k]; });
  return base;
}
function currentTheme() {
  let id = state.meta.theme;
  if (state.meta.themeByClass) { const cls = state.classes[0]?.cls; if (THEME_BY_ID['cls-' + cls]) id = 'cls-' + cls; }
  return THEME_BY_ID[id] || THEME_BY_ID.parchment;
}
function makeBg(t) {
  const v = t.vars;
  return `radial-gradient(ellipse 80% 60% at 15% 0%, ${v.bg3}88, transparent 65%),
    radial-gradient(ellipse 70% 60% at 100% 100%, ${v.bg3}66, transparent 60%),
    linear-gradient(165deg, ${v.bg1} 0%, ${v.bg2} 55%, ${v.bg1} 100%)`;
}
const COLOR_FIELDS = [['bg1', 'Фон — основний'], ['bg2', 'Фон — середина'], ['bg3', 'Фон — відблиски'], ['paper', 'Аркуш'], ['paper2', 'Блоки та поля'], ['ink', 'Текст'], ['muted', 'Підписи'], ['accent', 'Акцент'], ['accent2', 'Другий акцент'], ['frame', 'Рамки']];
function themeVars() {
  const v = { ...currentTheme().vars, ...(state.meta.colors || {}) };
  if (state.meta.accent) v.accent = state.meta.accent;
  return v;
}
function isDarkColor(hex) {
  const n = parseInt(String(hex).slice(1, 7), 16); if (isNaN(n)) return false;
  return (0.2126 * (n >> 16 & 255) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255 < 0.5;
}
function applyTheme() {
  const t = currentTheme(); const root = document.documentElement; const vars = themeVars();
  Object.entries(vars).forEach(([k, v]) => root.style.setProperty('--' + k, v));
  root.dataset.mode = state.meta.colors?.paper ? (isDarkColor(vars.paper) ? 'dark' : 'light') : (t.dark ? 'dark' : 'light');
  const sc = sceneConfig();
  root.dataset.overlay = sc.overlays.join(' ');
  root.style.setProperty('--sheet-a', num(sc.sheetAlpha, 72) + '%');
  root.style.setProperty('--box-a', num(sc.boxAlpha, 93) + '%');
  $('meta[name="theme-color"]').setAttribute('content', vars.bg2);
  const bgSig = [vars.bg1, vars.bg2, vars.bg3].join();
  if (appliedTheme !== bgSig) {
    const stage = $('#bgStage'); const layer = h('div', { class: 'bg-layer' }); layer.style.background = makeBg({ vars });
    stage.append(layer);
    requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('show')));
    [...stage.children].filter(c => c !== layer).forEach(o => setTimeout(() => o.remove(), 1100));
    appliedTheme = bgSig;
  }
  const elSig = JSON.stringify([sc.elements, sc.opacity]);
  if (elSig !== appliedScene.el) { Scene.apply(sc); appliedScene.el = elSig; }
  const fires = Scene.fireLayers();
  const fxSig = JSON.stringify([sc.particles, fires.map(f => f.n)]);
  if (fxSig !== appliedScene.fx) { FX.set([...sc.particles, ...fires]); appliedScene.fx = fxSig; }
  FX.setGlobal({ speed: num(sc.speed, 1), density: num(sc.density, 1) });
  document.documentElement.style.setProperty('--scene-speed', String(Math.max(0.05, num(sc.speed, 1))));
  const bgc = $('#bgCustom');
  if (state.meta.bg) { bgc.style.backgroundImage = `url("${state.meta.bg}")`; bgc.classList.add('show'); }
  else { bgc.classList.remove('show'); bgc.style.backgroundImage = ''; }
  root.style.setProperty('--boot-bg', makeBg({ vars }));
  try { localStorage.setItem('dnd.themeSnap', JSON.stringify({ css: root.style.cssText, mode: root.dataset.mode, overlay: root.dataset.overlay, tc: vars.bg2 })); } catch {}
  if ($('#dlgThemes').open) renderThemePicker();
}
function renderThemePicker() {
  const cur = currentTheme().id;
  const card = t => `<button type="button" class="theme-card ${t.id === cur ? 'on' : ''}" data-action="set-theme" data-theme="${t.id}" aria-pressed="${t.id === cur}">
      <span class="tc-bg" style="background:${esc(makeBg(t))}"><span class="tc-paper" style="background:${t.vars.paper};color:${t.vars.ink};border-color:${t.vars.frame}">
        <i style="background:${t.vars.accent}"></i><i style="background:${t.vars.accent2}"></i>Аа</span></span>
      <span class="tc-name">${t.name}</span></button>`;
  $('#themesWorld').innerHTML = THEMES.filter(t => t.group === 'world').map(card).join('');
  $('#themesClass').innerHTML = THEMES.filter(t => t.group === 'class').map(card).join('');
  $('#themeByClass').checked = !!state.meta.themeByClass;
  renderColorGrid();
  $('#animToggle').checked = !!settings.animations;
  $('#bgRemove').hidden = !state.meta.bg;
}

function renderColorGrid() {
  const grid = $('#colorGrid'); const vars = themeVars(); const own = { ...(state.meta.colors || {}), ...(state.meta.accent ? { accent: state.meta.accent } : {}) };
  if (!grid.children.length) grid.innerHTML = COLOR_FIELDS.map(([k, l]) => `<label class="cc-f"><input type="color" data-color="${k}"><span>${l}</span></label>`).join('');
  $$('[data-color]', grid).forEach(inp => {
    const k = inp.dataset.color;
    if (inp !== document.activeElement) inp.value = /^#[0-9a-f]{6}$/i.test(vars[k]) ? vars[k] : '#000000';
    inp.closest('.cc-f').classList.toggle('on', !!own[k]);
  });
  $('#colorsReset').hidden = !Object.keys(own).length;
}
function rollDie(sides) {
  const a = new Uint32Array(1); const lim = Math.floor(0x100000000 / sides) * sides;
  do crypto.getRandomValues(a); while (a[0] >= lim);
  return (a[0] % sides) + 1;
}
function parseDice(expr) {
  const src = String(expr || '').toLowerCase().replace(/\s+/g, '').replace(/[кд]/g, 'd');
  if (!src) return null;
  const re = /([+-]?)(?:(\d*)d(\d+)|(\d+))/y; const terms = []; let m; re.lastIndex = 0;
  while (re.lastIndex < src.length) {
    m = re.exec(src); if (!m) return null;
    const sign = m[1] === '-' ? -1 : 1;
    if (m[3]) { const count = m[2] === '' ? 1 : num(m[2]); const sides = num(m[3]); if (count > 100 || sides < 1 || sides > 1000) return null; terms.push({ sign, count, sides }); }
    else terms.push({ sign, flat: num(m[4]) });
  }
  return terms.length ? terms : null;
}
function rollExpr(expr, label, { crit = false } = {}) {
  const terms = parseDice(expr);
  if (!terms) { toast(`Не розумію вираз «${expr}». Приклад: 2d6+3`, { type: 'bad' }); return null; }
  const dice = []; let total = 0; const parts = [];
  terms.forEach(t => {
    if (t.flat != null) { total += t.sign * t.flat; parts.push(`${t.sign < 0 ? '−' : '+'} ${t.flat}`); return; }
    const count = crit ? t.count * 2 : t.count; const vals = [];
    for (let i = 0; i < count; i++) { const v = rollDie(t.sides); vals.push(v); dice.push({ sides: t.sides, value: v }); }
    const sum = vals.reduce((a, b) => a + b, 0); total += t.sign * sum;
    parts.push(`${t.sign < 0 ? '−' : '+'} ${count}d${t.sides} (${vals.join(', ')})`);
  });
  const res = { label, total, dice, detail: parts.join(' ').replace(/^\+ /, ''), crit };
  showRoll(res); return res;
}
function rollMode(ev) {
  if (ev && ev.shiftKey) return 'adv';
  if (ev && (ev.ctrlKey || ev.metaKey || ev.altKey)) return 'dis';
  return settings.diceMode;
}
function d20Roll(label, mod, ev, extra = {}) {
  const mode = rollMode(ev);
  const a = rollDie(20); const b = mode !== 'normal' ? rollDie(20) : null;
  let keep = 0;
  if (mode === 'adv' && b > a) keep = 1;
  if (mode === 'dis' && b < a) keep = 1;
  const kept = keep ? b : a;
  const dice = [{ sides: 20, value: a, dropped: b != null && keep === 1 }];
  if (b != null) dice.push({ sides: 20, value: b, dropped: keep === 0 });
  const total = kept + mod;
  const res = {
    label, total, dice, mode, crit: kept === 20, fumble: kept === 1,
    detail: `d20 (${b != null ? `${a}, ${b}` : a}) ${mod >= 0 ? '+' : '−'} ${Math.abs(mod)}`, ...extra
  };
  if (extra.dc != null) res.verdict = total >= extra.dc ? 'Успіх' : 'Провал';
  if (state.combat.exhaustion >= 1 && mode !== 'dis' && /перевірка|навичка/i.test(label)) res.note = 'Виснаження: перевірки мають заваду';
  showRoll(res); return res;
}
const rollHistory = [];
let rollTimer = 0;
function showRoll(res) {
  rollHistory.unshift({ ...res, time: new Date() }); if (rollHistory.length > 40) rollHistory.pop();
  renderHistory();
  const card = $('#rollCard');
  const modeTxt = res.mode === 'adv' ? 'з перевагою' : res.mode === 'dis' ? 'із завадою' : '';
  card.innerHTML = '';
  card.className = 'roll-card' + (res.crit ? ' crit' : '') + (res.fumble ? ' fumble' : '');
  const diceRow = h('div', { class: 'rc-dice' }, res.dice.slice(0, 12).map(d => h('span', { class: 'die' + (d.dropped ? ' dropped' : '') + (d.sides === 20 ? ' d20' : ''), 'data-final': d.value, 'data-sides': d.sides }, '?')));
  const totalEl = h('div', { class: 'rc-total' }, '…');
  card.append(...[
    h('button', { type: 'button', class: 'rc-close', 'aria-label': 'Закрити', onclick: () => { card.hidden = true; } }, '✕'),
    h('div', { class: 'rc-label' }, res.label, modeTxt ? h('em', {}, ' · ' + modeTxt) : null),
    diceRow, totalEl,
    h('div', { class: 'rc-detail' }, res.detail),
    res.verdict ? h('div', { class: 'rc-verdict ' + (res.verdict === 'Успіх' ? 'ok' : 'bad') }, res.verdict) : null,
    res.crit && res.dice[0]?.sides === 20 ? h('div', { class: 'rc-tag' }, 'Природна 20!') : null,
    res.fumble ? h('div', { class: 'rc-tag bad' }, 'Природна 1…') : null,
    res.note ? h('div', { class: 'rc-detail' }, res.note) : null,
    res.actions ? h('div', { class: 'rc-actions' }, res.actions.map(a => h('button', { type: 'button', class: 'btn small', onclick: a.fn }, a.label))) : null
  ].filter(Boolean));
  card.hidden = false;
  card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  const faces = $$('.die', card);
  const finish = () => { faces.forEach(f => { f.textContent = f.dataset.final; f.classList.add('done'); }); totalEl.textContent = res.total; totalEl.classList.add('done'); };
  if (reduceMotion.matches) finish();
  else {
    let n = 0; const iv = setInterval(() => {
      faces.forEach(f => { f.textContent = rollDie(num(f.dataset.sides)); });
      totalEl.textContent = '…';
      if (++n >= 9) { clearInterval(iv); finish(); }
    }, 55);
  }
  clearTimeout(rollTimer);
  rollTimer = setTimeout(() => { if (!card.matches(':hover')) card.hidden = true; }, res.actions ? 9000 : 5200);
}
function renderHistory() {
  const ul = $('#rollHistory'); if (!ul) return;
  ul.innerHTML = rollHistory.map(r => `<li class="${r.crit ? 'crit' : ''} ${r.fumble ? 'fumble' : ''}"><b>${r.total}</b><span>${esc(r.label)}<small>${esc(r.detail)}</small></span><time>${r.time.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}</time></li>`).join('') || '<li class="muted">Ще немає кидків</li>';
}
function renderDiceMode() {
  $$('[data-action="dice-mode"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === settings.diceMode)));
  $('#diceFab').dataset.mode = settings.diceMode;
}
function rollAttack(atk, ev) {
  const { hit } = attackHit(atk);
  const res = d20Roll(`${atk.name || 'Атака'}: влучання`, hit, ev);
  const expr = damageExpr(atk);
  if (expr) {
    res.actions = [{ label: res.crit ? 'Шкода (критична!)' : 'Кинути шкоду', fn: () => rollExpr(expr, `${atk.name || 'Атака'}: шкода${res.crit ? ' (крит)' : ''}`, { crit: res.crit }) }];
    showRollActions(res);
  }
}
function showRollActions(res) {
  const card = $('#rollCard'); if (!res.actions) return;
  card.append(h('div', { class: 'rc-actions' }, res.actions.map(a => h('button', { type: 'button', class: 'btn small', onclick: a.fn }, a.label))));
  clearTimeout(rollTimer); rollTimer = setTimeout(() => { if (!card.matches(':hover')) card.hidden = true; }, 9000);
}

function hpAmount() { const el = $('#hpAmount'); const v = Math.max(0, Math.floor(num(el.value))); el.value = ''; return v; }
function flashHp(kind) { const b = $('#hpBox'); b.classList.remove('hit', 'heal'); void b.offsetWidth; b.classList.add(kind); }
function applyDamage(n) {
  if (!(n > 0)) return toast('Вкажіть кількість шкоди', { type: 'bad' });
  const hp = state.combat.hp; const before = num(hp.current);
  const fromTemp = Math.min(num(hp.temp), n); hp.temp = num(hp.temp) - fromTemp;
  const rest = n - fromTemp; hp.current = Math.max(0, before - rest);
  flashHp('hit'); renderBound(); changed();
  if (before > 0 && rest - before >= C.hpMax) toast('Масивна шкода: за правилами це миттєва смерть.', { type: 'bad', timeout: 7000 });
  else if (before > 0 && hp.current === 0) toast('Хіти на нулі — час для кидків від смерті!', { type: 'bad' });
  if (state.combat.concentration && rest + fromTemp > 0) {
    const dc = Math.max(10, Math.floor(n / 2));
    toast(`Перевірка концентрації (${state.combat.concentration}): Сл ${dc}`, { action: 'Кинути', timeout: 9000, onAction: () => d20Roll(`Концентрація, рят. кидок СТА (Сл ${dc})`, C.saves.con, null, { dc }) });
  }
}
function applyHeal(n) {
  if (!(n > 0)) return toast('Вкажіть кількість лікування', { type: 'bad' });
  const hp = state.combat.hp;
  if (num(hp.current) <= 0) state.combat.death = { s: 0, f: 0 };
  hp.current = Math.min(C.hpMax, num(hp.current) + n);
  flashHp('heal'); renderBound(); changed();
}
function applyTemp(n) {
  if (!(n > 0)) return toast('Вкажіть кількість тимчасових хітів', { type: 'bad' });
  const hp = state.combat.hp;
  if (n <= num(hp.temp)) toast('Тимчасові хіти не складаються — залишено більше значення.');
  hp.temp = Math.max(num(hp.temp), n); flashHp('heal'); renderBound(); changed();
}
const deathN = () => Math.max(1, num(HR().deathSaves, 3));
const deathPips = () => Array.from({ length: deathN() }, (_, i) => i + 1);
const hdRegain = () => { const m = HR().hdLong; return m === 'all' ? C.level : m === 'none' ? 0 : Math.max(1, Math.floor(C.level / 2)); };
function deathRoll() {
  const r = rollDie(20); const d = state.combat.death; let detail; const N = deathN(), DC = num(HR().deathDC, 10);
  if (r === 20) { state.combat.hp.current = 1; d.s = 0; d.f = 0; detail = 'Природна 20: персонаж приходить до тями з 1 хітом!'; }
  else if (r === 1) { d.f = Math.min(N, d.f + 2); detail = 'Природна 1: два провали'; }
  else if (r >= DC) { d.s = Math.min(N, d.s + 1); detail = `Успіх (${DC}+)`; }
  else { d.f = Math.min(N, d.f + 1); detail = `Провал (менше ${DC})`; }
  showRoll({ label: 'Кидок від смерті', total: r, dice: [{ sides: 20, value: r }], detail, crit: r === 20, fumble: r === 1 });
  if (d.s >= N) toast(`${N} успіх(и) — персонаж стабілізований.`, { type: 'ok' });
  if (d.f >= N) toast(`${N} провал(и)… персонаж загинув.`, { type: 'bad', timeout: 8000 });
  renderBound(); changed();
}

let restSnapshot = null, restDone = false;
function openShortRest() { restSnapshot = clone(state); restDone = false; renderShortRest(); openDialog('#dlgRest'); }
function renderShortRest() {
  const con = C.mods.con; const hp = state.combat.hp;
  const box = $('#restBody'); box.innerHTML = '';
  box.append(h('p', { class: 'rest-hp' }, 'Хіти: ', h('b', {}, `${num(hp.current)} / ${C.hpMax}`)));
  const dice = Object.keys(C.hdPool).sort((a, b) => b - a);
  box.append(h('div', { class: 'rest-dice' }, dice.map(die => {
    const total = C.hdPool[die]; const left = total - Math.min(total, num(state.combat.hdSpent[die]));
    return h('div', { class: 'rest-die' }, h('span', {}, `d${die}: `, h('b', {}, left), ` / ${total}`),
      h('button', { type: 'button', class: 'btn', 'data-action': 'rest-hd', 'data-die': die, disabled: left <= 0 }, `d${die} ${fmtMod(con)}`));
  })));
  const res = state.resources.filter(r => r.reset === 'short' && r.name);
  const restored = [...res.map(r => r.name), ...(state.spellcasting.pact ? ['комірки заклинань'] : []), ...(num(state.spellcasting.pactSlot.max) ? ['комірки договору'] : [])];
  box.append(h('p', { class: 'muted' }, restored.length ? `Після відпочинку відновиться: ${restored.join(', ')}.` : 'Ресурсів, що відновлюються на короткому відпочинку, немає.'));
}
function finishShortRest() {
  state.resources.forEach(r => { if (r.reset === 'short') r.cur = num(r.max); });
  if (state.spellcasting.pact) for (let i = 1; i <= 9; i++) state.spellcasting.slots[i].used = 0;
  state.spellcasting.pactSlot.used = 0;
  restDone = true; $('#dlgRest').close(); renderAll(); scheduleSave();
  toast('Короткий відпочинок завершено', { type: 'ok' });
}
async function longRest() {
  const list = h('ul', { class: 'rest-list' },
    h('li', {}, `Хіти відновляться до максимуму (${C.hpMax}), тимчасові хіти зникнуть`),
    h('li', {}, `Повернеться кісток хітів: ${hdRegain()}`),
    h('li', {}, 'Усі комірки заклинань і ресурси відновляться'),
    h('li', {}, 'Кидки від смерті скинуться, виснаження зменшиться на 1'));
  if (!await confirmDialog('Довгий відпочинок', list, { ok: 'Відпочити' })) return;
  undoable('Довгий відпочинок завершено', () => {
    const hp = state.combat.hp; hp.current = C.hpMax; hp.temp = 0;
    let regain = hdRegain();
    Object.keys(C.hdPool).sort((a, b) => b - a).forEach(die => { const sp = num(state.combat.hdSpent[die]); const back = Math.min(sp, regain); state.combat.hdSpent[die] = sp - back; regain -= back; });
    for (let i = 1; i <= 9; i++) state.spellcasting.slots[i].used = 0;
    state.spellcasting.pactSlot.used = 0;
    state.resources.forEach(r => { if (r.reset !== 'none') r.cur = num(r.max); });
    state.combat.death = { s: 0, f: 0 };
    state.combat.exhaustion = Math.max(0, num(state.combat.exhaustion) - 1);
  });
}

function trackerSort() {
  state.tracker.combatants.sort((a, b) => num(b.init) - num(a.init));
  renderList('combatants'); changed();
}
function trackerStart() {
  const t = state.tracker; if (!t.combatants.length) return toast('Додайте учасників бою', { type: 'bad' });
  t.combatants.sort((a, b) => num(b.init) - num(a.init));
  t.active = true; t.round = 1; t.currentId = t.combatants[0].id;
  renderList('combatants'); changed(); toast('Бій почався! Раунд 1');
}
function trackerNext() {
  const t = state.tracker; if (!t.combatants.length) return;
  let i = t.combatants.findIndex(c => c.id === t.currentId);
  i = (i + 1) % t.combatants.length;
  if (i === 0) {
    t.round++;
    const ended = [];
    t.effects.forEach(e => { if (num(e.rounds) > 0) { e.rounds = num(e.rounds) - 1; if (e.rounds === 0) ended.push(e.name || 'Ефект'); } });
    renderList('effects');
    ended.forEach(n => toast(`Ефект «${n}» закінчився`, { type: 'bad' }));
    toast(`Раунд ${t.round}`);
  }
  t.currentId = t.combatants[i].id;
  changed();
  const row = $(`[data-list="combatants"] [data-id="${t.currentId}"]`);
  if (row) row.scrollIntoView({ block: 'nearest', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
}
function trackerEnd() {
  const t = state.tracker; t.active = false; t.currentId = null; t.round = 1; changed(); toast('Бій завершено');
}
function addMeToTracker() {
  const t = state.tracker; if (t.combatants.some(c => c.me)) return toast('Ваш персонаж уже в трекері');
  const r = rollDie(20);
  const me = { ...NEW.combatants(), name: state.name || 'Мій персонаж', init: r + C.init, me: true };
  t.combatants.push(me); renderList('combatants', me.id); changed();
  showRoll({ label: 'Ініціатива', total: r + C.init, dice: [{ sides: 20, value: r }], detail: `d20 (${r}) ${fmtMod(C.init)}`, crit: r === 20, fumble: r === 1 });
}

async function openCharacter(c) {
  await flushSave();
  state = normalize(c); settings.currentId = state.id; saveSettings();
  prevHpMax = null; booting = true; renderAll(); booting = false;
}
async function renderCharList() {
  const all = (await DB.all()).sort((a, b) => (b.updated || 0) - (a.updated || 0));
  const ul = $('#charList'); ul.innerHTML = '';
  all.forEach(c => {
    const t = THEME_BY_ID[c.meta?.themeByClass ? 'cls-' + c.classes?.[0]?.cls : c.meta?.theme] || THEME_BY_ID.parchment;
    const lvl = (c.classes || []).reduce((s, k) => s + num(k.level), 0) || 1;
    ul.append(h('li', { class: 'char-card' + (c.id === state.id ? ' current' : ''), 'data-cid': c.id, style: `--cc:${c.meta?.accent || t.vars.accent}` },
      h('div', { class: 'cc-ava', 'data-notr': '' }, safeImage(c.avatar) ? h('img', { src: c.avatar, alt: '' }) : h('span', {}, (c.name || '?').slice(0, 1).toUpperCase())),
      h('div', { class: 'cc-info' }, h('b', { 'data-notr': '' }, c.name || tr('Без імені')), h('span', { 'data-notr': '' }, `${classSummary(normalizeLite(c))} · ${tr('рів.')} ${lvl}`),
        h('small', {}, `${t.name} · змінено ${new Date(c.updated || Date.now()).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'short' })}`)),
      h('div', { class: 'cc-actions' },
        h('button', { type: 'button', class: 'btn small', 'data-action': 'char-open' }, c.id === state.id ? 'Відкрито' : 'Відкрити'),
        h('button', { type: 'button', class: 'icon-btn', 'data-action': 'char-dup', 'aria-label': 'Дублювати', title: 'Дублювати' }, '⧉'),
        h('button', { type: 'button', class: 'icon-btn', 'data-action': 'char-export', 'aria-label': 'Експорт JSON', title: 'Експорт JSON' }, '⤓'),
        h('button', { type: 'button', class: 'icon-btn del', 'data-action': 'char-del', 'aria-label': 'Видалити', title: 'Видалити' }, '✕'))));
  });
}
const normalizeLite = c => ({ classes: c.classes || [] });
async function newCharacterAction() {
  await flushSave(); const c = newCharacter(); c.meta.theme = state?.meta.theme || 'parchment';
  await DB.put(c); await openCharacter(c); $('#dlgChars').close(); toast('Створено нового персонажа'); $('[data-bind="name"]').focus();
}
async function charAction(action, id) {
  await flushSave();
  const all = await DB.all(); const c = all.find(x => x.id === id); if (!c) return;
  if (action === 'char-open') { await openCharacter(c); $('#dlgChars').close(); }
  if (action === 'char-dup') { const copy = normalize(clone(c)); copy.id = uid(); copy.name = (c.name || 'Персонаж') + ' (копія)'; copy.created = copy.updated = Date.now(); await DB.put(copy); renderCharList(); toast('Персонажа продубльовано'); }
  if (action === 'char-export') download(`${fileSlug(c.name)}.dnd.json`, JSON.stringify(c, null, 2));
  if (action === 'char-del') {
    if (!await confirmDialog('Видалити персонажа?', `«${c.name || 'Без імені'}» буде видалено з цього браузера назавжди. Порада: спершу експортуйте JSON.`, { ok: 'Видалити', danger: true })) return;
    await DB.del(id);
    if (id === state.id) { const rest = (await DB.all()).sort((a, b) => b.updated - a.updated); dirty = false; await openCharacter(rest[0] || newCharacter()); if (!rest.length) await DB.put(state); }
    renderCharList(); toast('Персонажа видалено');
  }
}
async function importFile(file) {
  try {
    const obj = JSON.parse(await file.text());
    let list;
    if (obj && obj.type === 'dnd-sheet-bundle' && Array.isArray(obj.characters)) list = obj.characters.map(normalize);
    else if (obj && num(obj.version) >= 2) list = [normalize(obj)];
    else if (obj && ('charName' in obj || 'score_str' in obj)) list = [migrateV1(obj)];
    else throw new Error('Невідомий формат файлу');
    const existing = new Map((await DB.all()).map(c => [c.id, c]));
    for (const c of list) {
      const ex = existing.get(c.id);
      if (ex && ex.updated === c.updated) continue;
      if (ex) c.id = uid();
      await DB.put(c);
    }
    await openCharacter(list[list.length - 1]);
    if ($('#dlgChars').open) renderCharList();
    toast(list.length > 1 ? `Імпортовано персонажів: ${list.length}` : `Персонажа «${list[0].name || 'Без імені'}» імпортовано`, { type: 'ok' });
  } catch (e) { console.error(e); toast('Помилка імпорту: ' + e.message, { type: 'bad' }); }
}
async function exportAll() {
  await flushSave();
  const all = await DB.all();
  download(`dnd-backup-${today()}.json`, JSON.stringify({ type: 'dnd-sheet-bundle', version: 2, exported: new Date().toISOString(), characters: all }, null, 2));
}
function toMarkdown(c) {
  const k = compute(c); const L = []; const t = s => U(String(s || '').trim()); const U = s => s ? '\u0001' + s + '\u0002' : '';
  L.push(`# ${c.name ? U(c.name) : 'Без імені'}`);
  L.push(`*${U(classSummary(c))} · рівень ${k.level}*  `);
  L.push([c.race, c.background, c.alignment].filter(Boolean).map(U).join(' · '));
  L.push('', `**КБ** ${k.ac} · **Хіти** ${c.combat.hp.current}/${k.hpMax}${c.combat.hp.temp ? ` (+${c.combat.hp.temp})` : ''} · **Ініціатива** ${fmtMod(k.init)} · **Швидкість** ${U(String(c.combat.speed ?? ''))} · **Бонус майстерності** ${fmtMod(k.prof)} · **Пасивна Уважність** ${k.passive}`);
  L.push('', '| ' + ABILITIES.map(a => a.short).join(' | ') + ' |', '|' + ABILITIES.map(() => ':-:').join('|') + '|', '| ' + ABILITIES.map(a => `${c.abilities[a.id]} (${fmtMod(k.mods[a.id])})`).join(' | ') + ' |');
  const sv = ABILITIES.filter(a => c.saves[a.id]).map(a => `${a.name} ${fmtMod(k.saves[a.id])}`);
  if (sv.length) L.push('', `**Рятівні кидки:** ${sv.join(', ')}`);
  const sk = SKILLS.filter(s => num(c.skills[s.id]) > 0).map(s => `${s.name} ${fmtMod(k.skills[s.id])}${num(c.skills[s.id]) === 2 ? ' (експертиза)' : ''}`);
  if (sk.length) L.push(`**Навички:** ${sk.join(', ')}`);
  if (c.combat.senses) L.push(`**Чуття:** ${t(c.combat.senses)}`);
  const langs = [c.profs.languages, c.profs.weapons, c.profs.tools].map(t).filter(Boolean);
  if (langs.length) L.push(`**Володіння:** ${langs.join('; ')}`);
  if (c.attacks.length) {
    L.push('', '## Атаки');
    const prevC = C; C = k;
    c.attacks.forEach(a => L.push(`- **${a.name ? U(a.name) : 'Атака'}** ${fmtMod(attackHit(a).hit)} · ${damageExpr(a) || '—'} ${t(a.dmgType)}${t(a.notes) ? ` — ${t(a.notes)}` : ''}`));
    C = prevC;
  }
  if (c.resources.length) { L.push('', '## Ресурси'); c.resources.forEach(r => L.push(`- ${t(r.name)}: ${r.cur}/${r.max}`)); }
  if (c.features.length) { L.push('', '## Риси та здібності'); c.features.forEach(f => L.push(`### ${f.name ? U(f.name) : 'Здібність'}${f.source ? ` *(${t(f.source)})*` : ''}`, t(f.desc), '')); }
  if (c.spells.length) {
    L.push('', '## Заклинання');
    if (c.spellcasting.ability !== 'none') L.push(`Характеристика: ${AB[c.spellcasting.ability].name} · Сл ${k.spellDC} · Атака ${fmtMod(k.spellAtk)}`);
    for (let i = 0; i <= 9; i++) {
      const sp = c.spells.filter(s => num(s.level) === i); if (!sp.length) continue;
      const slots = i > 0 ? ` (комірки ${c.spellcasting.slots[i].max - c.spellcasting.slots[i].used}/${c.spellcasting.slots[i].max})` : '';
      L.push(`**${i === 0 ? 'Замовляння' : i + ' рівень'}${slots}:** ` + sp.map(s => `${t(s.name)}${s.conc ? ' (К)' : ''}${s.ritual ? ' (Р)' : ''}${i > 0 && !s.prepared ? ' ·не підг.' : ''}`).join(', '));
    }
  }
  L.push('', '## Спорядження', `Монети: ${['pp', 'gp', 'ep', 'sp', 'cp'].map(x => `${c.coins[x]} ${U(coinAbbr(x, true))}`).join(', ')}`);
  c.items.forEach(i => L.push(`- ${i.name ? U(i.name) : 'Предмет'}${num(i.qty) !== 1 ? ` ×${i.qty}` : ''}${i.equipped ? ' [Е]' : ''}${i.attuned ? ' ✦' : ''}`));
  const bio = [['Риси характеру', c.bio.traits], ['Ідеали', c.bio.ideals], ['Прив’язаності', c.bio.bonds], ['Вади', c.bio.flaws], ['Зовнішність', c.bio.appearance], ['Передісторія', c.bio.backstory], ['Союзники та організації', c.bio.allies]].filter(([, v]) => t(v));
  if (bio.length) { L.push('', '## Особистість та історія'); bio.forEach(([n, v]) => L.push(`**${n}.** ${t(v)}`, '')); }
  if (c.notes.length) { L.push('', '## Журнал'); c.notes.forEach(n => L.push(`### ${n.title ? U(n.title) : 'Запис'}${n.date ? ` · ${U(n.date)}` : ''}`, t(n.text), '')); }
  return L.map(l => l.split(/(\u0001[^\u0002]*\u0002)/).map(p => p[0] === '\u0001' ? p.slice(1, -1) : tr(p)).join('')).join('\n').replace(/\n{3,}/g, '\n\n');
}

let searchResults = [];
function buildSearchIndex() {
  const r = []; const add = (label, sub, text, target) => r.push({ label, sub, hay: `${label} ${text}`.toLowerCase(), text: String(text || ''), target });
  SKILLS.forEach(s => add(s.name, 'Навичка · ' + AB[s.attr].name, s.eng, { sel: `[data-skill="${s.id}"]` }));
  state.attacks.forEach(a => add(a.name || 'Атака', 'Атака', `${a.notes} ${a.dmgType}`, { list: 'attacks', id: a.id }));
  state.features.forEach(a => add(a.name || 'Здібність', 'Риса / здібність', `${a.source} ${a.desc}`, { list: 'features', id: a.id }));
  state.resources.forEach(a => add(a.name || 'Ресурс', 'Ресурс', '', { list: 'resources', id: a.id }));
  state.items.forEach(a => add(a.name || 'Предмет', 'Спорядження', a.desc, { list: 'items', id: a.id }));
  state.spells.forEach(a => add(a.name || 'Заклинання', a.level ? `Заклинання · ${a.level} рів.` : 'Замовляння', a.desc, { list: 'spells', id: a.id }));
  state.notes.forEach(a => add(a.title || 'Запис', 'Журнал' + (a.date ? ' · ' + a.date : ''), a.text, { list: 'notes', id: a.id }));
  [['bio.traits', 'Риси характеру'], ['bio.ideals', 'Ідеали'], ['bio.bonds', 'Прив’язаності'], ['bio.flaws', 'Вади'], ['bio.appearance', 'Зовнішність'],
    ['bio.backstory', 'Передісторія'], ['bio.allies', 'Союзники та організації'], ['bio.treasure', 'Скарби'], ['combat.buffs', 'Позитивні ефекти'], ['combat.debuffs', 'Негативні ефекти'],
    ['profs.languages', 'Мови'], ['profs.weapons', 'Зброя'], ['profs.tools', 'Інструменти'], ['profs.other', 'Інші володіння']]
    .forEach(([p, l]) => { const v = getPath(state, p); if (v) add(l, 'Текст', v, { sel: `[data-bind="${p}"]` }); });
  return r;
}
function renderSearch() {
  const q = $('#searchInput').value.trim().toLowerCase(); const ul = $('#searchResults'); ul.innerHTML = '';
  if (!q) { ul.append(h('li', { class: 'muted' }, 'Почніть вводити: назву заклинання, предмета, навички або слово з опису.')); searchResults = []; return; }
  searchResults = buildSearchIndex().filter(r => r.hay.includes(q)).slice(0, 40);
  searchResults.forEach((r, i) => {
    let snippet = '';
    const idx = r.text.toLowerCase().indexOf(q);
    if (idx >= 0) snippet = (idx > 30 ? '…' : '') + r.text.slice(Math.max(0, idx - 30), idx + q.length + 50);
    ul.append(h('li', {}, h('button', { type: 'button', class: 'search-item', 'data-action': 'search-go', 'data-idx': i }, h('b', {}, r.label), h('small', {}, r.sub), snippet ? h('span', {}, snippet) : null)));
  });
  if (!searchResults.length) ul.append(h('li', { class: 'muted' }, 'Нічого не знайдено'));
}
function jumpTo(target) {
  const el = target.list ? $(`[data-list="${target.list}"] [data-id="${target.id}"]`) : $(target.sel);
  if (!el) return;
  const panel = el.closest('.tab-panel'); if (panel) switchTab(panel.dataset.panel);
  if (target.list) { const it = LISTS[target.list](state).find(i => i.id === target.id); if (it && it.collapsed) { it.collapsed = false; el.classList.remove('collapsed'); scheduleSave(); } }
  const sec = el.closest('.sec.collapsed'); if (sec) setSectionCollapsed(sec, false);
  setTimeout(() => {
    el.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    growAll();
  }, 80);
}

function resizeImage(file, max, quality) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const cv = h('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
      res(cv.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Не вдалося прочитати зображення')); };
    img.src = url;
  });
}

let drag = null;
function initDrag() {
  document.addEventListener('pointerdown', e => {
    const handle = e.target.closest('.drag-handle'); if (!handle) return;
    const row = handle.closest('[data-id]'); const list = row?.parentElement; if (!list?.dataset.list) return;
    e.preventDefault(); handle.setPointerCapture(e.pointerId);
    drag = { row, list }; row.classList.add('dragging'); document.body.classList.add('is-dragging');
  });
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    const sibs = [...drag.list.children].filter(el => el !== drag.row && el.dataset.id);
    const before = sibs.find(el => { const r = el.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
    if (before) { if (drag.row.nextElementSibling !== before) drag.list.insertBefore(drag.row, before); }
    else if (drag.list.lastElementChild !== drag.row) drag.list.append(drag.row);
  });
  const end = () => {
    if (!drag) return;
    const { row, list } = drag; drag = null; row.classList.remove('dragging'); document.body.classList.remove('is-dragging');
    const arr = LISTS[list.dataset.list](state);
    const ids = [...list.children].map(el => el.dataset.id).filter(Boolean);
    const pos = arr.map((it, i) => (ids.includes(it.id) ? i : -1)).filter(i => i >= 0);
    const sorted = ids.map(id => arr.find(it => it.id === id));
    pos.forEach((p, k) => { arr[p] = sorted[k]; });
    changed();
  };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
}

function rowContext(el) {
  const row = el.closest('[data-id]'); const listEl = el.closest('[data-list]');
  if (!row || !listEl) return {};
  const name = listEl.dataset.list; const arr = LISTS[name](state);
  return { row, name, arr, item: arr.find(i => i.id === row.dataset.id), idx: arr.findIndex(i => i.id === row.dataset.id) };
}
function onInput(e) {
  const el = e.target;
  if (el.tagName === 'TEXTAREA') grow(el);
  if (el.dataset.bind) {
    const path = el.dataset.bind; setPath(state, path, readValue(el));
    if (path === 'meta.themeByClass') applyTheme();
    changed(); return;
  }
  if (el.dataset.ov && !el.readOnly) { setPath(state.ov, el.dataset.ov, parseInt(el.value, 10) || 0); changed(); return; }
  if (el.dataset.field) {
    const { name, item, row } = rowContext(el); if (!item) return;
    const f = el.dataset.field; item[f] = readValue(el);
    if (name === 'classes') {
      if (f === 'cls') onClassChange(item);
      if (f === 'level') item.level = Math.max(1, Math.min(maxLvl(), num(item.level, 1)));
    }
    if (name === 'spells' && f === 'level') { renderList('spells', item.id); }
    if (name === 'resources' && item.key && (f === 'max' || f === 'name')) { item.manual = true; row.querySelector('.res-auto')?.classList.add('off'); }
    if (name === 'effects' && f === 'rounds') row.classList.toggle('expired', num(item.rounds) <= 0);
    changed();
  }
}
function onClassChange(item) {
  const def = CLASSES[item.cls]; item.die = def.die;
  item.subclass = '';
  const ac = state.combat.ac;
  if ((item.cls === 'barbarian' || item.cls === 'monk') && ac.unarmored === 'none' && num(ac.base) === 10) { ac.unarmored = item.cls === 'barbarian' ? 'con' : 'wis'; renderBound(); }
  if (state.classes[0] === item) {
    if (!Object.values(state.saves).some(Boolean)) def.saves.forEach(s => { state.saves[s] = true; });
    if (def.spell && state.spellcasting.ability === 'none') { state.spellcasting.ability = def.spell; renderBound(); }
  }
  renderList('classes');
  if (state.meta.themeByClass) applyTheme();
}

const ACTIONS = {
  'toggle-auto': el => {
    const key = el.dataset.key; const k = compute(state);
    if (state.auto[key]) {
      if (key === 'stats') { state.ov.mods = { ...k.mods }; state.ov.saves = { ...k.saves }; state.ov.skills = { ...k.skills }; }
      if (key === 'prof') state.ov.prof = k.prof;
      if (key === 'init') state.ov.init = k.init;
      if (key === 'passive') state.ov.passive = k.passive;
      if (key === 'ac') state.ov.ac = k.ac;
      if (key === 'hp') state.ov.hpMax = k.hpMax;
      if (key === 'magic') { state.ov.spellDC = k.spellDC ?? 10; state.ov.spellAtk = k.spellAtk ?? 0; }
    } else if (key === 'res') {
      state.auto.res = true; const r = syncKeyedResources(true); changed();
      return toast(r.added ? `Додано ресурсів класу: ${r.added}` : 'Ресурси класу оновлено', { type: 'ok' });
    }
    state.auto[key] = !state.auto[key];
    toast(state.auto[key] ? 'Автоматичний розрахунок увімкнено' : 'Ручний режим: значення можна редагувати');
    changed();
  },
  'toggle-save': el => { state.saves[el.dataset.key] = !state.saves[el.dataset.key]; changed(); },
  'cycle-skill': el => { const k = el.dataset.key; state.skills[k] = (num(state.skills[k]) + 1) % 3; changed(); },
  'toggle-inspiration': () => { state.combat.inspiration = !state.combat.inspiration; changed(); if (state.combat.inspiration) toast('Натхнення отримано'); },
  'toggle-condition': el => { const a = state.combat.conditions; const k = el.dataset.key; const i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k); changed(); },
  'exhaustion': el => { const n = num(el.dataset.n); state.combat.exhaustion = num(state.combat.exhaustion) === n ? n - 1 : n; changed(); },
  'death': el => { const d = state.combat.death; const k = el.dataset.kind; const n = num(el.dataset.n); d[k] = d[k] >= n ? n - 1 : n; changed(); },
  'death-roll': () => deathRoll(),
  'hp-damage': () => applyDamage(hpAmount()),
  'hp-heal': () => applyHeal(hpAmount()),
  'hp-temp': () => applyTemp(hpAmount()),
  'hd-delta': el => { const die = el.dataset.die; const total = C.hdPool[die]; state.combat.hdSpent[die] = Math.max(0, Math.min(total, num(state.combat.hdSpent[die]) + num(el.dataset.delta))); changed(); },
  'slot': el => { const s = state.spellcasting.slots[el.dataset.level]; const n = num(el.dataset.n); s.used = s.used >= n ? n - 1 : n; changed(); },
  'pact-slot': el => { const s = state.spellcasting.pactSlot; const n = num(el.dataset.n); s.used = s.used >= n ? n - 1 : n; changed(); },
  'slot-max': el => { if (state.auto.slots) { state.auto.slots = false; toast('Комірки тепер налаштовуються вручну (кнопка «Комірки за правилами» повертає авто)'); } const s = state.spellcasting.slots[el.dataset.level]; s.max = Math.max(0, Math.min(12, num(s.max) + num(el.dataset.delta))); s.used = Math.min(s.used, s.max); changed(); },
  'add-row': el => {
    const name = el.dataset.add; const it = NEW[name](el.dataset.level);
    if (name === 'notes') LISTS[name](state).unshift(it); else LISTS[name](state).push(it);
    renderList(name, it.id); changed();
    const row = $(`[data-list="${name}"] [data-id="${it.id}"]`);
    if (row) { const f = row.querySelector('.row-title, select, input'); f && f.focus({ preventScroll: true }); row.scrollIntoView({ block: 'nearest', behavior: reduceMotion.matches ? 'auto' : 'smooth' }); }
  },
  'del-row': el => {
    const { name, item, row } = rowContext(el); if (!item || row.classList.contains('leaving')) return;
    const label = item.name || item.title || item.custom || CLASSES[item.cls]?.name || 'запис';
    row.classList.add('leaving');
    setTimeout(() => undoable(`Видалено «${label}»`, () => { const arr = LISTS[name](state); const i = arr.indexOf(item); if (i >= 0) arr.splice(i, 1); if (name === 'combatants' && state.tracker.currentId === item.id) state.tracker.currentId = arr[0]?.id || null; }), reduceMotion.matches ? 0 : 200);
  },
  'toggle-row': el => {
    const { item, row } = rowContext(el); if (!item) return;
    item.collapsed = !item.collapsed; row.classList.toggle('collapsed', item.collapsed);
    $$('[data-action="toggle-row"]', row).forEach(b => b.setAttribute('aria-expanded', String(!item.collapsed)));
    if (!item.collapsed) row.querySelectorAll('textarea').forEach(grow);
    scheduleSave();
  },
  'toggle-flag': el => {
    const { item, row, name } = rowContext(el); if (!item) return;
    const f = el.dataset.flag; item[f] = !item[f];
    el.classList.toggle('on', item[f]); el.setAttribute('aria-pressed', String(item[f]));
    if (name === 'items' && f === 'equipped') row.classList.toggle('is-on', item[f]);
    if (name === 'spells' && f === 'prepared') row.classList.toggle('is-on', item[f]);
    if (name === 'items' && f === 'attuned' && item[f] && state.items.filter(i => i.attuned).length > 3) toast('Більше трьох налаштованих предметів — понад ліміт правил', { type: 'bad' });
    changed();
  },
  'res-delta': el => { const { item, row } = rowContext(el); if (!item) return; item.cur = Math.max(0, num(item.cur) + num(el.dataset.delta)); if (num(item.max) > 0) item.cur = Math.min(item.cur, num(item.max)); row.querySelector('[data-field="cur"]').value = item.cur; changed(); },
  'eff-delta': el => { const { item, row } = rowContext(el); if (!item) return; item.rounds = Math.max(0, num(item.rounds) + num(el.dataset.delta)); row.querySelector('[data-field="rounds"]').value = item.rounds; row.classList.toggle('expired', item.rounds <= 0); changed(); },
  'roll-attack': (el, e) => { const { item } = rowContext(el); if (item) rollAttack(item, e); },
  'roll-damage': el => { const { item } = rowContext(el); if (!item) return; const ex = damageExpr(item); if (!ex) return toast('Вкажіть кубики шкоди в налаштуваннях атаки', { type: 'bad' }); rollExpr(ex, `${item.name || 'Атака'}: шкода`); },
  'cast-spell': el => {
    const { item } = rowContext(el); if (!item) return;
    const lv = num(item.level); let used = 0;
    for (let i = lv; i <= 9; i++) { const s = state.spellcasting.slots[i]; if (num(s.used) < num(s.max)) { s.used = num(s.used) + 1; used = i; break; } }
    const ps = state.spellcasting.pactSlot;
    if (!used && num(ps.used) < num(ps.max) && C.slotCalc.pact.level >= lv) { ps.used = num(ps.used) + 1; used = C.slotCalc.pact.level; }
    if (!used) return toast(`Немає вільних комірок ${lv}+ рівня`, { type: 'bad' });
    toast(`«${item.name || 'Заклинання'}» створено — витрачено комірку ${used} рівня`, { type: 'ok' });
    if (item.conc) {
      if (state.combat.concentration) toast(`Концентрацію на «${state.combat.concentration}» перервано`);
      state.combat.concentration = item.name || 'заклинання'; renderBound();
    }
    changed();
  },
  'cmb-roll': el => {
    const { item, row } = rowContext(el); if (!item) return;
    const mod = item.me ? C.init : num(item.initMod); const r = rollDie(20); item.init = r + mod;
    row.querySelector('[data-field="init"]').value = item.init;
    showRoll({ label: `Ініціатива: ${item.name || 'учасник'}`, total: item.init, dice: [{ sides: 20, value: r }], detail: `d20 (${r}) ${fmtMod(mod)}`, crit: r === 20, fumble: r === 1 });
    changed();
  },
  'sync-res': () => { state.auto.res = true; const r = syncKeyedResources(true); changed(); toast(r.added ? `Додано ресурсів класу: ${r.added}` : 'Ресурси класу вже актуальні', { type: 'ok' }); },
  'trk-add-me': () => addMeToTracker(),
  'trk-sort': () => trackerSort(),
  'trk-start': () => trackerStart(),
  'trk-next': () => trackerNext(),
  'trk-end': () => trackerEnd(),
  'trk-clear': () => undoable('Трекер очищено', () => { state.tracker.combatants = state.tracker.combatants.filter(c => c.me); state.tracker.active = false; state.tracker.currentId = null; state.tracker.round = 1; }),
  'add-class': () => { const it = NEW.classes(); state.classes.push(it); renderList('classes', it.id); changed(); },
  'coin-names-reset': () => { Object.keys(COIN_DEF).forEach(k => { state.coins.names[k] = { abbr: '', name: '' }; }); renderBound($('.coin-names')); changed(); },
  'coins-convert': () => undoable('Монети обміняно на більші номінали', () => {
    const co = state.coins; let cp = num(co.cp) + num(co.sp) * 10 + num(co.ep) * 50 + num(co.gp) * 100;
    co.gp = Math.floor(cp / 100); cp %= 100; co.sp = Math.floor(cp / 10); co.cp = cp % 10; co.ep = 0;
  }),
  'short-rest': () => openShortRest(),
  'long-rest': () => longRest(),
  'rest-hd': el => {
    const die = num(el.dataset.die); const r = rollDie(die); const heal = Math.max(0, r + C.mods.con);
    const hp = state.combat.hp; hp.current = Math.min(C.hpMax, num(hp.current) + heal);
    state.combat.hdSpent[die] = num(state.combat.hdSpent[die]) + 1;
    showRoll({ label: `Кістка хітів d${die}`, total: heal, dice: [{ sides: die, value: r }], detail: `d${die} (${r}) ${fmtMod(C.mods.con)} → +${heal} хітів` });
    renderBound(); changed(); renderShortRest();
  },
  'rest-finish': () => finishShortRest(),
  'open-characters': async () => { await flushSave(); await renderCharList(); openDialog('#dlgChars'); },
  'new-character': () => newCharacterAction(),
  'char-open': el => charAction('char-open', el.closest('[data-cid]').dataset.cid),
  'char-dup': el => charAction('char-dup', el.closest('[data-cid]').dataset.cid),
  'char-export': el => charAction('char-export', el.closest('[data-cid]').dataset.cid),
  'char-del': el => charAction('char-del', el.closest('[data-cid]').dataset.cid),
  'import': () => $('#importInput').click(),
  'open-export': () => openDialog('#dlgExport'),
  'export-json': async () => { await flushSave(); download(`${fileSlug(state.name)}.dnd.json`, JSON.stringify(state, null, 2)); toast('JSON завантажено'); },
  'export-all': () => exportAll(),
  'export-md': () => { download(`${fileSlug(state.name)}.md`, toMarkdown(state), 'text/markdown'); toast('Markdown завантажено'); },
  'copy-md': () => navigator.clipboard?.writeText(toMarkdown(state)).then(() => toast('Скопійовано — можна вставити в Discord чи нотатки'), () => toast('Не вдалося скопіювати', { type: 'bad' })),
  'toggle-lang': async () => { await flushSave(); setLang(LANG === 'en' ? 'uk' : 'en'); },
  'print': () => { $('#dlgExport').close(); setTimeout(() => window.print(), 150); },
  'open-themes': () => { renderThemePicker(); openDialog('#dlgThemes'); },
  'set-theme': el => {
    state.meta.theme = el.dataset.theme;
    if (state.meta.themeByClass && el.dataset.theme !== currentTheme().id) { state.meta.themeByClass = false; }
    state.meta.accent = ''; state.meta.colors = {}; applyTheme(); renderThemePicker(); scheduleSave();
  },
  'colors-reset': () => { state.meta.accent = ''; state.meta.colors = {}; applyTheme(); renderThemePicker(); scheduleSave(); },
  'pick-bg': () => $('#bgInput').click(),
  'remove-bg': () => { state.meta.bg = ''; applyTheme(); renderThemePicker(); scheduleSave(); },
  'pick-avatar': () => $('#avatarInput').click(),
  'open-search': () => { openDialog('#dlgSearch'); $('#searchInput').value = ''; renderSearch(); $('#searchInput').focus(); },
  'search-go': el => { const r = searchResults[num(el.dataset.idx)]; $('#dlgSearch').close(); if (r) jumpTo(r.target); },
  'toggle-dice': () => { const t = $('#diceTray'); t.hidden = !t.hidden; $('#diceFab').setAttribute('aria-expanded', String(!t.hidden)); if (!t.hidden) renderHistory(); },
  'dice-mode': el => { settings.diceMode = el.dataset.mode; saveSettings(); renderDiceMode(); },
  'roll-die': (el, e) => { const s = num(el.dataset.sides); if (s === 20) d20Roll('d20', 0, e); else rollExpr(`1d${s}`, `d${s}`); },
  'roll-expr': () => { const v = $('#diceExpr').value.trim(); if (v) rollExpr(v, v); },
  'clear-history': () => { rollHistory.length = 0; renderHistory(); },
  'close-dialog': el => el.closest('dialog').close(),
  'sec-collapse': el => {
    const sec = el.closest('.sec'); const v = !sec.classList.contains('collapsed'); setSectionCollapsed(sec, v);
    const set = new Set(state.meta.collapsed); v ? set.add(sec.dataset.sec) : set.delete(sec.dataset.sec); state.meta.collapsed = [...set];
    if (!v) growAll(); scheduleSave();
  },
  'sec-move': el => {
    const sec = el.closest('.sec'); const stack = sec.parentElement; const dir = num(el.dataset.dir);
    const sibs = $$(':scope > .sec', stack); const i = sibs.indexOf(sec); const j = i + dir;
    if (j < 0 || j >= sibs.length) return;
    if (dir < 0) stack.insertBefore(sec, sibs[j]); else stack.insertBefore(sibs[j], sec);
    sec.classList.remove('flash'); void sec.offsetWidth; sec.classList.add('flash');
    saveLayout(stack);
  }
};
function onClick(e) {
  const roll = e.target.closest('[data-roll]');
  if (roll) {
    const k = roll.dataset.key; const t = roll.dataset.roll;
    if (t === 'check') d20Roll(`Перевірка ${AB[k].gen}`, C.checks[k], e);
    if (t === 'save') d20Roll(`Рятівний кидок ${AB[k].gen}`, C.saves[k], e);
    if (t === 'skill') { const s = SKILLS.find(x => x.id === k); d20Roll(`Навичка: ${s.name}`, C.skills[k], e); }
    if (t === 'init') d20Roll('Ініціатива', C.init, e);
    return;
  }
  const el = e.target.closest('[data-action]');
  if (el && ACTIONS[el.dataset.action]) { e.preventDefault(); ACTIONS[el.dataset.action](el, e); }
}

function bindEvents() {
  document.addEventListener('input', onInput);
  document.addEventListener('click', onClick);
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
  $('#dlgRest').addEventListener('close', () => { if (!restDone && restSnapshot) { state = restSnapshot; restSnapshot = null; renderAll(); scheduleSave(); toast('Відпочинок скасовано'); } restSnapshot = null; });
  $('.tabs').addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const tabs = $$('.tab'); let i = tabs.indexOf(document.activeElement); if (i < 0) return;
    i = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    tabs[i].focus(); switchTab(tabs[i].dataset.tab); e.preventDefault();
  });
  $$('.tab').forEach(t => t.addEventListener('click', () => switchTab(t.dataset.tab)));
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ACTIONS['open-search'](); }
    if (e.key === 'Enter' && e.target.matches?.('textarea.row-title')) { e.preventDefault(); e.target.blur(); }
    if (e.key === 'Escape' && !$('#diceTray').hidden && !document.querySelector('dialog[open]')) ACTIONS['toggle-dice']();
  });
  $('#hpAmount').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyDamage(hpAmount()); } });
  $('#diceExpr').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ACTIONS['roll-expr'](); } });
  $('#searchInput').addEventListener('input', renderSearch);
  $('#searchInput').addEventListener('keydown', e => { if (e.key === 'Enter' && searchResults[0]) { e.preventDefault(); $('#dlgSearch').close(); jumpTo(searchResults[0].target); } });
  $('#colorGrid').addEventListener('input', e => {
    const k = e.target.dataset.color; if (!k) return;
    if (k === 'accent') state.meta.accent = e.target.value;
    else state.meta.colors = { ...(state.meta.colors || {}), [k]: e.target.value };
    applyTheme(); scheduleSave();
  });
  $('#animToggle').addEventListener('change', e => { settings.animations = e.target.checked; saveSettings(); FX.setEnabled(settings.animations); document.documentElement.classList.toggle('no-anim', !settings.animations); });
  $('#avatarInput').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { state.avatar = await resizeImage(f, 512, 0.86); renderAvatar(); scheduleSave(); } catch (err) { toast(err.message, { type: 'bad' }); } });
  $('#bgInput').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { state.meta.bg = await resizeImage(f, 1920, 0.8); applyTheme(); scheduleSave(); toast('Фон встановлено (стиснуто до 1920px)'); } catch (err) { toast(err.message, { type: 'bad' }); } });
  $('#importInput').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) importFile(f); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushSave(); });
  window.addEventListener('pagehide', () => flushSave());
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(growAll, 200); });
  document.addEventListener('close', () => ($$('dialog[open]').pop() || document.body).append($('#toasts')), true);
  window.addEventListener('beforeprint', () => { growAllForce(); printMirrors(true); });
  window.addEventListener('afterprint', () => printMirrors(false));
  $('#rollCard').addEventListener('pointerleave', () => { clearTimeout(rollTimer); rollTimer = setTimeout(() => { $('#rollCard').hidden = true; }, 2500); });
}
function growAllForce() { if (FIELD_SIZING) return; $$('textarea').forEach(t => { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }); }

function printMirrors(on) {
  $$('.print-mirror').forEach(e => e.remove());
  $$('.print-hidden').forEach(e => e.classList.remove('print-hidden'));
  if (!on) return;
  $$('.sheet input, .sheet select').forEach(el => {
    if (el.tagName === 'INPUT' && !['text', 'search'].includes(el.type)) return;
    const text = el.tagName === 'SELECT' ? (el.selectedOptions[0]?.textContent || '') : el.value;
    if (!text.trim() || el.readOnly || el.dataset.calc) return;
    const cs = getComputedStyle(el);
    const m = h('span', { class: 'print-mirror ' + el.className });
    m.textContent = text;
    ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'color', 'textAlign', 'lineHeight', 'letterSpacing', 'textTransform', 'flex', 'gridColumn', 'paddingLeft', 'paddingRight']
      .forEach(p => { m.style[p] = cs[p]; });
    el.after(m); el.classList.add('print-hidden');
  });
}

async function boot() {
  $$('[data-ico]').forEach(el => { el.outerHTML = ico(el.dataset.ico); });
  buildStatic(); initSections(); initDrag(); bindEvents();
  Scene.init(); FX.init($('#fx')); FX.setEnabled(settings.animations);
  document.documentElement.classList.toggle('no-anim', !settings.animations);
  await DB.open();
  let all = [];
  try { all = await DB.all(); } catch (e) { console.error(e); }
  let c = all.find(x => x.id === settings.currentId) || all.sort((a, b) => (b.updated || 0) - (a.updated || 0))[0];
  if (!c) { c = newCharacter(); await DB.put(c); }
  state = normalize(c); settings.currentId = state.id; saveSettings();
  renderAll(); renderDiceMode();
  switchTab(settings.tab || 'main');
  setStatus('Збережено ✓');
  requestAnimationFrame(() => { booting = false; document.body.classList.add('ready'); document.documentElement.classList.remove('booting', 'tr-pending'); });
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
}
document.addEventListener('DOMContentLoaded', boot);
