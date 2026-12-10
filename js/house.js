
const HOUSE_FIELDS = [
  ['Рівні та характеристики', [
    ['maxLevel', 'Максимальний загальний рівень', 'number', 'За правилами 20'],
    ['abilityCap', 'Максимум характеристики (ASI)', 'number', 'За правилами 20'],
    ['profBonus', 'Додатковий бонус майстерності', 'number', 'Додається до авто-розрахунку (0 — без змін)'],
  ]],
  ['Генератор характеристик', [
    ['array', 'Стандартний набір (6 чисел)', 'text', '15, 14, 13, 12, 10, 8'],
    ['pbBudget', 'Купівля очок: бюджет', 'number', 'За правилами 27'],
    ['pbMin', 'Купівля очок: мінімум', 'number', 'За правилами 8'],
    ['pbMax', 'Купівля очок: максимум', 'number', 'За правилами 15'],
  ]],
  ['Хіти та відпочинок', [
    ['hpFirst', 'Хіти на 1 рівні', [['max', 'Максимум кістки'], ['avg', 'Середнє кістки']], 'За правилами — максимум'],
    ['hpLevel', 'Хіти за кожен наступний рівень', [['avg', 'Середнє (округлене вгору)'], ['max', 'Максимум кістки']], 'Кидок записується майстром рівня окремо'],
    ['hdLong', 'Кістки хітів після довгого відпочинку', [['half', 'Половина'], ['all', 'Усі'], ['none', 'Жодної']], 'За правилами — половина'],
    ['deathSaves', 'Кидки від смерті: потрібно успіхів/провалів', 'number', 'За правилами 3'],
    ['deathDC', 'Кидок від смерті: СЛ успіху', 'number', 'За правилами 10'],
  ]],
  ['Інше (порожньо — рахувати автоматично)', [
    ['carryMul', 'Множник вантажопідйомності (× Сила)', 'number', 'За правилами 15'],
    ['capacity', 'Вантажопідйомність (фнт), вручну', 'opt', 'Порожньо — Сила × множник'],
    ['attune', 'Ліміт налаштування на предмети', 'opt', 'Порожньо — 3'],
    ['passiveInv', 'Пасивне Розслідування, вручну', 'opt', 'Порожньо — 10 + навичка'],
    ['passiveIns', 'Пасивна Проникливість, вручну', 'opt', 'Порожньо — 10 + навичка'],
  ]],
];
const AUTO_KEYS = [['stats', 'Модифікатори, рятунки, навички'], ['prof', 'Бонус майстерності'], ['init', 'Ініціатива'], ['passive', 'Пасивна Уважність'],
  ['ac', 'Клас броні'], ['hp', 'Максимум хітів'], ['magic', 'СЛ і атака заклинань'], ['slots', 'Комірки заклинань'], ['res', 'Ресурси класу']];
const CASTER_OPTS = [['', 'Як у класу'], ['none', 'Не заклинатель'], ['full', 'Повний'], ['half', 'Половинний'], ['third', 'Третинний'], ['artificer', 'Половинний (½ вгору)'], ['pact', 'Магія договору']];

function renderHouse() {
  const hr = state.house; const def = HOUSE_DEF();
  let html = '<p class="hint">Тут можна змінити все, що в правилах 5e зафіксовано. Значення відрізняється від стандартного — поле підсвічується. Будь-яке інше число на листі можна ввести вручну: вимкніть «авто» нижче або кнопкою «А» біля поля.</p>';
  HOUSE_FIELDS.forEach(([title, fields]) => {
    html += `<h3 class="dlg-sub">${esc(title)}</h3><div class="house-grid">`;
    fields.forEach(([key, label, type, hint]) => {
      const changedCls = String(hr[key] ?? '') !== String(def[key] ?? '') ? ' changed' : '';
      let input;
      if (Array.isArray(type)) input = `<select data-bind="house.${key}">${sel(hr[key], type)}</select>`;
      else if (type === 'number') input = `<input type="number" data-bind="house.${key}" inputmode="numeric">`;
      else input = `<input type="text" data-bind="house.${key}" ${type === 'opt' ? 'inputmode="numeric" placeholder="авто"' : ''}>`;
      html += `<label class="field house-f${changedCls}" data-hkey="${key}">${input}<span class="cap">${esc(label)}</span><small class="muted">${esc(hint)}</small></label>`;
    });
    html += '</div>';
  });
  html += '<h3 class="dlg-sub">Класи персонажа</h3><div class="house-classes">';
  state.classes.forEach(k => {
    html += `<div class="house-cls" data-hcls="${k.id}"><b>${esc(clsName(k))} ${k.level}</b>
      <label class="field"><select data-hc="caster">${sel(k.caster || '', CASTER_OPTS)}</select><span class="cap">Тип заклинателя</span></label>
      <label class="field"><input type="number" min="1" max="100" data-hc="die" value="${num(k.die, 8)}"><span class="cap">Кістка хітів (d…)</span></label></div>`;
  });
  html += '</div><p class="muted small">Тип заклинателя впливає на комірки за таблицею мультикласу. Для власного класу оберіть його тут, щоб комірки рахувались автоматично.</p>';
  html += `<h3 class="dlg-sub">Автоматичні розрахунки</h3><div class="house-auto">${AUTO_KEYS.map(([k, l]) =>
    `<button type="button" class="auto-toggle wide" data-action="toggle-auto" data-key="${k}" aria-pressed="${!!state.auto[k]}">${esc(l)}</button>`).join('')}</div>
    <p class="muted small">Натиснуто — рахується за правилами; віджато — значення на листі вводите самі.</p>`;
  $('#houseBody').innerHTML = html;
  renderBound($('#houseBody'));
}

Object.assign(ACTIONS, {
  'open-house': () => { renderHouse(); openDialog('#dlgHouse'); },
  'house-reset': async () => {
    if (!await confirmDialog('Скинути домашні правила?', 'Усі значення повернуться до стандартних правил 5e. Типи заклинателів класів теж скинуться.', { ok: 'Скинути' })) return;
    undoable('Домашні правила скинуто', () => { state.house = HOUSE_DEF(); state.classes.forEach(k => { k.caster = ''; }); });
    renderHouse(); renderList('classes');
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const body = $('#houseBody'); if (!body) return;
  const onHouse = e => {
    const el = e.target;
    const hc = el.dataset.hc;
    if (hc) {
      const k = state.classes.find(x => x.id === el.closest('[data-hcls]').dataset.hcls); if (!k) return;
      if (hc === 'caster') k.caster = el.value;
      if (hc === 'die') k.die = Math.max(1, num(el.value, 8));
      renderList('classes'); changed(); return;
    }
    const f = el.closest('[data-hkey]');
    if (f) {
      const key = f.dataset.hkey;
      f.classList.toggle('changed', String(state.house[key] ?? '') !== String(HOUSE_DEF()[key] ?? ''));
      if (key === 'maxLevel') { state.house.maxLevel = Math.max(1, num(state.house.maxLevel, 20)); renderList('classes'); }
      if (key === 'deathSaves' || key === 'deathDC') renderAll();
    }
  };
  body.addEventListener('change', onHouse);
});
