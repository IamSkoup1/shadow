import { cubHead, cubChest, cubTail, ink } from './lion-cub.js';
// Stride distance, stance fraction, foot offsets, spine flex and shoulder pitch.
const gaits = {
  cheetah: [91, 0.51, [0, 0.47, 0.23, 0.71], 9, 0],
  lion: [81, 0.64, [0, 0.5, 0.31, 0.81], 5, -3],
  spirit: [90, 0.56, [0.05, 0.54, 0.27, 0.77], 6, -5],
  hyena: [70, 0.61, [0, 0.52, 0.17, 0.66], 6, -6],
  jackal: [66, 0.54, [0, 0.5, 0.41, 0.91], 7, 0],
  badger: [42, 0.69, [0, 0.5, 0.28, 0.78], 3, 1],
  hippo: [51, 0.78, [0, 0.48, 0.24, 0.72], 2, 1],
  croc: [44, 0.68, [0, 0.5, 0.5, 0], 3, 1],
  bird: [56, 0.58, [0, 0.5, 0, 0.5], 2, 0],
  lizard: [36, 0.54, [0, 0.5, 0.5, 0], 4, 0],
};
const species = {
  cheetah: [1, 1, 45, 53, 59, 17, '#bea45e', '#a3c77e'],
  hyena: [1.04, 1.02, 48, 58, 47, 21, '#927453', '#d6a66c'],
  jackal: [0.93, 0.94, 43, 54, 45, 16, '#a97845', '#e5b77f'],
  lion: [1.08, 1.1, 43, 49, 53, 22, '#000000', '#e69939'],
  spirit: [1.37, 1.24, 55, 67, 53, 26, '#b1502c', '#ffb150'],
  badger: [0.84, 0.68, 44, 51, 38, 21, '#8f8881', '#dbcdad'],
  hippo: [1.29, 1.16, 54, 64, 47, 35, '#7b686f', '#dcb4ba'],
  croc: [1.26, 0.77, 54, 67, 29, 16, '#697f52', '#afcf76'],
  gecko: [0.77, 0.71, 37, 49, 30, 11, '#6b8953', '#d3e49b'],
  skink: [0.88, 0.63, 42, 50, 27, 12, '#52655b', '#d6b752'],
  monitor: [1.1, 0.76, 49, 59, 31, 15, '#7d764b', '#e9c56b'],
  cobra: [0.95, 1.02, 46, 39, 49, 14, '#8d6b43', '#f3d475'],
  egret: [0.83, 1.11, 30, 49, 60, 15, '#c5bda6', '#e4c478'],
  vulture: [1.05, 1.03, 33, 56, 53, 18, '#665355', '#e8a45d'],
};
export function profile(c) {
  const [sx, sy, back, front, h, thick, fur, eye] = species[c.species];
  const v = c.ix < 0 ? 0 : Math.sin(c.ix * 2.17);
  const reptile = ['gecko', 'skink', 'croc', 'monitor'].includes(c.species);
  const bird = ['egret', 'vulture'].includes(c.species);
  const snake = c.species === 'cobra';
  return {
    gait: gaits[c.species] || gaits[bird ? 'bird' : 'lizard'],
    sx: sx * (1 + v * 0.085),
    sy: sy * (1 - v * 0.075),
    back,
    front,
    h,
    thick,
    fur,
    eye,
    reptile,
    bird,
    snake,
    mass:
      c.species === 'hippo'
        ? 1.8
        : c.species === 'croc' || c.species === 'spirit'
          ? 1.5
          : c.ai === 'heavy'
            ? 1.22
            : 0.88 + sx * 0.2,
  };
}

export const motion = {
  jab: [9, 8, 0, 1, 13, 6],
  rake: [13, 14, -9, 1, 24, 12],
  lunge: [32, 16, -3, 1, 43, 10],
  lowSwipe: [14, 20, 24, 1, 28, -8],
  rising: [19, -6, -15, 1, 32, 24],
  backClaw: [-6, 5, -10, 1, 28, 5],
  double: [18, 12, -4, 1, 37, 12],
  maul: [24, 17, -14, 1, 29, 18],
  sweep: [25, 25, 21, 1, 36, -10],
  pounce: [35, -6, -9, 1, 52, 24],
  spin: [7, -7, 9, 2, 46, 7],
  retreat: [-22, -8, -5, 1, 31, 17],
  dive: [29, 25, 12, 1, 39, -5],
  airRake: [16, 11, -19, 1, 30, 16],
  airTurn: [6, -10, 2, 2, 40, 15],
  riposte: [30, 11, -13, 1, 46, 13],
  bite: [25, 24, 12, 0, 0, 0],
  lowBite: [31, 25, 27, 0, 0, 0],
  tail: [-7, -12, 11, 2, 34, -5],
  charge: [36, 11, 7, 0, 0, 0],
  slam: [20, 14, 10, 0, 0, 0],
  peck: [25, 27, 3, 0, 0, 0],
  lowPeck: [28, 24, 29, 0, 0, 0],
  swoop: [30, 21, 1, 0, 0, 0],
  coil: [21, 33, -5, 0, 0, 0],
  feint: [-16, -18, -13, 1, 6, 9],
  roll: [15, -14, 27, 2, 0, 0],
  ranged: [-6, -18, -10, 0, 0, 0],
  spell: [-8, -16, -19, 1, 9, 15],
  cast: [10, -7, -17, 1, 1, 23],
  dodge: [-10, -7, 13, 2, 6, -8],
  sprint: [30, 15, -6, 0, 0, 0],
  brake: [-12, -10, -5, 1, 12, 6],
  turn: [-9, -7, 6, 0, 0, 0],
  hit: [-18, -14, -6, 0, 0, 0],
  stagger: [-25, -17, 9, 1, -10, 15],
  fall: [-7, -25, 33, 0, 0, 0],
  recover: [-7, -8, 18, 1, 5, 7],
  victory: [2, -7, -18, 1, 7, 14],
  defeat: [-15, -18, 27, 0, 0, 0],
  fatigue: [0, -3, 10, 0, 0, 0],
  land: [4, 2, 15, 0, 0, 0],
  guard: [-8, -10, 8, 0, 0, 0],
  crouch: [0, 3, 25, 0, 0, 0],
  jump: [9, -7, -13, 1, 11, 12],
  walk: [4, 4, 0, 0, 0, 0],
  run: [15, 10, -4, 0, 0, 0],
  battle: [-1, 3, 5, 0, 0, 0],
  idle: [0, 0, 0, 0, 0, 0],
};
const TAU = Math.PI * 2;
const circle = (x, y, r, tag) => ({ x, y, r, tag });
// Gather the feet and curl the tail before rotating. The pivot stays close
// to the ground, with a single eased revolution between takeoff and landing.
function rollPose(p, action, phase, hip, chest, head, legs, tail) {
  const smooth = (t) => t * t * (3 - 2 * t);
  const flight = action.flight;
  if (flight) phase = Math.min(1, action.t / flight);
  // A late input or a fast dive leaves too little air time for a full somersault.
  const short = flight && flight < 21;
  const tuck = short
    ? Math.sin(Math.PI * phase) ** 2 * Math.min(0.45, flight * 0.027)
    : smooth(Math.min(1, Math.min(phase, 1 - phase) / (flight ? 0.27 : 0.22)));
  const t = Math.max(0, Math.min(1, flight ? (phase - 0.08) / 0.84 : (phase - 0.12) / 0.76));
  const angle = short
    ? tuck * (action.dive ? 0.8 : action.turns * 0.65)
    : action.turns * TAU * (t - Math.sin(TAU * t) * (flight ? 0.074 : 0.105));
  const pivot = p.thick + 22;
  const gather = (joint, x, y) => {
    joint.x += (x - joint.x) * tuck;
    joint.y += (y - joint.y) * tuck;
  };
  gather(hip, -15, -pivot - 4);
  gather(chest, 12, -pivot - 9);
  gather(head, 16, -pivot + 6);
  for (let i = 0; i < legs.length; i++) {
    const leg = legs[i];
    const dir = i < 2 ? -1 : 1;
    const side = i % 2 ? 3 : -3;
    Object.assign(leg.root, i < 2 ? hip : chest);
    gather(leg.knee, dir * 18 + side, -pivot + 9);
    gather(leg.ankle, dir * 14 + side, -pivot + 20);
    gather(leg.foot, dir * 6 + side, -pivot + 23);
  }
  for (let i = 1; i < tail.length; i++) {
    const a = (i * 3) / (tail.length - 1);
    const radius = Math.min(19, (p.back + 6) * 0.4);
    gather(tail[i], -15 - radius * Math.sin(a), -pivot - 4 + radius * (1 - Math.cos(a)));
  }
  // Lower onto the curved back between the two shoulder contacts.
  const settle =
    flight || action.id === 'vault' ? 0 : tuck * (Math.cos(angle) < 0 ? 10 : 3) * Math.cos(angle) ** 4;
  return { angle, pivot, settle };
}

export function pose(f) {
  const p = f.rig;
  const airborne = f.y > 2;
  const action = f.action;
  let id =
    action?.id ||
    f.result ||
    (f.stun
      ? f.stun > 19
        ? 'stagger'
        : 'hit'
      : f.land
        ? 'land'
        : f.turn
          ? 'turn'
          : f.duck
            ? 'crouch'
            : airborne
              ? 'jump'
              : Math.abs(f.vx) > 5
                ? 'sprint'
                : Math.abs(f.vx) > 3.3
                  ? 'run'
                  : Math.abs(f.vx) > 1
                    ? 'walk'
                    : Math.abs(f.vx) > 0.2
                      ? 'brake'
                      : f.hp < f.maxHp * 0.18
                        ? 'fatigue'
                        : f.guard
                          ? 'battle'
                          : 'idle');
  if (f.fall && !action && !f.result) id = f.fall > 9 ? 'fall' : 'recover';
  const endPose =
    f.result === 'victory'
      ? [
          [2, -8, -20, 1, 11, 17],
          [15, 18, -13, 2, 24, 12],
          [-3, 12, 4, 1, 22, -6],
        ]
      : [
          [-16, -13, 25, 0, 0, 0],
          [9, 14, 32, 0, 0, 0],
          [-2, -16, 18, 0, 0, 0],
        ];
  const rolling = action?.turns && (action.dodge || action.flight);
  const canCurl = rolling && !p.snake && !p.reptile && !p.bird && p.mass < 1.4;
  const data =
    rolling && action.dodge
      ? canCurl
        ? motion.idle
        : motion.dodge
      : f.result
        ? endPose[f.finish] || motion[id]
        : action?.pose || motion[id] || motion.idle;
  const phase = action ? Math.min(1, action.t / Math.max(1, action.total)) : 0;
  const ramp = action ? Math.min(1, action.t / Math.max(1, action.pre)) : 0;
  const release = action ? Math.max(0, (action.t - action.pre - action.active) / Math.max(1, action.rec)) : 0;
  const pulse =
    action?.hits > 1 && ramp === 1 && !release
      ? 1 - 0.43 * Math.sin(((action.t - action.pre) * Math.PI * action.hits) / action.active) ** 2
      : 1;
  const peak = action
    ? ramp * ramp * (3 - 2 * ramp) * (1 - release * release * (3 - 2 * release)) * pulse
    : f.result
      ? Math.min(1, (f.resultAge || 0) / 32)
      : id === 'land'
        ? f.land / 8
        : id === 'recover'
          ? f.fall / 9
          : id === 'fall'
            ? Math.min(1, (22 - f.fall) / 5)
            : 1;
  const [cycle, support, steps, flex, pitch] = p.gait;
  const walking = Math.abs(f.vx) > 1 && !airborne && !action;
  const gait = walking ? f.travel / cycle : 0;
  const breath = Math.sin(f.age * 0.092 + f.offset) * 1.7;
  const stretch =
    (walking ? Math.sin(gait * TAU) * (p.reptile ? 3 : Math.min(flex, Math.abs(f.vx) * 1.6)) : 0) +
    data[0] * peak * 0.48;
  const drop = data[2] * peak + (f.grip || 0) * 17 + (walking ? Math.cos(gait * TAU * 2) * flex * 0.38 : 0);
  const hip = { x: -p.back + 1 - stretch, y: -p.h + 6 + drop + breath - pitch * 0.42 };
  const chest = {
    x: p.front - 17 + stretch,
    y: -p.h - 4 + drop + breath + pitch + Math.sin(gait * TAU) * flex * 0.28,
  };
  const head = {
    x: chest.x + 23 + data[1] * peak,
    y: chest.y - (p.bird ? 30 : p.reptile ? 3 : 15) + Math.sin(f.age * 0.079) * 2 - data[5] * peak * 0.26,
  };
  if (f.result === 'victory') {
    head.y -= peak * (7 + Math.sin(f.age * 0.12) * 4);
    chest.y -= peak * 5;
  }
  if (p.snake) {
    head.x = 21 + data[1] * peak;
    head.y = -p.h - 27 + drop;
    hip.x = -35;
    hip.y = -9;
  }
  if (p.bird) {
    hip.y += 4;
    chest.y += 4;
    head.x -= 4;
  }
  if (f.c.species === 'cheetah') {
    hip.y -= 5;
    head.x += 4;
    head.y -= 3;
  }
  if (f.id === 'kion') {
    head.y -= 7;
    head.x -= 3;
    hip.y -= 5;
  }
  if (f.c.species === 'hippo') {
    head.y += 9;
    head.x += 5;
  }
  if (f.c.species === 'badger') head.y += 6;
  if (f.id === 'scar' && f.phase === 2) head.y -= 18;
  const fls = [];
  const lift = action?.flight ? Math.min(1, f.y / 18) : Number(airborne);
  for (let i = 0; i < 4; i++) {
    const hind = i < 2;
    const root = hind ? hip : chest;
    const q = (gait + steps[i]) % 1;
    const swing = Math.max(0, (q - support) / (1 - support));
    const cycleX = q < support ? support * 0.5 - q : support * (swing * swing * (3 - 2 * swing) - 0.5);
    const footBase =
      (hind ? -p.back - 3 : p.front - 14) + (i % 2 ? 9 : -6) + (hind && f.c.species === 'cheetah' ? -8 : 0);
    const footX =
      footBase +
      (walking
        ? ((cycleX * cycle) / p.sx) * Math.sign(f.vx) * f.dir
        : root.x - (hind ? -p.back + 1 : p.front - 17));
    const step = walking ? Math.sin(swing * Math.PI) * (p.reptile ? 7 : Math.min(23, 7 + Math.abs(f.vx) * 3)) : 0;
    const raised = data[3] && i >= 2 && (i === 2 || data[3] === 2);
    // The far foreleg takes the weight on landing while the near paw strikes.
    const extension = raised ? peak * (action?.flight && i === 3 ? lift : 1) : 0;
    const foot = {
      x: footX + data[4] * extension + lift * (hind ? -10 : 10),
      y: -lift * (i % 2 === 0 ? 16 : 23) - step - (20 + data[5]) * extension,
    };
    const knee = { x: root.x * 0.45 + foot.x * 0.55 + (hind ? 10 : -4), y: root.y * 0.47 + foot.y * 0.53 };
    if (p.reptile) {
      knee.x += hind ? -19 : 14;
      knee.y -= 6;
    }
    if (f.c.species === 'hippo') {
      knee.x = (root.x + foot.x) / 2 + (hind ? 3 : -2);
      knee.y -= 3;
    }
    if (f.c.species === 'badger') knee.y -= 4;
    if (f.id === 'kion') {
      if (hind) {
        knee.x -= 5;
        foot.x -= 3;
      } else {
        knee.x -= 1;
        foot.x += 4;
      }
    }
    if (p.bird) {
      knee.x -= 10;
      foot.x += 24;
    }
    const ankle = {
      x: foot.x - (hind ? 9 : 4) + (raised ? 3 : 0),
      y: foot.y - Math.min(12, Math.max(3, (foot.y - knee.y) * 0.56)),
    };
    fls.push({ root: { ...root }, knee, ankle, foot });
  }
  const tailLength = p.reptile
    ? 78
    : p.bird
      ? 27
      : p.snake
        ? 69
        : f.c.species === 'hippo'
          ? 18
          : f.c.species === 'badger'
            ? 22
            : f.c.species === 'hyena'
              ? 29
              : f.c.species === 'jackal'
                ? 49
                : 75;
  const tail = [hip];
  if (p.snake)
    for (let i = 1; i <= 8; i++) tail.push({ x: hip.x - i * 8, y: -7 - 3 * Math.sin(i * 0.65 + f.age * 0.06) });
  else if (p.bird)
    for (let i = 1; i <= 8; i++) tail.push({ x: hip.x - i * 4, y: hip.y - i * (1.8 + Math.sin(f.age * 0.09)) });
  else
    for (let i = 1; i <= 8; i++) {
      const u = i / 8;
      tail.push({
        x: hip.x - u * tailLength + Math.sin(f.age * 0.065 + i) * u * (walking ? 8 : 5),
        y:
          hip.y +
          (p.reptile || p.snake ? 24 : -5) * u +
          Math.sin(f.age * 0.095 - i * 0.49) * u * (walking ? 13 : 9) +
          drop * u * 0.4 -
          (f.tailLag || 0) * u * u * 1.6 -
          16 * Math.sin(u * Math.PI) * (p.reptile ? -0.4 : 0.63),
      });
    }
  if (f.id === 'kion') {
    for (let i = 1; i <= 8; i++) {
      const u = i / 8;
      tail[i].x = hip.x - 63 * u;
      tail[i].y = hip.y + 25 * Math.sin(u * 2.56) + u * (8 * Math.sin(f.age * 0.081 - 1) - (f.tailLag || 0) * 1.6);
    }
  }
  // The forward swipe keeps its reach even when the fighter tucks into a ball.
  const swipe = action?.flight ? localStrike(p, { chest, head, fls, tail }, action, false) : null;
  if (action?.flight && f.land) {
    const land = Math.sin((Math.PI * f.land) / 8) * 8;
    chest.y += land;
    head.y += land;
    fls[2].root.y += land;
    fls[3].root.y += land;
  }
  const roll = canCurl ? rollPose(p, action, phase, hip, chest, head, fls, tail) : null;
  const circles = [
    circle(hip.x, hip.y, p.thick * 0.84, 'body'),
    circle((hip.x + chest.x) / 2, (hip.y + chest.y) / 2 + 3, p.thick, 'body'),
    circle(chest.x, chest.y, p.thick * 0.94, 'body'),
    circle(head.x, head.y, p.bird ? 11 : f.id === 'kion' ? 22 : p.thick * 0.73 + 5, 'head'),
  ];
  if (p.snake) {
    circles[0] = circle(-20, -15, 18, 'body');
    circles[1] = circle(22, -15, 13, 'body');
    circles[2] = circle(head.x - 9, head.y + 24, 16, 'body');
  }
  if (!p.bird && !p.snake) circles.push(circle(fls[2].knee.x, fls[2].knee.y, 9, 'leg'));
  if (roll) {
    const { angle, pivot } = roll;
    const cos = Math.cos(angle),
      sin = Math.sin(angle);
    for (const c of circles) {
      const { x, y } = c;
      c.x = x * cos - (y + pivot) * sin;
      c.y = x * sin + (y + pivot) * cos - pivot + roll.settle;
    }
  }
  return {
    swipe,
    roll,
    p,
    id,
    peak,
    phase,
    chest,
    hip,
    head,
    fls,
    tail,
    circles,
    wing: p.bird
      ? Math.sin(f.age * (airborne ? 0.27 : 0.1) + f.offset) * (0.2 + (airborne ? 0.72 : 0)) + peak * 0.35
      : 0,
  };
}
export function world(f, b) {
  return {
    x: f.x + f.dir * b.x * f.rig.sx,
    y: f.y - b.y * f.rig.sy,
    r: b.r * Math.sqrt(f.rig.sx * f.rig.sy),
    tag: b.tag,
  };
}
export const hurts = (f) => (f.pose || pose(f)).circles.map((b) => world(f, b));
export function strike(f, move, near = false) {
  const r = f.pose || pose(f);
  return world(f, !near && r.swipe && move.id === r.id ? r.swipe : localStrike(f.rig, r, move, near));
}
function localStrike(p, r, move, near) {
  const root = move.part === 'tail' ? r.tail[3] : move.part === 'head' ? r.head : r.fls[2].foot;
  const direction = move.back ? -1 : 1;
  const x = near
    ? r.chest.x + 15
    : move.part === 'tail'
      ? root.x - direction * 6
      : Math.max(root.x + 4, r.chest.x + 13) + move.reach * 0.36;
  const y = move.low
    ? p.reptile
      ? -21
      : -24
    : move.high
      ? Math.min(root.y - 10, -77)
      : (r.chest.y + root.y) * 0.5 - 4;
  return { x, y, r: near ? 24 : move.reach * 0.36 + 14 };
}
function line(ctx, points, width, color) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.stroke();
}
function shape(ctx, fill, commands) {
  ctx.beginPath();
  for (const [m, ...args] of commands) {
    ctx[m](...args);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
const M = (...a) => ['moveTo', ...a],
  L = (...a) => ['lineTo', ...a],
  Q = (...a) => ['quadraticCurveTo', ...a],
  B = (...a) => ['bezierCurveTo', ...a];
function oval(ctx, x, y, rx, ry, color, angle = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
}
function limb(ctx, l, p, c) {
  const { root: r, knee: k, foot: f } = l;
  if (p.bird) {
    line(ctx, [r, k, f], 4, c);
    line(ctx, [{ x: f.x - 4, y: f.y }, f, { x: f.x + 10, y: f.y + 1 }], 2.6, c);
    return;
  }
  if (p.gait === gaits.lion) {
    const hind = r.x < 0,
      a = { x: f.x - (hind ? 4 : 1), y: l.ankle.y };
    line(ctx, [r, k], hind ? 24 : 19, c);
    line(ctx, [k, a], hind ? 16 : 15, c);
    line(ctx, [a, { x: f.x, y: f.y - 6 }], 15, c);
    oval(ctx, r.x, r.y + 5, hind ? 17 : 13, 19, c, -0.22);
    oval(ctx, f.x + 2, f.y - 5, 11, 6.6, c);

    return;
  }
  const w = p.reptile ? 5 : p.thick * (p.gait === gaits.cheetah ? 0.38 : 0.46),
    a = l.ankle;
  // Taper from thigh to the hock. Paw rotates with the final joint.
  const taper = (s, e, b, d) =>
    shape(ctx, c, [
      M(s.x - b, s.y),
      Q(s.x - b, (s.y + e.y) / 2, e.x - d, e.y),
      L(e.x + d, e.y),
      Q(s.x + b, (s.y + e.y) / 2, s.x + b, s.y),
    ]);
  taper(r, k, w * 1.29, w * 0.72);
  taper(k, a, w * 0.75, w * 0.43);
  oval(ctx, k.x, k.y, w * 0.76, w * 0.77, c);
  line(ctx, [a, f], w * 0.88, c);
  oval(ctx, r.x, r.y + 4, w * 1.21, w * 1.49, c, -0.17);
  oval(ctx, f.x + 2, f.y - 2, w * 0.93, w * 0.49, c, Math.atan2(f.y - a.y, f.x - a.x) * 0.22);
}
function catHead(ctx, f, r, c, detail) {
  const p = r.p,
    h = r.head,
    type = f.c.species;
  const hippo = type === 'hippo',
    dog = ['hyena', 'jackal'].includes(type),
    lion = type === 'spirit';
  const width = hippo ? 31 : p.reptile ? 32 : dog ? 27 : type === 'cheetah' ? 17 : 20;
  if (lion)
    shape(ctx, c, [
      M(h.x - 26, h.y + 13),
      Q(h.x - 38, h.y - 8, h.x - 29, h.y - 28),
      L(h.x - 21, h.y - 25),
      L(h.x - 21, h.y - 37),
      L(h.x - 10, h.y - 30),
      L(h.x - 1, h.y - 41),
      L(h.x + 12, h.y - 24),
      Q(h.x + 24, h.y - 17, h.x + 17, h.y + 18),
      L(h.x + 2, h.y + 39),
      L(h.x - 9, h.y + 32),
      L(h.x - 15, h.y + 40),
      L(h.x - 26, h.y + 23),
    ]);
  if (p.snake)
    shape(ctx, c, [
      M(h.x + 2, h.y - 12),
      Q(h.x - 23, h.y - 20, h.x - 34, h.y + 6),
      Q(h.x - 42, h.y + 25, h.x - 22, h.y + 46),
      Q(h.x - 8, h.y + 55, h.x + 12, h.y + 31),
      L(h.x + 17, h.y + 7),
    ]);
  if (p.reptile) {
    shape(ctx, c, [
      M(h.x - 25, h.y - 5),
      Q(h.x - 2, h.y - 22, h.x + 5, h.y - 10),
      L(h.x + width, h.y - 5),
      Q(h.x + width + 11, h.y - 1, h.x + width, h.y + 6),
      Q(h.x + width - 2, h.y + 9, h.x + width * 0.7, h.y + 10),
      Q(h.x + 22, h.y + 19, h.x - 10, h.y + 13),
    ]);
  } else {
    if (!p.snake) {
      if (type === 'jackal')
        shape(ctx, c, [
          M(h.x - 19, h.y - 7),
          Q(h.x - 24, h.y - 23, h.x - 17, h.y - 38),
          Q(h.x - 4, h.y - 25, h.x - 2, h.y - 12),
          L(h.x + 7, h.y - 30),
          L(h.x + 12, h.y - 4),
        ]);
      else {
        const flick = Math.sin(f.age * 0.135) * 1.8 - r.peak * (f.action ? 3 : 0);
        oval(
          ctx,
          h.x - 12 + flick,
          h.y - (hippo ? 13 : 15),
          hippo ? 6 : 7,
          hippo ? 7 : 7.5,
          c,
          -0.43 + flick * 0.09
        );
        oval(ctx, h.x + 1, h.y - 17 - flick * 0.35, hippo ? 5 : 6, 7, c, 0.32 - flick * 0.08);
        if (type !== 'cheetah') oval(ctx, h.x - 13 + flick, h.y - 18, 4, 5, '#89664b', -0.43);
      }
    }
    if (type === 'cheetah') {
      shape(ctx, c, [
        M(h.x - 19, h.y + 10),
        Q(h.x - 20, h.y - 11, h.x - 10, h.y - 16),
        Q(h.x + 9, h.y - 20, h.x + 14, h.y - 5),
        L(h.x + 22, h.y),
        Q(h.x + 21, h.y + 9, h.x + 14, h.y + 10),
        Q(h.x + 10, h.y + 17, h.x - 4, h.y + 13),
        L(h.x - 11, h.y + 16),
      ]);
    } else
      shape(ctx, c, [
        M(h.x - 22, h.y + 8),
        Q(h.x - 22, h.y - 12, h.x - 8, h.y - 16),
        Q(h.x + 7, h.y - 20, h.x + 12, h.y - 7),
        Q(h.x + width, h.y - 6, h.x + width + 3, h.y + 2),
        Q(h.x + width + 6, h.y + 13, h.x + width - 5, h.y + 14),
        Q(h.x + 1, h.y + 23, h.x - 15, h.y + 15),
      ]);
  }
  const ex = h.x + (hippo ? 11 : dog ? 8 : 6),
    ey = h.y - 3;
  ctx.shadowBlur = f.c.id === 'fuli' ? 7 : 2;
  ctx.shadowColor = p.eye;
  shape(ctx, p.eye, [M(ex - 5, ey), Q(ex, ey - 4, ex + 5, ey - 2), Q(ex + 1, ey + 3, ex - 3, ey + 2)]);
  ctx.shadowBlur = 0;
  if (detail) {
    oval(ctx, ex + 1, ey - 0.45, 1.15, 2, '#15110a');
  }
}
export function paintFighter(ctx, f, x, ground, scale = 1, options = {}) {
  const r = f.pose || pose(f),
    p = r.p;
  const { hip, chest, head, fls, tail } = r;
  const isGold = f.form === 'gold' || options.color;
  const spirit = f.c.id === 'scar' && f.phase >= 1;
  const cub = f.id === 'kion';
  const base = cub ? ink : isGold ? p.fur : '#120e12';
  const far = cub ? ink : isGold ? '#493128' : '#251919';
  ctx.save();
  ctx.translate(x, ground - f.y * scale);
  ctx.scale(f.dir * p.sx * scale, p.sy * scale);
  const turn = f.action?.dodge || f.action?.flight ? 0 : f.action?.turns || 0;
  if (options.alpha !== undefined) ctx.globalAlpha *= options.alpha;
  if (f.flash) ctx.globalAlpha *= 0.86;
  if (r.swipe) ctx.save();
  if (r.roll) {
    ctx.translate(0, -r.roll.pivot + r.roll.settle);
    ctx.rotate(r.roll.angle);
    ctx.translate(0, r.roll.pivot);
  }
  const angle =
    (f.tumble || 0) +
    turn * TAU * r.phase +
    (r.id === 'fall' ? 0.32 * r.peak : r.id === 'defeat' ? 0.21 * r.peak : 0);
  if (angle) {
    const tuck = turn ? Math.sin(Math.PI * r.phase) : 0;
    const pivot = p.h * 0.72;
    const rise = turn ? Math.abs(Math.sin(angle)) * (p.back * 0.72) : 0;
    ctx.translate(0, -pivot - rise);
    ctx.rotate(angle);
    ctx.scale(1 - 0.34 * tuck, 1 - 0.16 * tuck);
    ctx.translate(0, pivot);
  }
  if (spirit || f.aura) {
    const haze = ctx.createRadialGradient(0, -p.h, 8, 0, -p.h, 103);
    haze.addColorStop(0, spirit ? '#ff60148c' : '#a2fdbe6a');
    haze.addColorStop(1, 'transparent');
    ctx.fillStyle = haze;
    ctx.fillRect(-105, -p.h - 105, 210, 210);
  }
  if (!p.snake) {
    limb(ctx, fls[1], p, far);
    if (!p.bird) limb(ctx, fls[3], p, far);
  }
  for (let i = 1; i < tail.length; i++)
    line(
      ctx,
      [tail[i - 1], tail[i]],
      cub ? 3.7 : Math.max(p.bird ? 5 : 2, (p.reptile ? 16 : 8) * (1 - i / (tail.length + 0.6))) + 2,
      base
    );
  if (cub) cubTail(ctx, f, r);
  if (['spirit', 'jackal'].includes(f.c.species)) oval(ctx, tail.at(-1).x, tail.at(-1).y, 11, 6, base, 0.2);
  if (p.snake) {
    line(
      ctx,
      [
        { x: -63, y: -4 },
        { x: -43, y: -7 },
        { x: -19, y: -13 },
        { x: 7, y: -8 },
        { x: 34, y: -8 },
        { x: 30, y: -23 },
        { x: head.x - 9, y: head.y + 7 },
      ],
      13,
      base
    );
  } else {
    shape(ctx, base, [
      M(hip.x - 14, hip.y + 4),
      Q(hip.x - 18, hip.y - p.thick, hip.x + 3, hip.y - p.thick * 0.71),
      B(
        hip.x + 25,
        hip.y - p.thick * 0.72,
        chest.x - 30,
        chest.y - p.thick * 0.9,
        chest.x - 4,
        chest.y - p.thick * 0.9
      ),
      Q(chest.x + 13, chest.y - p.thick * 0.64, head.x - 16, head.y - 6),
      L(head.x + 1, head.y + 10),
      Q(chest.x + 20, chest.y + 6, chest.x + 10, chest.y + p.thick * 0.65),
      Q(chest.x - 11, chest.y + p.thick * 1.14, chest.x - 25, chest.y + p.thick * 0.63),
      Q(hip.x + 12, hip.y + p.thick * 0.35, hip.x + 8, hip.y + p.thick * 0.9),
      Q(hip.x - 14, hip.y + p.thick, hip.x - 14, hip.y + 4),
    ]);
    if (cub) {
      oval(ctx, hip.x + 1, hip.y, 18, 19, base);
      cubChest(ctx, r);
    }
    if (f.c.species === 'hippo') oval(ctx, (hip.x + chest.x) / 2, hip.y - 4, 67, 32, base, -0.08);
    if (f.c.species === 'cheetah') {
      oval(ctx, hip.x + 2, hip.y, 16, 15, base);
      oval(ctx, chest.x - 2, chest.y + 1, 17, 18, base);
    }
    if (p.bird) oval(ctx, (hip.x + chest.x) / 2, hip.y - 3, 39, 19, base, -0.22);
    if (p.reptile)
      for (let i = 0; i < 10; i++) {
        const a = hip.x + (i * (chest.x - hip.x)) / 10;
        shape(ctx, base, [M(a - 6, hip.y - 8), L(a + 1, hip.y - 17 - (i % 2) * 3), L(a + 9, hip.y - 8)]);
      }
    if (f.c.species === 'hyena') {
      const crest = (f.c.ix % 5) * 2.6;
      shape(ctx, base, [
        M(chest.x - 59, chest.y - 7),
        Q(chest.x - 51, chest.y - 17, chest.x - 42, chest.y - 18),
        L(chest.x - 47, chest.y - 24),
        Q(chest.x - 36, chest.y - 25, chest.x - 29, chest.y - 21),
        L(chest.x - 33, chest.y - 28 - crest),
        Q(chest.x - 18, chest.y - 31 - crest, chest.x - 14, chest.y - 23),
        L(chest.x - 13, chest.y - 34 + crest * 0.22),
        Q(chest.x + 1, chest.y - 26, chest.x + 6, chest.y - 12),
        L(chest.x, chest.y + 4),
      ]);
    }
    limb(ctx, fls[0], p, base);
    if (!p.bird) limb(ctx, fls[2], p, base);
  }
  if (p.bird) {
    const w = f.y < 2 && !f.action ? -0.19 : r.wing,
      bx = chest.x - 2,
      by = chest.y - 7,
      wx = bx - 45,
      wy = by - 18 - w * 49,
      tx = wx - 33,
      ty = wy - w * 45;
    shape(ctx, base, [
      M(bx + 17, by - 2),
      Q(bx - 4, by - 25, wx + 3, wy - 10),
      Q(wx - 13, wy - 22, tx, ty),
      L(tx + 6, ty + 9),
      L(tx - 5, ty + 13),
      L(tx + 14, ty + 18),
      L(tx + 10, ty + 24),
      Q(wx + 14, wy + 33, bx + 6, by + 13),
    ]);
    line(
      ctx,
      [{ x: chest.x + 9, y: chest.y + 2 }, { x: head.x - 16, y: head.y + 14 }, head],
      f.c.species === 'egret' ? 9 : 14,
      base
    );
    oval(ctx, head.x, head.y, 12, 9, base, -0.23);
    shape(ctx, isGold ? '#bf842f' : base, [
      M(head.x + 6, head.y - 4),
      L(head.x + 31, head.y + 1),
      Q(head.x + 23, head.y + 9, head.x + 21, head.y + 5),
      L(head.x + 7, head.y + 5),
    ]);
    oval(ctx, head.x + 4, head.y - 2, 2.4, 1.8, p.eye);
  } else if (cub) cubHead(ctx, f, r);
  else catHead(ctx, f, r, base, true);
  if (f.gear.kit && f.c.species === 'cheetah') wear(ctx, f, r);
  if (f.c.species === 'hippo') {
    oval(ctx, head.x + 21, head.y + 7, 24, 17, base);
    oval(ctx, head.x + 35, head.y + 2, 3, 2, '#76605d');
    oval(ctx, head.x + 9, head.y - 10, 3, 2, p.eye);
  }
  if (spirit) {
    ctx.strokeStyle = '#ff9e54';
    ctx.lineWidth = f.phase === 2 ? 3 : 1.6;
    for (let i = 0; i < 4; i++) {
      const x = head.x - i * 8;
      ctx.beginPath();
      ctx.moveTo(x, head.y - 12);
      ctx.quadraticCurveTo(
        x - 14,
        head.y - 29,
        x - 8 + Math.sin(f.age * 0.08 + i) * 10,
        head.y - 32 - f.phase * 10 - i * 3
      );
      ctx.stroke();
    }
  }
  if (f.phase === 2 && f.c.id === 'scar') {
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#f5ab63';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -49);
    ctx.lineTo(14, -22);
    ctx.lineTo(0, -2);
    ctx.lineTo(-14, -22);
    ctx.closePath();
    ctx.stroke();
  }
  if (r.swipe) ctx.restore();
  if (
    f.action &&
    f.action.t >= f.action.pre &&
    f.action.t < f.action.pre + f.action.active &&
    !f.action.magic &&
    f.action.damage
  ) {
    ctx.shadowBlur = 6;
    ctx.shadowColor = f.gear.clawTier ? '#cfa656' : '#f8e3bb';
    ctx.strokeStyle = f.gear.clawTier
      ? ['#f0c583', '#d29ce8', '#9bd2b2', '#d89661', '#d3bcf4'][f.gear.claw || 0]
      : '#f8e3bb';
    ctx.globalAlpha *= 0.7;
    ctx.lineWidth = 2;
    const x = r.swipe ? r.swipe.x - 22 : chest.x + 43;
    const y = r.swipe ? r.swipe.y : chest.y;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(x - i * 8, y + i * 6, 33, 24, -0.42, -0.83, 0.93);
      ctx.stroke();
    }
  }
  ctx.restore();
}
function wear(ctx, f, r) {
  const [claw, coat, helm] = f.gear.kit,
    metal = (g) => ['#c09456', '#bfd0c6', '#8edcca', '#e8ac74', '#d89be9'][g.setIndex || 0];
  const { hip: h, chest: c, head: a } = r;
  if (coat && (coat.n || coat.rank)) {
    const length = 13 + coat.n * 2,
      depth = 9 + coat.n * 0.57;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(Math.atan2(c.y - h.y, c.x - h.x));
    shape(ctx, '#372724', [M(-length, -12), Q(-7, -22, 8, -14), L(10, 0), L(-3, depth), L(-length, 1)]);
    line(
      ctx,
      [
        { x: -length, y: -12 },
        { x: 4, y: -15 },
        { x: 10, y: 0 },
        { x: -3, y: depth },
      ],
      1.7,
      metal(coat)
    );
    ctx.restore();
  }
  if (helm && (helm.n || helm.rank)) {
    line(
      ctx,
      [
        { x: a.x - 17, y: a.y - 7 },
        { x: a.x - 3, y: a.y - 11 },
        { x: a.x + 10, y: a.y - 9 },
      ],
      2 + helm.n * 0.17,
      metal(helm)
    );
    oval(ctx, a.x + 5, a.y - 10, 2.6, 3 + helm.rank * 0.3, '#ffe4a3');
  }
  if (claw && (claw.n || claw.rank) && !f.dropped)
    for (const { foot: k } of r.fls.slice(2)) {
      line(
        ctx,
        [
          { x: k.x - 6, y: k.y - 8 },
          { x: k.x + 1, y: k.y - 7 },
        ],
        2.5,
        metal(claw)
      );
      for (let j = 0; j < 2; j++)
        line(
          ctx,
          [
            { x: k.x + 5, y: k.y - 4 + j * 2 },
            { x: k.x + 9 + claw.n * 0.49, y: k.y - 2 + j * 2 },
          ],
          1.5,
          metal(claw)
        );
    }
}
export function model(c, form = 'shadow') {
  const f = {
    id: c.id,
    c,
    rig: profile(c),
    age: 0,
    y: 0,
    x: 0,
    dir: 1,
    hp: 100,
    maxHp: 100,
    offset: (c.ix + 1) * 0.9,
    vx: 0,
    travel: 0,
    gear: {},
    form,
  };
  f.pose = pose(f);
  return f;
}
