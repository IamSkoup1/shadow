import { Battle } from './battle.js';
import { manual, notation } from './moves.js';
import { campaign, hero } from './world.js';
import { sets } from './progress.js';
import { draw } from './view.js';

export function demo(r, gear) {
  const enemy = campaign[0];
  const kit = Number(r.id.slice(3));
  if (r.context === 'Комплекты')
    gear = {
      ...gear,
      set: sets[kit],
      kit: Array.from({ length: 3 }, () => ({ n: kit * 3, setIndex: kit, rank: 1 })),
    };
  const b = new Battle(
    { mode: 'training', practice: 'idle', gear, player: hero, enemy, arena: enemy, difficulty: 1 },
    () => {},
    () => 0.6
  );
  const a = b.player,
    o = b.enemy;
  b.stage = 'fight';
  a.x = r.id === 'wall' ? b.left + 27 : 509;
  o.x =
    a.x +
    (r.id === 'wall'
      ? 180
      : r.id === 'reverse'
        ? 68
        : r.id === 'link32'
          ? 142
          : ['hookThrow', 'link28'].includes(r.id)
            ? 77
            : 111);
  a.energy = 100;
  if (r.context === 'В воздухе') {
    b.jump(a);
    if (!r.move.dive) b.jump(o);
  }
  if (r.context === 'После блока') b.start(o, 'bite');
  if (r.id === 'reverse') b.start(o, 'scoop');
  let next = 0,
    done = 0,
    seen = false;
  const tick = () => {
    const cmd = r.steps[next];
    const ready =
      r.id === 'reverse'
        ? b.grapple?.t === 4
        : r.context === 'После блока'
          ? a.lastBlock
          : r.context === 'В воздухе'
            ? a.y >= 28
            : b.age >= 8;
    if (ready && cmd && !a.action && !a.stun && !a.land) {
      b.clearInput();
      if (cmd.dir) b.press(cmd.dir > 0 ? 'right' : 'left');
      if (cmd.up) b.press('jump');
      if (cmd.down) b.press('duck');
      b.press(cmd.button);
      next++;
    }
    b.step();
    if (a.action?.id === r.id || (b.grapple?.a === a && b.grapple.m.id === r.id)) seen = true;
    for (const k of b.keys) b.release(k);
    if (next === r.steps.length && !a.action && !b.grapple) done++;
    return done > 41 || b.age > 244;
  };
  return {
    b,
    tick,
    get seen() {
      return seen;
    },
  };
}
export function lessons(container, gear, keys) {
  const select = container.querySelector('#move-choice'),
    canvas = container.querySelector('canvas');
  const categories = [...new Set(manual.map((r) => r.context))];
  select.innerHTML = categories
    .map(
      (title) =>
        '<optgroup label="' +
        title +
        '">' +
        manual
          .flatMap((r, i) =>
            r.context === title ? ['<option value="' + i + '">' + r.move.name + '</option>'] : []
          )
          .join('') +
        '</optgroup>'
    )
    .join('');
  let lesson,
    r,
    paused = false,
    slow = false;
  function load() {
    r = manual[+select.value];
    lesson = demo(r, gear);
    const m = r.move,
      info = container.querySelector('#move-desc');
    info.textContent =
      (r.id.startsWith('kit') ? 'Комплект «' + sets[Number(r.id.slice(3))] + '»' : r.context) +
      ' · ' +
      notation(r, keys);
    container.querySelector('#move-stats').textContent =
      'Подготовка ' +
      m.pre +
      ' · Активность ' +
      m.active +
      ' · Возврат ' +
      m.rec +
      ' кадров · Дальность ' +
      m.reach +
      ' · ' +
      m.cost +
      ' эн.';
  }
  select.onchange = load;
  container.querySelector('#again').onclick = load;
  container.querySelector('#slow').onclick = (e) => {
    slow = !slow;
    e.target.textContent = slow ? '× 0.5' : '× 1';
  };
  container.querySelector('#stop').onclick = (e) => {
    paused = !paused;
    e.target.textContent = paused ? 'Продолжить' : 'Пауза';
  };
  load();
  let last = 0,
    acc = 0;
  function frame(now) {
    if (!canvas.isConnected) return;
    if (!paused) {
      acc += Math.min(50, now - last) * (slow ? 0.5 : 1);
      while (acc >= 1000 / 60) {
        if (lesson.tick()) lesson = demo(r, gear);
        acc -= 1000 / 60;
      }
      draw(canvas, lesson.b);
    }
    last = now;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
