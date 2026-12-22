import { hero, campaign } from '../src/world.js';
import { load, build, skills, sets } from '../src/progress.js';
import { manual } from '../src/moves.js';
import { spells, relics } from '../src/arsenal.js';
import { Battle } from '../src/battle.js';
import { opponentDifficulty } from '../src/ai.js';
// Repeat one sequence, walking into range as needed. No manual defence or reaction to the boss.
const enemy = campaign.at(-1),
  count = Number(process.argv[2]) || 4;
const p = load();
p.xp = 7350;
p.skills = skills.map((s) => s.id);
function round(route, seed) {
  const id = route.id;
  const kit = id.startsWith('kit') ? Number(id.slice(3)) : 4;
  const tier = kit === 4 ? 13 : kit * 3 + 2;
  const ids = [0, 1, 2]
    .map((s) => s + '-' + tier)
    .concat(['3-' + (route.ranged ?? tier), '4-' + (route.spell ?? [0, 2, 4, 5, 13][kit])]);
  for (const id of ids) p.owned[id] = { rank: 1, charms: [] };
  const gear = build(p, ids);
  if (id.startsWith('kit') && gear.set !== sets[kit]) throw Error(id);
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const b = new Battle(
    {
      mode: 'campaign',
      player: hero,
      enemy,
      arena: enemy,
      gear,
      difficulty: opponentDifficulty(enemy, 'campaign'),
      settings: { challenge: 1, particles: false },
    },
    () => {},
    random
  );
  b.stage = 'fight';
  let idx = 0;
  for (let t = 0; t < 7900 && b.stage === 'fight'; t++) {
    if (t % 5 === 0) {
      for (const k of b.keys) b.release(k);
      const a = b.player,
        d = Math.abs(a.x - b.enemy.x),
        right = a.x < b.enemy.x;
      const cmd = route.steps[idx];
      if (d > (route.ranged !== undefined ? 315 : route.move?.grab ? 81 : 132)) b.press(right ? 'right' : 'left');
      else if (!a.action && !a.stun && !b.queue.length) {
        if (route.context === 'В воздухе' && a.y < 14) b.press('jump');
        else if (route.context === 'После блока' && a.age - (a.lastBlock ?? -100) > 21) {
        } else {
          if (cmd.dir) b.press(cmd.dir > 0 === right ? 'right' : 'left');
          if (cmd.up) b.press('jump');
          if (cmd.down) b.press('duck');
          b.press(cmd.button);
          idx = (idx + 1) % route.steps.length;
        }
      }
    }
    b.step();
  }
  return b.wins;
}
const routes = [
  ...manual.filter((r) => r.move.damage && !['В захвате', 'У края'].includes(r.context)),
  ...spells.map((s) => ({ id: 'spell' + s.id, spell: s.id, steps: [{ button: 'magic' }] })),
  ...relics.map((s) => ({ id: 'relic' + s.id, ranged: s.id, steps: [{ button: 'ranged' }] })),
];
let won = 0;
for (const r of routes) {
  let score = 0;
  for (let i = 0; i < count; i++) score += round(r, i + 238);
  won += score;
  if (score) console.log(r.id, score + '/' + count);
}
console.log('strategies', routes.length, 'rounds', routes.length * count, 'wins', won);
