import { campaign, modes } from './world.js';

// "duel" and "practice" are the original database keys. Keep existing playlists.
export const themes = {
  main: ['menu', 'practice', 'duel'],
  bosses: campaign.filter(e => e.special).map(e => e.id),
  minions: campaign.filter(e => !e.special).map(e => e.id),
};
export const personalScenes = {
  menu:'Главное меню', practice:'Тренировка', duel:'Приспешники',
  ...Object.fromEntries([...themes.bosses,...themes.minions].map(id=>[id,campaign.find(e=>e.id===id).name])),
  fuli:'Фули · свободный бой',shop:'Арсенал',map:'Карта',
  win:'Победа',loss:'Поражение',credits:'Финальные титры',
  ...Object.fromEntries(modes.filter(([id])=>id!=='training').map(([id,name])=>['mode-'+id,'Режим · '+name])),
  ...Object.fromEntries(campaign.filter(e=>e.special).flatMap(e=>[
    [e.id+'-0',e.name+' · начало'],[e.id+'-3',e.name+' · легендарная фаза']])),
  'scar-1':'Шрам · огненный дух','kion-1':'Кайон · второе дыхание',final:'Шрам · финальная фаза'
};
export const battleMusic = ({mode,enemy}) => ({
  scene:mode==='training'?'practice':themes.bosses.includes(enemy.id)?enemy.id:'duel',
  fallback:mode==='training'?'fight-0':'fight-'+Math.max(0,enemy.ix)
});
export function scoreFor(cfg,phase=0){
 const {enemy:e,mode}=cfg;
 const base=battleMusic(cfg);
 const ambient=['wind','wind','water','rain','fire'][cfg.arena.act];
 if(mode==='training')return {scenes:['practice'],fallback:base.fallback,ambient};
 const scenes=[];
 if(base.scene!=='duel')scenes.push(phase===2?'final':e.id+'-'+phase);
 scenes.push(e.id,'mode-'+mode);
 if(base.scene==='duel' && themes.minions.includes(e.id))scenes.push('duel');
 const fallback=phase===2?'final':phase===1?(e.id==='scar'?'fight-24':'fight-17'):phase===3?'fight-23':base.fallback;
 return {scenes,fallback,ambient};
}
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
