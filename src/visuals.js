import { paintFighter, pose } from './rig.js';
const tau = 2 * Math.PI;
function ellipse(c, x, y, w, h, fill = false, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, tau);
  fill ? c.fill() : c.stroke();
}
function stroke(c, ...points) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.stroke();
}
function star(c, r, n) {
  c.beginPath();
  for (let j = 0; j < n * 2; j++) {
    const d = j % 2 ? r * 0.38 : r,
      a = (j * Math.PI) / n;
    c.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  c.closePath();
  c.fill();
}
export function missile(c, p, b) {
  if (p.delay > 0) return true;
  if (p.kind === 'echo') {
    const f = { ...p.owner, y: 0, dir: p.dir, aura: 20, age: p.t, travel: p.t * 5, vx: 5 };
    if (p.copy) f.action = { ...p.copy, t: p.t, total: p.copy.pre + p.copy.active + p.copy.rec };
    else f.action = null;
    f.pose = pose(f);
    paintFighter(c, f, p.x, b.ground, 1.03, { alpha: 0.46, color: true });
    return true;
  }
  const r = p.r,
    t = p.t;
  c.save();
  c.translate(p.x, b.ground - p.y);
  c.scale(p.dir, 1);
  c.lineWidth = 2;
  c.strokeStyle = c.fillStyle = p.color;
  switch (p.kind) {
    case 'beam':
    case 'ray':
      stroke(c, -r * 6, 0, r, 0);
      stroke(c, -r * 3, 4, r, 0, -r * 3, -4);
      break;
    case 'disc':
    case 'rings':
    case 'drain':
      for (let i = 0; i < 3; i++)
        ellipse(
          c,
          -3 * i,
          0,
          r * (0.55 + i * 0.23),
          r * 0.74,
          false,
          p.kind === 'rings' ? 1.25 : t * 0.18 + i * 0.5
        );
      break;
    case 'storm':
      for (let i = 0; i < 8; i++)
        ellipse(
          c,
          Math.sin(t * 0.25 + i * 0.4) * 7,
          r * 0.84 - i * r * 0.25,
          r * (0.25 + i * 0.09),
          5,
          false,
          -0.14
        );
      break;
    case 'core':
    case 'ember':
    case 'fire':
    case 'flare':
      for (let i = 0; i < 6; i++) {
        c.globalAlpha = 0.92 - i * 0.13;
        ellipse(c, -i * 6, Math.sin(t * 0.3 + i) * r * 0.29, r * 0.8 - i, Math.max(2, r * 0.7 - i), true);
      }
      c.fillStyle = '#ffdd90';
      star(c, r * 0.65, 6);
      break;
    case 'star':
    case 'ice':
    case 'split':
    case 'seal':
      c.rotate(t * 0.14);
      star(c, r + 2, p.kind === 'ice' ? 6 : p.kind === 'star' ? 5 : p.kind === 'seal' ? 4 : 3);
      if (p.kind === 'seal' || p.kind === 'star') ellipse(c, 0, 0, r + 4, r + 4);
      break;
    case 'seed':
    case 'sand':
    case 'mound':
      for (let i = 0; i < 9; i++)
        ellipse(c, Math.sin(i * 7 + t * 0.13) * r, Math.cos(i * 4 + t * 0.11) * r * 0.65, (i % 3) + 2, 3, true);
      break;
    case 'feather':
    case 'hook':
      c.rotate(Math.sin(t * 0.2) * 0.51);
      stroke(c, -18, 0, 19, 0);
      for (let x = -9; x < 16; x += 4) stroke(c, x - 7, -7, x, 0, x - 6, 7);
      break;
    case 'thread':
      stroke(c, (p.owner.x - p.x) * p.dir, 0, -30, 7, -16, -5, 0, 0);
      star(c, 8, 4);
      break;
    case 'skip':
    case 'arc':
      ellipse(c, 0, 0, 11, 10, true);
      ellipse(c, 0, 0, r * 1.6, 5, false, t * 0.13);
      break;
    case 'wisp':
      for (let j = 0; j < 5; j++) ellipse(c, -j * 8, Math.sin(t * 0.2 + j) * 4, 8 - j, 7 - j, true);
      break;
    case 'dart':
    case 'blade':
    case 'horn':
    case 'shard':
    case 'twins':
    case 'slash':
      c.rotate(-Math.atan2(p.vy, p.v));
      c.beginPath();
      c.moveTo(-r, 0);
      c.lineTo(-r * 0.25, -r * 0.52);
      c.lineTo(r * 1.6, 0);
      c.lineTo(-r * 0.5, r * 0.35);
      c.fill();
      if (p.kind === 'horn' || p.kind === 'blade') stroke(c, -r * 2, -r * 0.7, r, 0, -r * 2, r * 0.7);
      if (p.kind === 'shard') stroke(c, -24, -9, -34, 0, -24, 9);
      break;
    default:
      c.restore();
      return false;
  }
  c.restore();
  return true;
}
export function zones(c, b) {
  if (b.player.eclipse || b.enemy.eclipse) {
    c.fillStyle = '#160e405c';
    c.fillRect(-800, -500, 2800, 1800);
  }
  for (const z of b.fields) {
    c.save();
    c.translate(z.x, b.ground);
    c.lineWidth = 2;
    const r = z.r,
      t = z.t;
    c.fillStyle = c.strokeStyle = z.delay ? '#ffce77' : z.color || '#ff8766';
    c.globalAlpha = z.delay ? 0.77 : 0.6;
    ellipse(c, 0, 0, r, 10);
    if (z.delay) {
      ellipse(c, 0, 0, (r * z.delay) / tau / (1 + z.delay * 0.16), 7);
      for (const x of [-r, r]) stroke(c, x, -4, x, -18);
    } else
      switch (z.kind) {
        case 'flash':
          stroke(c, 5, -366, -19, -224, 6, -235, -7, -113, 24, -137, 0, 0);
          c.globalAlpha = 0.25;
          c.fillRect(-r, -280, r * 2, 280);
          break;
        case 'roots':
        case 'fault':
        case 'coal':
        case 'wall':
          for (let i = -3; i <= 3; i++) {
            const x = i * r * 0.29,
              h = z.kind === 'wall' ? 77 : z.kind === 'coal' ? 17 : z.kind === 'fault' ? 55 : 36;
            c.beginPath();
            c.moveTo(x - 9, 0);
            c.lineTo(x + Math.sin(i + t * 0.09) * 6, -h * (0.82 + Math.sin(i * 2) * 0.17));
            c.lineTo(x + 10, 0);
            c.fill();
          }
          break;
        case 'tree':
          stroke(c, -55, 0, -49, -92, -12, -133, 56, -144);
          stroke(c, -49, -92, -88, -135);
          ellipse(c, 0, -144, r, 23, true);
          break;
        case 'well':
        case 'time':
          for (let i = 1; i < 6; i++)
            ellipse(c, 0, -32, r * i * 0.19, 22 + i * 3, false, Math.sin(i + t * 0.07) * 0.16);
          if (z.kind === 'time') stroke(c, 0, -100, 0, -46, 41, -28);
          break;
        case 'heart':
          paintFighter(c, z.owner, 0, 0, 2.36, { alpha: 0.64, color: true });
          break;
        case 'gust':
        case 'sand':
          for (let i = 0; i < 19; i++)
            ellipse(c, Math.sin(i * 23 + t * 0.1) * r, -12 - i * 3, 7 + i * 0.4, 2, true);
          break;
      }
    c.restore();
  }
}
export function atmosphere(c, b) {
  const { enemy: e, player: a, ground: y, age: t } = b;
  c.save();
  if (b.wind) {
    c.strokeStyle = '#ffdfa166';
    c.lineWidth = 1.7;
    c.beginPath();
    for (let i = 0; i < 25; i++) {
      const x = (i * 237 + e.dir * t * 13 + 120000) % 1320;
      c.moveTo(x, 196 + i * 11);
      c.lineTo(x + 72, 187 + i * 11);
    }
    c.stroke();
  }
  if (b.water || b.cfg.arena.act === 2 || e.id === 'beshte') {
    c.fillStyle = '#5baec742';
    c.fillRect(-200, y - b.water, 1600, 103 + b.water);
    c.strokeStyle = '#bde9e694';
    c.lineWidth = 1.4;
    for (const f of [a, e])
      if (f.y < 3)
        for (let i = 0; i < 3; i++)
          ellipse(c, f.x - i * f.vx * 4, y + 5 - b.water, 23 + i * 18 + (t % 19), 3 + i * 2);
  }
  if (e.clone && e.id === 'reirei') {
    c.strokeStyle = '#38351a';
    c.lineWidth = 3;
    for (let i = -30; i < 30; i++)
      stroke(c, e.x + i * 4, y, e.x + i * 4 + Math.sin(i + t * 0.04) * 12, y - 41 - Math.sin(i * 51) * 21);
  }
  for (const f of [a, e]) {
    c.strokeStyle = f.mirror ? '#ece0fe' : f.healing ? '#ffe397' : '#f7c485';
    if (f.mirror || f.healing || (f.action?.magic && f.action.t < f.action.pre)) {
      const h = y - f.y - 50;
      c.globalAlpha = 0.71;
      ellipse(c, f.x, h, 80, 54, false, Math.sin(t * 0.09) * 0.3);
      for (let i = 0; i < 6; i++)
        ellipse(c, f.x + Math.sin(i * 1.05 + t * 0.08) * 81, h + Math.cos(i * 1.05 + t * 0.08) * 54, 4, 4);
      c.globalAlpha = 1;
    }
  }
  c.restore();
}
