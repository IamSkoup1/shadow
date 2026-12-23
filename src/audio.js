import { asset } from './view.js';
import { sounds } from './audio-library.js';
export class Sound {
  constructor(settings) {
    this.settings = settings;
    this.channels = {};
    this.sceneName = 'menu';
    this.started = false;
    this.timers = {};
    this.unavailable = new Set();
  }
  enable() {
    if (!this.context && location.protocol !== 'file:' && window.AudioContext) this.context = new AudioContext();
    if (this.context?.state === 'suspended') this.context.resume().catch(() => {});
    if (this.started) {
      const current = this.channels.music?.current;
      if (current?.paused) current.play().catch(() => {});
      return;
    }
    this.started = true;
    this.scene(this.sceneName, this.ambientName, this.fallback);
  }
  scene(name, ambience, fallback = 'm-menu.ogg') {
    this.sceneName = name;
    this.ambientName = ambience;
    this.fallback = fallback;
    if (!this.started) return;
    const theme = (import.meta.env?.DEV ? 'docs/music/' : 'music/') + name + '.mp3';
    this.loop('music', this.unavailable.has(theme) ? 'audio/' + fallback : theme);
    const background = sounds[ambience]?.[0];
    this.loop('ambience', background && 'audio/' + background);
  }
  gain(type) {
    return type === 'music' ? 0.58 * 0.82 : (this.settings.ambience || 0) * 0.7;
  }
  loop(type, path) {
    const previous = this.channels[type];
    if (previous?.path === path && !previous?.current?.ended) return;
    const current = path ? new Audio(asset(path)) : null;
    if (current && type === 'music' && path.endsWith('.mp3')) {
      // Keep a working theme across rounds and phases. A stale load must never
      // replace a newer scene, even if the MP3 fails late.
      current.onerror = () => {
        this.unavailable.add(path);
        if (this.channels.music.current !== current) return;
        current.onerror = null;
        const backup = 'audio/' + this.fallback;
        this.channels.music.path = backup;
        current.src = asset(backup);
        current.play().catch(() => {});
      };
    }
    this.channels[type] = { path, current };
    if (current) {
      current.loop = true;
      current.volume = 0;
      current.play().catch(() => {});
    }
    clearInterval(this.timers[type]);
    previous?.retiring?.pause();
    if (previous?.current) this.channels[type].retiring = previous.current;
    const old = previous?.current;
    let n = 0;
    this.timers[type] = setInterval(() => {
      n++;
      if (current) current.volume = this.gain(type) * Math.min(1, n / 12);
      if (old) old.volume = Math.min(old.volume, this.gain(type) * (1 - n / 12));
      if (n >= 12) {
        clearInterval(this.timers[type]);
        old?.pause();
      }
    }, 40);
  }
  play(name, { x = 600, pitch = 1 } = {}) {
    if (!this.started || !this.settings.sfx) return;
    const list = sounds[name];
    if (!list?.length) return;
    const file = list[Math.floor(Math.random() * list.length)];
    const pan = Math.max(-1, Math.min(1, (x - 600) / 590));
    const rate = pitch * (0.95 + Math.random() * 0.1);
    const volume = (this.settings.sfx * 0.62) / (1 + 0.44 * Math.abs(pan));
    const url = asset('audio/' + file);
    const ctx = this.context;
    if (!ctx) {
      const a = new Audio(url);
      a.volume = volume;
      a.preservesPitch = false;
      a.playbackRate = rate;
      a.play().catch(() => {});
      return;
    }
    this.buffers ??= new Map();
    if (!this.buffers.has(file))
      this.buffers.set(
        file,
        fetch(url)
          .then((r) => r.arrayBuffer())
          .then((b) => ctx.decodeAudioData(b))
      );
    this.buffers
      .get(file)
      .then((buffer) => {
        const s = ctx.createBufferSource(),
          gain = ctx.createGain(),
          p = ctx.createStereoPanner();
        s.buffer = buffer;
        s.playbackRate.value = rate;
        gain.gain.value = volume;
        p.pan.value = pan;
        s.connect(gain).connect(p).connect(ctx.destination);
        s.start();
      })
      .catch(() => this.buffers.delete(file));
  }
  volume() {
    for (const [key, value] of Object.entries(this.channels))
      if (value.current) value.current.volume = this.gain(key);
  }
}
