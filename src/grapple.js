import { pose } from './rig.js';
import { moves } from './moves.js';
import { tuning } from './balance.js';
const clamp = (x, b) => Math.max(b.left, Math.min(b.right, x));
export function beginThrow(b, a, o, m) {
  if (o.y > 16 || o.action?.dodge || o.action?.armor || o.safe > 0) return;
  b.grapple = { a, o, m, t: 0, start: a.x, from: o.x, dir: a.dir };
  a.action = o.action = null;
  a.stun = o.stun = 0;
  a.vx = o.vx = a.vy = o.vy = 0;
  if (o.player) b.popup('УКЛОНЕНИЕ • КОНТРБРОСОК', o);
  b.signal('swing');
}
export function throwFrame(b) {
  let g = b.grapple;
  const t = ++g.t;
  if (t >= 3 && t <= 12 && g.m.id !== 'reverse' && g.o.energy >= 9) {
    const tech = g.o.player
      ? b.queue.find((k) => k.k === 'dodge' && b.age - k.age <= t)
      : t === tuning(b.cfg).reaction && b.random() < tuning(b.cfg).defend * 0.56;
    if (tech) {
      g.o.energy -= 9;
      b.clearInput();
      b.popup('КОНТРБРОСОК', g.o);
      b.grapple = { a: g.o, o: g.a, m: moves.reverse, t: 0, start: g.o.x, from: g.a.x, dir: -g.dir };
      return;
    }
  }
  const { a, o, m, start, from, dir } = g;
  a.age++;
  o.age++;
  const u = Math.max(0, Math.min(1, (t - 12) / 32)),
    s = u * u * (3 - 2 * u),
    lift = Math.sin(u * Math.PI);
  const side = m.grab === 1 || m.grab === -2 ? -dir : dir;
  const target = clamp(start + side * (m.arcane ? 242 : 151), b);
  a.x = clamp(start + dir * (Math.min(1, t / 12) * 12 - 32 * lift), b);
  o.x = from + (target - from) * s;
  o.y = lift * (m.arcane ? 166 : 101);
  a.y *= 0.8;
  a.grip = lift;
  o.tumble = lift * side * (m.arcane ? 1.7 : 1.25);
  a.pose = pose(a);
  o.pose = pose(o);
  if (t >= 44) {
    a.grip = o.tumble = 0;
    o.y = 0;
    b.grapple = null;
    a.land = 8;
    b.hit(a, o, { ...m, heavy: true, magic: m.arcane }, null);
    o.vx = side * 6;
    o.fall = 23;
    b.dust(o.x, 16, '#edbc82');
    b.slow = 10;
  }
}
