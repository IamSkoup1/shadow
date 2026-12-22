import { tuning, difficultyIndex } from './balance.js';
const styles = {
  cheezi: 'erratic',
  chungu: 'defend',
  nne: 'quick',
  tano: 'counter',
  janja: 'rush',
  goigoi: 'heavy',
  dogo: 'quick',
  kijana: 'caster',
  reirei: 'adapt',
  hodari: 'quick',
  tamka: 'heavy',
  nduli: 'counter',
  kiburi: 'rush',
  pua: 'defend',
  makuu: 'heavy',
  bunga: 'erratic',
  beshte: 'heavy',
  ono: 'air',
  kion: 'adapt',
  njano: 'quick',
  shupavu: 'counter',
  mwoga: 'air',
  mzingo: 'caster',
  kenge: 'heavy',
  ushari: 'counter',
  scar: 'adapt',
};
const traits = {
  caster: [0.4, 0.55, 0.22, 0.18],
  defend: [0.3, 0.72, 0.37, 0.08],
  erratic: [0.63, 0.22, 0.13, 0.22],
  heavy: [0.38, 0.28, 0.45, 0.07],
  quick: [0.61, 0.33, 0.2, 0.23],
  counter: [0.38, 0.71, 0.28, 0.11],
  rush: [0.76, 0.24, 0.36, 0.15],
  adapt: [0.57, 0.68, 0.34, 0.19],
  air: [0.63, 0.31, 0.25, 0.57],
};
const lightChain = new Set(['jab', 'rake', 'double']);
const overheads = new Set(['maul', 'link37', 'pounce', 'link39', 'link41']);

export function opponentDifficulty(op, mode, bonus = 0) {
  if (mode === 'training') return 1;
  return Math.min(
    6,
    0.9 +
      op.act * 0.62 +
      (op.order ?? 0) * 0.12 +
      (op.boss ? 0.68 : 0) +
      (op.id === 'reirei' ? 0.42 : 0) +
      (mode === 'eclipse' ? 1.35 : 0) +
      bonus
  );
}

function remember(f, action, memory, tune) {
  if (!action || (!action.damage && !action.magic && !action.grab) || action.t < tune.reaction) return null;
  if (f.observed !== action) {
    f.observed = action;
    f.moveRead = null;
    const group = lightChain.has(action.id) ? 'light-chain' : overheads.has(action.id) ? 'overhead' : action.id;
    const repeated = memory.filter((move) => move === group).length;
    const cycle =
      memory.length >= 4 && group === memory.at(-2) && memory.at(-1) === memory.at(-3) && group === memory.at(-4);
    f.moveRead = {
      known:
        memory.length >= 3 &&
        (repeated >= 3 || cycle || (repeated >= 2 && f.id === 'reirei' && tune.adapt > 0.85)),
      attempted: false,
    };
    memory.push(group);
    if (memory.length > 5) memory.shift();
  }
  return f.moveRead;
}

function counterMove(f, gap, low = false) {
  if (low) {
    if (f.rig.bird) return 'lowPeck';
    if (f.c.species === 'hippo') return 'slam';
    return ['skink', 'gecko'].includes(f.c.species) && gap < 105 ? 'tail' : 'lowBite';
  }
  if (f.rig.bird) return gap > 110 ? 'swoop' : 'peck';
  if (f.rig.snake) return 'coil';
  if (f.rig.reptile || f.c.species === 'hippo') return 'charge';
  return gap > 100 || f.c.id === 'reirei' ? 'riposte' : 'bite';
}

function bait(f, p, b, gap, threshold) {
  if (f.age < (f.baitUntil || 0) || gap > threshold + 40 || f.y > 2 || p.y > 12 || p.action?.t >= 4) return false;
  const recent = b.opponentReads.at(-1);
  const repeated = b.opponentReads.filter((move) => move === recent).length >= 3;
  if (!repeated) return false;
  const low = recent === 'sweep' || recent === 'lowSwipe' || recent === 'lowBite';
  if (!low && recent !== 'light-chain' && recent !== 'overhead') return false;
  f.intent = 0;
  f.think = 15;
  f.baitUntil = f.age + (f.id === 'reirei' ? 32 : 48);
  f.readGuardUntil = f.age + 15;
  if (low) {
    f.duck = true;
    f.lowGuardUntil = f.readGuardUntil;
  }
  return true;
}

function respond(f, p, b, read, dir, gap, threshold, react) {
  const a = p.action,
    reirei = f.c.id === 'reirei';
  if (
    !read ||
    read.attempted ||
    f.y > 8 ||
    Math.abs(f.y - p.y) > 52 ||
    a.t >= a.pre + a.active ||
    gap > threshold + Math.min(78, Math.abs(p.vx) * 9 + a.reach * 0.78)
  )
    return false;
  const adapt = read.known;
  const closeDefense = adapt && gap < 175 && !a.pierce && !!a.damage;
  if (adapt && a.pierce && a.pre - a.t > 6) {
    f.think = a.pre - a.t - 6;
    f.intent = 0;
    return true;
  }
  if (!closeDefense && f.age < (f.defenseUntil || 0)) return false;
  read.attempted = true;
  const tune = tuning(b.cfg);
  const chance = Math.min(
    0.96,
    (0.4 + react * 0.55 + b.cfg.difficulty * 0.039) * tune.defend + (adapt ? tune.adapt * 0.47 : 0)
  );
  if (b.random() >= chance) return false;

  f.intent = 0;
  const risky = a.low || a.pierce || a.id === 'ranged';
  const escape = !closeDefense && (adapt || risky || b.random() < 0.23);
  const retreatRoom = dir > 0 ? f.x - b.left : b.right - f.x;
  const evasive = escape && (adapt || reirei || retreatRoom > 34 || a.low);
  const evade = evasive && b.start(f, retreatRoom > 38 ? 'dodge' : 'roll', dir);
  if (escape && !evade && a.low && b.jump(f)) {
    f.think = 13;
  } else if (!evade) {
    if (risky && !closeDefense) return false;
    f.think = Math.max(1, a.pre + a.active - a.t + 1);
    if (closeDefense) f.readGuardUntil = f.age + f.think + 1;
    if (a.low) {
      f.duck = true;
      f.lowGuardUntil = f.age + f.think + 1;
    }
  }
  f.defenseUntil = f.age + (reirei ? 35 : 49);
  if (adapt && (evade || closeDefense) && f.age >= (f.readNoticeUntil || 0)) {
    b.popup(reirei ? 'РЕЙ-РЕЙ ЧИТАЕТ АТАКУ' : 'СОПЕРНИК ЧИТАЕТ АТАКУ', f);
    f.readNoticeUntil = f.age + 85;
  }
  if (adapt || f.c.ai === 'counter' || b.cfg.difficulty >= 2) f.openingUntil = f.age + (evade ? 57 : 36);
  if (adapt) f.patternUntil = f.openingUntil;
  return true;
}

export function aiStep(f, p, b) {
  if (b.cfg.mode === 'training' && b.cfg.practice !== 'sparing') {
    f.intent = 0;
    f.duck = false;
    return;
  }
  const skill = b.cfg.difficulty,
    dir = p.x >= f.x ? 1 : -1,
    gap = Math.abs(p.x - f.x);
  const t = tuning(b.cfg),
    mode = difficultyIndex(b.cfg);
  const style =
    f.id === 'scar'
      ? ['adapt', 'caster', 'rush'][f.phase]
      : f.id === 'janja' && f.aura
        ? 'erratic'
        : styles[f.id] || 'adapt';
  const [press, react, heavy, hop] = traits[style];
  const rnd = b.random;
  const threshold = 114 + (f.rig.reptile ? 12 : f.rig.bird ? -12 : 0) + (f.c.ix % 4) * 4;
  const read = remember(f, p.action, b.opponentReads, t);

  if (f.think > 0) f.think--;
  if (f.action || f.stun || f.land > 4) return;
  if (f.id === 'ono' && f.age < (f.diveUntil || 0)) {
    f.intent = -dir;
    return;
  }
  f.duck = f.age < (f.lowGuardUntil || 0);
  // Punish a predictable retreat on recovery. Only react to a dodge after its animation is visible.
  const waitsForDodge = b.opponentReads.filter((x) => x === 'riposte').length >= 2;
  if (
    waitsForDodge &&
    p.action?.dodge &&
    p.action.t >= t.reaction &&
    p.action.t < p.action.total - 3 &&
    gap < 193
  ) {
    if (f.watchedDodge !== p.action) {
      f.watchedDodge = p.action;
      if (rnd() < t.adapt) {
        const response = f.rig.bird ? 'lowPeck' : gap > 128 ? 'charge' : f.rig.reptile ? 'lowBite' : 'lowSwipe';
        if (b.start(f, response, dir)) return;
      }
    }
  }
  if (f.safe > 5 && gap < 174 && rnd() < t.adapt && b.start(f, counterMove(f, gap, p.duck), dir)) return;
  if (respond(f, p, b, read, dir, gap, threshold, react)) return;

  const action = p.action?.t >= t.reaction ? p.action : null;
  const low = p.y < 12 && (p.duck || (action?.low && action.t >= 4));
  const recovery = action && (action.damage || action.id === 'ranged') && action.t >= action.pre + action.active;
  if (f.age < (f.openingUntil || 0) && gap < threshold + 57 && (recovery || !action)) {
    f.intent = dir;
    if (b.start(f, counterMove(f, gap, low), dir)) {
      if (f.id === 'reirei' && f.action.id === 'riposte' && f.age < (f.patternUntil || 0)) {
        f.action.damage *= 1.27;
        f.action.rec -= 7;
        f.action.total -= 7;
      }
      f.openingUntil = 0;
      return;
    }
  }
  if (f.think > 0 && !(f.c.special && f.age === f.ended)) return;
  if (rnd() < t.error) {
    f.intent = gap < 130 ? -dir : 0;
    f.think = 8 + t.delay;
    f.chain = 0;
    return;
  }
  if (bait(f, p, b, gap, threshold)) return;
  if (read?.known && action?.heavy && action.t < action.pre && gap < 173 && rnd() < t.adapt) {
    if (b.start(f, gap < 96 ? 'hookThrow' : 'riposte', dir)) return;
  }
  if (read?.known && gap < 180 && rnd() < t.adapt) {
    const punish = waitsForDodge
      ? f.rig.bird
        ? 'peck'
        : gap < 113
          ? 'lowBite'
          : 'lunge'
      : gap < 96
        ? 'scoop'
        : 'charge';
    if (b.start(f, action?.low ? 'lowBite' : f.rig.bird ? 'lowPeck' : punish, dir)) return;
  }
  f.think = Math.max(6, Math.floor(12 + t.delay + rnd() * 7 - skill * 1.33));
  if (read?.known && !recovery && gap < threshold + 36 && !action?.magic && rnd() < t.adapt) {
    f.intent = 0;
    return;
  }
  if (
    f.specialClock <= 0 &&
    f.c.special &&
    gap < 520 &&
    rnd() < t.ability + 0.17 &&
    Math.abs(f.y - p.y) < 85 &&
    b.start(f, 'cast', dir)
  ) {
    f.specialClock = Math.round((f.c.boss ? 470 : 540) * (1.26 - t.ability * 0.55) - skill * 19);
    return;
  }
  const spam = b.opponentReads.filter((x) => x === 'spell' || x === 'ranged').length >= 2;
  const threat = b.projectiles.some(
    (p) => p.owner !== f && !p.delay && (p.x - f.x) * dir > 0 && Math.abs(p.x - f.x) < 179 && p.t >= t.reaction
  );
  if (threat && rnd() < t.defend && b.start(f, 'dodge', dir)) return;
  if (!low && f.y < 16 && gap > 125 && gap < 405 && rnd() < t.ability * (style === 'caster' ? 0.82 : 0.27)) {
    if (spam && gap < 240 && b.start(f, 'charge', dir)) return;
    if (b.start(f, rnd() < 0.58 ? 'spell' : 'ranged', dir)) return;
  }
  if (
    !low &&
    !waitsForDodge &&
    gap < 101 &&
    rnd() < t.ability * (p.guard ? 0.65 : 0.2) &&
    !f.rig.bird &&
    b.start(f, rnd() < 0.5 ? 'scoop' : 'hookThrow', dir)
  )
    return;
  if (
    f.id === 'ono' &&
    f.y < 2 &&
    gap < 135 &&
    f.previous !== 'updraft' &&
    rnd() < t.ability &&
    b.start(f, 'updraft', dir)
  )
    return;
  if (f.id === 'ono' && f.y > 26 && gap < 201 && p.y < 25) {
    if (f.y > 58 || gap < 134) {
      f.glide = 0;
      if (b.start(f, gap < 88 && rnd() < 0.4 ? 'lowPeck' : 'stoop', dir)) {
        f.diveUntil = f.age + f.action.total + 5;
        return;
      }
    }
    f.intent = dir;
    return;
  }
  if (f.id === 'bunga' && !low && gap > 113 && gap < 215 && rnd() < t.ability * 0.43 && b.start(f, 'drill', dir))
    return;
  if (f.id === 'beshte' && gap > 137 && gap < 270 && rnd() < t.ability * 0.6 && b.start(f, 'charge', dir)) return;
  if (!low && f.rig.bird && f.y < 3 && gap > 82 && rnd() < hop) {
    if (b.jump(f) && f.id === 'ono') {
      f.glide = 84;
      f.intent = gap > 155 ? dir : -dir;
      f.think = 11;
      return;
    }
  }
  if (!low && gap > threshold && !f.rig.bird && rnd() < hop * 0.19 && f.y < 3) b.jump(f);
  if (gap > threshold + 23) {
    if (f.id === 'ono' && f.y > 30 && rnd() < 0.43) f.glide = 65;
    f.intent = dir;
    const closing = 190 + skill * 7;
    if (gap < closing && rnd() < press * (recovery || low ? 0.78 : 0.35))
      b.start(f, counterMove(f, gap, low), dir);
    return;
  }
  f.intent = 0;
  if (!low && (f.chain || 0) < t.chain - 1 && f.previous && f.age - f.ended < 18 && rnd() < t.adapt) {
    const pool = f.rig.bird
      ? ['peck', 'lowPeck', 'swoop']
      : f.rig.reptile
        ? ['tail', 'charge', 'lowBite']
        : ['lunge', 'rake', 'lowSwipe', 'backClaw', 'riposte', 'maul', 'leap', 'scythe'];
    const options = pool.filter((x) => x !== f.previous);
    if (b.start(f, options[Math.floor(rnd() * options.length)], dir)) {
      f.chain = (f.chain || 0) + 1;
      return;
    }
  }
  f.chain = 0;
  if (press * 0.48 + 0.37 + skill * 0.045 + (recovery ? 0.15 : 0) > rnd()) {
    let attack = f.rig.bird ? 'peck' : 'bite';
    if (low || (recovery && rnd() < 0.52)) attack = counterMove(f, gap, low);
    else if (rnd() < heavy + skill * 0.028)
      attack = f.rig.bird
        ? 'swoop'
        : f.rig.snake
          ? 'coil'
          : f.c.species === 'hippo'
            ? 'slam'
            : f.rig.reptile
              ? rnd() < 0.55
                ? 'tail'
                : 'charge'
              : gap > 110
                ? 'charge'
                : 'maul';
    else if (!f.rig.reptile && !f.rig.bird && !f.rig.snake && rnd() < 0.26) attack = 'lowSwipe';
    if (!low && (style === 'erratic' || f.id === 'janja' || f.id === 'reirei') && rnd() < 0.23)
      attack = rnd() < 0.5 ? 'feint' : f.id === 'bunga' ? 'drill' : 'roll';
    if (!low && mode === 3 && attack === f.history.at(-1) && !f.rig.bird)
      attack = attack === 'charge' ? 'sweep' : 'charge';
    b.start(f, attack, dir);
  } else if (gap < threshold - 28 && rnd() < 0.54) f.intent = -dir;
}
