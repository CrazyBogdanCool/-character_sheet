'use strict';

const ABILITIES = [
  { id: 'str', name: 'Сила', short: 'СИЛ', gen: 'Сили' },
  { id: 'dex', name: 'Спритність', short: 'СПР', gen: 'Спритності' },
  { id: 'con', name: 'Статура', short: 'СТА', gen: 'Статури' },
  { id: 'int', name: 'Інтелект', short: 'ІНТ', gen: 'Інтелекту' },
  { id: 'wis', name: 'Мудрість', short: 'МДР', gen: 'Мудрості' },
  { id: 'cha', name: 'Харизма', short: 'ХАР', gen: 'Харизми' }
];
const AB = Object.fromEntries(ABILITIES.map(a => [a.id, a]));

const SKILLS = [
  { id: 'acrobatics', name: 'Акробатика', eng: 'Acrobatics', attr: 'dex' },
  { id: 'animalHandling', name: 'Поводження з тваринами', eng: 'Animal Handling', attr: 'wis' },
  { id: 'arcana', name: 'Магія', eng: 'Arcana', attr: 'int' },
  { id: 'athletics', name: 'Атлетика', eng: 'Athletics', attr: 'str' },
  { id: 'deception', name: 'Обман', eng: 'Deception', attr: 'cha' },
  { id: 'history', name: 'Історія', eng: 'History', attr: 'int' },
  { id: 'insight', name: 'Проникливість', eng: 'Insight', attr: 'wis' },
  { id: 'intimidation', name: 'Залякування', eng: 'Intimidation', attr: 'cha' },
  { id: 'investigation', name: 'Розслідування', eng: 'Investigation', attr: 'int' },
  { id: 'medicine', name: 'Медицина', eng: 'Medicine', attr: 'wis' },
  { id: 'nature', name: 'Природа', eng: 'Nature', attr: 'int' },
  { id: 'perception', name: 'Уважність', eng: 'Perception', attr: 'wis' },
  { id: 'performance', name: 'Виступ', eng: 'Performance', attr: 'cha' },
  { id: 'persuasion', name: 'Переконання', eng: 'Persuasion', attr: 'cha' },
  { id: 'religion', name: 'Релігія', eng: 'Religion', attr: 'int' },
  { id: 'sleightOfHand', name: 'Спритність рук', eng: 'Sleight of Hand', attr: 'dex' },
  { id: 'stealth', name: 'Скритність', eng: 'Stealth', attr: 'dex' },
  { id: 'survival', name: 'Виживання', eng: 'Survival', attr: 'wis' }
];

const CLASSES = {
  barbarian: { name: 'Варвар', die: 12, saves: ['str', 'con'], spell: null },
  bard:      { name: 'Бард', die: 8, saves: ['dex', 'cha'], spell: 'cha' },
  cleric:    { name: 'Жрець', die: 8, saves: ['wis', 'cha'], spell: 'wis' },
  druid:     { name: 'Друїд', die: 8, saves: ['int', 'wis'], spell: 'wis' },
  fighter:   { name: 'Воїн', die: 10, saves: ['str', 'con'], spell: null },
  monk:      { name: 'Монах', die: 8, saves: ['str', 'dex'], spell: null },
  paladin:   { name: 'Паладин', die: 10, saves: ['wis', 'cha'], spell: 'cha' },
  ranger:    { name: 'Слідопит', die: 10, saves: ['str', 'dex'], spell: 'wis' },
  rogue:     { name: 'Пройдисвіт', die: 8, saves: ['dex', 'int'], spell: null },
  sorcerer:  { name: 'Чародій', die: 6, saves: ['con', 'cha'], spell: 'cha' },
  warlock:   { name: 'Чаклун', die: 8, saves: ['wis', 'cha'], spell: 'cha' },
  wizard:    { name: 'Чарівник', die: 6, saves: ['int', 'wis'], spell: 'int' },
  custom:    { name: 'Інший клас', die: 8, saves: [], spell: null }
};

const XP_TABLE = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000,
  120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];

const SIZES = [
  { id: 'Крихітний', carry: 0.5 }, { id: 'Малий', carry: 1 }, { id: 'Середній', carry: 1 },
  { id: 'Великий', carry: 2 }, { id: 'Величезний', carry: 4 }, { id: 'Гігантський', carry: 8 }
];

const CONDITIONS = [
  { id: 'blinded', name: 'Осліплений', desc: 'Нічого не бачить. Атаки по ньому з перевагою, його атаки із завадою.' },
  { id: 'charmed', name: 'Зачарований', desc: 'Не може атакувати чарівника; той має перевагу в соціальних перевірках з ним.' },
  { id: 'deafened', name: 'Оглухлий', desc: 'Нічого не чує, автоматично провалює перевірки на слух.' },
  { id: 'frightened', name: 'Наляканий', desc: 'Завада на перевірки та атаки, поки бачить джерело страху; не може наблизитися до нього.' },
  { id: 'grappled', name: 'Схоплений', desc: 'Швидкість 0.' },
  { id: 'incapacitated', name: 'Недієздатний', desc: 'Не може виконувати дії та реакції.' },
  { id: 'invisible', name: 'Невидимий', desc: 'Його атаки з перевагою, атаки по ньому із завадою.' },
  { id: 'paralyzed', name: 'Паралізований', desc: 'Недієздатний, провалює рятівні кидки СИЛ і СПР. Удари впритул — критичні.' },
  { id: 'petrified', name: "Скам'янілий", desc: 'Перетворений на камінь, недієздатний, опір усім видам шкоди.' },
  { id: 'poisoned', name: 'Отруєний', desc: 'Завада на кидки атаки та перевірки характеристик.' },
  { id: 'prone', name: 'Збитий з ніг', desc: 'Лише повзе. Його атаки із завадою; атаки впритул по ньому з перевагою.' },
  { id: 'restrained', name: 'Обплутаний', desc: 'Швидкість 0, завада на атаки та рятівні кидки СПР, атаки по ньому з перевагою.' },
  { id: 'stunned', name: 'Приголомшений', desc: 'Недієздатний, провалює рятівні кидки СИЛ і СПР, атаки по ньому з перевагою.' },
  { id: 'unconscious', name: 'Непритомний', desc: 'Недієздатний, падає, провалює СИЛ і СПР. Удари впритул — критичні.' }
];

const EXHAUSTION = ['Немає', 'Завада на перевірки', 'Швидкість ×½', 'Завада на атаки та рятівні кидки',
  'Макс. хіти ×½', 'Швидкість 0', 'Смерть'];

const ALIGNMENTS = ['Законно-добрий', 'Нейтрально-добрий', 'Хаотично-добрий', 'Законно-нейтральний',
  'Нейтральний', 'Хаотично-нейтральний', 'Законно-злий', 'Нейтрально-злий', 'Хаотично-злий'];

const DAMAGE_TYPES = ['колюча', 'рубляча', 'дробильна', 'вогонь', 'холод', 'блискавка', 'грім',
  'кислота', 'отрута', 'некротична', 'промениста', 'психічна', 'силове поле'];

const THEMES = [
  { id: 'parchment', group: 'world', name: 'Пергамент', dark: false,
    vars: { bg1: '#e9dcc0', bg2: '#cdb68e', bg3: '#a8875a', paper: '#fbf5e6', paper2: '#f1e5c9', ink: '#2b2118', muted: '#6d5b47', accent: '#8a2b1a', accent2: '#b8892f', frame: '#5a4632' },
    fx: [{ type: 'motes', n: 26, color: '#8a6a3a' }] },
  { id: 'forest', group: 'world', name: 'Ліс', dark: false,
    vars: { bg1: '#0e2216', bg2: '#1d3b24', bg3: '#4a6b32', paper: '#f2f1e2', paper2: '#e3e4cc', ink: '#1f2a1c', muted: '#56634b', accent: '#2f6b34', accent2: '#a5732b', frame: '#3d5233' },
    fx: [{ type: 'leaves', n: 22, colors: ['#6a8f3a', '#a5732b', '#c9a227', '#4f7a2e', '#8c4f22'] }, { type: 'fireflies', n: 18, color: '#e8f58a' }], overlay: 'mist' },
  { id: 'ocean', group: 'world', name: 'Океан', dark: false,
    vars: { bg1: '#03213a', bg2: '#0a4a6e', bg3: '#14879f', paper: '#f0f7f8', paper2: '#dcebee', ink: '#0f2b3a', muted: '#4a6b78', accent: '#0b6e8f', accent2: '#d39f42', frame: '#2e5a6e' },
    fx: [{ type: 'bubbles', n: 34, color: '#cfefff' }], overlay: 'waves' },
  { id: 'volcano', group: 'world', name: 'Вулкан', dark: true,
    vars: { bg1: '#120404', bg2: '#3d0b06', bg3: '#8a2a0c', paper: '#211713', paper2: '#2b1d17', ink: '#f6e6d6', muted: '#c9a690', accent: '#ff6a2b', accent2: '#ffb84d', frame: '#7a3a22' },
    fx: [{ type: 'embers', n: 60, colors: ['#ff8a3d', '#ffcf5c', '#ff4d1f'] }, { type: 'smoke', n: 7, color: '#3a2a26' }], overlay: 'heat' },
  { id: 'lighthouse', group: 'world', name: 'Маяк', dark: true,
    vars: { bg1: '#070f1f', bg2: '#15284a', bg3: '#2f4a6e', paper: '#f4efe3', paper2: '#e6dfcd', ink: '#1c2533', muted: '#556275', accent: '#c0392b', accent2: '#e6a93a', frame: '#34465f' },
    fx: [{ type: 'stars', n: 70, color: '#fff6d8' }, { type: 'snow', n: 26, color: '#cfe3ff', rain: true }], overlay: 'beam waves' },
  { id: 'frost', group: 'world', name: 'Крижані пустки', dark: false,
    vars: { bg1: '#dceaf5', bg2: '#9fc4dd', bg3: '#5f8fb6', paper: '#f8fbfd', paper2: '#e5eef5', ink: '#152a3d', muted: '#526b80', accent: '#246b9c', accent2: '#5aa9c9', frame: '#4f7590' },
    fx: [{ type: 'snow', n: 80, color: '#ffffff' }], overlay: 'aurora' },
  { id: 'desert', group: 'world', name: 'Пустеля', dark: false,
    vars: { bg1: '#f6dca6', bg2: '#dba15c', bg3: '#a35d34', paper: '#fff7e6', paper2: '#f6e6c8', ink: '#3a2414', muted: '#7a5a3e', accent: '#b0521f', accent2: '#1f7f8a', frame: '#7a4b2a' },
    fx: [{ type: 'sand', n: 70, color: '#a8643a' }], overlay: 'heat' },
  { id: 'astral', group: 'world', name: 'Астральне море', dark: true,
    vars: { bg1: '#05030f', bg2: '#1a0f3d', bg3: '#43207a', paper: '#16122b', paper2: '#1e1838', ink: '#ece8ff', muted: '#a9a2d6', accent: '#a98bff', accent2: '#5ee0ff', frame: '#4a3e8a' },
    fx: [{ type: 'stars', n: 140, color: '#ffffff' }, { type: 'shoot', n: 2, color: '#d9ccff' }], overlay: 'aurora' },
  { id: 'underdark', group: 'world', name: 'Підзем’я', dark: true,
    vars: { bg1: '#040706', bg2: '#0e1f1c', bg3: '#1d2b3e', paper: '#111a19', paper2: '#172322', ink: '#d9f2ea', muted: '#8fb5a9', accent: '#3ee6b0', accent2: '#c05cff', frame: '#2b4a44' },
    fx: [{ type: 'fireflies', n: 40, colors: ['#3ee6b0', '#c05cff', '#6be0ff'] }], overlay: 'mist' },
  { id: 'swamp', group: 'world', name: 'Болото', dark: false,
    vars: { bg1: '#11170b', bg2: '#2a3318', bg3: '#545a2a', paper: '#ecebd6', paper2: '#dcdbbd', ink: '#22261a', muted: '#5a5f45', accent: '#5b6e2a', accent2: '#8a5a8f', frame: '#4a4f2e' },
    fx: [{ type: 'fireflies', n: 30, color: '#d8f06a' }, { type: 'bubbles', n: 10, color: '#a9c27a' }], overlay: 'mist' },
  { id: 'tavern', group: 'world', name: 'Таверна', dark: false,
    vars: { bg1: '#1a0f08', bg2: '#3b2414', bg3: '#7a4a26', paper: '#f7ebd3', paper2: '#ecdbb9', ink: '#2e1d10', muted: '#6e5236', accent: '#9c3d1c', accent2: '#d99a3e', frame: '#5e3a1e' },
    fx: [{ type: 'embers', n: 22, colors: ['#ffb45c', '#ffd98a'] }, { type: 'motes', n: 24, color: '#ffd89a' }], overlay: 'candle' },
  { id: 'castle', group: 'world', name: 'Королівський замок', dark: false,
    vars: { bg1: '#141629', bg2: '#2c3060', bg3: '#5a4a86', paper: '#f8f3e5', paper2: '#ebe3cd', ink: '#1f2135', muted: '#5a5b78', accent: '#2c3e8f', accent2: '#c9a227', frame: '#3a3d63' },
    fx: [{ type: 'motes', n: 34, color: '#ffd76a' }], overlay: 'candle' },
  { id: 'sakura', group: 'world', name: 'Весняний сад', dark: false,
    vars: { bg1: '#fdeef2', bg2: '#f4c2d1', bg3: '#d98aa6', paper: '#fffafb', paper2: '#f9e8ee', ink: '#3a2230', muted: '#80596b', accent: '#c2456f', accent2: '#5f8f4a', frame: '#8a5a6c' },
    fx: [{ type: 'petals', n: 34, colors: ['#f7b6c8', '#f39bb5', '#ffd3df', '#ffffff'] }] },

  { id: 'cls-barbarian', group: 'class', cls: 'barbarian', name: 'Варвар', dark: false,
    vars: { bg1: '#1a0606', bg2: '#4a0f0a', bg3: '#6b3a1e', paper: '#f3e7d8', paper2: '#e7d4bd', ink: '#2a1510', muted: '#6e4a3a', accent: '#a3241a', accent2: '#7a5530', frame: '#5a2a1e' },
    fx: [{ type: 'embers', n: 40, colors: ['#ff6a3d', '#ffae5c'] }, { type: 'snow', n: 26, color: '#9c8f86' }], overlay: 'heat' },
  { id: 'cls-bard', group: 'class', cls: 'bard', name: 'Бард', dark: false,
    vars: { bg1: '#2a0b2e', bg2: '#5c1a5a', bg3: '#a33a6b', paper: '#fcf2f7', paper2: '#f3dfea', ink: '#2f1530', muted: '#7a5476', accent: '#b02a7a', accent2: '#d99a1e', frame: '#6a2e5e' },
    fx: [{ type: 'notes', n: 18, colors: ['#ffd36a', '#ffffff', '#ff9ed1'] }, { type: 'motes', n: 20, color: '#ffd36a' }], overlay: 'candle' },
  { id: 'cls-cleric', group: 'class', cls: 'cleric', name: 'Жрець', dark: false,
    vars: { bg1: '#fff6dd', bg2: '#efd892', bg3: '#c9a24e', paper: '#fffdf6', paper2: '#f8f0d8', ink: '#2e2614', muted: '#76694a', accent: '#a87808', accent2: '#4f7dbf', frame: '#8a7340' },
    fx: [{ type: 'motes', n: 40, color: '#e0a800', rise: true }], overlay: 'aurora' },
  { id: 'cls-druid', group: 'class', cls: 'druid', name: 'Друїд', dark: false,
    vars: { bg1: '#142414', bg2: '#2e4a22', bg3: '#6b7a2e', paper: '#f1f0dd', paper2: '#e2e2c4', ink: '#1f2a16', muted: '#566348', accent: '#4e7a2a', accent2: '#8b5a2b', frame: '#46593a' },
    fx: [{ type: 'leaves', n: 26, colors: ['#7aa83a', '#4f7a2e', '#c9a227', '#9b6b2a'] }, { type: 'fireflies', n: 12, color: '#e8f58a' }], overlay: 'mist' },
  { id: 'cls-fighter', group: 'class', cls: 'fighter', name: 'Воїн', dark: false,
    vars: { bg1: '#181b20', bg2: '#353b45', bg3: '#626a76', paper: '#f0f1f3', paper2: '#e0e3e7', ink: '#1d2228', muted: '#58616c', accent: '#8a1f1f', accent2: '#8a95a3', frame: '#46505c' },
    fx: [{ type: 'sparks', n: 30, colors: ['#ffd27a', '#ff9c4a', '#ffffff'] }] },
  { id: 'cls-monk', group: 'class', cls: 'monk', name: 'Монах', dark: false,
    vars: { bg1: '#2e1a08', bg2: '#7a4310', bg3: '#c27a1f', paper: '#fff6e8', paper2: '#f6e5c9', ink: '#2e1c0c', muted: '#7a5c3c', accent: '#c46210', accent2: '#3e6b5a', frame: '#7a4a1e' },
    fx: [{ type: 'petals', n: 22, colors: ['#ffb347', '#ff8c42', '#ffd9a0'] }, { type: 'smoke', n: 6, color: '#fff1d6' }], overlay: 'mist' },
  { id: 'cls-paladin', group: 'class', cls: 'paladin', name: 'Паладин', dark: false,
    vars: { bg1: '#0f1a33', bg2: '#24407a', bg3: '#8a7a3a', paper: '#f9f7ef', paper2: '#ece7d6', ink: '#1a2238', muted: '#55607a', accent: '#2e56b8', accent2: '#c9a227', frame: '#3a4a72' },
    fx: [{ type: 'motes', n: 40, color: '#ffe08a', rise: true }], overlay: 'beam' },
  { id: 'cls-ranger', group: 'class', cls: 'ranger', name: 'Слідопит', dark: false,
    vars: { bg1: '#0f1f17', bg2: '#24402a', bg3: '#5a4a2a', paper: '#eff0e1', paper2: '#e0e0c8', ink: '#1d2a1a', muted: '#55604a', accent: '#3f6b3a', accent2: '#8b6a3e', frame: '#3e5236' },
    fx: [{ type: 'fireflies', n: 26, color: '#f2f7a0' }, { type: 'leaves', n: 12, colors: ['#5f7f3a', '#8c6a2e'] }], overlay: 'mist' },
  { id: 'cls-rogue', group: 'class', cls: 'rogue', name: 'Пройдисвіт', dark: true,
    vars: { bg1: '#08080c', bg2: '#1a1a24', bg3: '#2e2638', paper: '#16161e', paper2: '#1d1d27', ink: '#e6e3ee', muted: '#9e99ad', accent: '#9b7bd4', accent2: '#c9c9d6', frame: '#3a3548' },
    fx: [{ type: 'smoke', n: 10, color: '#4a4560' }, { type: 'motes', n: 16, color: '#9b7bd4' }] },
  { id: 'cls-sorcerer', group: 'class', cls: 'sorcerer', name: 'Чародій', dark: true,
    vars: { bg1: '#1a0510', bg2: '#4a0d2e', bg3: '#7a1a3a', paper: '#1e1219', paper2: '#281721', ink: '#f8e8f0', muted: '#c9a3b5', accent: '#ff4f8b', accent2: '#ffb347', frame: '#6b2a48' },
    fx: [{ type: 'sparks', n: 30, colors: ['#ff4f8b', '#ffb347', '#b46bff'] }, { type: 'fireflies', n: 16, colors: ['#ff8ac0', '#ffd27a'] }] },
  { id: 'cls-warlock', group: 'class', cls: 'warlock', name: 'Чаклун', dark: true,
    vars: { bg1: '#050a06', bg2: '#10261a', bg3: '#2a0f3a', paper: '#121614', paper2: '#18201c', ink: '#e2f0e6', muted: '#95b09f', accent: '#5dff8f', accent2: '#b26bff', frame: '#2c4a38' },
    fx: [{ type: 'fireflies', n: 26, colors: ['#5dff8f', '#b26bff'] }, { type: 'smoke', n: 8, color: '#1f3a2a' }, { type: 'runes', n: 6, color: '#5dff8f' }] },
  { id: 'cls-wizard', group: 'class', cls: 'wizard', name: 'Чарівник', dark: false,
    vars: { bg1: '#070b1e', bg2: '#13235a', bg3: '#2b2f7a', paper: '#f6f1e3', paper2: '#e9e1cb', ink: '#1a2140', muted: '#555c7c', accent: '#2a4bb3', accent2: '#b8902a', frame: '#3a4577' },
    fx: [{ type: 'stars', n: 60, color: '#cfd8ff' }, { type: 'runes', n: 8, color: '#8fb0ff' }] }
];
const THEME_BY_ID = Object.fromEntries(THEMES.map(t => [t.id, t]));
