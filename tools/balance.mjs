import { Battle } from '../src/battle.js';
import { hero, campaign } from '../src/world.js';
import { load, gear, build, skills } from '../src/progress.js';
import { opponentDifficulty } from '../src/ai.js';
import { forecast } from '../src/balance.js';
const rounds = Number(process.argv[2]) || 24;
function simulate(e, level, challenge, strategy = 'mixed', fixed = false) {
  const p = load();
  p.xp = (level - 1) * 150;
  if (!fixed || level > 1)
    p.skills = skills
      .filter((s) => s.level <= level)
      .sort((a, b) => a.level - b.level)
      .slice(0, level - 1)
      .map((s) => s.id);
  if (!fixed) {
    for (const slot of [0, 1, 2, 3, 4]) {
      const g = gear
        .filter((x) => x.slot === slot && x.level <= level && x.id !== '4-6')
        .sort((a, b) => b.level - a.level)[0];
      p.equipped[slot] = g.id;
      p.owned[g.id] = {
        rank: level === 50 && e.level < 10 ? 5 : level > 1 ? 1 : 0,
        charms: level === 50 && e.level < 10 ? [1, 6] : [],
      };
    }
  }
  const cfg = {
    mode: 'campaign',
    player: hero,
    enemy: e,
    arena: e,
    gear: build(p),
    difficulty: opponentDifficulty(e, 'campaign'),
    settings: { challenge, particles: false },
  };
  let won = 0,
    seconds = 0;
  for (let seed = 0; seed < rounds; seed++) {
    let v = seed + 117;
    const rand = () => (v = (Math.imul(v, 1664525) + 1013904223) >>> 0) / 4294967296;
    const b = new Battle(cfg, () => {}, rand);
    b.stage = 'fight';
    for (let i = 0; i < 8000 && b.stage === 'fight'; i++) {
      if (i % 8 === 0) {
        for (const k of b.keys) b.release(k);
        const a = b.player,
          o = b.enemy,
          d = Math.abs(a.x - o.x),
          dir = a.x < o.x ? 'right' : 'left';
        if (d > 123) b.press(dir);
        if (!a.action && !a.stun) {
          if (strategy !== 'mixed') {
            if (d < 172) b.press(strategy);
          } else if (o.action?.damage && o.action.t > 4 && o.action.t < o.action.pre && rand() < 0.55) {
            if (o.action.low) b.press('dodge');
            else b.release(dir);
          } else if (d > 180 && a.charges && !a.rangeCool && rand() < 0.22) b.press('ranged');
          else if (d < 172) {
            if (o.rig.reptile || rand() < 0.24) b.press('duck');
            if (rand() < 0.1 && !a.cool && a.energy >= 53) b.press('magic');
            else b.press(rand() < 0.53 ? 'light' : 'heavy');
          }
        }
      }
      b.step();
    }
    if (b.wins) won++;
    seconds += b.age / 60;
  }
  console.log(
    e.id,
    level,
    fixed ? 'starter' : strategy,
    challenge,
    won + '/' + rounds,
    (seconds / rounds).toFixed(1) + 's',
    forecast(cfg).label
  );
}
const op = (id) => campaign.find((o) => o.id === id);
for (const id of ['janja', 'scar']) simulate(op(id), 1, 1, 'mixed', true);
simulate(op('scar'), 50, 1, 'mixed', true);
simulate(campaign[0], 50, 1);
for (const e of campaign) simulate(e, e.level, 1);
for (const n of [0, 2, 3]) for (const e of campaign.filter((e) => e.special)) simulate(e, e.level, n);
for (const key of ['light', 'heavy', 'ranged', 'magic']) simulate(op('scar'), 50, 1, key);
