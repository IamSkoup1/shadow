import test from 'node:test';
import assert from 'node:assert/strict';
import { Battle } from '../src/battle.js';
import { campaign, hero } from '../src/world.js';
import { normalize, load, build, gear, resetProgress, openAct, unlocked, level } from '../src/progress.js';
import { forecast, impact } from '../src/balance.js';
import { model, pose, strike } from '../src/rig.js';
import { manual, moves } from '../src/moves.js';
import { demo } from '../src/lesson.js';
import { spells, relics } from '../src/arsenal.js';
import { scoreFor, personalScenes } from '../src/audio-library.js';
function fight(g = {}, enemy = campaign[0]) {
  const b = new Battle(
    {
      mode: 'training',
      practice: 'idle',
      gear: { ...build(load()), ...g },
      player: hero,
      enemy,
      arena: enemy,
      difficulty: 1,
    },
    () => {},
    () => 0.69
  );
  b.stage = 'fight';
  b.player.energy = 100;
  b.enemy.x = b.player.x + 184;
  return b;
}
function steps(b, n) {
  for (let i = 0; i < n; i++) {
    b.step();
    for (const f of [b.player, b.enemy]) {
      assert.ok(Number.isFinite(f.x + f.y + f.hp + f.energy));
      assert.ok(f.energy >= 0 && f.energy <= 100);
      for (const c of f.pose.circles) assert.ok(Number.isFinite(c.x + c.y + c.r));
    }
    for (const p of b.projectiles) assert.ok(Number.isFinite(p.x + p.y + p.life));
  }
}
test('themes keep training isolated and apply minion music only to ordinary opponents', () => {
  for (const enemy of campaign) {
    const cfg = { enemy, arena: enemy, mode: 'campaign' };
    const training = scoreFor({ ...cfg, mode: 'training' });
    assert.deepEqual(training.scenes, ['practice']);
    const list = scoreFor(cfg).scenes;
    assert.equal(list.includes('duel'), !enemy.special);
    assert.ok(list.indexOf(enemy.id) >= 0 && list.indexOf(enemy.id) < list.indexOf('mode-campaign'));
    assert.ok(list.every((k) => personalScenes[k]));
    if (enemy.special) {
      assert.deepEqual(scoreFor(cfg, 3).scenes, [enemy.id + '-3', enemy.id, 'mode-campaign']);
      assert.equal(list[0], enemy.id + '-0');
    }
  }
});
test('space retreats without spinning, directional rolls gather limbs, turn once and settle', () => {
  for (const direction of [-1, 0, 1]) {
    const b = fight(),
      f = b.player,
      start = f.x;
    if (direction) b.press(direction === 1 ? 'right' : 'left');
    b.press('dodge');
    steps(b, 1);
    b.clearInput();
    assert.equal(f.action.id, ['backRoll', 'dodge', 'roll'][direction + 1]);
    let angle = 0,
      frames = 0;
    while (f.action && frames++ < 45) {
      const r = f.pose;
      assert.equal(f.y, 0);
      if (direction) {
        const delta = direction * (r.roll.angle - angle);
        assert.ok(delta >= 0 && delta < 0.55);
        angle = r.roll.angle;
        if (Math.abs(angle - Math.PI * direction) < 0.3) {
          assert.ok(r.fls.every((l) => l.foot.y < -7));
          assert.ok(r.tail.every((t) => Math.abs(t.x) < 40));
        }
      } else assert.equal(r.roll, null);
      steps(b, 1);
    }
    assert.ok(!f.action && !f.pose.roll);
    assert.ok(Math.abs(angle - 2 * Math.PI * direction) < 1e-6);
    const distance = (f.x - start) * (direction || -1);
    assert.ok(distance > 30 && distance < 110);
  }
});
test('jump strikes tuck once, land upright and keep their forward swipe', () => {
  for (const gravity of [1, 0.57]) {
    for (const id of ['flip', 'air1', 'air3', 'wall']) {
      const b = fight(),
        f = b.player;
      b.cfg.rules = { gravity };
      b.enemy.x = 1060;
      if (id === 'wall') f.x = b.left + 20;
      b.press('jump');
      if (id.startsWith('air')) steps(b, 7);
      b.press(id === 'air1' ? 'right' : 'left');
      b.press(id === 'wall' ? 'dodge' : 'heavy');
      steps(b, 1);
      b.clearInput();
      assert.equal(f.action.id, id);
      let last = 0,
        tucked = false;
      const full = id !== 'air3';
      for (let i = 0; f.action && i < 60; i++) {
        const r = f.pose,
          m = f.action;
        const angle = r.roll.angle;
        assert.ok(Math.abs(last - angle) < 0.54, id);
        if (full) assert.ok((angle - last) * m.turns >= 0, id);
        else assert.ok(Math.abs(angle) < 0.4);
        if (Math.abs(Math.abs(angle) - Math.PI) < 0.3) {
          tucked = true;
          assert.ok(r.fls.every((l) => l.foot.y < -7));
          assert.ok(r.tail.every((t) => Math.abs(t.x) < 40));
        }
        if (!f.y) {
          assert.ok(Math.abs(Math.sin(angle)) < 1e-6 && Math.cos(angle) > 0);
          assert.ok(Math.abs(r.fls[3].foot.y) < 1e-6);
        }
        if (m.t >= m.pre && m.t < m.pre + m.active) {
          const hit = strike(f, m);
          assert.ok(hit.x > f.x);
          assert.equal(hit.x, f.x + r.swipe.x * r.p.sx);
        }
        last = angle;
        steps(b, 1);
      }
      assert.ok(!f.action);
      assert.equal(tucked, full);
      assert.ok(Math.abs(last - (full ? moves[id].turns * 2 * Math.PI : 0)) < 1e-6);
    }
  }
});
test('late jump strikes do not force a somersault through the floor', () => {
  const b = fight(),
    f = b.player;
  b.press('jump');
  steps(b, 34);
  assert.ok(f.y > 12 && f.vy < 0);
  b.press('right');
  b.press('heavy');
  steps(b, 1);
  b.clearInput();
  assert.equal(f.action.id, 'air1');
  while (f.action) {
    assert.ok(Math.abs(f.pose.roll.angle) < 0.4);
    if (!f.y) assert.ok(Math.abs(f.pose.roll.angle) < 1e-6);
    steps(b, 1);
  }
  assert.equal(f.y, 0);
});

test('reset restores a new campaign with player preferences and no unlocked rewards', () => {
  const completed = load();
  const ids = campaign.map((e) => e.id);
  Object.assign(completed, {
    xp: 7350,
    coins: 8123,
    shards: 105,
    stones: 77,
    intro: true,
    form: 'gold',
    wins: ids,
    eclipse: ids,
    claimed: ['first', 'sun'],
    skills: [1],
    replays: { scar: 2 },
    modes: { survival: { 0: 5 } },
    stats: { fights: 80, victories: 42, rounds: 185, hits: 350, style: 4 },
  });
  completed.equipped[0] = '0-13';
  completed.owned['0-13'] = { rank: 5, charms: [1] };
  completed.settings.music = 0.25;
  completed.settings.builtInMusic = false;
  completed.settings.keys.magic = 'KeyM';
  const fresh = resetProgress(completed);
  assert.deepEqual(fresh, { ...load(), settings: completed.settings });
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(fresh))), fresh);
  assert.equal(level(fresh), 1);
  assert.equal(openAct(fresh), 0);
  assert.deepEqual(
    campaign.filter((op) => unlocked(fresh, op)),
    [campaign[0]]
  );
  assert.equal(completed.wins.length, ids.length);
});

test('fighters have no moving jaw during attacks, magic or victory poses', () => {
  for (const c of [hero, ...campaign]) {
    const f = model(c);
    for (const id of ['bite', 'lowBite', 'coil', 'maul', 'charge', 'cast']) {
      const m = moves[id];
      f.action = { ...m, t: m.pre, total: m.pre + m.active + m.rec };
      assert.equal('jaw' in pose(f), false, c.id + ' ' + id);
    }
    f.action = null;
    f.result = 'victory';
    f.resultAge = 40;
    assert.equal('jaw' in pose(f), false, c.id);
  }
});

test('old saves retain inventory, campaign, keys and all equipment IDs', () => {
  const old = load();
  old.version = 1;
  old.wins = campaign.map((x) => x.id);
  old.form = 'gold';
  delete old.settings.challenge;
  old.settings.keys.magic = 'KeyM';
  for (const g of gear.filter((g) => g.n < 14)) old.owned[g.id] = { rank: 4, charms: [1, 5] };
  old.equipped = old.equipped.map((_, i) => i + '-13');
  const copy = normalize(JSON.parse(JSON.stringify(old)));
  assert.equal(copy.version, 2);
  assert.deepEqual(copy.owned, old.owned);
  assert.deepEqual(copy.wins, old.wins);
  assert.deepEqual(copy.equipped, old.equipped);
  assert.equal(copy.form, 'gold');
  assert.equal(copy.settings.keys.magic, 'KeyM');
  assert.equal(copy.settings.challenge, 1);
  assert.deepEqual(normalize(copy), copy);
});
test('each manual entry is reachable using ordinary button presses', () => {
  assert.ok(manual.length >= 70);
  assert.equal(new Set(manual.map((r) => r.id)).size, manual.length);
  for (const r of manual) {
    const d = demo(r, build(load()));
    let frames = 0;
    const original = d.b.hit.bind(d.b);
    let landed = false;
    d.b.hit = (a, b, m, ...args) => {
      if (a.player && m.id === r.id) landed = true;
      return original(a, b, m, ...args);
    };
    while (!d.tick()) {
      assert.ok(++frames < 360, r.id);
      for (const f of [d.b.player, d.b.enemy])
        for (const l of f.pose.fls)
          for (const k of ['root', 'knee', 'ankle', 'foot']) assert.ok(Number.isFinite(l[k].x + l[k].y), r.id);
    }
    assert.ok(d.seen, r.id);
    if (r.move.damage) assert.ok(landed, r.id + ' should make contact in the lesson');
  }
});
test('throw has windup, intermediate positions, hang time and landing', () => {
  const b = fight();
  b.enemy.x = b.player.x + 71;
  const old = b.enemy.x;
  b.start(b.player, 'scoop');
  steps(b, 9);
  assert.equal(b.enemy.x, old);
  steps(b, 25);
  assert.ok(b.grapple);
  assert.ok(b.enemy.y > 57);
  assert.ok(b.enemy.x < old);
  steps(b, 42);
  assert.equal(b.enemy.y, 0);
  assert.ok(b.enemy.hp < b.enemy.maxHp);
  assert.ok(b.enemy.x < b.player.x);
});
test('all magic and ranged items cast through startup, consume resources and expire', () => {
  for (const kind of ['spell', 'ranged']) {
    const catalog = kind === 'spell' ? spells : relics;
    assert.ok(catalog.length >= (kind === 'spell' ? 20 : 25));
    for (const a of catalog) {
      const b = fight({ [kind]: a.id });
      const f = b.player;
      b.cfg.mode = 'campaign';
      b.enemy.stun = 1500;
      f.hp *= 0.5;
      assert.ok(b.start(f, kind), a.name);
      assert.equal(f.energy, 100 - a.cost);
      if (kind === 'ranged') assert.equal(f.charges, a.charges - 1);
      steps(b, a.pre);
      assert.ok(f.action?.fired, a.name);
      steps(b, 33);
      assert.equal(b.start(f, kind), false, a.name);
      steps(b, 480);
      for (const list of [b.echoes, b.fields, b.projectiles]) assert.equal(list.length, 0, a.name);
    }
  }
});
test('mirror consumes one incoming projectile, stone wall blocks and charged relics run out', () => {
  const b = fight({ spell: 10 });
  b.cast(b.player, b.enemy, 'spell');
  b.projectile(b.enemy, { x: b.player.x + 61, y: 50 });
  b.effects();
  assert.equal(b.projectiles[0].owner, b.player);
  assert.equal(b.player.mirror, 0);
  const c = fight({ spell: 18 });
  c.cast(c.player, c.enemy, 'spell');
  steps(c, 16);
  c.projectile(c.enemy, { x: c.fields[0].x });
  c.effects();
  assert.equal(c.projectiles.length, 0);
  c.player.charges = 0;
  assert.equal(c.start(c.player, 'ranged'), false);
});
test('upgrades affect combat and rating, starter gear still deals nonzero damage', () => {
  const p = load(),
    e = campaign.at(-1),
    cfg = { gear: build(p), enemy: e, difficulty: 4, settings: p.settings };
  assert.equal(forecast(cfg).index, 4);
  const before = forecast(cfg).risk;
  for (const id of p.equipped) p.owned[id].rank++;
  assert.ok(forecast({ ...cfg, gear: build(p) }).risk < before);
  assert.ok(impact(cfg.gear, { level: 50, body: 57 }) > 0);
});
test('each special can execute and late phases have distinct soundtrack routing', () => {
  for (const e of campaign.filter((e) => e.special)) {
    const b = fight({}, e);
    b.enemy.energy = 100;
    b.start(b.enemy, 'cast');
    steps(b, 48);
    assert.ok(b.projectiles.length || b.echoes.length || b.water || b.wind || b.enemy.aura || b.enemy.glide, e.id);
    steps(b, 120);
    const score = scoreFor({ ...b.cfg, mode: 'campaign' });
    assert.ok(personalScenes[score.scenes[0]]);
  }
  const b = fight({}, campaign.at(-1));
  assert.equal(new Set([0, 1, 2].map((n) => scoreFor({ ...b.cfg, mode: 'campaign' }, n).fallback)).size, 3);
});
