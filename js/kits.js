const KITS = {
  barbarian: { fixed: 'explorers-pack 4*javelin', choices: ['greataxe|?martial-melee', '2*handaxe|?simple'] },
  bard: { fixed: 'leather-armor dagger', choices: ['rapier|longsword|?simple', 'diplomats-pack|entertainers-pack', 'lute|?instrument'] },
  cleric: { fixed: 'shield', choices: ['mace|^warhammer', 'scale-mail|leather-armor|^chain-mail', 'crossbow-light 20*crossbow-bolt|?simple', 'priests-pack|explorers-pack', '?holy'] },
  druid: { fixed: 'leather-armor explorers-pack', choices: ['shield|?simple', 'scimitar|?simple-melee', '?druidic'] },
  fighter: { fixed: '', choices: ['chain-mail|leather-armor longbow 20*arrow', '?martial shield|?martial ?martial', 'crossbow-light 20*crossbow-bolt|2*handaxe', 'dungeoneers-pack|explorers-pack'] },
  monk: { fixed: '10*dart', choices: ['shortsword|?simple', 'dungeoneers-pack|explorers-pack'] },
  paladin: { fixed: 'chain-mail', choices: ['?martial shield|?martial ?martial', '5*javelin|?simple-melee', 'priests-pack|explorers-pack', '?holy'] },
  ranger: { fixed: 'longbow 20*arrow', choices: ['scale-mail|leather-armor', '2*shortsword|?simple-melee ?simple-melee', 'dungeoneers-pack|explorers-pack'] },
  rogue: { fixed: 'leather-armor 2*dagger thieves-tools', choices: ['rapier|shortsword', 'shortbow 20*arrow|shortsword', 'burglars-pack|dungeoneers-pack|explorers-pack'] },
  sorcerer: { fixed: '2*dagger', choices: ['crossbow-light 20*crossbow-bolt|?simple', 'component-pouch|?arcane', 'dungeoneers-pack|explorers-pack'] },
  warlock: { fixed: 'leather-armor 2*dagger', choices: ['crossbow-light 20*crossbow-bolt|?simple', 'component-pouch|?arcane', 'scholars-pack|dungeoneers-pack', '?simple'] },
  wizard: { fixed: 'spellbook', choices: ['quarterstaff|dagger', 'component-pouch|?arcane', 'scholars-pack|explorers-pack'] }
};
const KIT_GROUPS = {
  simple: ['Будь-яка проста зброя', 'Any simple weapon', e => e.weapon_category === 'Simple'],
  'simple-melee': ['Будь-яка проста зброя ближнього бою', 'Any simple melee weapon', e => e.weapon_category === 'Simple' && e.weapon_range === 'Melee'],
  martial: ['Будь-яка бойова зброя', 'Any martial weapon', e => e.weapon_category === 'Martial'],
  'martial-melee': ['Будь-яка бойова зброя ближнього бою', 'Any martial melee weapon', e => e.weapon_category === 'Martial' && e.weapon_range === 'Melee'],
  instrument: ['Будь-який музичний інструмент', 'Any musical instrument', e => ['bagpipes', 'drum', 'dulcimer', 'flute', 'lute', 'lyre', 'horn', 'pan-flute', 'shawm', 'viol'].includes(e.id)],
  holy: ['Священний символ', 'Holy symbol', e => ['amulet', 'emblem', 'reliquary'].includes(e.id)],
  druidic: ['Друїдичний фокус', 'Druidic focus', e => ['sprig-of-mistletoe', 'totem', 'wooden-staff', 'yew-wand'].includes(e.id)],
  arcane: ['Магічний фокус', 'Arcane focus', e => ['crystal', 'orb', 'rod', 'staff', 'wand'].includes(e.id)]
};
const KIT = { cls: '' };

const kitGear = id => LIB.data.gear.find(e => e.id === id);
const kitParse = text => text.split(' ').filter(Boolean).map(t => {
  const m = /^(?:(\d+)\*)?(\^?)(\??)(.+)$/.exec(t);
  return { qty: num(m[1]) || 1, ifProf: !!m[2], group: m[3] ? m[4] : '', id: m[3] ? '' : m[4] };
});
const kitItemText = p => `${kitGear(p.id).name}${p.qty > 1 ? ` ×${p.qty}` : ''}${p.ifProf ? L2(' (якщо володієте)', ' (if proficient)') : ''}`;
function kitHint(p) {
  const x = kitGear(p.id);
  if (x.contents?.length) return x.contents.map(c => `${c.item?.name || ''}${c.quantity > 1 ? ` ×${c.quantity}` : ''}`).join(', ');
  return [damageText(x), x.armor_class && `${L2('КБ', 'AC')} ${armorText(x)}`].filter(Boolean).join(' · ');
}
function kitOption(parts, key) {
  return parts.map((p, k) => {
    if (!p.group) { const hint = kitHint(p); return `<span class="kit-item"><b>${esc(kitItemText(p))}</b>${hint ? `<small>${esc(hint)}</small>` : ''}</span>`; }
    const g = KIT_GROUPS[p.group]; const label = L2(g[0], g[1]);
    const list = LIB.data.gear.filter(g[2]).map(e => [e.id, [e.name, damageText(e)].filter(Boolean).join(' — ')]);
    return `<select data-kit-sel="${key}-${k}" aria-label="${esc(label)}">${sel('', [['', `${label}…`], ...list])}</select>`;
  }).join('<span class="kit-plus">+</span>');
}
function renderKit() {
  if (!$('#dlgKit').open) return;
  const box = $('#kitBody'); const kit = KITS[KIT.cls]; $('#kitAdd').disabled = !LIB.data || !kit;
  $('#kitClass').innerHTML = sel(KIT.cls, [...(kit ? [] : [['', L2('Оберіть клас…', 'Choose a class…')]]), ...Object.keys(KITS).map(c => [c, tr(CLASSES[c].name)])]);
  if (!LIB.data) {
    box.innerHTML = `<p class="lib-msg">${LIB.loading ? L2('Завантажую базу предметів… Перший раз це може тривати до хвилини.', 'Loading the item library… The first time may take up to a minute.')
      : `${LIB.error}<br><button type="button" class="btn small" data-action="kit-retry">${L2('Спробувати ще раз', 'Try again')}</button>`}</p>`;
    return;
  }
  if (!kit) { box.innerHTML = ''; return; }
  const fixed = kitParse(kit.fixed);
  box.innerHTML = (fixed.length ? `<section class="kit-row"><h3>${L2('Ви отримуєте', 'You get')}</h3><div class="kit-opt">${kitOption(fixed, 'f')}</div></section>` : '')
    + kit.choices.map((c, i) => {
      const opts = c.split('|').map(kitParse);
      return `<fieldset class="kit-row"><legend>${opts.length > 1 ? L2('Оберіть одне', 'Choose one') : L2('Оберіть предмет', 'Choose an item')}</legend>${opts.map((o, j) =>
        `<div class="kit-opt"><label class="kit-radio" ${opts.length > 1 ? '' : 'hidden'}><input type="radio" name="kit-${i}" value="${j}" ${j ? '' : 'checked'} aria-label="${esc(o.map(p => (p.group ? L2(...KIT_GROUPS[p.group]) : kitItemText(p))).join(' + '))}"></label><div class="kit-parts">${kitOption(o, `${i}-${j}`)}</div></div>`).join('')}</fieldset>`;
    }).join('');
}
function kitCollect() {
  const kit = KITS[KIT.cls]; const out = kitParse(kit.fixed);
  for (const [i, c] of kit.choices.entries()) {
    const j = $(`[name="kit-${i}"]:checked`).value;
    for (const [k, p] of kitParse(c.split('|')[j]).entries()) {
      const s = p.group && $(`[data-kit-sel="${i}-${j}-${k}"]`);
      if (s && !s.value) { s.focus(); s.scrollIntoView({ block: 'center' }); return null; }
      out.push(s ? { qty: p.qty, id: s.value } : p);
    }
  }
  return out;
}
function kitApply(parts, { attacks, wear, unpack }) {
  const list = parts.map(p => ({ qty: p.qty, x: kitGear(p.id) }));
  undoable(L2('Додано початкове спорядження', 'Starting equipment added'), () => {
    list.forEach(({ x, qty }) => {
      if (unpack && x.contents?.length) x.contents.forEach(c => { const e = kitGear(c.item?.index); if (e) putItem(e, num(c.quantity) || 1); });
      else putItem(x, qty);
      if (attacks && x.weapon_category && !state.attacks.some(sameName(x))) putAttack(x);
      if (wear && x.armor_class) equipArmor(x);
    });
  });
}

Object.assign(ACTIONS, {
  'open-kit': () => { KIT.cls = KITS[state.classes[0]?.cls] ? state.classes[0].cls : ''; openDialog('#dlgKit'); ACTIONS['kit-retry'](); },
  'kit-retry': () => { const wait = libLoad(); renderKit(); wait.then(renderKit); },
  'kit-add': () => {
    const parts = kitCollect();
    if (!parts) { toast('Оберіть предмет у виділеному списку', { type: 'bad' }); return; }
    const opt = { attacks: $('#kitAttacks').checked, wear: $('#kitWear').checked, unpack: $('#kitUnpack').checked };
    $('#dlgKit').close(); kitApply(parts, opt);
  }
});
document.addEventListener('DOMContentLoaded', () => {
  $('#dlgKit').addEventListener('change', e => {
    if (e.target.id === 'kitClass') { KIT.cls = e.target.value; renderKit(); }
    if (e.target.dataset.kitSel) { const r = $('input[type="radio"]', e.target.closest('.kit-opt')); if (r) r.checked = true; }
  });
  $('#kitBody').addEventListener('click', e => { const o = e.target.closest('.kit-opt'); const r = o && $('input[type="radio"]', o); if (r) r.checked = true; });
});
