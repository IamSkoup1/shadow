import {spells,relics} from './arsenal.js';
import {campaign} from './world.js';
export const categories=['Когти','Покров','Венец','Импульс','Магия'];
const names=[
 ['Когти рассвета','Обсидиановые лапы','Призрачные когти','Печати леопарда','Кольца песчаного вихря','Теневые лапы предков','Эхо гиены','Искры саванны','Реликвия древнего гепарда','Когти солнечного затмения','Кромка камыша','Когти чёрной реки','Осколки базальта','Когти алого ветра'],
 ['Покров сухой травы','Защита акации','Обсидиановый покров','Панцирь Нила','Броня лунной саванны','Покров Львиной Охраны','Доспех древних духов','Плетение Килио','Чешуя водопада','Покров грозовых скал','Ткань миража','Сумеречная кора','Панцирь вулкана','Мантия рассвета'],
 ['Песчаная маска','Венец саванны','Маска древних духов','Лунный обруч','Венец затмения','Обруч сухого русла','Камышовый венец','Гребень Нила','Камень зоркости','Перо грозы','Маска миража','Корона базальта','Глаз вулкана','Венец первого солнца'],
 relics.map(x=>x.name),spells.map(x=>x.name)
];
export const rarities=['Обычный','Редкий','Эпический','Легендарный'];
export const sets=['Запределье','Килио','Нил','Хранители','Затмение'];
const tierOrders=[0,1,3,6,8,10,14,2,4,5,7,9,11,12,2,5,6,7,4,8,10,13];
export const gear=names.flatMap((list,slot)=>list.map((name,n)=>{
  const tier=slot===4?tierOrders[n]:slot===3&&n>13?1+(n-14):n;
  const rarity=tier>11?3:tier>7?2:tier>3?1:0;
  const variant=slot>=3?n:n%5;
  const value= +(tier*(slot===1?1.25:slot===2?.85:1.1)+1).toFixed(1);
  const description=[
    ['Быстрый удар хорошо открывает связку.','Тяжёлый удар разбивает стойку.','Передний выпад достаёт с большей дистанции.','Удар после уклонения усиливает контратаку.','Удар в прыжке быстрее возвращает Фули на лапы.'][variant],
    'Снижает физический урон на '+value+'% и усиливает защиту стоя.',
    'Сокращает оглушение на '+value+'% и защищает от критических ударов.',
    relics[n]?.description, spells[n]?.description
  ][slot]+(slot>=3?' '+(slot===3?relics:spells)[n].cost+' эн. · '+((slot===3?relics:spells)[n].cool/60).toFixed(1)+' с':'');
  return {id:slot+'-'+n,slot,n,name,rarity,level:Math.min(50,1+tier*3+(tier>8?tier-8:0)),price:tier===0?0:72+tier*(slot<3?42:29),stones:rarity===3?1:0,set:sets[Math.min(4,Math.floor(tier/3))],variant,value,description,tier};
}));
export const item=id=>gear.find(v=>v.id===id);
const branchRows=[
 ['Быстрые лапы','Дыхание бега','Короткий шаг','Воздушный поворот','Вторая связка','Мягкая посадка','Первый бросок','Острые когти','Стремительная тень','Бег до рассвета'],
 ['Искра','Память тени','Низкий шёпот','Дальний след','Сильный импульс','Лунная пауза','Отголосок','Второй заряд','Кольцо пепла','Сердце тени'],
 ['Плотная стойка','Устойчивость','Запас сил','Дыхание реки','Чуткая защита','Контрудар','Каменный берег','Терпение','Сила Охраны','Последний рубеж']
];
const branchEffects=[
 ['speed','energy','dodge','jump','recovery','landing','dash','crit','speed','damage'],
 ['energy','magic','regen','range','magic','cooldown','echo','energy','range','magic'],
 ['guard','stun','hp','heal','defense','counter','guard','regen','hp','barrier']
];
const magnitudes={speed:.06,energy:.10,dodge:2,jump:.08,recovery:.06,landing:2,dash:.10,crit:.04,damage:.08,magic:.12,regen:.04,range:.14,cooldown:8,echo:1,guard:.045,stun:.10,hp:.10,heal:.07,defense:.04,counter:.16,barrier:1};
export const effectLabels={speed:'скорость',energy:'набор энергии',dodge:'кадры уклонения',jump:'высота прыжка',recovery:'скорость восстановления',landing:'кадры мягкого приземления',dash:'дальность рывка',crit:'шанс критического попадания',damage:'урон',magic:'сила магии',regen:'пассивное восстановление энергии',range:'дальность магии',cooldown:'кадры перезарядки',echo:'дополнительная копия',guard:'сила блока',stun:'стойкость к оглушению',hp:'здоровье',heal:'лечение между раундами',defense:'снижение урона',counter:'урон контратаки',barrier:'защитный барьер в начале раунда'};
export const branches=['Гепард','Тень','Хранитель'];
export const skills=branchRows.flatMap((list,b)=>list.map((name,n)=>{
  const effect=branchEffects[b][n];
  return {id:b+'-'+n,b,n,name,effect,value:magnitudes[effect],level:1+n*4};
}));
export const charms=[
 ['Ветер в траве','speed',.09,0],['Голос реки','regen',.08,0],['Кора баобаба','stun',.16,0],
 ['Первая искра','energy',.18,1],['Неугасимый след','cooldown',12,1],['Каменные лапы','counter',.23,1],
 ['Лунный оберег','barrier',1,2],['Последний дождь','heal',.12,2],['Двойник','echo',1,2],['Голос солнца','magic',.23,2]
].map(([name,effect,value,rank],id)=>({id,name,effect,value,rank,cost:[18,39,75][rank]}));

export const controls={left:'KeyA',right:'KeyD',jump:'KeyW',duck:'KeyS',light:'KeyJ',heavy:'KeyK',ranged:'KeyL',magic:'KeyU',dodge:'Space',pause:'Escape'};
export const controlLabels={left:'Влево',right:'Вправо',jump:'Прыжок',duck:'Пригнуться',light:'Лёгкая атака',heavy:'Тяжёлая атака',ranged:'Дальний импульс',magic:'Магия',dodge:'Уклонение',pause:'Пауза'};
const defeated=(p,id)=>p.wins.includes(id)&&!p.skipped.campaign.includes(id);
export const achievements=[
 ['first','Первый след','Выиграйте первый сюжетный бой.',p=>p.wins.length>p.skipped.campaign.length,125],
 ['pack','Конец охоты','Победите Джанджу.',p=>defeated(p,'janja'),250],
 ['river','Испытание реки','Победите Маку.',p=>defeated(p,'makuu'),400],
 ['friends','Снова вместе','Верните Львиной Охране свободу.',p=>defeated(p,'kion'),500],
 ['sun','Первый свет','Разрушьте источник тени.',p=>defeated(p,'scar'),1000],
 ['style','Ветер на лапах','Достигните легендарного стиля.',p=>p.stats.style>=5,350],
 ['collection','Коллекционер','Соберите 12 предметов.',p=>Object.keys(p.owned).length>=12,375],
 ['hundred','Лапы быстрее ветра','Попадите по противникам 100 раз.',p=>p.stats.hits>=100,240],
 ['trial','На любых условиях','Выиграйте 4 разных испытания.',p=>Object.keys(p.modes.challenge||{}).length>=4,350]
];
const KEY='fuli-savanna-v1';
const newProgress=()=>({version:2,xp:0,coins:360,stones:0,shards:12,owned:Object.fromEntries(categories.map((_,i)=>[i+'-0',{rank:0,charms:[]}])),equipped:categories.map((_,i)=>i+'-0'),skills:[],wins:[],replays:{},eclipse:[],skipped:{campaign:[],eclipse:[]},modes:{},claimed:[],form:'shadow',intro:false,stats:{fights:0,victories:0,hits:0,style:0,rounds:0},settings:{challenge:1,builtInMusic:true,music:.58,sfx:.64,ambience:.42,quality:'high',particles:true,lighting:true,scale:1,keys:{...controls}}});
export const xpStep=150;
export const level=p=>Math.min(50,1+Math.floor(p.xp/xpStep));
export const points=p=>level(p)-1-p.skills.length;
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
export function normalize(data){
  if(!data || ![1,2].includes(data.version))throw Error('Версия сохранения не поддерживается.');
  const p=newProgress();
  const int=(v,max=99999999)=>Number.isInteger(v)?clamp(v,0,max):0;
  for(const k of ['xp','coins','stones','shards'])p[k]=int(data[k]);
  for(const g of gear){
    const owned=data.owned?.[g.id];
    if(owned&&typeof owned==='object')p.owned[g.id]={rank:int(owned.rank,5),charms:Array.isArray(owned.charms)?[...new Set(owned.charms.filter(c=>Number.isInteger(c)&&charms[c]))].slice(0,2):[]};
  }
  p.equipped=p.equipped.map((id,i)=>item(data.equipped?.[i])?.slot===i&&p.owned[data.equipped[i]]?data.equipped[i]:id);
  const ids=(a,valid)=>Array.isArray(a)?[...new Set(a.filter(x=>valid.includes(x)))]:[];
  const opponents=campaign.map(o=>o.id);
  p.wins=ids(data.wins,opponents); p.eclipse=ids(data.eclipse,opponents);
  p.skipped.campaign=ids(data.skipped?.campaign,p.wins);
  p.skipped.eclipse=ids(data.skipped?.eclipse,p.eclipse);
  p.skills=ids(data.skills,skills.map(x=>x.id)).slice(0,level(p)-1);
  p.claimed=ids(data.claimed,achievements.map(x=>x[0]));
  p.intro=Boolean(data.intro); p.form=p.wins.includes('scar')&&data.form==='gold'?'gold':'shadow';
  for(const key of Object.keys(p.stats))p.stats[key]=int(data.stats?.[key],key==='style'?5:99999999);
  for(const id of opponents)if(data.replays?.[id])p.replays[id]=int(data.replays[id]);
  for(const [mode,count] of [['tournament',60],['challenge',8],['spirits',5],['survival',1],['duel',1],['free',1]])
    for(let i=0;i<count;i++)if(data.modes?.[mode]?.[i]) (p.modes[mode]??={})[i]=int(data.modes[mode][i]);
  if(Number.isInteger(data.settings?.challenge))p.settings.challenge=int(data.settings.challenge,3);
  for(const k of ['music','sfx','ambience','scale'])if(Number.isFinite(data.settings?.[k]))p.settings[k]=clamp(data.settings[k],k==='scale'?.65:0,k==='scale'?1.5:1);
 for(const k of ['particles','lighting','builtInMusic'])if(typeof data.settings?.[k]==='boolean')p.settings[k]=data.settings[k];
  if(['low','high'].includes(data.settings?.quality))p.settings.quality=data.settings.quality;
  for(const k of Object.keys(controls))if(typeof data.settings?.keys?.[k]==='string'&&/^(Key[A-Z]|Digit[0-9]|Arrow(Left|Right|Up|Down)|Space|Escape|[A-Za-z]{3,24})$/.test(data.settings.keys[k]))p.settings.keys[k]=data.settings.keys[k];
  return p;
}
// Replace only gameplay data. Audio files and playlists live separately in IndexedDB.
export function resetProgress(current){
  const fresh=newProgress();
  fresh.settings=structuredClone(current.settings);
  return fresh;
}
export function load(){try{return normalize(JSON.parse(localStorage.getItem(KEY)));}catch{return newProgress();}}
export function store(p){try{localStorage.setItem(KEY,JSON.stringify(p));return true;}catch{return false;}}
export function unlocked(p,op,eclipse=false){const wins=eclipse?p.eclipse:p.wins;return (!eclipse||p.wins.includes('scar'))&&(op.ix===0||wins.includes(campaign[op.ix-1].id));}
export const openAct=p=>Math.min(4,campaign.filter(o=>o.boss&&p.wins.includes(o.id)).length);
export function build(p,ids=p.equipped){
  const out={level:level(p),kit:[],skills:p.skills.length};
  const add=(k,v)=>out[k]=(out[k]||0)+v;
  const counts={};
  for(const id of ids){
    const g=item(id);if(!g)continue;
    const owned=p.owned[id]||{rank:0,charms:[]};
    const rank=owned.rank;
    out.kit[g.slot]={n:g.n,rank,set:g.set,setIndex:sets.indexOf(g.set)};
    if(g.slot<3)out[['weapon','body','helm'][g.slot]]=g.level+rank*1.85;
    if(g.slot===3)out.relicRank=rank;
    if(g.slot===4)out.spellRank=rank;
    counts[g.set]=(counts[g.set]||0)+1;
    if(g.slot===0){out.claw=g.variant;out.clawTier=g.tier;add('damage',(g.value+rank*2)*.009);}
    if(g.slot===1){add('defense',(g.value+rank*1.8)*.01);add('guard',rank*.014);}
    if(g.slot===2){add('stun',(g.value+rank*1.9)*.01);add('critResist',(g.value+rank)*.006);}
    if(g.slot===3){out.ranged=g.variant;add('magic',rank*.023);}
    if(g.slot===4){out.spell=g.variant;add('magic',rank*.027);}
    for(const c of owned.charms){const charm=charms[c];if(charm)add(charm.effect,charm.value);}
  }
  for(const [set,count] of Object.entries(counts))if(count===5){out.set=set;add('energy',.12);add('hp',.09);}
  for(const s of skills)if(p.skills.includes(s.id))add(s.effect,s.value);
  if(out.claw===3)add('counter',.13);
  return out;
}
// wins and eclipse are the original lists of cleared encounters. A skipped
// encounter stays replayable, but is not a combat victory until actually won.
export function canSkip(p,{mode,enemy}){
  if(mode!=='campaign'&&mode!=='eclipse')return false;
  const op=campaign[enemy?.ix];
  if(!op||op.id!==enemy.id)return false;
  const eclipse=mode==='eclipse';
  return unlocked(p,op,eclipse)&&!(eclipse?p.eclipse:p.wins).includes(op.id);
}

export function previewSkip(p,config){
  if(!canSkip(p,config))return null;
  const next=structuredClone(p);
  const reward=grant(next,config,{win:true,style:0},true);
  return {next,reward};
}

export function award(p,config,res){
  return grant(p,config,res,false);
}

function grant(p,config,res,skipped){
  const summary={coins:0,xp:0,stones:0,shards:0,loot:null,levelBefore:level(p)};
  if(config.mode==='training')return summary;
  if(!skipped){
    p.stats.fights++;p.stats.rounds+=res.wins;p.stats.hits+=res.hits;p.stats.style=Math.max(p.stats.style,res.style);
  }
  const op=config.enemy;
  if(res.win){
    if(!skipped)p.stats.victories++;
    const main=config.mode==='campaign'||config.mode==='eclipse';
    const winList=config.mode==='eclipse'?p.eclipse:p.wins;
    const first=main&&!winList.includes(op.id);
    if(first)winList.push(op.id);
    if(skipped)p.skipped[config.mode].push(op.id);
    else if(main)p.skipped[config.mode]=p.skipped[config.mode].filter(id=>id!==op.id);
    summary.coins=Math.round((240+op.act*94+(op.boss?345:0)+(first?165:0)+(config.chain||0)*16)*(1+res.style*.07));
    summary.xp=first&&config.mode==='campaign'?(op.boss?((op.act+1)*1500-(op.act===4?150:0))-p.xp:Math.max(180,(op.level+1)*xpStep-p.xp)):110+op.act*32;
    // Even a player already above the act's target gets experience for its boss.
    if(summary.xp<=0)summary.xp=110+op.act*32;
    summary.shards=op.boss?24:8+op.act*3;
    summary.stones=op.boss?2:res.style===5?1:0;
    if(op.boss&&main&&!first){
      p.replays[op.id]=(p.replays[op.id]||0)+1;
      const loot=item((op.act%5)+'-'+(9+op.act));
      if(!p.owned[loot.id]){p.owned[loot.id]={rank:1,charms:[]};summary.loot=loot.name;}
    }
    if(first&&config.mode==='eclipse'){
      const loot=item((op.act%5)+'-13');
      if(op.boss&&!p.owned[loot.id]){p.owned[loot.id]={rank:2,charms:[8]};summary.loot=loot.name;}
    }
    if(first&&config.mode==='campaign'&&op.id==='scar'){p.owned['4-6']={rank:1,charms:[]};p.form='gold';summary.loot='Дух саванны';}
    if(!main){const m=p.modes[config.mode]??={};m[config.index??0]=Math.max(m[config.index??0]||0,(config.chain||0)+1);}
  }else{summary.coins=45+op.act*14+res.wins*18;summary.xp=45+res.wins*9;}
  for(const k of ['coins','xp','stones','shards'])p[k]+=summary[k];
  return summary;
}
