const bossMusic = {
  janja:'janja',reirei:'reirei',makuu:'makuu',kion:'kion',scar:'scar'
};
export const personalScenes = {
  menu:'Главное меню',practice:'Тренировка',duel:'Обычные бои',
  janja:'Джанджа',reirei:'Рей-Рей',makuu:'Маку',kion:'Кайон',scar:'Шрам',final:'Шрам · финальная фаза'
};
export const battleMusic = ({mode,enemy}) => ({
  scene:mode==='training'?'practice':bossMusic[enemy.id]||'duel',
  fallback:mode==='training'?'fight-0':'fight-'+enemy.ix
});
export const music = {
  "menu": "m-menu.ogg",
  "shop": "m-shop.ogg",
  "map": "m-map.ogg",
  "win": "m-win.ogg",
  "loss": "m-loss.ogg",
  "credits": "m-credits.ogg",
  "final": "m-final.ogg",
  "fight-0": "m-fight-0.ogg",
  "fight-1": "m-fight-1.ogg",
  "fight-2": "m-fight-2.ogg",
  "fight-3": "m-fight-3.ogg",
  "fight-4": "m-fight-4.ogg",
  "fight-5": "m-fight-5.ogg",
  "fight-6": "m-fight-6.ogg",
  "fight-7": "m-fight-7.ogg",
  "fight-8": "m-fight-8.ogg",
  "fight-9": "m-fight-9.ogg",
  "fight-10": "m-fight-10.ogg",
  "fight-11": "m-fight-11.ogg",
  "fight-12": "m-fight-12.ogg",
  "fight-13": "m-fight-13.ogg",
  "fight-14": "m-fight-14.ogg",
  "fight-15": "m-fight-15.ogg",
  "fight-16": "m-fight-16.ogg",
  "fight-17": "m-fight-17.ogg",
  "fight-18": "m-fight-18.ogg",
  "fight-19": "m-fight-19.ogg",
  "fight-20": "m-fight-20.ogg",
  "fight-21": "m-fight-21.ogg",
  "fight-22": "m-fight-22.ogg",
  "fight-23": "m-fight-23.ogg",
  "fight-24": "m-fight-24.ogg",
  "fight-25": "m-fight-25.ogg"
};
export const sounds = {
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
