const actions = [
  ['jump', 'Прыжок', 'Прыжок', 'M12 21V4 M4 12l8-8 8 8'],
  ['ranged', 'Импульс', 'Импульс', 'M2 16l20-13-7 18-4-7z M11 14L22 3'],
  ['magic', 'Магия', 'Магия', 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z'],
  ['dodge', 'Уход', 'Уклонение', 'M11 5l-7 7 7 7 M20 5l-7 7 7 7'],
  ['light', 'Удар', 'Лёгкая атака', 'M3 17Q6 9 14 3 M7 20Q10 12 18 6 M13 21Q16 14 22 10'],
  ['heavy', 'Сильный', 'Тяжёлая атака', 'M14 2L4 14h7l-1 8 10-13h-7z'],
];
export function touchPanel() {
  const keys = actions.map(([id, text, label, icon]) =>
    `<button type="button" data-touch="${id}" aria-label="${label}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icon}"/></svg>${text}</button>`
  ).join('');
  return `<div class="touch-controls"><div class="stick" role="group" aria-label="Восьмипозиционный джойстик"><i></i></div><div class="touch-actions">${keys}</div></div>`;
}

const directions = [
  ['right'], ['right','duck'], ['duck'], ['left','duck'],
  ['left'], ['left','jump'], ['jump'], ['right','jump']
];
// Separate entry and exit thresholds avoid repeated jumps near a boundary.
export function stickSector(x, y, previous = -1) {
  const radius = Math.hypot(x,y);
  if (radius < (previous < 0 ? .29 : .19)) return -1;
  const angle = Math.atan2(y,x) * 4 / Math.PI + 8;
  const delta = Math.abs(angle - previous);
  if (previous >= 0 && Math.min(delta, Math.abs(delta - 8)) < .62) return previous;
  return Math.round(angle) % 8;
}

export function bindTouch(root, battle) {
  const panel = root.querySelector('.touch-controls');
  const stick = panel.querySelector('.stick'), handle = stick.querySelector('i');
  const held = new Map();
  let owner = null, box, sector = -1;
  panel.oncontextmenu = e => e.preventDefault();
  // A jump can come from the stick and a button at the same time.
  function update(id, next) {
    const old = held.get(id) || [];
    if (next.length) held.set(id, next);
    else held.delete(id);
    for (const key of old) {
      if (![...held.values()].some(keys => keys.includes(key))) battle.release(key);
    }
    for (const key of next) if (!old.includes(key)) battle.press(key);
  }
  const buttons = panel.querySelectorAll('[data-touch]');
  for (const button of buttons) {
    const key = button.dataset.touch;
    button.onpointerdown = e => {
      if (battle.paused || e.button !== 0) return;
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      update(e.pointerId, [key]);
      button.classList.add('pressed');
    };
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = e => {
      if (!held.has(e.pointerId)) return;
      update(e.pointerId, []);
      if (![...held].some(([id, keys]) => id !== owner && keys.includes(key)))
        button.classList.remove('pressed');
    };
  }
  function move(e) {
    if (owner !== e.pointerId || battle.paused) return;
    const x = (e.clientX - box.left) * 2 / box.width - 1;
    const y = (e.clientY - box.top) * 2 / box.height - 1;
    const next = stickSector(x, y, sector);
    if (next !== sector) {
      sector = next;
      update(owner, directions[sector] || []);
    }
    const scale = box.width * .29 / Math.max(1, Math.hypot(x,y));
    handle.style.transform = 'translate(' + x * scale + 'px,' + y * scale + 'px)';
  }
  stick.onpointerdown = e => {
    if (owner !== null || battle.paused || e.button !== 0) return;
    e.preventDefault();
    owner = e.pointerId;
    stick.setPointerCapture(owner);
    box = stick.getBoundingClientRect();
    move(e);
  };
  stick.onpointermove = move;
  function releaseStick() {
    if (owner !== null) update(owner, []);
    owner = null;
    sector = -1;
    handle.style.transform = '';
  }
  stick.onpointerup = stick.onpointercancel = stick.onlostpointercapture = e => {
    if (owner === e.pointerId) releaseStick();
  };
  return () => {
    releaseStick();
    for (const id of held.keys()) update(id, []);
    for (const button of buttons) button.classList.remove('pressed');
  };
}
