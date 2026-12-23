// GitHub Pages serves docs/music at the site's relative music/ URL.
const groups = ['hyenas', 'shakals', 'croko', 'guard', 'outlands'];
const bosses = { janja: 'janja', reirei: 'rayray', makuu: 'maku', kion: 'kion', scar: 'scar' };

export function scoreFor({ mode, enemy, arena }, phase = 0) {
  const ambient = ['wind', 'wind', 'water', 'rain', 'fire'][arena.act];
  if (mode === 'training') return { theme: 'train', fallback: 'm-fight-0.ogg', ambient };
  const theme = enemy.ix < 0 ? 'menu' : bosses[enemy.id] || groups[enemy.act] || 'menu';
  let fallback = enemy.ix >= 0 ? 'm-fight-' + enemy.ix + '.ogg' : 'm-menu.ogg';
  if (phase === 2) fallback = 'm-final.ogg';
  else if (phase === 1) fallback = enemy.id === 'scar' ? 'm-fight-24.ogg' : 'm-fight-17.ogg';
  else if (phase === 3) fallback = 'm-fight-23.ogg';
  return { theme, fallback, ambient };
}

export const sounds = {
  heavy:['s-cloth-heavy.ogg','s-armor-light.ogg','s-stone01.ogg'],
  cloth:['s-cloth.ogg','s-cloth-heavy.ogg'],
  cheetah:['s-bite-small2.ogg','s-mnstr2.ogg'],
  badger:['s-mnstr4.ogg','s-bite-small.ogg'],
  hippo:['s-mnstr13.ogg','s-mnstr12.ogg'],
  lion:['s-mnstr7.ogg','s-wolfman.ogg'],
  spirit:['s-mnstr13.ogg','s-shade6.ogg'],
  egret:['s-shade2.ogg','s-swing3.ogg'],
  vulture:['s-shade9.ogg','s-mnstr2.ogg'],
  croc:['s-mnstr12.ogg','s-shade2.ogg'],
  monitor:['s-mnstr7.ogg','s-shade9.ogg'],
  skink:['s-shade2.ogg','s-bite-small2.ogg'],
  gecko:['s-bite-small.ogg','s-shade6.ogg'],
  cobra:['s-shade6.ogg','s-shade9.ogg'],
  "menu": [
    "s-interface1.ogg",
    "s-interface2.ogg"
  ],
  "coin": [
    "s-coin.ogg",
    "s-coin2.ogg",
    "s-coin3.ogg"
  ],
  "level": [
    "s-interface5.ogg",
    "s-metal-ringing.ogg"
  ],
  "round": [
    "s-interface4.ogg"
  ],
  "start": [
    "s-interface6.ogg"
  ],
  "warning": [
    "s-shade6.ogg",
    "s-shade9.ogg"
  ],
  "magic": [
    "s-magic1.ogg",
    "s-spell.ogg"
  ],
  "swing": [
    "s-swing.ogg",
    "s-swing2.ogg",
    "s-swing3.ogg"
  ],
  "critical": [
    "s-metal-small3.ogg",
    "s-armor-light.ogg"
  ],
  "hit": [
    "s-bite-small.ogg",
    "s-bite-small2.ogg",
    "s-cloth-heavy.ogg"
  ],
  "block": [
    "s-wood-small.ogg",
    "s-chainmail1.ogg"
  ],
  "jump": [
    "s-cloth.ogg",
    "s-swing3.ogg"
  ],
  "land": [
    "s-gravel.ogg",
    "s-mud02.ogg"
  ],
  "dirt": [
    "s-gravel.ogg"
  ],
  "grass": [
    "s-leaves01.ogg",
    "s-leaves02.ogg"
  ],
  "wet": [
    "s-mud02.ogg"
  ],
  "stone": [
    "s-stone01.ogg",
    "s-gravel.ogg"
  ],
  "hyena": [
    "s-mnstr4.ogg",
    "s-mnstr12.ogg"
  ],
  "jackal": [
    "s-mnstr2.ogg",
    "s-wolfman.ogg"
  ],
  "reptile": [
    "s-shade2.ogg"
  ],
  "bird": [
    "s-swing2.ogg",
    "s-cloth.ogg"
  ],
  "roar": [
    "s-mnstr7.ogg",
    "s-mnstr13.ogg"
  ],
  "wind": [
    "amb-wind.ogg"
  ],
  "water": [
    "amb-water.ogg"
  ],
  "fire": [
    "amb-fire.ogg"
  ],
  "rain": [
    "amb-rain.ogg"
  ]
};
