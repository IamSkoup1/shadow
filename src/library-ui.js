import { restoreLibrary, commitLibrary } from './personal-music.js';
import { personalScenes, themes } from './audio-library.js';
export function musicLibrary(app, audio, msg, save) {
  let scene = 'menu',
    ready = false,
    busy = false;
  const button = (op, label) =>
    '<button type="button" class="button outlined" data-music="' + op + '">' + label + '</button>';
  const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  function themeRow(key) {
    const { lists, names } = audio.library;
    const queue = lists[key] || [];
    const label = personalScenes[key];
    const option = (value, name, selected = false) =>
      '<option value="' + escape(value) + '" ' + (selected ? 'selected' : '') + '>' + escape(name) + '</option>';
    return (
      '<div class="theme-row"><label><span>' +
      label +
      '</span><select data-theme="' +
      key +
      '">' +
      option('', themes.minions.includes(key) ? 'Общая тема приспешников' : 'По умолчанию') +
      (queue.length > 1 ? option('@list', 'Плейлист · ' + queue.length, true) : '') +
      Object.entries(names)
        .map(([id, name]) => option(id, name, queue.length === 1 && queue[0] === id))
        .join('') +
      '</select></label><button type="button" class="button outlined" data-music="upload" data-for="' +
      key +
      '" aria-label="Загрузить музыку · ' +
      label +
      '">Из файла</button></div>'
    );
  }
  function render() {
    const area = app.querySelector('#library');
    if (!area) return;
    const expanded = area.querySelector('details')?.open;
    const { names, lists, shuffle, repeat } = audio.library;
    const queue = lists[scene] || [];
    area.innerHTML =
      '<span class="eyebrow">ЛОКАЛЬНАЯ БИБЛИОТЕКА</span><h2>Музыка и звуки</h2>' +
      '<p>MP3, OGG, WAV, M4A и FLAC при поддержке браузером. Файлы остаются на этом устройстве.</p>' +
      '<label>Встроенная музыка <input type="checkbox" data-setting="builtInMusic" ' +
      (audio.settings.builtInMusic ? 'checked' : '') +
      '></label>' +
      (!ready
        ? '<p>Библиотека недоступна или загружается…</p>'
        : '<div class="setting-actions">' +
          button('add', 'Добавить музыку') +
          button('restore', 'Восстановить оригинал') +
          '</div>' +
          '<input id="uploadMusic" type="file" hidden multiple accept="audio/*,.mp3,.ogg,.wav,.m4a,.flac">' +
          '<h3>Основные темы</h3><p>Выберите трек из библиотеки или загрузите файл прямо в нужную строку. Выбор заменит плейлист только для этой строки.</p>' +
          '<div class="theme-grid">' +
          themes.main.map(themeRow).join('') +
          '</div>' +
          '<h3>Боссы</h3><div class="theme-grid">' +
          themes.bosses.map(themeRow).join('') +
          '</div>' +
          '<details ' +
          (expanded ? 'open' : '') +
          '><summary>Приспешники · темы отдельных соперников</summary><div class="theme-grid">' +
          themes.minions.map(themeRow).join('') +
          '</div></details>' +
          '<h3>Плейлисты и другие события</h3>' +
          '<label>Событие <select id="musicScene">' +
          Object.entries(personalScenes)
            .map(
              ([k, v]) => '<option value="' + k + '" ' + (k === scene ? 'selected' : '') + '>' + v + '</option>'
            )
            .join('') +
          '</select></label>' +
          '<label>Перемешать <input type="checkbox" data-order="shuffle" ' +
          (shuffle ? 'checked' : '') +
          '></label>' +
          '<label>Повторять трек <input type="checkbox" data-order="repeat" ' +
          (repeat ? 'checked' : '') +
          '></label>' +
          '<h3>Плейлист · ' +
          personalScenes[scene] +
          '</h3><p>В бою сначала учитывается тема фазы, затем соперника, режима и общая тема приспешников. У тренировки своя музыка.</p>' +
          (queue.length
            ? queue
                .map(
                  (id, i) =>
                    '<div class="track" data-id="' +
                    id +
                    '"><b>' +
                    (i + 1) +
                    '. ' +
                    escape(names[id]) +
                    '</b>' +
                    button('up', 'Выше') +
                    button('remove', 'Убрать') +
                    '</div>'
                )
                .join('')
            : '<p>Назначений пока нет.</p>') +
          '<h3>Все композиции · ' +
          Object.keys(names).length +
          '</h3><audio controls id="listen" hidden></audio>' +
          Object.entries(names)
            .map(
              ([id, name]) =>
                '<div class="track" data-id="' +
                id +
                '"><b>' +
                escape(name) +
                '</b>' +
                button('listen', 'Слушать') +
                (!queue.includes(id) ? button('assign', 'В плейлист') : '') +
                button('rename', 'Переименовать') +
                button('delete', 'Удалить') +
                '</div>'
            )
            .join(''));
    const preview = area.querySelector('audio');
    if (preview) {
      preview.onplay = () => audio.channels.music?.current?.pause();
      preview.onpause = () => audio.enable();
    }
  }
  restoreLibrary(Object.keys(personalScenes))
    .then(({ meta, files }) => {
      audio.library = meta;
      for (const [k, v] of files) if (v) audio.putClip(k, v);
      ready = true;
      audio.refreshMusic();
      render();
    })
    .catch(() => msg('Не удалось открыть музыкальную библиотеку'));
  async function update(fn) {
    if (!ready || busy) return;
    busy = true;
    try {
      const next = structuredClone(audio.library),
        writes = [];
      if ((await fn(next, writes)) === false) return;
      await commitLibrary(next, writes);
      audio.library = next;
      for (const [id, file] of writes) audio.putClip(id, file);
      audio.refreshMusic();
      render();
      audio.enable();
    } catch {
      render();
      msg('Не удалось сохранить изменения. Проверьте доступное место.');
    } finally {
      busy = false;
    }
  }
  app.addEventListener('change', (ev) => {
    const el = ev.target;
    if (el.dataset.theme) {
      const key = el.dataset.theme,
        id = el.value;
      if (id === '@list') return;
      scene = key;
      update((m) => {
        m.lists[key] = id ? [id] : [];
      });
      return;
    }
    if (el.id === 'musicScene') {
      scene = el.value;
      render();
      audio.enable();
    }
    if (el.dataset.order)
      update((m) => {
        m[el.dataset.order] = el.checked;
      });
    if (el.id === 'uploadMusic')
      update(async (m, writes) => {
        const target = el.dataset.target;
        let rejected = 0;
        for (const file of Array.from(el.files)) {
          if (!/\.(mp3|ogg|wav|m4a|flac|opus)$/i.test(file.name) && !file.type.startsWith('audio/')) {
            rejected++;
            continue;
          }
          const url = URL.createObjectURL(file);
          const ok = await new Promise((resolve) => {
            const a = new Audio();
            const done = (v) => {
              clearTimeout(timer);
              resolve(v);
            };
            const timer = setTimeout(() => done(false), 7000);
            a.onloadedmetadata = () => done(true);
            a.onerror = () => done(false);
            a.src = url;
          });
          URL.revokeObjectURL(url);
          if (!ok) {
            rejected++;
            continue;
          }
          const id = 'clip-' + Date.now() + '-' + Math.random().toString(36).slice(2);
          writes.push([id, file]);
          m.names[id] = file.name;
        }
        if (target && writes.length) {
          scene = target;
          m.lists[target] = writes.map(([id]) => id);
          msg('Музыка сохранена · ' + personalScenes[target]);
          return;
        }
        msg('Добавлено треков — ' + writes.length + (rejected ? ' · Не поддерживается — ' + rejected : ''));
      });
  });
  app.addEventListener('click', (ev) => {
    const op = ev.target.dataset.music;
    if (!op) return;
    const id = ev.target.closest('[data-id]')?.dataset.id;
    if (op === 'add' || op === 'upload') {
      const input = app.querySelector('#uploadMusic');
      input.dataset.target = ev.target.dataset.for || '';
      input.multiple = op === 'add';
      input.value = '';
      input.click();
      return;
    }
    if (op === 'listen') {
      const a = app.querySelector('#listen');
      a.hidden = false;
      a.src = audio.clips.get(id).url;
      a.volume = audio.settings.music;
      a.play().catch(() => msg('Браузер не может воспроизвести трек'));
      return;
    }
    update((m, writes) => {
      const list = (m.lists[scene] ??= []);
      const i = list.indexOf(id);
      switch (op) {
        case 'restore':
          if (!confirm('Сбросить назначения для всех событий? Треки останутся в библиотеке.')) return false;
          m.lists = {};
          audio.settings.builtInMusic = true;
          save();
          break;
        case 'assign':
          if (i < 0) list.push(id);
          break;
        case 'up':
          if (i > 0) [list[i], list[i - 1]] = [list[i - 1], list[i]];
          break;
        case 'remove':
          if (i >= 0) list.splice(i, 1);
          break;
        case 'rename': {
          const name = prompt('Название композиции', m.names[id])?.trim();
          if (!name) return false;
          m.names[id] = name.slice(0, 160);
          break;
        }
        case 'delete':
          if (!confirm('Удалить «' + m.names[id] + '» из библиотеки и плейлистов?')) return false;
          for (const k of Object.keys(m.lists)) m.lists[k] = m.lists[k].filter((x) => x !== id);
          delete m.names[id];
          writes.push([id, null]);
          break;
      }
    });
  });
  return render;
}
