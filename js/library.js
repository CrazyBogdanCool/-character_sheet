const LIB_URL = 'https://www.dnd5eapi.co/graphql/2014';
const LIB_QUERY = `{
  spells(limit: 2000) { index name level school { index } classes { index } casting_time range components material duration concentration ritual attack_type area_of_effect { type size }
    slotDmg: damage { damage_type { index } damage_at_slot_level { level value } }
    charDmg: damage { damage_type { index } damage_at_character_level { level value } } desc higher_level }
  equipments(limit: 2000) { __typename
    ... on IEquipment { index name desc weight cost { quantity unit } }
    ... on Weapon { weapon_category weapon_range damage { damage_dice damage_type { index } } two_handed_damage { damage_dice } range { normal long } throw_range { normal long } properties { index } }
    ... on Armor { armor_category armor_class { base dex_bonus max_bonus } str_minimum stealth_disadvantage }
    ... on Pack { contents { quantity item { ... on IEquipment { index name weight } } } }
    ... on Ammunition { quantity }
    ... on Vehicle { speed { quantity unit } capacity } }
  magicItems(limit: 2000) { index name desc rarity { name } equipment_category { index } variants { index } }
}`;
const LIB_PAGE = 60;
const L2 = (uk, en) => (LANG === 'en' ? en : uk);
const libName = (map, key) => { const p = map[key]; return p ? L2(p[0], p[1]) : String(key || ''); };

const LIB_SCHOOLS = { abjuration: ['Відвернення', 'Abjuration'], conjuration: ['Виклик', 'Conjuration'], divination: ['Провіщення', 'Divination'], enchantment: ['Зачарування', 'Enchantment'], evocation: ['Втілення', 'Evocation'], illusion: ['Ілюзія', 'Illusion'], necromancy: ['Некромантія', 'Necromancy'], transmutation: ['Перетворення', 'Transmutation'] };
const LIB_CASTERS = ['bard', 'cleric', 'druid', 'paladin', 'ranger', 'sorcerer', 'warlock', 'wizard'];
const LIB_DAMAGE = { piercing: 'колюча', slashing: 'рубляча', bludgeoning: 'дробильна', fire: 'вогонь', cold: 'холод', lightning: 'блискавка', thunder: 'грім', acid: 'кислота', poison: 'отрута', necrotic: 'некротична', radiant: 'промениста', psychic: 'психічна', force: 'силове поле' };
const LIB_GEAR = { Weapon: ['Зброя', 'Weapons'], Armor: ['Обладунки та щити', 'Armor & shields'], Gear: ['Спорядження', 'Adventuring gear'], Ammunition: ['Набої', 'Ammunition'], Pack: ['Набори', 'Packs'], Tool: ['Інструменти', 'Tools'], Vehicle: ['Тварини та транспорт', 'Mounts & vehicles'] };
const LIB_MAGIC = { 'wondrous-items': ['Чудесні предмети', 'Wondrous items'], weapon: ['Зброя', 'Weapons'], armor: ['Обладунки', 'Armor'], ring: ['Персні', 'Rings'], potion: ['Зілля', 'Potions'], scroll: ['Сувої', 'Scrolls'], wand: ['Палички', 'Wands'], staff: ['Посохи', 'Staffs'], rod: ['Жезли', 'Rods'], ammunition: ['Набої', 'Ammunition'] };
const LIB_RARITY = { Common: ['Звичайний', 'Common'], Uncommon: ['Незвичайний', 'Uncommon'], Rare: ['Рідкісний', 'Rare'], 'Very Rare': ['Дуже рідкісний', 'Very rare'], Legendary: ['Легендарний', 'Legendary'], Artifact: ['Артефакт', 'Artifact'] };
const LIB_PROPS = { ammunition: ['набої', 'ammunition'], finesse: ['фехтувальна', 'finesse'], heavy: ['важка', 'heavy'], light: ['легка', 'light'], loading: ['перезаряджання', 'loading'], reach: ['досяжна', 'reach'], special: ['особлива', 'special'], thrown: ['метальна', 'thrown'], 'two-handed': ['дворучна', 'two-handed'], versatile: ['універсальна', 'versatile'] };
const LIB_ARMOR = { Light: ['Легкий обладунок', 'Light armor'], Medium: ['Середній обладунок', 'Medium armor'], Heavy: ['Важкий обладунок', 'Heavy armor'], Shield: ['Щит', 'Shield'] };
const LIB_AREA = { sphere: 'сфера', cone: 'конус', cube: 'куб', line: 'лінія', cylinder: 'циліндр' };
const LIB_UNITS = { round: ['раунд', 'раунди', 'раундів', 'раунду'], minute: ['хвилина', 'хвилини', 'хвилин', 'хвилини'], hour: ['година', 'години', 'годин', 'години'], day: ['день', 'дні', 'днів', 'дня'], mile: ['миля', 'милі', 'миль', 'милі'] };
const LIB_FIXED = { '1 action': '1 дія', '1 bonus action': '1 бонусна дія', '1 reaction': '1 реакція', Self: 'На себе', Touch: 'Дотик', Sight: 'У межах видимості', Special: 'Особлива', Unlimited: 'Необмежена', Instantaneous: 'Миттєва', 'Until dispelled': 'Доки не розвіяно' };
const LIB_TOO_BIG = ['carriage', 'cart', 'chariot', 'sled', 'wagon'];
const LIB_LIGHT_WEAPONS = ['dagger', 'dart', 'sling', 'quarterstaff', 'crossbow-light'];
const LIB_ROGUE_WEAPONS = ['Simple', 'crossbow-hand', 'longsword', 'rapier', 'shortsword'];
const LIB_PROFICIENCY = {
  barbarian: ['Simple', 'Martial'], fighter: ['Simple', 'Martial'], paladin: ['Simple', 'Martial'], ranger: ['Simple', 'Martial'],
  cleric: ['Simple'], warlock: ['Simple'], monk: ['Simple', 'shortsword'], bard: LIB_ROGUE_WEAPONS, rogue: LIB_ROGUE_WEAPONS,
  druid: ['club', 'dagger', 'dart', 'javelin', 'mace', 'quarterstaff', 'scimitar', 'sickle', 'sling', 'spear'], sorcerer: LIB_LIGHT_WEAPONS, wizard: LIB_LIGHT_WEAPONS
};

const LibCache = {
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('dnd-library', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  },
  async run(mode, fn) {
    const db = await this.open();
    try { return await new Promise((res, rej) => { const q = fn(db.transaction('kv', mode).objectStore('kv')); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
    finally { db.close(); }
  },
  get() { return this.run('readonly', s => s.get('srd-2014')).catch(() => null); },
  put(v) { return this.run('readwrite', s => s.put(v, 'srd-2014')).catch(() => null); }
};

const LIB = { data: null, loading: null, error: '', tab: 'spells', q: '', limit: LIB_PAGE, open: new Set(), f: {} };

const libText = s => String(s || '').replace(/\*{1,3}|_{2,}/g, '').replace(/^#+\s*/gm, '').replace(/^\|[\s|:-]+\|\s*$/gm, '').replace(/\n{2,}/g, '\n').trim();
const libParas = arr => (arr || []).map(libText).filter(Boolean).join('\n');
const ftText = ft => L2(`${round1(ft * 0.3)} м (${ft} фт)`, `${ft} ft`);
function countText(n, unit) {
  const u = LIB_UNITS[unit]; const d = n % 10, t = n % 100;
  return `${n} ${d === 1 && t !== 11 ? u[0] : d >= 2 && d <= 4 && (t < 12 || t > 14) ? u[1] : u[2]}`;
}
function libMeasure(s) {
  if (LANG === 'en' || !s) return s || '';
  if (LIB_FIXED[s]) return LIB_FIXED[s];
  let m = /^(\d+) feet$/.exec(s); if (m) return ftText(num(m[1]));
  m = /^(\d+) (round|minute|hour|day|mile)s?$/.exec(s); if (m) return countText(num(m[1]), m[2]);
  m = /^Up to (\d+) (round|minute|hour|day)s?$/.exec(s); if (m) return `До ${m[1]} ${LIB_UNITS[m[2]][num(m[1]) === 1 ? 3 : 2]}`;
  return s;
}

function libPrepare(raw) {
  const spells = raw.spells.map(s => {
    const a = s.range === 'Self' ? s.area_of_effect : null; const body = libParas(s.desc);
    const area = a ? L2(`: ${LIB_AREA[a.type] || a.type} ${ftText(a.size)}`, ` (${a.size}-foot ${a.type})`) : '';
    return { ...s, id: s.index, kind: 'spells', school: s.school?.index || '', cls: (s.classes || []).map(c => c.index), rangeT: libMeasure(s.range) + area, body, hay: body.toLowerCase() };
  });
  const gear = raw.equipments.map(e => {
    const body = libParas(e.desc);
    return { ...e, id: e.index, kind: 'gear', props: (e.properties || []).map(p => p.index), body, hay: body.toLowerCase() };
  });
  const magic = raw.magicItems.filter(m => !(m.variants || []).length).map(m => {
    const body = libParas(m.desc);
    return { ...m, id: m.index, kind: 'magic', rarity: m.rarity?.name || '', cat: m.equipment_category?.index || '', attune: /requires attunement/i.test(body), body, hay: body.toLowerCase() };
  });
  const byName = (a, b) => a.name.localeCompare(b.name, 'en', { numeric: true });
  return { spells: spells.sort((a, b) => a.level - b.level || byName(a, b)), gear: gear.sort(byName), magic: magic.sort(byName) };
}
async function libFetch() {
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 90000);
  try {
    const r = await fetch(LIB_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: LIB_QUERY }), signal: ctl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    const d = r.ok ? (await r.json()).data : null;
    if (!d || ![d.spells, d.equipments, d.magicItems].every(a => Array.isArray(a) && a.length)) throw new Error('bad response ' + r.status);
    return d;
  } finally { clearTimeout(timer); }
}
function libLoad(force) {
  if (LIB.loading) return LIB.loading;
  if (LIB.data && !force) return Promise.resolve();
  LIB.error = '';
  LIB.loading = (async () => {
    try {
      const cached = force ? null : await LibCache.get();
      const raw = cached || await libFetch();
      LIB.data = libPrepare(raw);
      if (!cached) await LibCache.put(raw);
      if (force) toast('Базу оновлено', { type: 'ok' });
    } catch (e) {
      console.warn(e);
      if (LIB.data) toast('Не вдалося оновити базу. Працює збережена копія.', { type: 'bad' });
      else LIB.error = 'Не вдалося завантажити базу. Перевірте інтернет: він потрібен лише для першого завантаження.';
    } finally { LIB.loading = null; renderLib(); }
  })();
  renderLib();
  return LIB.loading;
}

const myCasters = () => [...new Set(state.classes.map(k => k.cls).filter(c => LIB_CASTERS.includes(c)))];
function libResults() {
  const f = LIB.f; const q = LIB.q.trim().toLowerCase(); const classes = f.cls === 'mine' ? myCasters() : [f.cls];
  const pass = {
    spells: s => (f.level === '' || s.level === num(f.level)) && (!f.cls || classes.some(c => s.cls.includes(c))) && (!f.school || s.school === f.school) && (!f.conc || s.concentration) && (!f.ritual || s.ritual),
    gear: e => !f.cat || e.__typename === f.cat,
    magic: m => (!f.rarity || m.rarity === f.rarity) && (!f.mcat || m.cat === f.mcat) && (!f.attune || (f.attune === 'yes') === m.attune)
  }[LIB.tab];
  const list = LIB.data[LIB.tab].filter(pass);
  if (!q) return list;
  const rank = x => { const n = x.name.toLowerCase(); return n.startsWith(q) ? 0 : n.includes(q) ? 1 : q.length > 2 && x.hay.includes(q) ? 2 : 9; };
  return list.map(x => [rank(x), x]).filter(([r]) => r < 9).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
}

const libCost = e => (e.cost?.quantity ? `${e.cost.quantity} ${coinAbbr(e.cost.unit, true)}` : '');
const libWeight = e => (e.__typename === 'Pack' ? round1((e.contents || []).reduce((s, c) => s + num(c.quantity) * num(c.item?.weight), 0)) : num(e.weight));
const levelText = lv => (lv === 0 ? L2('Замовляння', 'Cantrip') : L2(`${lv} рівень`, `Level ${lv}`));
const damageText = e => (e.damage ? `${e.damage.damage_dice} ${tr(LIB_DAMAGE[e.damage.damage_type?.index] || '')}`.trim() : '');
const rangeText = r => (r.long ? L2(`${round1(r.normal * 0.3)}/${round1(r.long * 0.3)} м (${r.normal}/${r.long} фт)`, `${r.normal}/${r.long} ft`) : ftText(r.normal));
const compText = s => (s.components || []).map(c => L2({ V: 'В', S: 'С', M: 'М' }[c] || c, c)).join(', ');
const higherText = s => (s.higher_level?.length ? `${L2('На вищих рівнях', 'At higher levels')}: ${libParas(s.higher_level)}` : '');
function armorText(e) {
  const a = e.armor_class; if (e.armor_category === 'Shield') return `+${a.base}`;
  return `${a.base}${a.dex_bonus ? L2(' + СПР', ' + DEX') : ''}${a.dex_bonus && a.max_bonus ? L2(` (макс. ${a.max_bonus})`, ` (max ${a.max_bonus})`) : ''}`;
}
function weaponNotes(e) {
  const out = [];
  if (e.two_handed_damage) out.push(`${L2('двома руками', 'two-handed')} ${e.two_handed_damage.damage_dice}`);
  if (e.weapon_range === 'Ranged' && e.range) out.push(`${L2('дальність', 'range')} ${rangeText(e.range)}`);
  else if (e.throw_range) out.push(`${L2('кидок', 'thrown')} ${rangeText(e.throw_range)}`);
  else if (e.props.includes('reach')) out.push(`${L2('досяжність', 'reach')} ${ftText(10)}`);
  const props = e.props.filter(p => p !== 'monk').map(p => libName(LIB_PROPS, p));
  if (props.length) out.push(props.join(', '));
  return out.join('; ');
}
function libMeta(x) {
  if (x.kind === 'spells') return [levelText(x.level), libName(LIB_SCHOOLS, x.school), libMeasure(x.casting_time), x.concentration && L2('концентрація', 'concentration'), x.ritual && L2('ритуал', 'ritual')];
  if (x.kind === 'gear') return [x.armor_class ? libName(LIB_ARMOR, x.armor_category) : libName(LIB_GEAR, x.__typename), damageText(x), x.armor_class && `${L2('КБ', 'AC')} ${armorText(x)}`, libCost(x), libWeight(x) > 0 && `${libWeight(x)} ${L2('фнт', 'lb')}`];
  return [libName(LIB_MAGIC, x.cat), libName(LIB_RARITY, x.rarity), x.attune && L2('потребує налаштування', 'requires attunement')];
}
function libDetails(x) {
  const rows = [];
  if (x.kind === 'spells') {
    rows.push([L2('Школа', 'School'), libName(LIB_SCHOOLS, x.school)], [L2('Класи', 'Classes'), x.cls.filter(c => CLASSES[c]).map(c => tr(CLASSES[c].name)).join(', ')], [L2('Матеріал', 'Material'), x.material]);
  } else if (x.kind === 'magic') {
    rows.push([L2('Рідкісність', 'Rarity'), libName(LIB_RARITY, x.rarity)], [L2('Налаштування', 'Attunement'), x.attune ? L2('потрібне', 'required') : L2('не потрібне', 'not required')]);
  } else {
    if (x.weapon_category) rows.push([L2('Тип', 'Type'), L2(`${x.weapon_category === 'Martial' ? 'бойова' : 'проста'} зброя, ${x.weapon_range === 'Ranged' ? 'дальній' : 'ближній'} бій`, `${x.weapon_category} ${x.weapon_range} weapon`)], [L2('Шкода', 'Damage'), damageText(x)], [L2('Властивості', 'Properties'), weaponNotes(x)]);
    if (x.armor_class) rows.push([L2('Тип', 'Type'), libName(LIB_ARMOR, x.armor_category)], [L2('КБ', 'AC'), armorText(x)], [L2('Потрібна Сила', 'Strength required'), num(x.str_minimum)], [L2('Непомітність', 'Stealth'), x.stealth_disadvantage && L2('завада', 'disadvantage')]);
    if (x.contents?.length) rows.push([L2('Вміст', 'Contents'), x.contents.map(c => `${c.item?.name || ''}${c.quantity > 1 ? ` ×${c.quantity}` : ''}`).join(', ')]);
    if (x.speed) rows.push([L2('Швидкість', 'Speed'), x.speed.unit === 'ft/round' ? ftText(x.speed.quantity) : `${x.speed.quantity} ${x.speed.unit}`]);
    rows.push([L2('Вантажність', 'Capacity'), x.capacity]);
    if (LIB_TOO_BIG.includes(x.id)) rows.push([L2('Вага', 'Weight'), `${x.weight} ${L2('фнт (не рахується в навантаженні)', 'lb (not counted as carried)')}`]);
    rows.push([L2('Ціна', 'Cost'), libCost(x) + (x.quantity > 1 ? ` / ${x.quantity} ${L2('шт', 'pcs')}` : '')]);
  }
  return rows.filter(([, v]) => v);
}
const libDesc = x => [libDetails(x).map(([k, v]) => `${k}: ${v}`).join('\n'), x.body, x.kind === 'spells' ? higherText(x) : ''].filter(Boolean).join('\n\n');

const sameName = x => { const n = x.name.toLowerCase(); return i => String(i.name || '').trim().toLowerCase() === n; };
const sheetCount = x => (x.kind === 'spells' ? state.spells.filter(sameName(x)).length : state.items.filter(sameName(x)).reduce((s, i) => s + num(i.qty), 0));
function libButtons(x) {
  const n = sheetCount(x); const b = (act, label, cls = '') => `<button type="button" class="btn small ${cls}" data-action="${act}">${label}</button>`;
  if (x.kind === 'spells') return (x.attack_type ? b('lib-attack', '+ В атаки', 'ghost') : '') + (n ? '<span class="lib-done">✓ У листі</span>' : b('lib-add', '+ Додати'));
  return (n ? `<span class="lib-done">✓ ×${n}</span>` : '') + (x.weapon_category ? b('lib-attack', '+ З атакою', 'ghost') : '') + (x.armor_class ? b('lib-wear', '+ Одягнути', 'ghost') : '') + b('lib-add', '+ Додати');
}
function libRow(x) {
  const open = LIB.open.has(x.id);
  const cast = () => [[L2('Час', 'Time'), libMeasure(x.casting_time)], [L2('Дистанція', 'Range'), x.rangeT], [L2('Компоненти', 'Components'), compText(x)], [L2('Тривалість', 'Duration'), libMeasure(x.duration)]].map(([k, v]) => `${k}: ${v}`).join(' · ');
  return `<li class="lib-item ${open ? 'open' : ''}" data-lib-id="${esc(x.id)}">
    <button type="button" class="lib-main" data-action="lib-toggle" aria-expanded="${open}"><b>${esc(x.name)}</b><small>${esc(libMeta(x).filter(Boolean).join(' · '))}</small></button>
    <div class="lib-acts">${libButtons(x)}</div>
    ${open ? `<div class="lib-det">${x.kind === 'spells' ? `<p>${esc(cast())}</p>` : ''}${esc(libDesc(x))}</div>` : ''}
  </li>`;
}

function libFilters() {
  const f = LIB.f; const all = L2('Усі', 'All'); const opt = map => [['', all], ...Object.keys(map).map(k => [k, libName(map, k)])];
  const box = (key, label, list) => `<label class="field"><select data-lib-f="${key}">${sel(f[key], list)}</select><span class="cap">${label}</span></label>`;
  const chip = (key, label) => `<button type="button" class="chip ${f[key] ? 'on' : ''}" data-action="lib-chip" data-key="${key}">${f[key] ? '✓ ' : ''}${label}</button>`;
  if (LIB.tab === 'gear') return box('cat', L2('Категорія', 'Category'), opt(LIB_GEAR));
  if (LIB.tab === 'magic') return box('mcat', L2('Категорія', 'Category'), opt(LIB_MAGIC)) + box('rarity', L2('Рідкісність', 'Rarity'), opt(LIB_RARITY))
    + box('attune', L2('Налаштування', 'Attunement'), [['', all], ['yes', L2('Потрібне', 'Required')], ['no', L2('Не потрібне', 'Not required')]]);
  return box('level', L2('Рівень', 'Level'), [['', all], ...Array.from({ length: 10 }, (_, i) => [String(i), levelText(i)])])
    + box('cls', L2('Клас', 'Class'), [['', all], ...(myCasters().length ? [['mine', L2('Мої класи', 'My classes')]] : []), ...LIB_CASTERS.map(c => [c, tr(CLASSES[c].name)])])
    + box('school', L2('Школа', 'School'), opt(LIB_SCHOOLS))
    + `<div class="lib-chips">${chip('conc', L2('Концентрація', 'Concentration'))}${chip('ritual', L2('Ритуал', 'Ritual'))}</div>`;
}
function renderLib() {
  if (!$('#dlgLib').open) return;
  $$('[data-lib-tab]').forEach(b => { const on = b.dataset.libTab === LIB.tab; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  $('#libFilters').innerHTML = libFilters();
  $('#libRefresh').disabled = !!LIB.loading;
  renderLibList();
}
function renderLibList() {
  const ul = $('#libList'); const info = $('#libInfo');
  if (!LIB.data) {
    info.textContent = '';
    ul.innerHTML = LIB.loading ? `<li class="lib-msg">${L2('Завантажую базу… Перший раз це може тривати до хвилини, далі вона відкривається одразу й працює без інтернету.', 'Loading the library… The first time may take up to a minute; after that it opens instantly and works offline.')}</li>`
      : `<li class="lib-msg">${LIB.error}<br><button type="button" class="btn small" data-action="lib-refresh">${L2('Спробувати ще раз', 'Try again')}</button></li>`;
    return;
  }
  const res = libResults();
  info.textContent = LIB.loading ? L2('Оновлюю…', 'Updating…') : L2(`Знайдено: ${res.length}`, `Found: ${res.length}`);
  ul.innerHTML = res.slice(0, LIB.limit).map(libRow).join('') || `<li class="lib-msg">${L2('Нічого не знайдено. Назви в базі англійські, наприклад Fireball. Спробуйте також скинути фільтри.', 'Nothing found. Try clearing the filters.')}</li>`;
  if (res.length > LIB.limit) ul.insertAdjacentHTML('beforeend', `<li><button type="button" class="add-btn" data-action="lib-more">${L2('Показати ще', 'Show more')} (${res.length - LIB.limit})</button></li>`);
}
const libRestart = () => { LIB.limit = LIB_PAGE; renderLibList(); $('#libList').scrollTop = 0; };

const libFind = el => { const id = el.closest('[data-lib-id]')?.dataset.libId; return LIB.data?.[LIB.tab].find(x => x.id === id); };
function libRefreshRow(el, x) {
  const li = el.closest('[data-lib-id]'); if (li) li.outerHTML = libRow(x);
  $(`[data-lib-id="${CSS.escape(x.id)}"] .lib-main`)?.focus({ preventScroll: true });
}
function putSpell(x) {
  if (sheetCount(x)) return;
  const it = { ...NEW.spells(x.level), name: x.name, conc: !!x.concentration, ritual: !!x.ritual, time: libMeasure(x.casting_time), range: x.rangeT, comp: compText(x), dur: libMeasure(x.duration), desc: libDesc(x), collapsed: true };
  state.spells.push(it); renderList('spells', it.id);
}
function putItem(x, qty) {
  const pack = x.quantity > 1 ? x.quantity : 1; const add = qty || pack; let it = state.items.find(sameName(x));
  if (it) it.qty = num(it.qty) + add;
  else {
    const w = x.kind === 'gear' && !LIB_TOO_BIG.includes(x.id) ? libWeight(x) : 0;
    it = { ...NEW.items(), name: x.name, qty: add, weight: Math.round(w / pack * 1000) / 1000, desc: libDesc(x), collapsed: true };
    state.items.push(it);
  }
  renderList('items', it.id); return it;
}
function weaponProficient(x) {
  const known = LIB_PROFICIENCY[state.classes[0]?.cls]; if (!known) return true;
  const text = String(state.profs.weapons || '').toLowerCase(); const word = x.weapon_category === 'Martial' ? /бойов|martial/ : /прост|simple/;
  return known.includes(x.weapon_category) || known.includes(x.id) || word.test(text) || text.includes(x.name.toLowerCase()) || (x.id === 'shortsword' && text.includes('короткі меч'));
}
function putAttack(x) {
  const it = { ...NEW.attacks(), name: x.name, collapsed: true };
  if (x.kind === 'gear') {
    const best = C.mods.dex > C.mods.str ? 'dex' : 'str'; const monk = state.classes.some(k => k.cls === 'monk') && (x.props.includes('monk') || x.id === 'shortsword');
    Object.assign(it, { ability: x.props.includes('finesse') || monk ? best : x.weapon_range === 'Ranged' ? 'dex' : 'str', prof: weaponProficient(x), dmg: x.damage?.damage_dice || '', addMod: !!x.damage, dmgType: tr(LIB_DAMAGE[x.damage?.damage_type?.index] || ''), notes: weaponNotes(x) });
  } else {
    const src = (x.level ? x.slotDmg : x.charDmg)?.[0]; const table = (x.level ? src?.damage_at_slot_level : src?.damage_at_character_level) || [];
    const dice = table.filter(r => r.level <= (x.level || C.level)).pop()?.value || ''; const grows = !x.level && new Set(table.map(r => r.value)).size > 1;
    Object.assign(it, { ability: 'spell', prof: true, dmg: dice.replace(/\s*\+\s*MOD/i, ''), addMod: /MOD/i.test(dice), dmgType: tr(LIB_DAMAGE[src?.damage_type?.index] || ''), notes: [x.rangeT, levelText(x.level), grows && L2('кубики ростуть на 5, 11 і 17 рівнях', 'dice grow at levels 5, 11 and 17')].filter(Boolean).join('; ') });
  }
  state.attacks.push(it); renderList('attacks', it.id); return it;
}
function equipArmor(x) {
  const ac = state.combat.ac; const a = x.armor_class;
  const group = LIB.data.gear.filter(e => e.armor_class && (e.armor_category === 'Shield') === (x.armor_category === 'Shield'));
  state.items.forEach(i => { if (group.some(e => sameName(e)(i))) i.equipped = false; });
  (state.items.find(sameName(x)) || putItem(x)).equipped = true;
  if (x.armor_category === 'Shield') ac.shield = a.base;
  else Object.assign(ac, { base: a.base, dex: !a.dex_bonus ? 'none' : a.max_bonus ? 'max2' : 'full', unarmored: 'none' });
}
const wearArmor = x => undoable(L2(`Одягнено: ${x.name}`, `Equipped: ${x.name}`), () => equipArmor(x));

Object.assign(ACTIONS, {
  'open-lib': el => {
    LIB.tab = el.dataset.lib; LIB.q = ''; LIB.limit = LIB_PAGE; LIB.open.clear();
    LIB.f = { level: el.dataset.level ?? '', cls: myCasters().length ? 'mine' : '', school: '', conc: false, ritual: false, cat: el.dataset.cat || '', rarity: '', mcat: '', attune: '' };
    $('#libInput').value = ''; openDialog('#dlgLib'); libLoad(); renderLib(); $('#libInput').focus();
  },
  'lib-tab': el => { LIB.tab = el.dataset.libTab; LIB.open.clear(); renderLib(); libRestart(); },
  'lib-chip': el => { LIB.f[el.dataset.key] = !LIB.f[el.dataset.key]; renderLib(); libRestart(); },
  'lib-more': () => { LIB.limit += LIB_PAGE; renderLibList(); },
  'lib-refresh': () => { libLoad(true); },
  'lib-toggle': el => { const x = libFind(el); if (!x) return; LIB.open.has(x.id) ? LIB.open.delete(x.id) : LIB.open.add(x.id); libRefreshRow(el, x); },
  'lib-add': el => { const x = libFind(el); if (!x) return; x.kind === 'spells' ? putSpell(x) : putItem(x); changed(); libRefreshRow(el, x); },
  'lib-attack': el => {
    const x = libFind(el); if (!x) return;
    if (x.kind === 'gear') putItem(x);
    const atk = putAttack(x); changed(); libRefreshRow(el, x);
    toast(atk.prof ? L2(`Додано в атаки: ${x.name}`, `Added to attacks: ${x.name}`) : L2(`Додано в атаки: ${x.name}. Без майстерності: клас не володіє цією зброєю.`, `Added to attacks: ${x.name}. Not proficient: the class lacks this weapon.`), { type: 'ok' });
  },
  'lib-wear': el => { const x = libFind(el); if (!x) return; wearArmor(x); libRefreshRow(el, x); }
});
document.addEventListener('DOMContentLoaded', () => {
  $('#libInput').addEventListener('input', e => { LIB.q = e.target.value; libRestart(); });
  $('#libFilters').addEventListener('change', e => { const k = e.target.dataset.libF; if (k) { LIB.f[k] = e.target.value; libRestart(); } });
});
