import { asset } from './view.js';
import { music, sounds } from './audio-library.js';
export class Sound {
  constructor(settings) {
    this.settings = settings;
    this.channels = {};
    this.library = { lists: {}, names: {} };
    this.sceneName = 'menu';
    this.started = false;
    this.timers = {};
    this.clips = new Map();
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
  scene(name, ambience, fallback = name) {
    this.sceneName = name;
    this.ambientName = ambience;
    this.fallback = fallback;
    if (!this.started) return;
    this.refreshMusic();
    this.loop('ambience', sounds[ambience]?.[0]);
  }
  refreshMusic(next = false) {
    if (!this.started) return;
    const { lists, repeat, shuffle } = this.library;
    const scene = [this.sceneName].flat().find((k) => lists[k]?.some((id) => this.clips.has(id)));
    const list = (lists[scene] || []).filter((k) => this.clips.has(k));
    let i = list.indexOf(this.playing);
    if (i < 0 || this.playScene !== scene) i = shuffle ? Math.floor(Math.random() * list.length) : 0;
    else if (next && !repeat)
      i = (i + 1 + (shuffle ? Math.floor(Math.random() * Math.max(1, list.length - 1)) : 0)) % list.length;
    this.playScene = scene;
    this.playing = list[i];
    const path =
      this.clips.get(this.playing)?.url ||
      (this.settings.builtInMusic ? music[this.fallback] || music.menu : undefined);
    this.loop('music', path);
    const a = this.channels.music?.current;
    if (a) {
      a.loop = list.length < 2 || repeat;
      const advance = () => {
        if (this.channels.music.current === a) this.refreshMusic(true);
      };
      a.onended = advance;
      a.ontimeupdate = () => {
        if (!a.loop && a.duration > 2 && !a.paused && a.duration - a.currentTime < 0.5) advance();
      };
    }
  }
  putClip(id, file) {
    const previous = this.clips.get(id);
    if (file) this.clips.set(id, { url: URL.createObjectURL(file) });
    else this.clips.delete(id);
    if (previous) setTimeout(() => URL.revokeObjectURL(previous.url), 650);
  }
  loop(type, path) {
    const previous = this.channels[type];
    if (previous?.path === path && !previous?.current?.ended) return;
    const current = path ? new Audio(path.startsWith('blob:') ? path : asset('audio/' + path)) : null;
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
      if (current)
        current.volume = (this.settings[type] || 0) * Math.min(1, n / 12) * (type === 'ambience' ? 0.7 : 0.82);
      if (old) old.volume = Math.min(old.volume, (this.settings[type] || 0) * (1 - n / 12));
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
      if (value.current) value.current.volume = this.settings[key] * (key === 'ambience' ? 0.7 : 0.82);
  }
}
