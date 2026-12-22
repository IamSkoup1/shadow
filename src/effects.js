import { spells, relics } from './arsenal.js';
import { hurts } from './rig.js';
const clamp = (x, b) => Math.max(b.left, Math.min(b.right, x));
const colors = ['#f2c480', '#87d7cf', '#d2acff', '#acd48b', '#f98b5b'];
function field(b, f, kind, x, r, life, delay = 0, damage = 0, extra = {}) {
  b.fields.push({ kind, owner: f, x: clamp(x, b), r, life, delay, damage, t: 0, ...extra });
}
function reflect(p, f) {
  p.owner = f;
  p.dir = -p.dir;
  p.x += p.dir * 10;
  p.returning = false;
  p.reflected = true;
  p.v = Math.abs(p.v) || 7;
}
export function invoke(b, f, o, id) {
  const g = f.gear,
    d = f.dir,
    x = f.x;
  const shot = (opts) => b.projectile(f, opts);
  if (id === 'ranged') {
    const a = relics[g.ranged || 0],
      k = a.kind;
    const range = a.range * (1 + (g.range || 0)),
      speed = a.speed;
    const heavy = ['blade', 'horn', 'core', 'wave'].includes(k);
    const base = {
      kind: k,
      range,
      v: speed,
      life: Math.ceil(range / speed),
      r: heavy ? 22 : 14,
      damage: heavy ? 21 : k === 'drain' ? 7 : 16,
      heavy,
      low: k === 'wave',
      pierce: k === 'shard',
      color: colors[a.id % 5],
    };
    const launch = (options) => shot({ ...base, ...options });
    switch (k) {
      case 'twins':
        for (const s of [-1, 1]) launch({ y: 47 + s * 39, vy: -s * 1.3, damage: 10 });
        break;
      case 'rings':
        for (const side of [-1, 1]) launch({ dir: side, offset: 0, r: 25 });
        break;
      case 'arc':
      case 'ember':
      case 'seed':
        launch({ vy: k === 'seed' ? 4 : 7, gravity: k === 'seed' ? 0.24 : 0.31 });
        break;
      case 'skip':
        launch({ y: 18, vy: 4, gravity: 0.38, low: true });
        break;
      case 'wave':
        launch({ y: 17 });
        break;
      case 'wisp':
        launch({ homing: true });
        break;
      case 'core':
        launch({ y: 31 });
        break;
      case 'star':
        launch({ life: 64, damage: 23 });
        break;
      case 'hook':
        launch({ life: 63, y: 96 });
        break;
      default:
        launch({});
    }
    return;
  }
  const n = g.spell ?? 0,
    t = 1 + (g.spellRank || 0) * 0.08,
    color = colors[n % 5];
  const zone = (kind, x, r, life, delay, damage) =>
    field(b, f, kind, x, r, Math.round(life * t), delay, damage, { color });
  const ahead = (dist) => x + d * dist;
  const pack = (count) => {
    for (let i = 0; i < count + (g.echo || 0); i++)
      b.echoes.push({ f, delay: 16 + i * 26, gap: 67 + i * 22, color });
  };
  switch (n) {
    case 0:
      f.aura = 255 * t;
      break;
    case 1:
      f.x = clamp(ahead(139), b);
      shot({ v: 10, damage: 25, life: 16, heavy: true, offset: 8, kind: 'slash' });
      break;
    case 2:
      pack(2);
      break;
    case 3:
      shot({ kind: 'storm', v: 4.6, r: 49, life: 79, damage: 27, heavy: true, color });
      break;
    case 4:
      f.barrier++;
      f.auraShield = 106 * t;
      f.hp = Math.min(f.maxHp, f.hp + f.maxHp * 0.06);
      break;
    case 5:
      shot({ kind: 'beam', v: 18, y: 70, r: 14, damage: 34, life: 35, pierce: true, color });
      break;
    case 6:
      f.aura = 290 * t;
      f.hp = Math.min(f.maxHp, f.hp + f.maxHp * 0.12);
      pack(3);
      break;
    case 7:
      zone('gust', x, 244, 22, 0, 9);
      break;
    case 8:
      for (let i = 0; i < 3; i++)
        shot({
          kind: 'wave',
          v: 8 + i,
          r: 23,
          y: 17,
          low: true,
          life: 57,
          delay: i * 13,
          damage: 11,
          color: '#87d7cf',
        });
      break;
    case 9:
      zone('flash', o.x, 69, 14, 24, 32);
      break;
    case 10:
      f.mirror = 180 * t;
      break;
    case 11:
      shot({ kind: 'roar', v: 11, y: 61, r: 29, life: 29, damage: 26, pierce: true, color });
      break;
    case 12:
      zone('well', (o.x + x) / 2, 183, 93, 0, 22);
      break;
    case 13:
      f.healing = 145 * t;
      break;
    case 14:
      zone('roots', o.x, 79, 61, 19, 8);
      break;
    case 15: {
      const m = f.lastStrike;
      b.echoes.push({ f, delay: 21, gap: 48, copy: m, color });
      break;
    }
    case 16:
      f.eclipse = 300 * t;
      break;
    case 17:
      zone('time', x, 253, 156, 0);
      break;
    case 18:
      zone('wall', ahead(120), 21, 139, 14);
      break;
    case 19:
      zone('tree', x, 138, 218, 0);
      break;
    case 20:
      for (let i = 0; i < 3; i++) zone('fault', ahead(90 + i * 106), 75, 18, 8 + i * 17, 15);
      break;
    case 21:
      zone('heart', o.x, 142, 32, 48, 48);
      b.slow = 26;
      b.shake = 8;
      break;
  }
  if (g.echo && ![2, 6].includes(n)) b.echoes.push({ f, delay: 31, gap: 80, color });
}
function moveShot(b, p, o) {
  const k = p.kind,
    t = ++p.t;
  if (p.homing) p.y += (o.y + 44 - p.y) * 0.056;
  if (k === 'feather') p.y = 51 + Math.sin(t * 0.19) * 41;
  if (k === 'star') {
    if (t === 12) p.v = 0;
    if (t === 29) {
      p.dir = Math.sign(o.x - p.x) || 1;
      p.v = 12;
      p.homing = true;
    }
  }
  if (k === 'horn') p.v += 0.41;
  if (k === 'disc' && (p.life <= 1 || p.x <= b.left || p.x >= b.right) && !p.returning) {
    p.returning = true;
    p.life = 65;
    p.touched = false;
  }
  if (k === 'hook' && t === 24) {
    p.dir *= -1;
    p.homing = true;
  }
  if (p.returning) {
    p.dir = Math.sign(p.owner.x - p.x) || 1;
    p.y += (p.owner.y + 44 - p.y) * 0.16;
    if (Math.abs(p.x - p.owner.x) < 11) {
      p.life = 0;
      return;
    }
  }
  p.x += p.dir * p.v;
  p.y += p.vy;
  p.vy -= p.gravity;
  p.life--;
  if (p.range && (p.distance += Math.abs(p.v)) >= p.range && !p.returning && k !== 'disc' && k !== 'hook')
    p.life = 0;
  if (p.y <= 8) {
    if (k === 'skip') {
      p.y = 8;
      p.vy = 4.9;
    } else if (p.gravity) {
      p.y = 8;
      p.life = 0;
    }
  }
  if ((k === 'ember' || k === 'core') && t % 14 === 0) field(b, p.owner, 'coal', p.x, 31, 42, 4, 5);
}
function tickZone(b, z) {
  const f = z.owner,
    o = f.player ? b.enemy : b.player,
    near = (a) => Math.abs(a.x - z.x) < z.r;
  z.t++;
  if (z.delay > 0) {
    z.delay--;
    return;
  }
  z.life--;
  const hit = () => {
    if (!z.used && near(o) && !o.action?.dodge) {
      z.used = true;
      b.hit(
        f,
        o,
        {
          id: z.kind,
          magic: true,
          damage: z.damage,
          heavy: z.damage >= 22,
          low: ['coal', 'fault', 'roots'].includes(z.kind),
          pierce: z.kind === 'flash',
        },
        null
      );
    }
  };
  switch (z.kind) {
    case 'wall':
      for (const a of [o, f])
        if (a.y < 78 && near(a)) {
          a.x = clamp(z.x + (Math.sign(a.x - z.x) || -a.dir) * z.r, b);
          a.vx = 0;
        }
      for (const p of b.projectiles) if (!p.delay && near(p)) p.life = 0;
      break;
    case 'time':
      if (near(o)) o.slow = 3;
      break;
    case 'tree':
      if (near(f)) f.auraShield = 3;
      break;
    case 'well':
      for (const a of [o, f]) if (near(a)) a.vx += (z.x - a.x) * 0.013;
      if (z.life < 10) hit();
      break;
    case 'gust':
      if (near(o)) {
        o.vx += f.dir * 3;
        hit();
      }
      for (const p of b.projectiles) if (p.owner === o && near(p)) reflect(p, f);
      break;
    case 'sand':
      if (near(o) && o.y < 39) o.slow = 9;
      break;
    case 'roots':
      if (near(o) && o.y < 16 && !o.action?.dodge) {
        o.root = 4;
        hit();
      }
      break;
    case 'coal':
    case 'fault':
      if (o.y < 30) hit();
      break;
    case 'heart':
      if (z.life === 29) b.shake = 13;
      hit();
      break;
    default:
      hit();
  }
}
export function effects(b) {
  for (const e of b.echoes) {
    if (--e.delay !== 0) continue;
    const m = e.copy;
    b.projectile(e.f, {
      offset: e.gap,
      damage: m ? Math.min(26, m.damage) : 14,
      low: m?.low,
      heavy: m?.heavy,
      life: m ? m.pre + m.active : 38,
      r: m ? m.reach * 0.52 : 22,
      kind: 'echo',
      color: e.color,
      copy: m,
      v: m ? m.impulse : 7,
    });
  }
  b.echoes = b.echoes.filter((e) => e.delay > 0);
  for (const z of b.fields) tickZone(b, z);
  b.fields = b.fields.filter((z) => z.life > 0);
  const count = b.projectiles.length;
  for (let i = 0; i < count; i++) {
    const p = b.projectiles[i];
    if (!p.life) continue;
    if (p.delay > 0) {
      p.delay--;
      continue;
    }
    const f = p.owner,
      o = f.player ? b.enemy : b.player,
      k = p.kind;
    moveShot(b, p, o);
    if (k === 'split' && p.t === 12) {
      for (const vy of [-1.65, 0, 1.65]) b.projectile(f, { ...p, kind: 'ray', vy, damage: 8, r: 11 });
      p.life = 0;
      continue;
    }
    if ((p.copy && p.t < p.copy.pre) || p.touched || (k === 'hook' && p.t < 24)) continue;
    const target = hurts(o).find((a) => (a.x - p.x) ** 2 + (a.y - p.y) ** 2 < (p.r + a.r) ** 2);
    const trap = ['seed', 'seal', 'mound', 'sand'].includes(k);
    if ((!p.life || target) && (trap || k === 'flare')) {
      const [name, r, life, delay, damage] = {
        seed: ['roots', 68, 51, 12, 7],
        seal: ['flash', 83, 10, 35, 25],
        mound: ['wall', 21, 105, 7],
        sand: ['sand', 80, 93, 1],
        flare: ['flash', 61, 14, 9, 22],
      }[k];
      field(b, f, name, p.x, r, life, delay, damage);
      p.life = 0;
      continue;
    }
    if (!target) continue;
    if (o.mirror > 0 && !p.reflected) {
      reflect(p, o);
      o.mirror = 0;
      b.popup('ОТРАЖЕНИЕ', o);
      continue;
    }
    const landed = b.hit(f, o, { ...p, id: k, magic: true, shove: k === 'horn' ? 2.5 : 1 }, target, {
      wave: p.low,
      pulse: k === 'roar' || k === 'beam',
    });
    if (landed) {
      if (k === 'thread') o.root = 34;
      if (k === 'ice') o.slow = 72;
      if (k === 'drain') o.energy = Math.max(0, o.energy - 30);
      if (k === 'storm') o.vy = 8;
    }
    if (k === 'disc') p.touched = true;
    else p.life = 0;
  }
  b.projectiles = b.projectiles.filter(
    (p) => p.life > 0 && (p.kind === 'disc' || (p.x > b.left - 55 && p.x < b.right + 55))
  );
}
export function hazard(b, f, kind, x, delay, damage) {
  field(b, f, kind, x, kind === 'fault' ? 71 : 58, 20, delay, damage);
}
