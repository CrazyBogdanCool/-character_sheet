
const clsName = k => (k.cls === 'custom' ? (k.custom || 'Інший клас') : CLASSES[k.cls]?.name || k.cls);
const sumLevels = classes => classes.reduce((s, k) => s + Math.max(0, num(k.level)), 0);
const featKey = s => String(s || '').toLowerCase().replace(/[’'`]/g, '').replace(/\s+/g, ' ').trim();

function missingFeatures(c) {
  const have = new Set(c.features.map(f => featKey(f.name)));
  const out = [];
  c.classes.forEach(k => {
    if (!RULES[k.cls]) return;
    for (let lv = 1; lv <= num(k.level); lv++) {
      Rules.featuresAt(k.cls, lv, k).forEach(f => {
        if (f.imp || f.asi) return;
        if (have.has(featKey(f.name)) || have.has(featKey(tr(f.name)))) return;
        out.push({ name: tr(f.name), desc: tr(f.hint), source: `${tr(clsName(k))} ${lv}` });
        have.add(featKey(f.name));
      });
    }
  });
  return out;
}

function advise() {
  const c = state; const out = [];
  const push = (lvl, text, action, label, notr) => out.push({ lvl, text, action, label, notr });
  const total = sumLevels(c.classes);
  if (total > maxLvl()) push('bad', `Загальний рівень ${total} — більше за ${maxLvl()}.`);
  if (C.xpLevel > C.level && num(c.xp) > 0) push('info', `Досвіду (${c.xp}) достатньо для ${C.xpLevel} рівня.`, () => openLevelUp(), 'Підвищити');
  c.classes.forEach(k => {
    const r = RULES[k.cls]; if (!r) return;
    if (num(k.level) >= r.subLevel && !String(k.subclass || '').trim())
      push('warn', `${clsName(k)} ${k.level}: впишіть підклас (з ${r.subLevel} рівня).`, () => { closeAdvisor(); const inp = $(`[data-list="classes"] [data-id="${k.id}"] [data-field="subclass"]`); inp?.focus(); inp?.scrollIntoView({ block: 'center' }); }, 'Обрати');
    if (num(k.die) !== CLASSES[k.cls].die) push('warn', `${clsName(k)}: кістка хітів d${k.die}, а за правилами d${CLASSES[k.cls].die}.`, () => { k.die = CLASSES[k.cls].die; renderList('classes'); changed(); }, 'Виправити');
  });
  if (c.classes.length > 1) {
    c.classes.forEach(k => {
      const m = Rules.mcCheck(k.cls, c.abilities);
      if (!m.ok) push('warn', `Мультиклас: для класу ${clsName(k)} потрібно ${m.text}.`);
    });
  }
  const first = c.classes[0]; const def = CLASSES[first?.cls];
  if (def && def.saves.length) {
    const want = new Set(def.saves); const has = ABILITIES.filter(a => c.saves[a.id]).map(a => a.id);
    const extra = has.filter(a => !want.has(a)); const miss = def.saves.filter(a => !c.saves[a]);
    if (miss.length) push('warn', `Рятівні кидки першого класу (${def.name}): бракує ${miss.map(a => AB[a].name).join(', ')}.`, () => { def.saves.forEach(a => { c.saves[a] = true; }); changed(); }, 'Додати');
    else if (extra.length && !c.classes.some(k => k.cls === 'monk' && num(k.level) >= 14) && !c.classes.some(k => k.cls === 'rogue' && num(k.level) >= 15))
      push('info', `Додаткові рятівні кидки (${extra.map(a => AB[a].name).join(', ')}) — від риси «Стійкий» чи іншого джерела?`);
  }
  const casters = c.classes.filter(k => Rules.casterType(k));
  if (casters.length && c.spellcasting.ability === 'none') {
    const ab = Rules.spellCounts(casters[0], C.mods)?.ab || CLASSES[casters[0].cls].spell;
    if (ab) push('warn', `Не вказано заклинальну характеристику (${clsName(casters[0])} — ${AB[ab].name}).`, () => { c.spellcasting.ability = ab; renderBound(); changed(); }, 'Встановити');
  }
  const abs = new Set(casters.map(k => Rules.spellCounts(k, C.mods)?.ab).filter(Boolean));
  if (abs.size > 1) push('info', `Класи використовують різні заклинальні характеристики (${[...abs].map(a => AB[a].short).join(', ')}). На листі СЛ рахується для ${c.spellcasting.ability === 'none' ? '—' : AB[c.spellcasting.ability].short}.`);
  if (!c.auto.slots) {
    const sc = C.slotCalc; const diff = sc.regular.some((m, i) => num(c.spellcasting.slots[i + 1].max) !== m) || num(c.spellcasting.pactSlot.max) !== sc.pact.max;
    if (diff) push('info', 'Комірки заклинань відрізняються від таблиці класу (ручний режим).', () => { c.auto.slots = true; changed(); }, 'За правилами');
  }
  const sum = k => C.spellCounts.reduce((s, o) => s + num(o[k]), 0);
  if (C.spellCounts.length) {
    const cn = sum('cantrips'); if (C.cantripsHave !== cn && C.spellCounts.some(o => o.cantrips != null)) push('info', `Замовлянь у книзі ${C.cantripsHave}, за правилами — ${cn} (раси й риси можуть давати більше).`);
    const prepNeed = sum('prepared'); if (prepNeed && C.preparedHave > prepNeed + sum('known')) push('warn', `Підготовлено ${C.preparedHave} заклинань — більше за ліміт ${prepNeed}.`);
  }
  if (C.attuned > C.attuneLimit) push('bad', `Налаштовано ${C.attuned} предметів при ліміті ${C.attuneLimit}.`);
  if (C.weight > C.capacity) push('warn', `Перевантаження: ${round1(C.weight)} фнт при місткості ${C.capacity}.`);
  const champ = c.classes.some(k => k.cls === 'barbarian' && num(k.level) >= 20);
  const capH = num(HR().abilityCap, 20); ABILITIES.forEach(a => { const cap = champ && (a.id === 'str' || a.id === 'con') ? capH + 4 : capH; if (num(c.abilities[a.id]) > cap) push('warn', `${a.name} ${c.abilities[a.id]} — понад звичайний максимум ${cap} (якщо не від магічного предмета).`); });
  const miss = missingFeatures(c);
  if (miss.length) push('info', `${tr('Не вистачає здібностей класу:')} ${miss.slice(0, 4).map(f => f.name).join(', ')}${miss.length > 4 ? ` ${tr('та ще')} ${miss.length - 4}` : ''}.`, () => addMissingFeatures(), `Додати (${miss.length})`, true);
  const resDefs = Rules.resources(c, C.mods); const resMiss = resDefs.filter(d => !c.resources.some(r => r.key === d.key));
  if (resMiss.length) push('info', `Ресурси класу, яких немає на листі: ${resMiss.map(d => d.name).join(', ')}.`, () => ACTIONS['sync-res'](), 'Додати');
  const ac = c.combat.ac;
  const ud = c.classes.find(k => k.cls === 'barbarian' || k.cls === 'monk');
  if (ud && c.auto.ac && ac.unarmored === 'none' && num(ac.base) === 10) push('info', `Захист без обладунків (${clsName(ud)}) не враховано в КБ.`, () => { ac.unarmored = ud.cls === 'barbarian' ? 'con' : 'wis'; renderBound(); changed(); }, 'Врахувати');
  if (num(c.combat.hp.current) > 0 && (c.combat.death.s || c.combat.death.f)) push('info', 'Кидки від смерті не скинуто, хоча хіти більші за 0.', () => { c.combat.death = { s: 0, f: 0 }; changed(); }, 'Скинути');
  if (!c.name.trim()) push('info', 'У персонажа немає імені.', () => { closeAdvisor(); $('[data-bind="name"]').focus(); }, 'Вписати');
  if (total === 1 && !c.features.length && RULES[first?.cls]) push('info', 'Новий персонаж: можна одразу додати здібності 1 рівня та ресурси класу.', () => { addMissingFeatures(); ACTIONS['sync-res'](); }, 'Заповнити');
  return out;
}
function closeAdvisor() { if ($('#dlgAdvisor').open) $('#dlgAdvisor').close(); }
function addMissingFeatures() {
  const miss = missingFeatures(state); if (!miss.length) return toast('Усі здібності класу вже є');
  undoable(`Додано здібностей: ${miss.length}`, () => { miss.forEach(f => state.features.push({ ...NEW.features(), name: f.name, source: f.source, desc: f.desc, collapsed: true })); });
  if ($('#dlgAdvisor').open) renderAdvisor();
}
let advCache = [];
function renderAdvisor() {
  advCache = advise();
  const ul = $('#advList'); ul.innerHTML = '';
  if (!advCache.length) ul.append(h('li', { class: 'adv ok' }, '✓ Усе гаразд — суперечностей з правилами не знайдено.'));
  advCache.forEach((a, i) => ul.append(h('li', { class: `adv ${a.lvl}` },
    h('span', { class: 'adv-ico', 'aria-hidden': 'true' }, a.lvl === 'bad' ? '!' : a.lvl === 'warn' ? '!' : 'i'),
    h('span', a.notr ? { class: 'adv-t', 'data-notr': '' } : { class: 'adv-t' }, a.text),
    a.action ? h('button', { type: 'button', class: 'btn small', onclick: () => { a.action(); setTimeout(() => { if ($('#dlgAdvisor').open) renderAdvisor(); }, 50); } }, a.label || 'Виправити') : null)));
  const dl = $('#classInfo'); dl.innerHTML = '';
  const rows = [['Бонус майстерності', fmtMod(C.prof)], ...C.classInfo];
  if (C.slotCalc.casterLevel) rows.push(['Рівень заклинателя', C.slotCalc.casterLevel]);
  if (C.slotCalc.pact.max) rows.push(['Комірки договору', `${C.slotCalc.pact.max} × ${C.slotCalc.pact.level} рів.`]);
  if (C.joat) rows.push(['Майстер на всі руки', `+${Math.floor(C.prof / 2)} до перевірок без майстерності`]);
  rows.forEach(([k, v]) => dl.append(h('dt', {}, k), h('dd', {}, String(v))));
  let ch = '';
  state.classes.forEach((k, idx) => {
    if (!RULES[k.cls]) return;
    const items = [];
    for (let lv = 1; lv <= Math.min(20, num(k.level)); lv++)
      Rules.choicesAt(k.cls, lv, k, idx === 0).filter(x => x.kind !== 'swap').forEach(x => items.push(`<li><b>${lv}:</b> ${esc(x.text)}</li>`));
    if (items.length) ch += `<details class="adv-cls"${state.classes.length === 1 ? ' open' : ''}><summary>${esc(clsName(k))} ${k.level}${k.subclass ? ` · <span data-notr>${esc(k.subclass)}</span>` : ''}</summary><ul class="adv-choices">${items.join('')}</ul></details>`;
  });
  const notes = Rules.mcNotes(state.classes);
  if (notes.length) ch += `<details class="adv-cls" open><summary>Мультиклас</summary><ul class="adv-choices">${notes.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>`;
  $('#advChoices').innerHTML = ch || '<p class="muted small">Оберіть клас, щоб побачити перелік виборів.</p>';
  updateAdvBadge();
}
function updateAdvBadge() {
  const list = advise(); const n = list.filter(a => a.lvl !== 'info').length; const all = list.length;
  const b = $('#advBadge'); b.hidden = !all; b.textContent = all; b.classList.toggle('warn', n > 0);
}

const LU = { target: null, newCls: '', hpMode: 'avg', roll: null, sub: '', asiMode: 'one', a1: 'str', a2: 'dex', feat: '', featAb: '', ignoreReq: false };
function openLevelUp() {
  closeAdvisor();
  Object.assign(LU, { target: state.classes[0]?.id, newCls: '', hpMode: 'avg', roll: null, sub: '', asiMode: 'one', a1: '', a2: '', feat: '', featAb: '', ignoreReq: false });
  renderLevelUp(); openDialog('#dlgLevel');
}
function luPreview() {
  const isNew = LU.target === 'new';
  const classes = clone(state.classes);
  let k;
  if (isNew) { if (!LU.newCls) return null; k = { id: uid(), cls: LU.newCls, custom: '', subclass: '', level: 1, die: CLASSES[LU.newCls].die }; classes.push(k); }
  else { k = classes.find(x => x.id === LU.target); if (!k) return null; k.level = num(k.level) + 1; }
  if (LU.sub) k.subclass = LU.sub;
  const next = { ...clone(state), classes };
  return { isNew, k, classes, next, lvl: num(k.level), r: RULES[k.cls] };
}
function renderLevelUp() {
  const body = $('#levelBody'); const foot = $('#levelFoot');
  const total = sumLevels(state.classes);
  if (total >= maxLvl()) { body.innerHTML = `<p class="lu-max">Персонаж досяг ${maxLvl()} рівня — максимуму за правилами${maxLvl() !== 20 ? ' (домашніми)' : ''}.<br><span class="muted">Максимальний рівень можна змінити в «Домашніх правилах».</span></p>`; foot.innerHTML = '<button type="button" class="btn" data-action="close-dialog">Закрити</button>'; return; }
  const taken = new Set(state.classes.map(k => k.cls));
  const opts = state.classes.map(k => `<label class="lu-cls ${LU.target === k.id ? 'on' : ''}"><input type="radio" name="luT" value="${k.id}" ${LU.target === k.id ? 'checked' : ''}>
      <b>${esc(clsName(k))}</b> <span>${k.level} → ${num(k.level) + 1}</span>${k.subclass ? `<small data-notr>${esc(k.subclass)}</small>` : ''}</label>`).join('');
  const avail = Object.keys(RULES).filter(c => !taken.has(c));
  const newSel = `<select data-lu="newCls" aria-label="Новий клас"><option value="">— оберіть клас —</option>${avail.map(c => { const m = Rules.mcCheck(c, state.abilities); return `<option value="${c}" ${LU.newCls === c ? 'selected' : ''}>${m.ok ? '✓' : '×'} ${CLASSES[c].name} (${m.text})</option>`; }).join('')}</select>`;
  let html = `<section class="lu-step"><h3>1. Який клас підвищуємо?</h3><div class="lu-classes">${opts}
    <label class="lu-cls new ${LU.target === 'new' ? 'on' : ''}"><input type="radio" name="luT" value="new" ${LU.target === 'new' ? 'checked' : ''}><b>+ Мультиклас</b> ${newSel}</label></div>`;
  const P = luPreview();
  let canApply = !!P;
  if (P && P.isNew) {
    const reqs = [Rules.mcCheck(P.k.cls, state.abilities), ...state.classes.filter(k => RULES[k.cls]).map(k => ({ ...Rules.mcCheck(k.cls, state.abilities), cls: k.cls }))];
    const bad = reqs.filter(m => !m.ok);
    html += `<div class="lu-req ${bad.length ? 'bad' : 'ok'}">${bad.length ? `Вимоги мультикласу не виконано: ${bad.map(m => `${m.cls ? CLASSES[m.cls].name : CLASSES[P.k.cls].name} — ${m.text}`).join('; ')}.
      <label class="check"><input type="checkbox" data-lu="ignoreReq" ${LU.ignoreReq ? 'checked' : ''}> Ігнорувати (дозвіл майстра)</label>` : '✓ Вимоги мультикласу виконано.'}
      <div class="muted small">Ви отримаєте майстерність: ${esc(P.r.mcProfs)}.${P.r.caster ? ' Заклинання цього класу рахуються окремо, комірки — за таблицею мультикласу.' : ''}</div></div>`;
    if (bad.length && !LU.ignoreReq) canApply = false;
  }
  html += '</section>';
  if (P) {
    const r = P.r; const mods = C.mods;
    const feats = r ? Rules.featuresAt(P.k.cls, P.lvl, P.k) : [];
    html += `<section class="lu-step"><h3>2. Що ви отримуєте на ${P.lvl} рівні класу ${esc(clsName(P.k))}</h3><ul class="lu-feats">`;
    if (!feats.length) html += '<li class="muted">Нових здібностей немає — зростають числа (див. нижче).</li>';
    feats.forEach((f, i) => {
      if (f.subPick) {
        html += `<li class="lu-f sub"><b>${esc(f.name)}</b><div class="lu-subpick"><input data-lu="subText" placeholder="Назва підкласу" value="${esc(LU.sub)}"></div>
          <div class="muted small">${esc(f.hint)} Якщо підклас дає заклинання, тип заклинателя можна задати в «Домашніх правилах».</div></li>`;
      } else if (f.asi) {
        html += `<li class="lu-f asi"><b>${esc(f.name)}</b> <span class="muted">${esc(f.hint)}</span>${renderAsiPicker()}</li>`;
      } else {
        html += `<li class="lu-f ${f.imp ? 'imp' : ''}"><b>${f.imp ? '↑ ' : '+ '}${esc(f.name)}</b><div class="muted small">${esc(f.hint)}</div></li>`;
      }
    });
    html += '</ul></section>';
    if (r) {
      const isFirst = P.isNew ? state.classes.length === 0 : state.classes[0]?.id === P.k.id;
      const ch = Rules.choicesAt(P.k.cls, P.lvl, P.k, isFirst).filter(x => x.kind !== 'sub' && x.kind !== 'asi');
      const notes = P.isNew ? Rules.mcNotes(P.classes) : [];
      if (ch.length || notes.length) html += `<section class="lu-step"><h3>Що потрібно обрати самостійно</h3>
        <ul class="lu-choices">${ch.map(x => `<li class="ch-${x.kind}">${esc(x.text)}</li>`).join('')}</ul>
        ${notes.length ? `<p class="small"><b>Правила мультикласу:</b></p><ul class="lu-choices mc">${notes.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        <p class="muted small">Варіанти (виклики, маневри, заклинання тощо) обирайте за книгою правил і запишіть у розділ «Здібності» чи «Заклинання».</p></section>`;
    }
    if (feats.some(f => f.subPick) && !LU.sub) canApply = false;
    if (feats.some(f => f.asi) && !asiValid()) canApply = false;
    const die = num(P.k.die, 8); const avg = HR().hpLevel === 'max' ? die : die / 2 + 1; const conMod = mods.con + num(state.combat.hp.perLevel);
    const base = LU.hpMode === 'roll' && LU.roll != null ? LU.roll : avg;
    const gain = Math.max(1, base + conMod);
    html += `<section class="lu-step"><h3>3. Хіти</h3><div class="lu-hp">
      <label class="lu-radio"><input type="radio" name="luHp" value="avg" ${LU.hpMode === 'avg' ? 'checked' : ''}> ${HR().hpLevel === 'max' ? 'Максимум (дом. правило)' : 'Середнє'}: ${avg} ${fmtMod(conMod)}</label>
      <label class="lu-radio"><input type="radio" name="luHp" value="roll" ${LU.hpMode === 'roll' ? 'checked' : ''}> Кинути d${die} ${fmtMod(conMod)}</label>
      <button type="button" class="btn small" data-action="lu-roll">Кинути d${die}${LU.roll != null ? ` = ${LU.roll}` : ''}</button>
      <span class="lu-gain">+${gain} хітів → максимум ${C.hpMax + gain}</span></div>
      ${LU.hpMode === 'roll' && LU.roll == null ? '<p class="muted small">Натисніть кнопку кидка.</p>' : ''}</section>`;
    if (LU.hpMode === 'roll' && LU.roll == null) canApply = false;
    const nextTotal = sumLevels(P.classes);
    const changes = [];
    if (Rules.profAt(nextTotal) !== Rules.profAt(total)) changes.push(['Бонус майстерності', `${fmtMod(Rules.profAt(total))} → ${fmtMod(Rules.profAt(nextTotal))}`]);
    const s0 = C.slotCalc, s1 = Rules.slots(P.classes);
    const slotStr = s => s.regular.map((n, i) => n ? `${i + 1}:${n}` : '').filter(Boolean).join(' ') || '—';
    if (slotStr(s0) !== slotStr(s1)) changes.push(['Комірки заклинань', `${slotStr(s0)} → <b>${slotStr(s1)}</b>`]);
    if (s0.pact.max !== s1.pact.max || s0.pact.level !== s1.pact.level) changes.push(['Комірки договору', `${s0.pact.max}×${s0.pact.level || 0} рів. → <b>${s1.pact.max}×${s1.pact.level} рів.</b>`]);
    const oldK = state.classes.find(x => x.id === P.k.id);
    const c0 = oldK ? Rules.spellCounts(oldK, mods) : null; const c1 = Rules.spellCounts(P.k, mods);
    if (c1) {
      const d = (key, label) => { const a = c0?.[key] ?? 0, b = c1[key]; if (b != null && a !== b) changes.push([label, `${a} → <b>${b}</b> (${b - a > 0 ? '+' : ''}${b - a})`]); };
      d('cantrips', 'Замовляння'); d('known', 'Відомі заклинання'); d('prepared', 'Можна підготувати'); d('book', 'Заклинань у книзі (мін.)');
      if (c1.book && P.lvl > 1) changes.push(['Книга заклинань', 'Запишіть 2 нові заклинання доступного рівня безкоштовно']);
      const maxLvl = s1.regular.reduce((m, n, i) => (n ? i + 1 : m), 0); if (maxLvl) changes.push(['Найвищий рівень комірок', maxLvl]);
    }
    const r0 = Rules.resources(state, mods), r1 = Rules.resources(P.next, mods);
    r1.forEach(x => { const o = r0.find(y => y.key === x.key); if (!o) changes.push(['Новий ресурс', `<b>${esc(x.name)}</b> ×${x.max >= 99 ? '∞' : x.max}`]); else if (o.max !== x.max || o.name !== x.name) changes.push([esc(x.name.split(' (')[0]), `${o.max >= 99 ? '∞' : o.max} → <b>${x.max >= 99 ? '∞' : x.max}</b>${o.name !== x.name ? ` (${esc(x.name.match(/\((.+)\)/)?.[1] || '')})` : ''}`]); });
    const i0 = Rules.info(state, mods, C.prof), i1 = Rules.info(P.next, mods, Rules.profAt(nextTotal));
    i1.forEach(([k2, v]) => { const o = i0.find(y => y[0] === k2); if (!o || String(o[1]) !== String(v)) changes.push([k2, `${o ? o[1] + ' → ' : ''}<b>${v}</b>`]); });
    if (XP_TABLE[nextTotal - 1] > num(state.xp)) changes.push(['Досвід', `для ${nextTotal} рівня потрібно ${XP_TABLE[nextTotal - 1]} (зараз ${num(state.xp)}) — без досвіду (milestone) це нормально`]);
    html += `<section class="lu-step"><h3>4. Що зміниться в числах</h3>${changes.length ? `<dl class="lu-changes">${changes.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : '<p class="muted">Без змін у числах.</p>'}</section>`;
  }
  body.innerHTML = html;
  foot.innerHTML = `<span class="muted small">Дію можна буде скасувати.</span><button type="button" class="btn ghost" data-action="close-dialog">Скасувати</button>
    <button type="button" class="btn" data-action="lu-apply" ${canApply ? '' : 'disabled'}>↑ Підвищити рівень</button>`;
}
function renderAsiPicker() {
  const abSel = (key, val) => `<select data-lu="${key}"><option value="">—</option>${ABILITIES.map(a => `<option value="${a.id}" ${val === a.id ? 'selected' : ''} ${num(state.abilities[a.id]) >= num(HR().abilityCap, 20) ? 'disabled' : ''}>${a.name} (${state.abilities[a.id]})</option>`).join('')}</select>`;
  return `<div class="lu-asi">
    <label class="lu-radio"><input type="radio" name="luAsi" value="one" ${LU.asiMode === 'one' ? 'checked' : ''}> +2 до однієї</label>
    <label class="lu-radio"><input type="radio" name="luAsi" value="two" ${LU.asiMode === 'two' ? 'checked' : ''}> +1 до двох</label>
    <label class="lu-radio"><input type="radio" name="luAsi" value="feat" ${LU.asiMode === 'feat' ? 'checked' : ''}> Риса (feat)</label>
    <div class="lu-asi-pick">${LU.asiMode === 'one' ? abSel('a1', LU.a1) : LU.asiMode === 'two' ? abSel('a1', LU.a1) + abSel('a2', LU.a2)
      : `<input data-lu="feat" placeholder="Назва риси" value="${esc(LU.feat)}"><select data-lu="featAb"><option value="">Без +1</option>${ABILITIES.map(a => `<option value="${a.id}" ${LU.featAb === a.id ? 'selected' : ''}>+1 ${a.name}</option>`).join('')}</select>
        <div class="muted small">Впишіть рису самостійно; опис додасться у «Риси та здібності», його можна заповнити там.</div>`}</div></div>`;
}
function asiValid() {
  if (LU.asiMode === 'one') return !!LU.a1;
  if (LU.asiMode === 'two') return !!LU.a1 && !!LU.a2 && LU.a1 !== LU.a2;
  return !!LU.feat.trim();
}
function applyLevelUp() {
  const P = luPreview(); if (!P) return;
  const feats = P.r ? Rules.featuresAt(P.k.cls, P.lvl, P.k) : [];
  const beforeMax = C.hpMax;
  const die = num(P.k.die, 8); const avg = HR().hpLevel === 'max' ? die : die / 2 + 1;
  const label = `${clsName(P.k)} ${P.lvl}`;
  $('#dlgLevel').close();
  undoable(`Рівень підвищено: ${label}`, () => {
    let k;
    if (P.isNew) { k = { ...NEW.classes(), cls: P.k.cls, die, level: 1, subclass: LU.sub || '' }; state.classes.push(k); applyMcProfs(P.r); }
    else { k = state.classes.find(x => x.id === P.k.id); k.level = num(k.level) + 1; if (LU.sub) k.subclass = LU.sub; }
    const rolled = LU.hpMode === 'roll' && LU.roll != null;
    if (rolled) state.combat.hp.misc = num(state.combat.hp.misc) + (LU.roll - avg);
    const log = { date: today(), cls: k.cls, level: k.level, hp: rolled ? LU.roll : avg, choice: '' };
    if (feats.some(f => f.asi)) {
      const inc = (a, n) => { state.abilities[a] = Math.min(num(HR().abilityCap, 20), num(state.abilities[a]) + n); };
      if (LU.asiMode === 'one') { inc(LU.a1, 2); log.choice = `+2 ${AB[LU.a1].short}`; }
      else if (LU.asiMode === 'two') { inc(LU.a1, 1); inc(LU.a2, 1); log.choice = `+1 ${AB[LU.a1].short}, +1 ${AB[LU.a2].short}`; }
      else {
        if (LU.featAb) inc(LU.featAb, 1);
        state.features.push({ ...NEW.features(), name: LU.feat.trim(), source: tr(`Риса · ${label}`), desc: '', collapsed: false });
        log.choice = `Риса: ${LU.feat.trim()}${LU.featAb ? ` (+1 ${AB[LU.featAb].short})` : ''}`;
      }
    }
    const have = new Set(state.features.map(f => featKey(f.name)));
    feats.forEach(f => {
      if (f.asi || f.subPick || (f.imp && !f.sub)) return;
      const name = f.sub ? Rules.featuresAt(k.cls, k.level, k).find(x => x.sub && !x.subPick)?.name || f.name : f.name;
      if (have.has(featKey(name)) || have.has(featKey(tr(name)))) return;
      state.features.push({ ...NEW.features(), name: tr(name), source: tr(label), desc: tr(f.hint), collapsed: true });
    });
    const ac = state.combat.ac;
    if ((k.cls === 'barbarian' || k.cls === 'monk') && k.level === 1 && ac.unarmored === 'none' && num(ac.base) === 10) ac.unarmored = k.cls === 'barbarian' ? 'con' : 'wis';
    if (state.spellcasting.ability === 'none' && Rules.casterType(k)) state.spellcasting.ability = Rules.spellCounts(k, C.mods)?.ab || CLASSES[k.cls].spell || 'none';
    C = compute(state); state.auto.res = true; syncKeyedResources(true);
    const delta = C.hpMax - beforeMax; if (delta > 0) state.combat.hp.current = num(state.combat.hp.current) + delta;
    prevHpMax = C.hpMax;
    state.levelLog.push(log);
  });
  if (state.meta.themeByClass) applyTheme();
}
function applyMcProfs(r) {
  const t = r.mcProfs.toLowerCase(); const p = state.profs;
  if (t.includes('легкі')) p.armor.light = true;
  if (t.includes('середні')) p.armor.medium = true;
  if (t.includes('щити')) p.armor.shields = true;
  const weap = [t.includes('проста') && 'проста зброя', t.includes('бойова') && 'бойова зброя', t.includes('короткі мечі') && 'короткі мечі'].filter(Boolean);
  if (weap.length) p.weapons = [p.weapons, ...weap.map(w => tr(w)).filter(w => !p.weapons.toLowerCase().includes(w.toLowerCase()))].filter(Boolean).join(', ');
  const rest = t.split(',').map(s => s.trim()).filter(s => s && !/обладунк|щити|зброя|короткі мечі|—/.test(s));
  if (rest.length) p.other = [p.other, tr(`Мультиклас: ${rest.join(', ')}`)].filter(Boolean).join('\n');
}

function openTable(cls) {
  const sel = $('#tableCls');
  sel.innerHTML = Object.keys(RULES).map(c => `<option value="${c}">${CLASSES[c].name}</option>`).join('');
  sel.value = cls || (RULES[state.classes[0]?.cls] ? state.classes[0].cls : 'fighter');
  renderTable(); openDialog('#dlgTable');
}
function renderTable() {
  const cls = $('#tableCls').value; const r = RULES[cls];
  const mine = state.classes.find(k => k.cls === cls);
  const zero = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 };
  const rows = []; const resCols = new Set(); const infoCols = new Set();
  const skipRes = new Set(['bardic', 'divsense', 'genius', 'cleansing', 'layhands']);
  const skipInfo = new Set(['СЛ ки', 'Аура захисту']);
  for (let lv = 1; lv <= 20; lv++) {
    const k = { cls, level: lv, subclass: mine?.subclass || '' };
    const mock = { classes: [k] };
    const res = Rules.resources(mock, zero).filter(x => !skipRes.has(x.key) && !x.key.startsWith('arcanum'));
    const info = Rules.info(mock, zero, Rules.profAt(lv)).filter(x => !skipInfo.has(x[0]));
    res.forEach(x => resCols.add(x.name.split(' (')[0])); info.forEach(x => infoCols.add(x[0]));
    rows.push({ lv, k, res, info, feats: Rules.featuresAt(cls, lv, k), choices: Rules.choicesAt(cls, lv, k, !mine || state.classes[0]?.id === mine.id), slots: Rules.slots([k]), counts: Rules.spellCounts(k, zero) });
  }
  const caster = rows.some(x => x.slots.casterLevel || x.slots.pact.max);
  const maxSlot = caster ? Math.max(...rows.map(x => x.slots.regular.reduce((m, n, i) => (n ? i + 1 : m), 0))) : 0;
  const hasC = rows.some(x => x.counts?.cantrips != null), hasK = rows.some(x => x.counts?.known != null);
  const ic = [...infoCols].filter(c => c !== 'Атак за дію Атака' || cls === 'fighter');
  let html = `<table class="prog"><thead><tr><th>Рів.</th><th>Майст.</th><th class="pf">Здібності</th><th class="pc">Що обрати</th>${[...resCols].map(c => `<th>${esc(c)}</th>`).join('')}${ic.map(c => `<th>${esc(c)}</th>`).join('')}
    ${hasC ? '<th>Замовл.</th>' : ''}${hasK ? '<th>Відомі</th>' : ''}${cls === 'warlock' ? '<th>Комірки</th><th>Рів. комірок</th>' : Array.from({ length: maxSlot }, (_, i) => `<th>${i + 1}</th>`).join('')}</tr></thead><tbody>`;
  rows.forEach(x => {
    const cur = mine && num(mine.level) === x.lv;
    const fl = x.feats.map(f => f.asi ? '<span class="pf-asi">ASI</span>' : f.sub ? `<span class="pf-sub">${esc(f.subPick ? f.name : 'Підклас')}</span>` : esc(f.name)).join(', ');
    html += `<tr class="${cur ? 'cur' : ''} ${mine && x.lv <= num(mine.level) ? 'done' : ''}"><td>${x.lv}</td><td>${fmtMod(Rules.profAt(x.lv))}</td><td class="pf">${fl || '—'}</td><td class="pc">${x.choices.filter(c => c.kind !== 'asi').map(c => esc(c.text)).join('<br>') || '—'}</td>
      ${[...resCols].map(c => { const v = x.res.find(y => y.name.split(' (')[0] === c); return `<td>${v ? (v.max >= 99 ? '∞' : v.max) : '—'}</td>`; }).join('')}
      ${ic.map(c => { const v = x.info.find(y => y[0] === c); return `<td>${v ? esc(v[1]) : '—'}</td>`; }).join('')}
      ${hasC ? `<td>${x.counts?.cantrips ?? '—'}</td>` : ''}${hasK ? `<td>${x.counts?.known ?? '—'}</td>` : ''}
      ${cls === 'warlock' ? `<td>${x.slots.pact.max}</td><td>${x.slots.pact.level}</td>` : Array.from({ length: maxSlot }, (_, i) => `<td>${x.slots.regular[i] || '—'}</td>`).join('')}</tr>`;
  });
  html += '</tbody></table>';
  html += `<p class="small">Підклас обирається на ${r.subLevel} рівні, його здібності — на рівнях ${r.subFeat.join(', ')}.</p>
    <p class="small muted">Мультиклас: потрібно ${Rules.mcCheck(cls, state.abilities).text}; дає ${esc(r.mcProfs)}. ${r.prepared ? `Готує заклинання: мод. ${AB[r.prepared.ab].short} + ${r.prepared.div === 1 ? 'рівень' : '½ рівня'}.` : ''}
    </p><p class="small"><b>Правила мультикласу:</b></p><ul class="small mc-rules">${MC_RULES.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  $('#tableBody').innerHTML = html;
}

const ARRAY = () => { const a = String(HR().array || '').split(/[^0-9]+/).filter(Boolean).map(Number).slice(0, 6); return a.length === 6 ? a : [15, 14, 13, 12, 10, 8]; };
const pbMin = () => num(HR().pbMin, 8), pbMax = () => Math.max(pbMin(), num(HR().pbMax, 15)), pbBudget = () => num(HR().pbBudget, 27);
const PB_COST = v => (v <= 13 ? v - 8 : 5 + (v - 13) * 2);
const AG = { method: 'array', assign: {}, point: {}, rolls: [], rollDetail: [], manual: {}, race: 0, pick: [] };
function openAbil() {
  Object.assign(AG, { assign: {}, point: Object.fromEntries(ABILITIES.map(a => [a.id, pbMin()])), manual: { ...state.abilities }, pick: [], race: RACE_BONUS.length - 1 });
  renderAbil(); openDialog('#dlgAbil');
}
function agPool() { return AG.method === 'array' ? ARRAY() : AG.method === 'roll' ? AG.rolls : []; }
function agBase() {
  const b = {};
  ABILITIES.forEach(a => {
    if (AG.method === 'point') b[a.id] = AG.point[a.id];
    else if (AG.method === 'manual') b[a.id] = num(AG.manual[a.id], 10);
    else { const i = AG.assign[a.id]; b[a.id] = i == null || i === '' ? null : agPool()[i]; }
  });
  return b;
}
function agSlots() {
  const rb = RACE_BONUS[AG.race]?.[1] || {}; const picks = [];
  for (let i = 0; i < (rb.any2 || 0); i++) picks.push(2);
  for (let i = 0; i < (rb.any || 0); i++) picks.push(1);
  return { picks };
}
function agBonus() {
  const { picks } = agSlots(); const b = Object.fromEntries(ABILITIES.map(a => [a.id, 0]));
  picks.forEach((v, i) => { const a = AG.pick[i]; if (a) b[a] += v; });
  return b;
}
function renderAbil() {
  const base = agBase(); const bonus = agBonus();
  const tabs = [['array', 'Стандартний набір'], ['point', `Купівля очок (${pbBudget()})`], ['roll', '4d6, відкинути найменший'], ['manual', 'Вручну']];
  let html = `<div class="seg" role="tablist">${tabs.map(([k, l]) => `<button type="button" class="seg-b ${AG.method === k ? 'on' : ''}" data-ag-method="${k}" aria-pressed="${AG.method === k}">${l}</button>`).join('')}</div>`;
  if (AG.method === 'point') {
    const spent = ABILITIES.reduce((s, a) => s + PB_COST(AG.point[a.id]), 0);
    html += `<p class="ag-note">Залишилось очок: <b class="${pbBudget() - spent < 0 ? 'bad-t' : ''}">${pbBudget() - spent}</b> з ${pbBudget()} · значення ${pbMin()}–${pbMax()} · 14 і більше коштують дорожче.</p>`;
  } else if (AG.method === 'roll') {
    html += `<p class="ag-note"><button type="button" class="btn small" data-action="ag-roll">Кинути 6 разів</button> ${AG.rolls.length ? `Результати: ${AG.rolls.map((v, i) => `<span class="ag-roll" title="${esc(AG.rollDetail[i])}">${v}</span>`).join(' ')} · сума ${AG.rolls.reduce((s, v) => s + v, 0)}` : 'Кожне значення — сума трьох найбільших з 4d6.'}</p>`;
  } else if (AG.method === 'array') html += `<p class="ag-note">Розподіліть ${ARRAY().join(', ')} — кожне значення один раз.</p>`;
  const used = Object.values(AG.assign).filter(v => v !== '' && v != null).map(Number);
  html += '<table class="ag-table"><thead><tr><th>Характеристика</th><th>Основа</th><th>Бонус</th><th>Разом</th><th>Мод.</th></tr></thead><tbody>';
  ABILITIES.forEach(a => {
    let cell = '';
    if (AG.method === 'point') cell = `<div class="stepper small"><button type="button" data-ag-pb="${a.id}" data-d="-1" ${AG.point[a.id] <= pbMin() ? 'disabled' : ''}>−</button><b>${AG.point[a.id]}</b><button type="button" data-ag-pb="${a.id}" data-d="1" ${AG.point[a.id] >= pbMax() ? 'disabled' : ''}>+</button></div>`;
    else if (AG.method === 'manual') cell = `<input type="number" min="1" max="30" data-ag-man="${a.id}" value="${num(AG.manual[a.id], 10)}">`;
    else cell = `<select data-ag-as="${a.id}"><option value="">—</option>${agPool().map((v, i) => `<option value="${i}" ${String(AG.assign[a.id]) === String(i) ? 'selected' : ''} ${used.includes(i) && String(AG.assign[a.id]) !== String(i) ? 'disabled' : ''}>${v}</option>`).join('')}</select>`;
    const tot = base[a.id] == null ? null : base[a.id] + bonus[a.id];
    html += `<tr><th>${a.name}</th><td>${cell}</td><td>${bonus[a.id] ? '+' + bonus[a.id] : '—'}</td><td><b>${tot ?? '—'}</b></td><td>${tot == null ? '—' : fmtMod(modOf(tot))}</td></tr>`;
  });
  html += '</tbody></table>';
  const { picks } = agSlots();
  html += `<div class="ag-race"><label class="field"><select data-ag-race>${RACE_BONUS.map((r, i) => `<option value="${i}" ${AG.race === i ? 'selected' : ''}>${esc(r[0])}</option>`).join('')}</select><span class="cap">Бонуси до характеристик</span></label>`;
  picks.forEach((v, i) => {
    const taken = AG.pick.filter((a, j) => a && j !== i && j < picks.length);
    html += `<label class="field"><select data-ag-pick="${i}"><option value="">—</option>${ABILITIES.map(a => `<option value="${a.id}" ${AG.pick[i] === a.id ? 'selected' : ''} ${taken.includes(a.id) ? 'disabled' : ''}>${a.name}</option>`).join('')}</select><span class="cap">+${v}</span></label>`;
  });
  html += '</div>';
  html += '<p class="muted small">Оберіть, які бонуси дає ваше походження, і розподіліть їх між характеристиками. Інші варіанти — через «Вручну».</p>';
  $('#abilBody').innerHTML = html;
}
function agApply() {
  const base = agBase(); const bonus = agBonus();
  if (ABILITIES.some(a => base[a.id] == null)) return toast('Розподіліть значення для всіх характеристик', { type: 'bad' });
  if (AG.method === 'point' && ABILITIES.reduce((s, a) => s + PB_COST(AG.point[a.id]), 0) > pbBudget()) return toast(`Витрачено більше ${pbBudget()} очок`, { type: 'bad' });
  if (agSlots().picks.some((_, i) => !AG.pick[i])) return toast('Оберіть характеристики для бонусів', { type: 'bad' });
  $('#dlgAbil').close();
  undoable('Характеристики оновлено', () => {
    ABILITIES.forEach(a => { state.abilities[a.id] = base[a.id] + bonus[a.id]; });
  });
}

Object.assign(ACTIONS, {
  'open-levelup': () => openLevelUp(),
  'lu-roll': () => { const P = luPreview(); if (!P) return; LU.roll = rollDie(num(P.k.die, 8)); LU.hpMode = 'roll'; renderLevelUp(); },
  'lu-apply': () => applyLevelUp(),
  'open-advisor': () => { renderAdvisor(); openDialog('#dlgAdvisor'); },
  'open-table': () => openTable(),
  'open-abil': () => openAbil(),
  'abil-apply': () => agApply(),
  'ag-roll': () => {
    AG.rolls = []; AG.rollDetail = []; AG.assign = {};
    for (let i = 0; i < 6; i++) { const d = [1, 2, 3, 4].map(() => rollDie(6)).sort((a, b) => b - a); AG.rolls.push(d[0] + d[1] + d[2]); AG.rollDetail.push(`${d.slice(0, 3).join('+')} (відкинуто ${d[3]})`); }
    renderAbil();
  }
});
document.addEventListener('DOMContentLoaded', () => {
  const lb = $('#levelBody');
  const luChange = e => {
    const el = e.target;
    if (el.name === 'luT') { LU.target = el.value; LU.sub = ''; }
    else if (el.name === 'luHp') LU.hpMode = el.value;
    else if (el.name === 'luAsi') LU.asiMode = el.value;
    else if (el.dataset.lu === 'ignoreReq') LU.ignoreReq = el.checked;
    else if (el.dataset.lu === 'subText') { LU.sub = el.value.trim(); if (e.type === 'input') { renderFootOnly(); return; } }
    else if (el.dataset.lu === 'newCls') { LU.newCls = el.value; LU.target = 'new'; LU.sub = ''; }
    else if (el.dataset.lu === 'feat') { LU.feat = el.value; if (e.type === 'input') { renderFootOnly(); return; } }
    else if (el.dataset.lu) LU[el.dataset.lu] = el.value;
    else return;
    const focusKey = el.dataset.lu; renderLevelUp();
    if (focusKey === 'feat' || focusKey === 'subText') { const f = $(`[data-lu="${focusKey}"]`, lb); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } }
  };
  const renderFootOnly = () => { const btn = $('[data-action="lu-apply"]'); if (btn) { const P = luPreview(); const feats = P?.r ? Rules.featuresAt(P.k.cls, P.lvl, P.k) : []; btn.disabled = !P || (feats.some(f => f.subPick) && !LU.sub) || (feats.some(f => f.asi) && !asiValid()); } };
  lb.addEventListener('change', luChange); lb.addEventListener('input', e => { if (e.target.dataset.lu === 'subText' || e.target.dataset.lu === 'feat') luChange(e); });
  $('#tableCls').addEventListener('change', renderTable);
  const ab = $('#abilBody');
  ab.addEventListener('click', e => {
    const m = e.target.closest('[data-ag-method]'); if (m) { AG.method = m.dataset.agMethod; AG.assign = {}; renderAbil(); return; }
    const pb = e.target.closest('[data-ag-pb]'); if (pb) { const a = pb.dataset.agPb; AG.point[a] = Math.max(pbMin(), Math.min(pbMax(), AG.point[a] + num(pb.dataset.d))); renderAbil(); }
  });
  ab.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.agAs) AG.assign[el.dataset.agAs] = el.value;
    else if (el.dataset.agMan) AG.manual[el.dataset.agMan] = num(el.value, 10);
    else if ('agRace' in el.dataset) { AG.race = num(el.value); AG.pick = []; }

    else if (el.dataset.agPick != null) AG.pick[num(el.dataset.agPick)] = el.value;
    renderAbil();
  });
});

function sceneState() {
  if (!state.meta.scene || !state.meta.scene.custom) {
    const cur = sceneConfig(); state.meta.scene = { ...clone({ ...cur, particles: cur.particles.map(p => ({ ...p })) }), custom: true };
  }
  return state.meta.scene;
}
function renderSceneEditor() {
  const box = $('#sceneEd'); if (!box) return;
  const sc = sceneConfig(); const custom = !!(state.meta.scene && state.meta.scene.custom);
  const rng = (key, label, min, max, step, val, suffix = '') => `<label class="se-range"><span>${label} <output>${val}${suffix}</output></span><input type="range" data-se-g="${key}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
  let html = `<div class="se-head"><h3 class="theme-group">Сцена фону</h3>
    <label class="check"><input type="checkbox" data-se-custom ${custom ? 'checked' : ''}> Власна сцена</label>
    <span class="muted small">${custom ? 'Налаштовано вручну' : `Зараз: сцена теми «${esc(currentTheme().name)}» — змініть будь-що, щоб створити власну`}</span>
    <button type="button" class="btn small ghost" data-action="scene-peek" title="Сховати вікно, щоб побачити фон">Подивитися</button></div>
    <div class="se-presets">${Object.entries(SCENE_PRESETS).map(([k, p]) => `<button type="button" class="chip ${custom && state.meta.scene.preset === k ? 'on' : ''}" data-se-preset="${k}">${esc(p.name)}</button>`).join('')}</div>
    <div class="se-global">${rng('speed', 'Швидкість анімацій', 0.1, 3, 0.1, num(sc.speed, 1), '×')}${rng('density', 'Кількість частинок', 0, 3, 0.1, num(sc.density, 1), '×')}
      ${rng('opacity', 'Яскравість силуетів', 0, 1, 0.05, num(sc.opacity, 1))}${rng('sheetAlpha', 'Непрозорість листа', 20, 100, 1, num(sc.sheetAlpha, 72), '%')}${rng('boxAlpha', 'Непрозорість блоків', 40, 100, 1, num(sc.boxAlpha, 93), '%')}</div>`;
  html += '<div class="se-els">';
  SCENE_ORDER.forEach(id => {
    const def = SCENE_EL[id]; const p = sc.elements[id];
    html += `<details class="se-el ${p.on ? 'on' : ''}" ${seOpen.has(id) ? 'open' : ''} data-se-id="${id}"><summary><input type="checkbox" data-se-on="${id}" ${p.on ? 'checked' : ''} aria-label="Показати: ${def.name}"> <span>${def.name}</span></summary><div class="se-props">`;
    def.props.forEach(([key, label, type, a, b, c]) => {
      const v = p[key];
      if (type === 'range') html += `<label class="se-range"><span>${label} <output>${v}</output></span><input type="range" data-se-el="${id}" data-k="${key}" min="${a}" max="${b}" step="${c}" value="${v}"></label>`;
      else if (type === 'color') html += `<label class="se-color"><input type="color" data-se-el="${id}" data-k="${key}" value="${esc(v)}"> ${label}</label>`;
      else if (type === 'check') html += `<label class="check"><input type="checkbox" data-se-el="${id}" data-k="${key}" ${v ? 'checked' : ''}> ${label}</label>`;
      else if (type === 'select') html += `<label class="field"><select data-se-el="${id}" data-k="${key}">${a.map(([k2, l2]) => `<option value="${k2}" ${v === k2 ? 'selected' : ''}>${l2}</option>`).join('')}</select><span class="cap">${label}</span></label>`;
    });
    html += '</div></details>';
  });
  html += '</div><h4 class="se-sub">Частинки</h4><div class="se-parts">';
  sc.particles.forEach((L, i) => {
    const col = L.color || (L.colors && L.colors[0]) || '#ffffff';
    html += `<div class="se-part"><select data-se-p="${i}" data-k="type" aria-label="Тип частинок">${PARTICLE_TYPES.map(([k2, l2]) => `<option value="${k2}" ${L.type === k2 ? 'selected' : ''}>${l2}</option>`).join('')}</select>
      <label class="se-range"><span>Кількість <output>${L.n}</output></span><input type="range" data-se-p="${i}" data-k="n" min="0" max="300" step="1" value="${L.n}"></label>
      <label class="se-range"><span>Швидкість <output>${num(L.speed, 1)}</output></span><input type="range" data-se-p="${i}" data-k="speed" min="0.1" max="4" step="0.1" value="${num(L.speed, 1)}"></label>
      <input type="color" data-se-p="${i}" data-k="color" value="${esc(col)}" aria-label="Колір частинок">
      <button type="button" class="icon-btn del" data-se-pdel="${i}" aria-label="Прибрати шар">✕</button></div>`;
  });
  html += `</div><button type="button" class="btn small ghost" data-se-padd>+ Шар частинок</button>
    <h4 class="se-sub">Ефекти поверх</h4><div class="se-ov">${OVERLAYS.map(([k2, l2]) => `<button type="button" class="chip ${sc.overlays.includes(k2) ? 'on' : ''}" data-se-ov="${k2}" aria-pressed="${sc.overlays.includes(k2)}">${l2}</button>`).join('')}</div>`;
  box.innerHTML = html;
}
const seOpen = new Set();
let seRaf = 0;
function sceneChanged(rerender) {
  cancelAnimationFrame(seRaf);
  seRaf = requestAnimationFrame(() => { applyTheme(); scheduleSave(); if (rerender) renderSceneEditor(); });
}
Object.assign(ACTIONS, {
  'scene-peek': () => {
    const d = $('#dlgThemes'); d.classList.add('peek'); toast('Клікніть будь-де, щоб повернутися до налаштувань', { timeout: 2500 });
    setTimeout(() => document.addEventListener('pointerdown', () => d.classList.remove('peek'), { once: true, capture: true }), 50);
  }
});
document.addEventListener('DOMContentLoaded', () => {
  const box = $('#sceneEd');
  box.addEventListener('toggle', e => { const d = e.target.closest('[data-se-id]'); if (d) d.open ? seOpen.add(d.dataset.seId) : seOpen.delete(d.dataset.seId); }, true);
  box.addEventListener('click', e => {
    const t = e.target;
    if (t.matches('[data-se-on]')) { e.stopPropagation(); return; }
    const pr = t.closest('[data-se-preset]');
    if (pr) { const g = state.meta.scene || {}; const ns = Scene.fromPreset(pr.dataset.sePreset); ['speed', 'density', 'sheetAlpha', 'boxAlpha'].forEach(k => { if (g[k] != null) ns[k] = g[k]; }); state.meta.scene = ns; return sceneChanged(true); }
    const ov = t.closest('[data-se-ov]');
    if (ov) { const s = sceneState(); const k = ov.dataset.seOv; s.overlays = s.overlays.includes(k) ? s.overlays.filter(x => x !== k) : [...s.overlays, k]; return sceneChanged(true); }
    if (t.closest('[data-se-padd]')) { sceneState().particles.push({ type: 'motes', n: 30, color: '#ffffff', speed: 1 }); return sceneChanged(true); }
    const pd = t.closest('[data-se-pdel]');
    if (pd) { sceneState().particles.splice(num(pd.dataset.sePdel), 1); return sceneChanged(true); }
  });
  const onSe = e => {
    const t = e.target; const out = t.closest('label')?.querySelector('output');
    if (t.matches('[data-se-custom]')) {
      if (t.checked) sceneState(); else if (state.meta.scene) state.meta.scene.custom = false;
      return sceneChanged(true);
    }
    if (t.dataset.seG) {
      const k = t.dataset.seG; const v = num(t.value);
      if (k === 'opacity') sceneState().opacity = v;
      else { if (!state.meta.scene) state.meta.scene = { custom: false }; state.meta.scene[k] = v; }
      if (out) out.textContent = v + (k === 'speed' || k === 'density' ? '×' : k.endsWith('Alpha') ? '%' : '');
      return sceneChanged(k === 'opacity' && e.type === 'change');
    }
    if (t.dataset.seOn) { const s = sceneState(); s.elements[t.dataset.seOn].on = t.checked; t.closest('details').classList.toggle('on', t.checked); return sceneChanged(false); }
    if (t.dataset.seEl) {
      const s = sceneState(); const el = s.elements[t.dataset.seEl]; const k = t.dataset.k;
      el[k] = t.type === 'checkbox' ? t.checked : t.type === 'range' ? num(t.value) : t.value;
      if (!el.on) { el.on = true; const cb = t.closest('details').querySelector('[data-se-on]'); if (cb) cb.checked = true; t.closest('details').classList.add('on'); }
      if (out) out.textContent = t.value;
      return sceneChanged(false);
    }
    if (t.dataset.seP != null) {
      const s = sceneState(); const L = s.particles[num(t.dataset.seP)]; const k = t.dataset.k;
      if (k === 'color') { L.color = t.value; delete L.colors; } else if (k === 'type') L.type = t.value; else L[k] = num(t.value);
      if (out) out.textContent = t.value;
      return sceneChanged(false);
    }
  };
  box.addEventListener('input', onSe);
  box.addEventListener('change', e => { if (e.target.dataset.seG === 'opacity') sceneChanged(false); });
  const wrap = name => { const fn = ACTIONS[name]; ACTIONS[name] = (el, ev) => { fn(el, ev); renderSceneEditor(); }; };
  wrap('open-themes'); wrap('set-theme');
  $('#themeByClass').addEventListener('change', () => setTimeout(renderSceneEditor, 0));
});
