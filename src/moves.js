const create = (id, name, pre, active, rec, damage, reach, impulse, extra = {}) => ({
  id,
  name,
  pre,
  active,
  rec,
  damage,
  reach,
  impulse,
  ...extra,
});
const m = [
  create('jab', 'Короткий коготь', 8, 5, 14, 11, 29, 1.4),
  create('rake', 'Двойная засечка', 9, 7, 16, 14, 37, 1.8),
  create('lunge', 'Длинный выпад', 13, 7, 18, 16, 49, 4.5),
  create('lowSwipe', 'Подсечка', 11, 7, 19, 14, 48, 1.4, { low: true }),
  create('rising', 'Восходящий коготь', 9, 9, 17, 15, 39, 2, { high: true }),
  create('backClaw', 'Ответная лапа', 10, 6, 14, 13, 34, -1.8, { counter: true }),
  create('double', 'Две скорости', 11, 6, 18, 20, 44, 3, { follow: 'rake' }),
  create('maul', 'Обвал', 20, 7, 25, 25, 42, 2.6, { heavy: true }),
  create('sweep', 'Круг песка', 15, 9, 23, 21, 57, 2.1, { low: true, heavy: true }),
  create('pounce', 'Прыжок гепарда', 18, 8, 25, 24, 58, 5.6, { heavy: true, lift: 7.2 }),
  create('spin', 'Танец хвоста', 18, 10, 24, 23, 63, 1.1, { heavy: true, pierce: true }),
  create('retreat', 'Отскок с разворота', 13, 8, 19, 19, 49, -4.2, { counter: true, lift: 5.4 }),
  create('dive', 'Когти с неба', 8, 12, 17, 21, 51, 4.2, { low: true, heavy: true, dive: true }),
  create('airRake', 'Воздушная засечка', 7, 10, 17, 16, 44, 3, { high: true }),
  create('airTurn', 'Круг в воздухе', 11, 12, 19, 20, 57, 2.6, { high: true }),
  create('riposte', 'Теневой ответ', 8, 7, 18, 22, 54, 4.4, { counter: true }),
  create('bite', 'Щелчок челюстей', 12, 8, 18, 15, 45, 3, { part: 'head' }),
  create('lowBite', 'Низкий бросок', 9, 7, 14, 17, 53, 4.6, { part: 'head', low: true, shove: 1.35 }),
  create('tail', 'Подсечка хвостом', 15, 9, 23, 20, 55, 2.5, { low: true, heavy: true }),
  create('charge', 'Натиск', 19, 9, 26, 23, 49, 4.7, { heavy: true, part: 'head' }),
  create('slam', 'Тяжёлая посадка', 23, 13, 26, 27, 57, 2.0, {
    heavy: true,
    low: true,
    lift: 6.4,
    part: 'head',
    armor: true,
  }),
  create('peck', 'Удар клювом', 9, 12, 15, 14, 44, 3.2, { part: 'head' }),
  create('lowPeck', 'Бреющий удар', 11, 9, 15, 17, 52, 4, { part: 'head', low: true, dive: true, shove: 1.35 }),
  create('swoop', 'Пикирование', 15, 13, 21, 20, 55, 4.6, { part: 'head', heavy: true, dive: true }),
  create('updraft', 'Взлёт с разворотом', 7, 9, 14, 16, 45, -3.8, {
    part: 'head',
    low: true,
    cost: 9,
    shove: 1.5,
    pose: [12, 20, 31, 0, 0, 0],
  }),
  create('stoop', 'Удар с высоты', 11, 11, 18, 24, 61, 5.8, {
    part: 'head',
    heavy: true,
    dive: true,
    cost: 13,
    pose: [26, 25, 15, 0, 0, 0],
  }),
  create('coil', 'Бросок из кольца', 14, 9, 21, 22, 58, 4.7, { part: 'head', heavy: true }),
  create('feint', 'Ложный шаг', 4, 0, 14, 0, 0, -3.2),
  create('roll', 'Перекат', 4, 17, 10, 0, 0, 4.6, { dodge: true, turns: 1 }),
  create('dodge', 'Теневой отскок', 5, 4, 11, 0, 0, -4.4, { dodge: true }),
  create('ranged', 'Заряд импульса', 13, 1, 19, 0, 0, 0, { magic: true }),
  create('spell', 'Печать саванны', 22, 1, 23, 0, 0, 0, { magic: true }),
  create('cast', 'Сила босса', 45, 1, 26, 0, 0, 0, { magic: true, armor: true }),
];
// Commands are relative to the current facing. Each route also drives its practice replay.
const routes = [];
const key = (button, dir = 0, down = false, up = false) => ({ button, dir, down, up });
const J = key('light'),
  K = key('heavy'),
  D = key('dodge');
const route = (id, steps, context = 'Стойка') => routes.push({ id, steps, context });
for (const [i, id] of [
  'jab',
  'maul',
  'lunge',
  'pounce',
  'backClaw',
  'retreat',
  'lowSwipe',
  'sweep',
  'rising',
  'spin',
].entries()) {
  const d = [0, 1, -1, 0, 0][i >> 1];
  route(id, [key(i % 2 ? 'heavy' : 'light', d, i >> 1 === 3, i >> 1 === 4)]);
}
route('rake', [J, J], 'Связки');
route('double', [J, J, J], 'Связки');
route('roll', [key('dodge', 1)], 'Манёвры');
route('dodge', [D], 'Манёвры');
route('riposte', [D, J], 'Манёвры');
route('feint', [key('dodge', 0, true)], 'Манёвры');
for (const [id, cmd] of [
  ['airRake', J],
  ['airTurn', K],
  ['dive', key('heavy', 0, true)],
])
  route(id, [cmd], 'В воздухе');
const add = (id, name, steps, context, timing, pose, options = {}) => {
  const [pre, active, rec, damage, reach, impulse, cost] = timing;
  m.push(create(id, name, pre, active, rec, damage, reach, impulse, { cost, pose, ...options }));
  route(id, steps, context);
};
const dj = (d = 0) => key('dodge', d, true),
  upD = (d) => key('dodge', d, false, true);
add('scoop', 'Бросок через плечо', [dj(1)], 'Манёвры', [10, 5, 23, 23, 54, 2, 17], [13, 21, 18, 2, 23, 1], {
  grab: 1,
  pierce: true,
});
add('hookThrow', 'Задний зацеп', [dj(-1)], 'Манёвры', [8, 6, 26, 19, 46, -0.4, 14], [-14, -7, 16, 1, 18, 9], {
  grab: -1,
  pierce: true,
});
add('skyThrow', 'Небесные путы', [upD(0)], 'Манёвры', [18, 7, 32, 33, 107, 1, 39], [-7, -11, -18, 2, 18, 29], {
  grab: 2,
  pierce: true,
  arcane: true,
});
add('vault', 'Кувырок через спину', [upD(1)], 'Манёвры', [5, 21, 11, 0, 0, 8.7, 12], [26, 0, 3, 2, 8, -12], {
  lift: 11,
  dodge: true,
  turns: 1,
});
add('wall', 'От стены', [upD(-1)], 'У края', [6, 17, 14, 20, 53, 8, 14], [32, 14, -7, 2, 38, 9], {
  lift: 8.2,
  turns: -1,
});
add(
  'backRoll',
  'Обратный перекат',
  [key('dodge', -1)],
  'Манёвры',
  [4, 16, 10, 0, 0, -4.3, 9],
  [-12, -13, 24, 2, -11, -8],
  { turns: -1, dodge: true }
);
add('reverse', 'Контрбросок', [D], 'В захвате', [1, 6, 16, 21, 64, 0, 9], [14, -21, -4, 2, 22, 26], {
  grab: -2,
  pierce: true,
});
const diagonals = [
  ['sandCut', 'Срез травы', 1, true, 0, 8, 6, 16, 13, 57, 4, 6, [24, 15, 21, 1, 43, -12], { low: true }],
  [
    'drill',
    'Штопор',
    1,
    true,
    1,
    16,
    13,
    26,
    12,
    52,
    4.1,
    16,
    [12, 2, 14, 2, 30, -10],
    { low: true, turns: 1, hits: 2 },
  ],
  [
    'trap',
    'Капкан',
    -1,
    true,
    0,
    7,
    8,
    15,
    12,
    44,
    -2,
    5,
    [-14, 13, 20, 1, 37, -13],
    { low: true, counter: true },
  ],
  [
    'scythe',
    'Серп луны',
    -1,
    true,
    1,
    16,
    9,
    24,
    22,
    68,
    -1,
    12,
    [-13, -8, 24, 2, 55, -17],
    { low: true, shove: 1.7 },
  ],
  ['leap', 'Короткий подскок', 1, false, 0, 10, 11, 14, 15, 42, 5, 8, [19, 17, -11, 1, 32, 17], { lift: 5 }],
  [
    'comet',
    'Комета',
    1,
    false,
    1,
    19,
    12,
    26,
    26,
    55,
    6.2,
    18,
    [25, 21, 8, 2, 40, 4],
    { lift: 6.6, heavy: true, shove: 1.5 },
  ],
  ['fork', 'Развилка', -1, false, 0, 8, 11, 19, 9, 49, -1, 9, [-4, 16, -9, 2, 39, 26], { hits: 2, high: true }],
  [
    'flip',
    'Сальто',
    -1,
    false,
    1,
    12,
    13,
    21,
    21,
    61,
    -3,
    15,
    [-17, 4, -15, 2, 41, 9],
    { lift: 6, turns: -1, high: true },
  ],
];
for (const [id, name, d, low, h, ...v] of diagonals)
  add(id, name, [key(h ? 'heavy' : 'light', d, low, !low)], 'Диагонали', v.slice(0, 7), v[7], {
    heavy: !!h,
    ...v[8],
  });
for (const [i, [name, cmd, hit, reach, v, opts]] of [
  ['Встречный ветер', key('light', 1), 14, 51, 6, { high: true }],
  ['Каскад', key('heavy', 1), 10, 56, 4.5, { hits: 3, turns: 1 }],
  ['Обратный взмах', key('light', -1), 17, 46, -3, { counter: true }],
  ['Листопад', key('heavy', -1), 21, 65, -2, { dive: true, turns: -1 }],
  ['Коготь к земле', key('light', 0, true), 15, 48, 2, { dive: true, low: true }],
  ['Нырок', key('light', 1, true), 13, 50, 6.1, { dive: true, part: 'head', low: true }],
  ['Громовой спуск', key('heavy', 1, true), 25, 61, 5.4, { dive: true, heavy: true, shove: 2 }],
  ['Ласточка', key('light', -1, true), 9, 55, -1.4, { hits: 2, low: true }],
  ['Обрыв', key('heavy', -1, true), 20, 54, -4, { dive: true, heavy: true, low: true }],
].entries())
  add(
    'air' + i,
    name,
    [cmd],
    'В воздухе',
    [5 + (i % 5), opts.hits ? 16 : 10, 13 + i, hit, reach, v, 6 + i],
    [v * 4, 8 + i * 2, opts.dive ? 15 : -7, (i % 2) + 1, reach * 0.72, 20 - 4 * i],
    opts
  );
const followups = [
  ['jab', 'Блик', 'Поступь', 'Разрез', 'Лунная дуга', 'Пятка', 'Шипы'],
  ['rake', 'Затвор', 'Наскок', 'Смена лап', 'Молот', 'Отвод', 'Волнорез'],
  ['lunge', 'Второй шаг', 'Хватка', 'Скачок', 'Прорыв', 'Отскок', 'Петля'],
  ['lowSwipe', 'Тростник', 'Подхват', 'Скольжение', 'Сдвиг песка', 'Увод', 'Коса'],
  ['backClaw', 'Реверс', 'Поворот', 'Мираж', 'Змейка', 'Скрытая лапа', 'Последний шаг'],
  ['rising', 'Высокий след', 'Клык', 'Рывок ввысь', 'Зенит', 'Низкий след', 'Дождь'],
  ['maul', 'Всплеск', 'Второй обвал', 'Запал', 'Вулкан', 'Каменная крошка', 'Разлом'],
];
for (const [row, [base, ...names]] of followups.entries()) {
  const opener = routes.find((x) => x.id === base).steps;
  for (const [col, name] of names.entries()) {
    if (row < 2 && !col) continue;
    const dir = [0, 1, -1][col >> 1],
      heavy = col % 2 === 1,
      low = row === 3 || col === 4,
      n = row * 6 + col;
    const hits = n % 7 === 0 ? 3 : n % 5 === 0 ? 2 : 1;
    const reach = 36 + ((n * 11) % 30),
      v = 1.7 + dir * 2.9 + (row % 4) * 0.43;
    const opts = {
      heavy,
      low,
      hits,
      counter: dir < 0,
      high: row === 5 && !low,
      shove: 0.6 + col * 0.21,
      lift: row === 5 && dir > 0 ? 5 : 0,
      turns: col === 5 && row % 2 === 0 ? -1 : 0,
      pierce: row === 6 && col === 3,
    };
    add(
      'link' + n,
      name,
      [...opener, key(heavy ? 'heavy' : 'light', dir)],
      'Связки',
      [
        (heavy ? 13 : 6) + (row % 5),
        5 + hits * 4,
        13 + row + (heavy ? 7 : 0),
        Math.ceil(((heavy ? 20 : 12) + (n % 6)) / hits),
        reach,
        v,
        5 + row + col,
      ],
      [
        v * 5 + row,
        5 + col * 4,
        low ? 22 : row === 5 ? -17 : 9 - row * 2,
        1 + (n % 2),
        reach * 0.7,
        low ? -13 : 5 + row * 3,
      ],
      opts
    );
  }
}
for (const [i, title] of ['Отпор', 'Ответ грома', 'Перехват', 'Глухая защита'].entries())
  add(
    'block' + i,
    title,
    [key(i % 2 ? 'heavy' : 'light', i >= 2 ? 1 : 0)],
    'После блока',
    [5 + i * 2, 8, 19 + i, 17 + i * 3, 46 + i * 5, 1 + i, 6 + i * 2],
    [11 + i * 4, 12, -i * 3, 1 + (i % 2), 35 + i * 6, 22 - i * 4],
    { counter: true, heavy: !!(i % 2), pierce: i === 3 }
  );
for (const [i, title] of [
  'Пыль Запределья',
  'Танец Килио',
  'Гребень Нила',
  'Круг Охраны',
  'Знак затмения',
].entries())
  add(
    'kit' + i,
    title,
    [D, K],
    'Комплекты',
    [12 + i, 17, 22 + i, [9, 14, 25, 22, 26][i], 59 + i * 2, 5 - i * 0.74, 18 + i * 2],
    [28 - i * 5, 17, i * 7 - 9, 2, 30 + i * 6, 23 - 7 * i],
    {
      hits: [3, 2, 1, 1, 1][i],
      turns: i === 1 ? 1 : 0,
      low: i === 2,
      armor: i === 3,
      pierce: i === 4,
      heavy: true,
    }
  );
export const moves = Object.fromEntries(
  m.map((x) => [x.id, { cost: x.damage ? (x.heavy ? 10 : 4) : x.dodge ? 6 : 0, ...x }])
);

export const manual = routes.map((r) => ({ ...r, move: moves[r.id] }));
export function notation(r, keys = { light: 'J', heavy: 'K', dodge: 'Пробел', jump: 'W', duck: 'S' }) {
  return r.steps
    .map((k) =>
      [k.down ? keys.duck : k.up ? keys.jump : '', k.dir > 0 ? '→' : k.dir < 0 ? '←' : '', keys[k.button]]
        .filter(Boolean)
        .join(' + ')
    )
    .join(' · ');
}
export const commands = manual.map((r) => [notation(r), r.move.name]);
const lookup = new Map();
const code = (k, x, s, u) => k + ':' + Math.sign(x) + ':' + (s ? 'd' : u ? 'u' : '');
for (const r of routes) {
  const k = r.steps.at(-1),
    base =
      r.steps.length === 1
        ? ''
        : r.steps.length === 3
          ? 'rake'
          : r.id === 'rake'
            ? 'jab'
            : routes.find((a) => a.steps.length === 1 && a.steps[0] === r.steps[0])?.id;
  const group =
    r.context === 'В воздухе' ? 'air' : r.context === 'После блока' ? 'block' : r.context === 'Связки' ? base : '';
  if (!['В захвате', 'Комплекты', 'У края'].includes(r.context) && r.id !== 'riposte')
    lookup.set(group + code(k.button, k.dir, k.down, k.up), r.id);
}
export function playerMove(f, command, x, s, up) {
  if (command === 'dodge') {
    if (up && x < 0 && f.atWall) return 'wall';
    return lookup.get(code(command, x, s, up)) || 'dodge';
  }
  if (command === 'ranged' || command === 'magic') return command === 'magic' ? 'spell' : command;
  const heavy = command === 'heavy',
    species = f.c.species;
  if (species !== 'cheetah') {
    if (f.id === 'ono' && heavy && f.y > 18) return 'stoop';
    if (f.id === 'ono' && s && !heavy) return 'updraft';
    if (x < 0 && !heavy) return 'feint';
    if (['egret', 'vulture'].includes(species)) return heavy ? 'swoop' : 'peck';
    if (species === 'cobra') return heavy ? 'coil' : 'bite';
    if (f.rig.reptile) return heavy ? (x > 0 ? 'charge' : 'tail') : 'bite';
    if (species === 'hippo') return heavy ? 'slam' : 'charge';
    return heavy ? (x > 0 ? 'charge' : 'maul') : s ? 'lowSwipe' : 'bite';
  }
  const input = code(command, x, s, false);
  if (f.y > 12) return lookup.get('air' + input) || 'airRake';
  if (!s && !up && f.age - f.lastBlock < 22) return lookup.get('block' + input) || 'block0';
  if (!s && !up && !x && f.age - f.lastDodge < 39) {
    if (!heavy) return 'riposte';
    if (f.gear.set) return 'kit' + f.gear.kit[0].setIndex;
  }
  const previous = f.action?.id ?? f.previous;
  const chain = !up && !s && f.age - (f.action ? f.age : f.ended) < 16 && lookup.get(previous + input);
  return chain || lookup.get(code(command, x, s, up)) || (heavy ? 'maul' : 'jab');
}
