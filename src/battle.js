import { model, pose, hurts, strike } from './rig.js';
import { moves, playerMove } from './moves.js';
import { tuning, difficultyIndex, impact, vital, rivalGear } from './balance.js';
import { spells, relics } from './arsenal.js';
import { beginThrow, throwFrame } from './grapple.js';
import { invoke, effects, hazard } from './effects.js';
import { aiStep } from './ai.js';
export const ranks = ['Пассивный', 'Активный', 'Агрессивный', 'Яростный', 'Неуловимый', 'Легендарный'];
const rankAt = [0, 20, 48, 82, 125, 180];
export const rank = (score) => rankAt.filter((v) => score >= v).length - 1;
const intersect = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < (a.r + b.r) ** 2;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const attacks = ['light', 'heavy', 'ranged', 'magic', 'dodge'];
export function winsRequired({ mode, enemy }) {
  if (mode === 'training') return 0;
  if (!enemy.boss) return 3;
  if (enemy.id === 'scar') return 6;
  return enemy.act < 3 ? 4 : 5;
}
export class Battle {
  constructor(cfg, signal = () => {}, random = Math.random) {
    this.cfg = cfg;
    this.signal = signal;
    this.random = random;
    // Rendering options cannot change the next AI roll or critical hit.
    let seed = 147;
    this.visualRandom = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    this.winsRequired = winsRequired(cfg);
    this.settings = cfg.settings || {};
    this.left = cfg.rules?.narrow ? 265 : 112;
    this.right = 1200 - this.left;
    this.ground = 430;
    this.age = 0;
    this.time = cfg.rules?.time ?? 99;
    this.round = 1;
    this.wins = 0;
    this.losses = 0;
    this.hits = 0;
    this.score = 0;
    this.combo = 0;
    this.opponentReads = [];
    this.fields = [];
    this.zoom = 1;
    this.slow = 0;
    this.water = 0;
    this.wind = 0;
    this.keys = new Set();
    this.queue = [];
    this.particles = [];
    this.projectiles = [];
    this.echoes = [];
    this.floaters = [];
    this.stage = 'ready';
    this.delay = 90;
    this.shake = 0;
    this.freeze = 0;
    this.paused = false;
    this.player = this.fighter(cfg.player, true);
    this.enemy = this.fighter(cfg.enemy, false);
    this.place();
    this.signal('round', 1);
  }
  fighter(c, player) {
    const f = model(c, player ? this.cfg.form : 'shadow');
    const g = player ? this.cfg.gear : rivalGear(this.cfg);
    f.gear = g;
    f.player = player;
    f.maxHp = vital(g, !player && c.boss);
    f.hp = f.maxHp;
    f.energy = 47;
    f.charges = relics[g.ranged || 0].charges;
    f.rangeCool = 0;
    f.safe = 0;
    f.slow = 0;
    f.root = 0;
    f.fall = 0;
    f.healing = 0;
    f.eclipse = 0;
    f.mirror = 0;
    f.trail = [];
    f.phase = 0;
    f.vy = 0;
    f.intent = 0;
    f.cool = 0;
    f.stun = 0;
    f.aura = 0;
    f.barrier = g.barrier || 0;
    f.think = 22;
    f.land = 0;
    f.turn = 0;
    f.flash = 0;
    f.dropped = 0;
    f.specialClock = c.id === 'reirei' ? 135 : 170 + (c.ix % 5) * 19;
    f.lastDodge = -500;
    f.lastLight = -500;
    f.history = [];
    f.string = 0;
    return f;
  }
  place() {
    const spread = this.cfg.rules?.narrow ? 140 : 230;
    this.player.x = 600 - spread;
    this.enemy.x = 600 + spread;
    this.player.dir = 1;
    this.enemy.dir = -1;
  }
  press(k) {
    if (this.keys.has(k)) return;
    this.keys.add(k);
    if (attacks.includes(k) || k === 'jump') {
      const dir = Number(this.keys.has('right')) - Number(this.keys.has('left'));
      if (this.queue.length === 5) this.queue.shift();
      this.queue.push({ k, dir, down: this.keys.has('duck'), up: this.keys.has('jump'), age: this.age });
    }
  }
  release(k) {
    this.keys.delete(k);
  }
  clearInput() {
    this.queue = [];
    this.keys.clear();
  }
  gravity(f) {
    return (f.rig.bird ? 0.3 : 0.62) * (this.cfg.rules?.gravity || 1);
  }
  jump(f) {
    if (f.y > 2 || f.stun || f.action || f.land > 4 || f.root) return false;
    f.vy = (f.rig.bird ? 8.3 : 11.4) * (1 + (f.gear.jump || 0));
    f.y = 1;
    this.signal('sound', { name: 'jump', x: f.x });
    return true;
  }
  start(f, id, d = f.dir) {
    if (f.action || f.stun || f.land > 4) return false;
    const m = moves[id],
      g = f.gear;
    if (!m) return false;
    const eclipse = this.cfg.eclipse;
    const dash = m.dodge;
    if (m.grab && f.y > 12) return false;
    const bias = f.dropped ? 0 : g.claw || 0;
    const item = id === 'spell' ? spells[g.spell || 0] : id === 'ranged' ? relics[g.ranged || 0] : null;
    const cost = item?.cost ?? m.cost;
    if (((item || m.arcane) && this.cfg.rules?.noMagic) || cost > f.energy) return false;
    if (item) {
      const ranged = id === 'ranged',
        channel = ranged ? 'rangeCool' : 'cool';
      if (f[channel] > 0 || (ranged && !f.charges)) return false;
      if (ranged) f.charges--;
      f[channel] = Math.max(
        33,
        item.cool - (g.cooldown || 0) - (ranged ? g.relicRank || 0 : g.spellRank || 0) * 6
      );
    }
    f.energy -= cost;
    if (f.dir !== d && d) f.dir = d;
    const pace = (!f.player && eclipse ? 0.87 : 1) * (f.aura ? 0.91 : 1);
    const pre = Math.max(
      2,
      Math.round(
        (item?.pre ?? m.pre) * pace * (bias === 0 && id === 'jab' ? 0.86 : bias === 1 && m.heavy ? 1.1 : 1)
      )
    );
    let rec = Math.max(
      7,
      Math.round(m.rec * (1 - Math.min(0.36, g.recovery || 0)) * (bias === 4 && f.y > 0 ? 0.75 : 1))
    );
    if (!f.player) f.think = Math.max(f.think, tuning(this.cfg).delay);
    f.action = {
      ...m,
      t: 0,
      pre,
      active: m.active,
      rec,
      total: pre + m.active + rec,
      hit: false,
      fired: false,
      pierce: m.pierce || (bias === 1 && m.heavy),
      reach: m.reach + (bias === 2 && id === 'lunge' ? 16 : 0),
      impulse: m.impulse * (1 + (g.dash || 0)),
    };
    if (item) {
      const i = item.id;
      f.action.pose = [
        ((i % 7) - 3) * 6,
        10 - (i % 6) * 5,
        8 - (i % 9) * 3,
        1 + (i % 2),
        15 + (i % 5) * 6,
        (i % 3) * 11,
      ];
    }
    if (m.damage && !m.grab) f.lastStrike = m;
    if (id === 'cast') {
      const poses = {
        janja: [12, 19, 9, 1, 15, 20],
        reirei: [-24, -12, 25, 0, 0, 0],
        bunga: [-8, -18, 21, 2, 4, 6],
        beshte: [20, 14, -8, 2, 20, 31],
        makuu: [-12, 31, 5, 0, 0, 0],
        ono: [-1, -12, -14, 0, 0, 0],
        kion: [15, 16, -18, 1, 20, 18],
        scar: [
          [23, 5, -11, 1, 24, 21],
          [-13, -3, -24, 2, 7, 32],
          [26, 16, 14, 2, 33, 18],
        ][f.phase],
      };
      f.action.pose = poses[f.id];
    }
    if (dash) {
      f.evasionStreak = f.age - f.lastDodge < 66 ? Math.min(3, (f.evasionStreak || 0) + 1) : 0;
      f.action.immune = 11 + (g.dodge || 0) - f.evasionStreak * 2;
      f.lastDodge = f.age;
    }
    if (m.lift && f.y < 2) {
      f.vy = m.lift;
      f.y = 1;
    }
    if (m.dive && f.y > 2) f.vy = -8.3;
    if (m.turns && !dash && f.y > 0) {
      // Position advances before gravity each tick. Finish before landing or a chain cancel.
      const g = this.gravity(f);
      const v = f.vy + g / 2;
      const flight = Math.ceil((v + Math.sqrt(v * v + 2 * g * f.y)) / g);
      f.action.flight = Math.min(flight, pre + m.active + 5);
    }
    if (m.damage || item) {
      f.history.push(id);
      if (f.history.length > 12) f.history.shift();
      if (['jab', 'rake', 'double'].includes(id)) {
        f.string = ['jab', 'rake', 'double'].indexOf(id) + 1;
        f.lastLight = f.age;
      }
    }
    if (id === 'cast') this.signal('warning', f.c.special);
    if (item)
      this.signal('sound', {
        name: item.sound || ['swing', 'stone', 'wet', 'critical', 'jump'][item.id % 5],
        x: f.x,
        pitch: 0.81 + item.id * 0.016,
      });
    if (m.damage || dash || id === 'feint')
      this.signal('sound', {
        name: m.heavy ? 'heavy' : m.grab ? 'block' : 'swing',
        pitch: 0.89 + m.pre * 0.009,
        x: f.x,
      });
    if (m.damage && this.visualRandom() < 0.14) this.signal('sound', { name: f.c.species, x: f.x });
    return true;
  }
  playerStep(f) {
    const x = Number(this.keys.has('right')) - Number(this.keys.has('left'));
    f.intent = x;
    f.duck = this.keys.has('duck') && !f.action;
    this.queue = this.queue.filter((e) => this.age - e.age <= 19);
    if (!this.queue.length) return;
    const index = this.queue.findIndex((e) => e.k !== 'jump');
    const i = index < 0 ? 0 : index;
    const e = this.queue[i];
    if (e.k === 'jump') {
      if (this.age - e.age >= 3 && this.jump(f)) this.queue.splice(i, 1);
      return;
    }
    f.atWall = Math.min(f.x - this.left, this.right - f.x) < 83;
    const move = playerMove(f, e.k, (e.dir || x) * f.dir, e.down || f.duck, e.up || this.keys.has('jump'));
    const active = f.action;
    if (
      f.energy >= moves[move].cost &&
      active?.connected &&
      !active.heavy &&
      active.id !== 'double' &&
      active.id !== move &&
      active.t >= active.pre + active.active + 5 &&
      ['light', 'heavy'].includes(e.k)
    )
      f.action = null;
    if (this.start(f, move, move === 'wall' ? (f.x < 600 ? 1 : -1) : f.dir)) {
      this.queue.splice(i, 1);
      this.queue = this.queue.filter((v) => v.k !== 'jump' || v.age > e.age);
    }
  }
  animate(f, other) {
    f.age++;
    for (const k of [
      'flash',
      'land',
      'turn',
      'dropped',
      'aura',
      'cool',
      'specialClock',
      'rangeCool',
      'safe',
      'root',
      'slow',
      'healing',
      'mirror',
      'eclipse',
      'fall',
    ])
      f[k] = Math.max(0, f[k] - 1);
    if (f.healing) f.hp = Math.min(f.maxHp, f.hp + f.maxHp * 0.0013);
    if (f.slow > 0 && f.age % 3 === 0) return;
    f.energy = clamp(
      f.energy +
        (0.18 + (f.eclipse ? 0.14 : 0) + (f.gear.regen || 0)) *
          (this.cfg.rules?.energy || 1) *
          (1 + (f.gear.energy || 0)),
      0,
      100
    );
    if (!f.action && !f.stun) {
      const facing = other.x >= f.x ? 1 : -1;
      if (facing !== f.dir) {
        f.dir = facing;
        f.turn = 8;
      }
    }
    const planted = !f.action && !f.stun && f.y < 2;
    f.guard =
      planted &&
      !f.intent &&
      !f.duck &&
      (this.cfg.mode !== 'training' || f.player || this.cfg.practice !== 'idle');
    f.lowGuard = planted && f.duck && (f.player ? f.intent === -f.dir : f.age < (f.lowGuardUntil || 0));
    const g = f.gear;
    if (f.id === 'bunga' && f.action?.id === 'drill' && f.action.t === 17 && Math.abs(f.x - other.x) < 123) {
      f.dir = other.x > f.x ? 1 : -1;
      f.vx = -f.dir * 3.4;
      f.vy = 4.1;
    }
    const max =
      (f.player
        ? 5.45
        : f.id === 'ono' && f.y > 4
          ? 6.7
          : f.rig.bird
            ? 4.4
            : f.rig.mass > 1.4
              ? 3.15
              : f.c.ai === 'quick'
                ? 4.85
                : 4.08) *
      (1 + (g.speed || 0)) *
      (f.aura ? 1.29 : 1);
    const move = f.action;
    const force = move
      ? move.t <= move.pre + move.active
        ? move.impulse * f.dir
        : 0
      : f.intent * max * (f.duck ? 0.44 : 1);
    const factor = f.y > 2 ? 0.18 : f.rig.mass > 1.4 ? 0.17 : 0.31;
    if (f.age % 3 === 0) {
      if (Math.abs(f.vx) > 5 && this.settings.quality !== 'low' && this.settings.particles !== false)
        f.trail.push({ x: f.x, y: f.y, pose: f.pose, dir: f.dir });
      if (f.trail.length > 3 || Math.abs(f.vx) <= 5) f.trail.shift();
    }
    f.tailLag = (f.tailLag || 0) * 0.85 + f.vx * f.dir * 0.15;
    if (f.stun) {
      f.stun--;
      f.vx *= 0.91;
    } else f.vx += (force - f.vx) * factor;
    if (this.cfg.rules?.storm && f.y < 1) f.vx += 0.21 * Math.sin(this.age * 0.029);
    if (f.root && f.y < 2) f.vx *= 0.1;
    if (this.wind && f.y < 45 && !f.duck) f.vx += this.enemy.dir * 0.9;
    if (this.water > 10 && f.rig.mass < 1.4 && f.y < 3) f.vx *= 0.87;
    if (f.id === 'beshte' && Math.abs(f.vx) > 2.4 && f.y < 1 && f.age % 105 === 0)
      this.projectile(f, { kind: 'wave', r: 19, v: 5, low: true, damage: 10, y: 14, color: '#9bd9f4', life: 49 });
    const oldX = f.x;
    f.x = clamp(f.x + f.vx, this.left, this.right);
    f.travel += Math.abs(f.x - oldX);
    if (f.y > 0 || f.vy > 0) {
      f.y += f.vy;
      f.vy -= this.gravity(f);
      if (f.rig.bird && f.y > 80) f.vy = Math.min(f.vy, -0.5);
      if (f.glide > 0) {
        f.glide--;
        if (!move?.dive) f.vy += (55 + Math.sin(f.age * 0.07) * 29 - f.y) * 0.061;
        else f.glide = 0;
      }
      if (f.y <= 0) {
        f.y = 0;
        f.vy = 0;
        f.land = Math.max(2, 8 - (g.landing || 0));
        this.signal('sound', { name: this.water || this.cfg.arena.act === 2 ? 'wet' : 'land', x: f.x });
        this.dust(f.x, 3, '#b58b5d');
      }
    }
    if (f.y === 0 && Math.abs(f.vx) > 3 && !f.action && f.age % 18 === 0) {
      this.signal('sound', {
        name: ['dirt', 'grass', 'wet', 'stone', 'stone'][this.cfg.arena.act],
        x: f.x,
        pitch: 1.1 / f.rig.mass,
      });
      this.dust(f.x, 3, '#99754f');
    }
    if (move && ++move.t >= move.total) {
      f.previous = move.id;
      f.ended = f.age;
      f.action = null;
    }
  }
  dust(x, count, color, y = 8) {
    if (this.settings.particles === false) return;
    const n = Math.min(145 - this.particles.length, this.settings.quality === 'low' ? Math.min(5, count) : count);
    for (let i = 0; i < n; i++)
      this.particles.push({
        x,
        y: y + this.visualRandom() * 11,
        vx: (this.visualRandom() - 0.5) * 7,
        vy: 0.5 + this.visualRandom() * 3,
        life: 17 + this.visualRandom() * 16,
        color,
        size: 1.2 + this.visualRandom() * 3,
      });
  }
  popup(t, who) {
    this.floaters.push({ t, x: who.x, y: who.y + 127, life: 75 });
  }
  addStyle(n, f) {
    const from = rank(this.score);
    this.score += n;
    if (rank(this.score) !== from) this.popup(ranks[rank(this.score)].toUpperCase(), f);
  }
  hit(a, b, hit, points, options = {}) {
    if (b.safe > 0) return false;
    if (b.action?.dodge && b.action.t <= b.action.immune) {
      if (b.player) {
        this.addStyle(10, b);
        this.popup('УКЛОНЕНИЕ', b);
      }
      return false;
    }
    if (hit.low && b.y > 35 && options.wave) return false;
    if (options.pulse && b.duck) {
      if (b.player) {
        this.addStyle(9, b);
        this.popup('ПОД РЫКОМ', b);
      }
      return false;
    }
    if (a.player && b.clone > 0) {
      b.clone = 0;
      this.dust(b.x, 13, '#b4a3d9', 32);
      this.popup('МИРАЖ', b);
      return false;
    }
    const counter =
      Boolean(b.action?.damage && b.action.t < b.action.pre) ||
      (hit.counter && (b.stun > 0 || a.age - a.lastDodge < 60 || a.age - a.lastBlock < 40));
    const guard = !hit.pierce && (hit.low ? b.lowGuard : (!hit.high && b.lowGuard) || b.guard);
    const readGuard = guard && b.age < (b.readGuardUntil || 0);
    const critical =
      !guard &&
      this.random() <
        Math.max(
          0.018,
          0.07 + (a.gear.crit || 0) - (b.gear.critResist || 0) + (points?.tag === 'head' ? 0.06 : 0)
        );
    const repeat = a.history.slice(-6).filter((x) => x === hit.id).length;
    const stale = 1 / (1 + Math.max(0, repeat - 2) * 0.48);
    const power = impact(
      a.dropped ? { ...a.gear, weapon: 1, damage: 0 } : a.gear,
      b.gear,
      points?.tag === 'head',
      hit.magic
    );
    let damage =
      0.394 *
      hit.damage *
      power *
      stale *
      (counter ? 1.18 + (a.gear.counter || 0) : 1) *
      (critical ? 1.38 : 1) *
      (a.blessing ? 1.13 : 1) *
      (a.eclipse && hit.magic ? 1.27 : 1);
    if (guard) {
      b.lastBlock = b.age;
      damage *= Math.max(0.09, (readGuard ? 0.15 : 0.27) - (b.gear.guard || 0));
      this.signal('block');
    } else this.signal('sound', { name: critical ? 'critical' : hit.heavy ? 'heavy' : 'hit', x: b.x });
    if (b.barrier) {
      b.barrier--;
      damage *= 0.27;
      this.popup('БАРЬЕР', b);
    }
    if (b.auraShield) {
      damage *= 0.63;
    }
    b.hp = Math.max(0, b.hp - damage);
    const knock = (hit.heavy ? 8.1 : 4.3) + (critical ? 2.2 : 0);
    b.vx = (a.dir * knock * (readGuard ? 0.43 : hit.shove || 1)) / b.rig.mass;
    if (readGuard) b.patternUntil = b.openingUntil = Math.max(b.openingUntil || 0, b.age + 36);
    if (!guard) {
      b.healing = 0;
      if (b.action && !b.action.armor) b.action = null;
      b.pressure = b.age - (b.lastDamage ?? -100) < 45 ? (b.pressure || 0) + 1 : 1;
      b.lastDamage = b.age;
      if (b.pressure >= 3) {
        b.safe = 35;
        b.pressure = 0;
        b.vx *= 1.7;
        this.popup('ПЕРЕДЫШКА', b);
      }
      if (hit.heavy && (critical || hit.shove > 1.4)) b.fall = 21;
      const amount = (hit.heavy ? 22 : 12) + (critical ? 5 : 0);
      b.stun = Math.round((amount * (1 - Math.min(0.62, b.gear.stun || 0))) / Math.sqrt(b.rig.mass));
      if (b.safe) b.stun = 6;
      if (critical && hit.heavy && !b.dropped && this.random() < 0.45) {
        b.dropped = 210;
        this.popup('КОГТИ РАССЕЯНЫ', b);
      }
    }
    b.flash = 8;
    b.energy = clamp(b.energy + (guard ? 5 : 9), 0, 100);
    a.energy = clamp(a.energy + (guard ? 2 : 6) * (1 + (a.gear.energy || 0)), 0, 100);
    this.freeze = hit.heavy && !guard ? 7 : guard ? 2 : 3;
    this.shake = hit.heavy && !guard ? (critical ? 12 : 8) : guard ? 2 : hit.magic ? 6 : 4;
    this.dust(
      points?.x ?? b.x,
      hit.heavy ? 19 : 9,
      hit.magic ? '#90caac' : guard ? '#eed2a5' : '#e3af70',
      points?.y ?? 44
    );
    if (a.player) {
      this.hits++;
      this.combo = this.age - this.lastContact < 96 ? this.combo + 1 : 1;
      this.lastContact = this.age;
      const repeat = a.history.slice(-6).filter((x) => x === hit.id).length;
      if (!guard)
        this.addStyle(
          Math.max(0, 14 - repeat * 4) + (counter ? 11 : 0) + (critical ? 5 : 0) + (this.combo > 2 ? 3 : 0),
          a
        );
      if (!this.firstUnblocked && !guard) {
        this.firstUnblocked = true;
        this.popup('ПЕРВОЕ ПОПАДАНИЕ', b);
      }
      if (this.combo >= 3 && hit.heavy && !guard) this.slow = 18;
      if (this.combo >= 2 && !guard) this.popup('СВЯЗКА ×' + this.combo, b);
    } else if (!guard) this.combo = 0;
    if (critical) this.popup('КРИТИЧЕСКИЙ УДАР', b);
    else if (counter) this.popup('КОНТРАТАКА', b);
    else if (guard) this.popup('БЛОК', b);
    return !guard;
  }
  projectile(f, opts = {}) {
    const from = f.x + f.dir * (opts.offset ?? 53);
    this.projectiles.push({
      owner: f,
      x: from,
      y: f.y + 43,
      dir: f.dir,
      v: 7,
      r: 16,
      kind: 'spark',
      life: 120,
      damage: 21,
      color: '#a3d5b1',
      t: 0,
      vy: 0,
      gravity: 0,
      distance: 0,
      ...opts,
    });
  }
  cast(f, b, id) {
    this.signal('sound', {
      name: id === 'spell' ? spells[f.gear.spell || 0].sound : 'magic',
      x: f.x,
      pitch: 1.15 - (f.gear.spell || 0) * 0.015,
    });
    if (id !== 'cast') return invoke(this, f, b, id);
    this.shake = 6;
    const strong = this.cfg.eclipse ? 1.24 : 1;
    switch (f.id) {
      case 'janja':
        f.aura = 300;
        for (let i = 0; i < (this.cfg.eclipse ? 3 : 2); i++)
          this.echoes.push({ f, delay: 25 + i * 37, gap: 96 + i * 32, color: '#daa278' });
        break;
      case 'reirei':
        f.clone = 380;
        f.vx = -f.dir * 9;
        this.echoes.push({ f, delay: 30, gap: 160, color: '#b6a3dc' });
        break;
      case 'bunga':
        f.aura = 157;
        f.action = null;
        this.start(f, 'drill');
        break;
      case 'ono':
        f.glide = 194;
        f.vy = 6;
        this.projectile(f, { kind: 'storm', y: 41, v: 5, r: 39, life: 92, damage: 20 });
        break;
      case 'makuu':
      case 'beshte':
        this.water = 30;
        this.projectile(f, {
          kind: 'wave',
          v: 7,
          r: 19,
          y: 16,
          damage: 33 * strong,
          low: true,
          heavy: true,
          color: '#8bd2d3',
        });
        break;
      case 'kion':
        this.wind = 143;
        this.projectile(f, {
          kind: 'roar',
          v: 10.2,
          r: 30,
          y: 57,
          damage: 39 * strong,
          heavy: true,
          pierce: true,
          color: '#e5c886',
          pulse: true,
        });
        break;
      case 'scar':
        if (f.phase === 2) hazard(this, f, 'fault', b.x, 39, 24);
        f.clone = f.phase === 1 ? 350 : 0;
        this.projectile(f, {
          kind: 'fire',
          v: 8 + f.phase,
          r: 24 + f.phase * 4,
          y: f.phase === 2 ? 22 : 45,
          damage: (28 + f.phase * 7) * strong,
          heavy: true,
          low: f.phase === 2,
          pierce: f.phase === 2,
          color: '#fb813e',
        });
        if (f.phase > 0) this.echoes.push({ f, delay: 31, gap: 125, color: '#e69763' });
        break;
      default:
        break;
    }
    if (f.id === 'kion' && f.phase === 1) this.echoes.push({ f, delay: 45, gap: 95, color: '#ffd583' });
    if (f.enraged) hazard(this, f, 'flash', b.x, 52, 17);
    if (this.cfg.eclipse) this.echoes.push({ f, delay: 50, gap: 190, color: '#b7a1e8' });
  }
  active(a, b) {
    const m = a.action;
    if (!m || m.t < m.pre || m.t >= m.pre + m.active) return;
    if (m.magic && !m.fired) {
      m.fired = true;
      this.cast(a, b, m.id);
    }
    if (m.id === 'updraft' && m.t === m.pre) {
      a.vy = 9.2;
      a.glide = 46;
      this.dust(a.x, 12, '#b7d3dd');
      this.signal('sound', { name: 'jump', x: a.x });
    }
    if (m.hits > 1) {
      const frame = Math.floor(((m.t - m.pre) * m.hits) / m.active);
      if (m.frame !== frame) {
        m.hit = false;
        m.frame = frame;
      }
    }
    if (!m.damage || m.hit) return;
    if (m.grab) {
      if (Math.abs(a.x - b.x) < m.reach + 46 && (b.x - a.x) * a.dir >= 0) {
        m.hit = true;
        beginThrow(this, a, b, m);
      }
      return;
    }
    const zones = hurts(b);
    let shape = strike(a, m);
    let target = zones.find((v) => intersect(v, shape));
    // Cover the connecting part of a swing too, especially at point blank range.
    if (!target && ((m.low && m.part === 'head') || (a.rig.sx > 1.15 && Math.abs(a.x - b.x) < 128))) {
      shape = strike(a, m, true);
      target = zones.find((v) => intersect(v, shape));
    }
    if (!target) return;
    m.hit = true;
    m.connected = this.hit(a, b, m, { ...target, x: (target.x + shape.x) / 2, y: (target.y + shape.y) / 2 });
    // Successful dives bank away. A miss or block leaves a grounded recovery.
    if (a.id === 'ono' && m.connected && m.dive) {
      a.vy = 7.2;
      a.glide = 39;
      m.impulse = -4.7;
      a.vx = -a.dir * 6;
    }
  }
  effects() {
    effects(this);
  }
  step() {
    if (this.paused || this.stage === 'done') return;
    if (this.slow > 0 && --this.slow % 2) return;
    this.age++;
    this.shake *= 0.82;
    for (const a of this.particles) {
      a.x += a.vx;
      a.y += a.vy;
      a.vy -= 0.17;
      a.life--;
    }
    this.particles = this.particles.filter((a) => a.life > 0);
    for (const a of this.floaters) {
      a.life--;
      a.y += 0.18;
    }
    this.floaters = this.floaters.filter((a) => a.life > 0);
    if (this.freeze > 0) {
      this.freeze--;
      return;
    }
    if (this.stage === 'ready') {
      for (const f of [this.player, this.enemy]) {
        f.age++;
        f.pose = pose(f);
      }
      if (--this.delay <= 0) {
        this.stage = 'fight';
        this.signal('fight');
      }
      return;
    }
    if (this.stage === 'between') {
      this.player.age++;
      this.enemy.age++;
      for (const f of [this.player, this.enemy]) {
        if (f.result) {
          f.resultAge = (f.resultAge || 0) + 1;
          f.y *= 0.85;
        }
        f.pose = pose(f);
      }
      if (--this.delay <= 0) this.next();
      return;
    }
    const a = this.player,
      b = this.enemy;
    this.time -= 1 / 60;
    if (this.wind) this.wind--;
    if (this.water > 0) this.water = Math.max(0, this.water - 0.064);
    if (this.grapple) {
      throwFrame(this);
      if (this.grapple) return;
    }
    this.playerStep(a);
    aiStep(b, a, this);
    for (const [f, o] of [
      [a, b],
      [b, a],
    ]) {
      this.animate(f, o);
      if (f.clone) f.clone--;
      if (f.auraShield) f.auraShield--;
    }
    const separation = (a.rig.mass + b.rig.mass) * 24;
    const dx = b.x - a.x;
    if (Math.abs(dx) < separation && Math.abs(a.y - b.y) < 44 && !(a.action?.dodge || b.action?.dodge)) {
      const h = (separation - Math.abs(dx)) * 0.56;
      a.x = clamp(a.x - (Math.sign(dx) || a.dir) * h, this.left, this.right);
      b.x = clamp(b.x + (Math.sign(dx) || a.dir) * h, this.left, this.right);
    }
    a.pose = pose(a);
    b.pose = pose(b);
    this.active(a, b);
    this.active(b, a);
    this.effects();
    if (this.cfg.mode === 'training') {
      if (a.hp < 5 || b.hp < 5 || this.time < 1) {
        a.hp = a.maxHp;
        b.hp = b.maxHp;
        this.time = 99;
      }
      a.charges = Math.max(1, a.charges);
      a.energy = Math.max(85, a.energy);
      a.cool = Math.min(18, a.cool);
      return;
    }
    if (b.id === 'scar' && b.phase < 2 && b.hp / b.maxHp < (b.phase === 0 ? 0.67 : 0.33)) {
      b.phase++;
      b.specialClock = 1;
      b.action = null;
      b.stun = 12;
      b.flash = 24;
      if (b.phase === 2) {
        a.blessing = true;
        a.aura = 820;
        a.energy = 100;
        a.barrier++;
        a.hp = Math.min(a.maxHp, a.hp + a.maxHp * 0.18);
      }
      this.signal('phase', b.phase);
      this.popup(b.phase === 1 ? 'ОГНЕННЫЙ ДУХ' : 'ИСТОЧНИК ТЕНИ', b);
    }
    if (b.id === 'kion' && b.phase === 0 && b.hp < b.maxHp * 0.47) {
      b.phase = 1;
      b.specialClock = 1;
      b.aura = 480;
      this.signal('phase', 1);
      this.signal('warning', 'Второе дыхание Кайона');
    }
    if (b.c.special && b.hp < b.maxHp * 0.27 && difficultyIndex(this.cfg) === 3 && !b.enraged) {
      b.enraged = true;
      b.specialClock = 1;
      b.aura = 240;
      this.signal('warning', 'Буря • выйдите из метки');
      this.signal('phase', 3);
    }
    if (a.hp <= 0 || b.hp <= 0 || this.time <= 0) {
      const fraction = a.hp / a.maxHp - b.hp / b.maxHp;
      const win = (b.hp <= 0 && a.hp > 0) || fraction > 0;
      this.endRound(win);
    }
  }
  endRound(win) {
    if (win) this.wins++;
    else this.losses++;
    this.grapple = null;
    for (const f of [this.player, this.enemy]) {
      f.vx = 0;
      f.vy = 0;
      f.fall = 0;
      f.trail = [];
      f.finish = f.lastStrike?.heavy ? 1 : 'spell' === f.history.at(-1) ? 2 : (f.c.ix + this.round) % 3;
    }
    this.player.result = win ? 'victory' : 'defeat';
    this.enemy.result = win ? 'defeat' : 'victory';
    this.player.action = null;
    this.enemy.action = null;
    this.player.pose = pose(this.player);
    this.enemy.pose = pose(this.enemy);
    this.stage = 'between';
    this.delay = 126;
    this.signal('endRound', win);
  }
  next() {
    if (this.winsRequired && (this.wins >= this.winsRequired || this.losses >= this.winsRequired)) {
      this.stage = 'done';
      this.signal('result', {
        win: this.wins >= this.winsRequired,
        wins: this.wins,
        losses: this.losses,
        hits: this.hits,
        style: rank(this.score),
        hp: this.player.hp / this.player.maxHp,
      });
      return;
    }
    this.round++;
    this.player = this.fighter(this.cfg.player, true);
    this.enemy = this.fighter(this.cfg.enemy, false);
    this.player.hp = this.player.maxHp * (this.cfg.carry || 1);
    this.player.energy += Math.round(100 * (this.player.gear.heal || 0));
    if (this.player.gear.heal && this.cfg.carry)
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + this.player.maxHp * this.player.gear.heal);
    this.place();
    this.clearInput();
    this.fields = [];
    this.water = this.wind = this.slow = 0;
    this.combo = 0;
    this.projectiles = [];
    this.echoes = [];
    this.time = this.cfg.rules?.time ?? 99;
    this.stage = 'ready';
    this.delay = 84;
    this.signal('round', this.round);
  }
}
