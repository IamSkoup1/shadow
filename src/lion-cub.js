// Shapes use local joint coordinates. Cache vector contours across frames.
const curves = new Map();
function path(c, d, fill, edge, width = 0.65) {
  let p = curves.get(d);
  if (!p) {
    p = new Path2D(d);
    curves.set(d, p);
  }
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = width;
    c.stroke(p);
  }
  return p;
}
function oval(c, x, y, w, h, color, a = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, a, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}
// The silhouette is always black, even in portraits and spirit echoes.
export const ink = '#000000';

// One profile, mirrored with the rest of the skeleton when facing left.
export function cubHead(c, f, r) {
  const active = !!f.action || f.guard;
  const blink = f.age % 216 > 209 || f.result === 'defeat';
  const tilt = (r.id === 'cast' ? -0.32 : r.id === 'hit' ? 0.16 : r.id === 'victory' ? -0.14 : 0) * r.peak;
  c.save();
  c.translate(r.head.x, r.head.y);
  c.rotate(tilt);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  // Skull, brow, bridge of the nose and upper lip.
  path(
    c,
    'M -20 4 C -23 -11 -14 -21 -1 -21 Q 13 -22 17 -10 L 18 -6 Q 18 -4 24 -2 L 29 -1 Q 32 0 29 4 L 28 8 Q 26 12 19 12 L 5 13 Q -17 18 -20 4',
    ink
  );
  c.save();
  c.translate(-15, -11);
  c.rotate(-0.26 + Math.sin(f.age * 0.12) * 0.07 - 0.15 * r.jaw);
  path(c, 'M 7 -1 C 6 -13 -6 -14 -10 -6 C -15 6 -3 14 7 7 Z', ink);
  c.restore();
  // The forelock flexes at the forehead. No mane on the cheeks or neck.
  c.save();
  c.translate(9, -13);
  c.transform(1, 0, (f.tailLag || 0) * 0.014 + Math.sin(f.age * 0.1) * 0.046, 1, 0, 0);
  path(
    c,
    'M 4 -1 Q -4 -12 -22 -3 Q -21 -8 -17 -10 L -27 -12 Q -17 -12 -12 -16 Q -9 -18 -4 -16 L -9 -21 Q 1 -21 5 -10 Q 8 -12 12 -9 Q 7 -8 4 -1',
    ink,
    ink,
    0.55
  );
  c.restore();
  c.save();
  c.translate(4, 9);
  c.rotate(r.jaw * 0.53);
  path(c, 'M -6 0 Q 1 11 13 11 Q 20 11 22 3 L 22 1 Q 10 3 -6 -3 Z', ink);
  c.restore();
  if (!blink) {
    c.translate(9, -5);
    const eyelid = path(
      c,
      active ? 'M -7 -3 Q 0 -4 6 0 Q 5 5 -2 3 Q -5 2 -7 -3' : 'M -7 0 Q -1 -7 5 -3 Q 7 0 6 3 Q -2 6 -7 0',
      '#ffe6a1'
    );
    c.clip(eyelid);
    oval(c, 2, 0.3, 3.65, 4.1, '#e69939');
    oval(c, 2.8, 0.4, 1.95, 3.25, ink);
    oval(c, 3.55, -1, 0.86, 1.04, '#fffdef');
  }
  c.restore();
}
export function cubTail(c, f, r) {
  const end = r.tail.at(-1);
  c.save();
  c.translate(end.x, end.y);
  c.rotate(Math.sin(f.age * 0.07) * 0.14);
  path(c, 'M 3 2 C -5 5 -14 1 -14 -9 L -12 -7 Q -14 -14 -11 -19 C -10 -10 4 -11 3 2', ink, ink, 0.65);

  c.restore();
}
export function cubChest(c, r) {
  const a = r.chest,
    b = r.head;
  c.save();
  c.beginPath();
  c.moveTo(a.x - 12, a.y + 12);
  c.quadraticCurveTo(a.x + 5, a.y + 29, a.x + 19, a.y + 11);
  c.lineTo(b.x + 8, b.y + 12);
  c.quadraticCurveTo(a.x + 2, a.y - 18, a.x - 12, a.y + 12);
  c.fillStyle = ink;
  c.fill();
  c.restore();
}
