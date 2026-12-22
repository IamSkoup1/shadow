export const difficulties = [
  {
    name: 'Лёгкий',
    reaction: 17,
    error: 0.31,
    defend: 0.26,
    chain: 1,
    ability: 0.16,
    adapt: 0.32,
    delay: 14,
    tip: 'Больше времени на ответ, короткие атаки.',
  },
  {
    name: 'Нормальный',
    reaction: 8,
    error: 0.14,
    defend: 0.57,
    chain: 2,
    ability: 0.44,
    adapt: 0.74,
    delay: 5,
    tip: 'Следите за стойкой и обновляйте экипировку.',
  },
  {
    name: 'Сложный',
    reaction: 5,
    error: 0.065,
    defend: 0.75,
    chain: 3,
    ability: 0.72,
    adapt: 0.9,
    delay: 1,
    tip: 'Броски, магия и быстрые контратаки.',
  },
  {
    name: 'Легендарный',
    reaction: 3,
    error: 0.022,
    defend: 0.89,
    chain: 4,
    ability: 0.94,
    adapt: 1,
    delay: 0,
    tip: 'Новые фазы боссов и адаптация к вашим связкам.',
  },
];
export const difficultyIndex = (cfg) => cfg.settings?.challenge ?? 1;
export const tuning = (cfg) => difficulties[difficultyIndex(cfg)];
export const upgradePrice = (g, rank = 0) => 55 + g.tier * 11 + rank * 42;
export const vital = (gear, boss = false) => Math.round((162 + (boss ? 15 : 0)) * (1 + (gear.hp || 0)));
export function rivalGear(cfg) {
  const { enemy: e } = cfg,
    level = e.level || 1;
  const rating = level + (e.boss ? 4 : e.special ? 2 : 0) + (cfg.eclipse ? 3 : 0);
  return {
    level,
    weapon: rating + level * 0.085,
    body: rating + level * 0.057,
    helm: rating + level * 0.057,
    damage: level * 0.004,
    defense: level * 0.002,
    spell: [3, 7, 8, 9, 10, 12, 13, 14, 17, 19][e.ix % 10] ?? 0,
    ranged: (e.ix * 7 + 25) % 25,
    stun: e.species === 'badger' ? 0.38 : 0,
    guard: e.ai === 'heavy' ? 0.04 : 0,
  };
}
export function impact(g, d, head = false, magic = false) {
  const attack = (g.level || 1) * 0.28 + (g.weapon ?? g.level ?? 1) * 0.72;
  const armor =
    (d.level || 1) * 0.22 +
    (d.body ?? d.level ?? 1) * (head ? 0.19 : 0.57) +
    (d.helm ?? d.level ?? 1) * (head ? 0.59 : 0.21);
  const delta = attack - armor;
  const scaling = delta >= 0 ? 1 + (delta / (delta + 20)) * 1.65 : 1 / (1 - delta * 0.064);
  return (
    scaling * (1 + (magic ? Math.min(0.85, g.magic || 0) : g.damage || 0)) * (1 - Math.min(0.48, d.defense || 0))
  );
}
export function forecast(cfg) {
  const g = cfg.gear,
    r = rivalGear(cfg),
    e = cfg.enemy,
    t = tuning(cfg);
  const power = (a, b) => 0.68 * impact(a, b) + 0.32 * impact(a, b, true);
  const tactics =
    (1 +
      (g.speed || 0) * 0.4 +
      (g.crit || 0) * 0.46 +
      (g.recovery || 0) * 0.6 +
      (g.stun || 0) * 0.24 +
      (g.guard || 0) +
      Math.min(0.25, (g.barrier || 0) * 0.08) +
      (g.counter || 0) * 0.25) *
    (cfg.rules?.noMagic
      ? 1
      : 1 + 0.1 * (g.magic || 0) + ([2, 4, 6, 15].includes(g.spell) ? 0.07 : 0.03) + (g.echo || 0) * 0.04);
  const risk =
    ((((power(r, g) / power(g, r)) * vital(r, e.boss)) / vital(g) / tactics) *
      (1 +
        t.defend * 0.62 -
        t.error * 1.3 +
        (cfg.difficulty - 2) * 0.068 +
        (e.special ? 0.17 : 0) +
        (e.boss ? 0.2 : 0) +
        (e.species === 'hippo' ? 0.1 : 0))) /
    (cfg.carry || 1);
  const difficulty = difficultyIndex(cfg);
  const adjusted =
    risk *
    (e.id === 'reirei' ? 1.25 : e.id === 'makuu' ? 0.89 : 1) *
    (1 + (difficulty - 1) * (e.boss ? 0.27 : 0.13));
  const index = [0.85, 1.38, 2.15, 3.5].filter((n) => adjusted > n).length;
  return {
    risk: adjusted,
    index,
    label: ['Легко', 'Нормально', 'Сложно', 'Безумно', 'Практически невозможно'][index],
    color: ['#29784c', '#ffe175', '#ff9948', '#ce393b', '#821638'][index],
  };
}
