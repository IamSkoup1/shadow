import './style.css';
import {acts,campaign,hero,roster,findFighter,roles,trials,modes,arenaArt} from './world.js';
import {gear,item,categories,rarities,branches,skills,effectLabels,charms,controls,controlLabels,achievements,load,store,resetProgress,normalize,level,points,unlocked,openAct,build,award,canSkip,previewSkip,xpStep} from './progress.js';
import {Battle,ranks,winsRequired} from './battle.js';
import {opponentDifficulty} from './ai.js';
import {asset,draw,portrait,updateHud} from './view.js';
import {manual} from './moves.js';
import {Sound} from './audio.js';
import {scoreFor} from './audio-library.js';
import {validSkipPassword} from './skip-password.js';
import {lessons} from './lesson.js';
import {forecast,difficulties,upgradePrice,rivalGear} from './balance.js';

const app=document.querySelector('#app');
const toast=document.querySelector('#toast');
let progress=load();
let audio=new Sound(progress.settings);
let page='home', actIndex=openAct(progress), eclipse=false, slot=0, gearTab='shop', bestIndex=0;
let modal=null, battle=null, frame=0, lastResult=null, newKey=null, chain=0, carry=1;
let battleResize=null, battleFullscreen=null;
let practice='idle', freePlayer='fuli', freeEnemy='cheezi', freeArena=0, toastTimer=0;
const xp=()=>level(progress);
const beaten=()=>progress.wins.length;
const readyMain=()=>campaign.find(o=>unlocked(progress,o)&&!progress.wins.includes(o.id))||campaign.at(-1);
const num=n=>n.toLocaleString('ru-RU');
const img=(name)=>asset('art/'+name+'.webp');
const roman=i=>acts[i].numeral;
const sign=(n)=>n?('+'+num(n)):'0';
const roundRule=target=>target?'ДО '+target+' ПОБЕД':'ТРЕНИРОВКА';
const escapeHtml=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const keyText=k=>k?.replace(/^Key|^Digit/,'').replace('Space','Пробел').replace('ArrowUp','↑').replace('ArrowDown','↓').replace('ArrowLeft','←').replace('ArrowRight','→')||'';
const kbd=k=>'<kbd>'+keyText(progress.settings.keys[k])+'</kbd>';
const emblem='<span class="emblem" aria-hidden="true"><svg viewBox="0 0 36 36"><path d="M18 2 34 18 18 34 2 18Z M18 7 29 18 18 29 7 18Z"/><path class="star" d="m18 10 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/></svg></span>';
const keyIcon={coins:'◉',stones:'✦',shards:'◈'};
const tabs=[['home','Главная'],['map','Кампания'],['gear','Арсенал'],['modes','Режимы'],['codex','Бестиарий']];
const actOf=()=>acts[actIndex];
const btn=(label,action,style='',disabled=false)=>'<button type="button" class="button '+style+'" data-act="'+action+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
const glyph=(s)=>'<span aria-hidden="true">'+s+'</span>';
const art=(c,w=280,h=141,dir=1,color=false)=>'<canvas class="portrait" data-fighter="'+c.id+'" data-dir="'+dir+'" '+(color?'data-color="1"':'')+' width="'+w+'" height="'+h+'" aria-hidden="true"></canvas>';
function msg(t){toast.textContent=t;toast.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('on'),2300);}
function save(){if(!store(progress))msg('Хранилище недоступно. Экспортируйте сохранение в настройках.');}
function header(){
 return '<header class="top"><button class="brand" data-act="home" aria-label="На главную">'+emblem+'<span><b>FULI</b><small>SHADOWS OF THE SAVANNA</small></span></button><nav aria-label="Разделы игры">'+tabs.map(([id,t])=>'<button class="'+(id===page?'selected':'')+'" data-act="'+id+'">'+t+'</button>').join('')+'</nav><div class="balances"><span class="level" title="Уровень">'+xp()+'</span>'+Object.entries(keyIcon).map(([id,i])=>'<span class="'+id+'" title="'+({coins:'Монеты саванны',stones:'Солнечные камни',shards:'Осколки тени'}[id])+'">'+glyph(i)+' '+num(progress[id])+'</span>').join('')+'<button class="gear-btn" data-act="settings" aria-label="Настройки" title="Настройки">⚙</button></div></header>';
}
const heading=(eyebrow,title,copy='')=>'<div class="section-head"><span class="eyebrow">'+eyebrow+'</span><h1>'+title+'</h1>'+(copy?'<p>'+copy+'</p>':'')+'</div>';
const panelLink=(label,action,sub,body,style)=>'<button class="panel-link '+style+'" data-act="'+action+'"><span class="panel-content"><span class="eyebrow">'+sub+'</span><strong>'+label+'</strong><span class="panel-body">'+body+'</span></span><span class="panel-arrow">↗</span></button>';
function home(){
 const op=readyMain(),a=acts[op.act],finished=beaten()===campaign.length;
 return '<main class="home"><section class="hero"><div class="hero-scene"></div><div class="hero-creature"></div><div class="hero-filter"></div><div class="motes">'+Array.from({length:22},(_,i)=>'<i style="--x:'+((i*307)%100)+'%;--y:'+(39+i*19%61)+'%;--d:'+(4+i%8)+'s;--lag:-'+i*1.13+'s"></i>').join('')+'</div><div class="hero-content"><div class="eyebrow hero-act"><i></i> '+(finished?'КАМПАНИЯ ЗАВЕРШЕНА':'АКТ '+a.numeral+' · '+a.title.toUpperCase())+'</div><h1>FULI</h1><h2>SHADOWS OF<br>THE SAVANNA</h2><div class="hero-divider"><span></span>◆<span></span></div><p>Саванна теряет свет. Фули идёт по следу тени.</p><div class="hero-actions">'+btn(finished?'Испытать затмение':beaten()?'Продолжить путь':'Начать путь','continue','gold')+btn('Тренировка','training','outlined')+'</div></div><div class="hero-index"><span>◈</span><div><small>САВАННА</small><b>'+a.region+'</b></div></div><div class="hero-bottom"></div></section><section class="home-content"><div class="row-head"><div><span class="eyebrow">САВАННА</span><h2>Ваш путь</h2></div><button class="sub-link" data-act="stats"><span class="mini-diamond">◇</span> '+beaten()+' / '+campaign.length+' ПРОЙДЕНО <span>↗</span></button></div><div class="home-panels">'+
 panelLink('Карта саванны','map','КАМПАНИЯ','Откройте следующий рубеж','map-tile')+
 panelLink('Арсенал','gear','СНАРЯЖЕНИЕ','Реликвии, навыки и зачарования','gear-tile')+
 panelLink('Испытания','modes','БОЕВЫЕ РЕЖИМЫ','Турниры, дуэли и выживание','mode-tile')+'</div></section></main>';
}
function worldMap(){
 const act=actOf(), list=campaign.filter(c=>c.act===actIndex);
 const wins=eclipse?progress.eclipse:progress.wins;
 return '<main class="screen map-page">'+heading(eclipse?'ЗАТМЕНИЕ':'КАМПАНИЯ','Карта саванны',eclipse?'Пройдите знакомые земли под новым небом.':'Пройдите соперников акта, чтобы открыть путь к боссу.')+'<div class="switchbar">'+btn('Кампания','normal',!eclipse?'current':'')+btn('Затмение','eclipse',eclipse?'current':'',!progress.wins.includes('scar'))+'</div><div class="map-grid"><div class="cartography"><div class="map-legend"><span class="eyebrow">ЗЕМЛИ ПРАЙДА И ЗАПРЕДЕЛЬЕ</span><small>СЕВЕР ↑</small></div><svg viewBox="0 0 1000 410" preserveAspectRatio="none" aria-hidden="true"><path d="M220 246 Q300 255 360 168 T510 262 T670 168 T820 98"/></svg>'+acts.map((a,i)=>'<button class="map-node '+(i===actIndex?'current':'')+'" style="left:'+a.xy[0]+'%;top:'+a.xy[1]+'%;--tone:'+a.tone+'" data-act="region:'+i+'" aria-label="Акт '+a.numeral+' '+a.title+'"><span>'+a.numeral+'</span><b>'+a.region+'</b></button>').join('')+'<div class="map-compass">✥</div></div><section class="quest panel" style="--tone:'+act.tone+'"><div class="quest-head"><span class="eyebrow">АКТ '+act.numeral+' · УР. '+(actIndex*10+1)+'–'+(actIndex*10+10)+'</span><h2>'+act.title+'</h2><p>'+act.scene+'</p></div><div class="quest-list">'+list.map(c=>{
  const open=unlocked(progress,c,eclipse), skipped=progress.skipped[eclipse?'eclipse':'campaign'].includes(c.id);
  return '<button class="encounter '+(c.boss?'boss':'')+'" data-act="prepare:'+c.id+'" '+(!open?'disabled':'')+'><span class="quest-icon">'+(skipped?'↷':wins.includes(c.id)?'✓':!open?'◇':c.boss?'✦':'◆')+'</span><span><b>'+c.name+'</b><small>'+(skipped?'Пропущено · ':'')+c.arena+'</small></span><span>'+c.level+'</span></button>';
 }).join('')+'</div></section></div></main>';
}
function itemArt(g){
 const column=g.n%5,row=g.slot;
 return '<span class="item-art" style="--px:'+column*25+'%;--py:'+row*25+'%;--h:'+Math.floor(g.n/5)*37+'deg"></span>';
}
function gearPage(){
 const items=gear.filter(g=>g.slot===slot&&(gearTab==='shop'||progress.owned[g.id])).sort((a,b)=>a.level-b.level);
 return '<main class="screen">'+heading('РЕЛИКВИИ САВАННЫ','Арсенал','Вплетайте магию в снаряжение и подбирайте движения под свой стиль.')+'<div class="switchbar">'+[['shop','Лавка'],['inv','Инвентарь'],['enchant','Древо Рафики'],['skills','Навыки']].map(([id,label])=>btn(label,'geartab:'+id,gearTab===id?'current':'')).join('')+'</div>'+
 (gearTab==='skills'?skillPage():'<div class="filterbar">'+categories.map((v,i)=>btn(v,'slot:'+i,slot===i?'current':'')).join('')+'</div><div class="gear-grid">'+items.map(g=>{
  const own=progress.owned[g.id],using=progress.equipped.includes(g.id);
  return '<button class="item-card r'+g.rarity+'" data-act="item:'+g.id+'">'+itemArt(g)+'<div><small>'+rarities[g.rarity]+' · УР. '+g.level+'</small><h3>'+g.name+'</h3><p>'+g.description+'</p><span class="price">'+(using?'◆ ЭКИПИРОВАНО':own?'В ИНВЕНТАРЕ · +'+own.rank:'◉ '+g.price+(g.stones?' · ✦ '+g.stones:''))+'</span></div></button>';
 }).join('')+'</div>')+'</main>';
}
function skillPage(){
 return '<p class="section-info">Свободные очки: <strong>'+points(progress)+'</strong>. Один навык стоит одно очко.</p><div class="branches">'+branches.map((branch,i)=>'<section class="panel skill-branch"><h2>'+branch+'</h2>'+skills.filter(s=>s.b===i).map(s=>{
  const own=progress.skills.includes(s.id), valid=points(progress)>0&&xp()>=s.level&&(s.n===0||progress.skills.includes(i+'-'+(s.n-1)));
  return '<button class="skill '+(own?'learned':'')+'" data-act="skill:'+s.id+'" '+(!valid||own?'disabled':'')+'><span>'+glyph(own?'◆':'◇')+' <b>'+s.name+'</b><small>'+effectLabels[s.effect]+'</small></span><span>'+s.level+'</span></button>';
 }).join('')+'</section>').join('')+'</div>';
}
function modePage(){
 return '<main class="screen">'+heading('АРЕНЫ САВАННЫ','Режимы','Выберите соперника, условия боя или серию поединков.')+'<div class="mode-grid">'+modes.map(([id,n,d,a,i])=>'<button class="mode-card" style="--arena:url('+img('arena-'+a)+')" data-act="mode:'+id+'" '+(['eclipse','spirits','free'].includes(id)&&!progress.wins.includes('scar')?'disabled':'')+'><span class="mode-icon">'+i+'</span><h2>'+n+'</h2><p>'+d+'</p><span>↗</span></button>').join('')+'</div></main>';
}
function codex(){
 const c=roster[bestIndex], discovered=c.id==='fuli'||unlocked(progress,c)||progress.wins.includes('scar');
 return '<main class="screen">'+heading('ОБИТАТЕЛИ САВАННЫ','Бестиарий')+'<div class="codex-grid"><div class="fighter-list panel">'+roster.map((o,i)=>'<button class="'+(i===bestIndex?'selected':'')+'" data-act="codex:'+i+'" '+(o.id!=='fuli'&&!unlocked(progress,o)&&!progress.wins.includes('scar')?'disabled':'')+'>'+o.name+'</button>').join('')+'</div><div class="codex-bio" style="--arena:url('+img(arenaArt(c))+')">'+(discovered?art(c,500,260,1,c.id==='fuli'&&progress.form==='gold'):'')+'<span class="eyebrow">'+(c.id==='fuli'?'ГЕПАРД · ГЕРОИНЯ':'АКТ '+roman(c.act)+' · '+roles[c.ai])+'</span><h2>'+c.name+'</h2><p>'+(c.line||'Самая быстрая в первоначальной Львиной Охране. После пробуждения источника тьмы её силуэт остался без тела.')+'</p>'+(c.special?'<p>Способность · '+c.special+'</p>':'')+'</div></div></main>';
}
function stats(){
 const rows=[['Поединки',progress.stats.fights],['Победы',progress.stats.victories],['Выигранные раунды',progress.stats.rounds],['Попадания',progress.stats.hits],['Лучший стиль',ranks[progress.stats.style]],['Кампания',beaten()+' / '+campaign.length],['Пропущено в кампании',progress.skipped.campaign.length],['Затмение',progress.eclipse.length+' / '+campaign.length]];
 return '<main class="screen">'+heading('ХРОНИКИ','Статистика и достижения')+'<div class="stats-grid"><section class="panel stats-card"><h2>Летопись Фули</h2>'+rows.map(([k,v])=>'<div><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</section><section class="panel stats-card"><h2>Достижения</h2>'+achievements.map(([id,n,d,check,reward])=>'<div><span><b>'+n+'</b><small>'+d+'</small></span>'+btn(progress.claimed.includes(id)?'Получено':'◉ '+reward,'claim:'+id,'outlined',!check(progress)||progress.claimed.includes(id))+'</div>').join('')+'</section></div></main>';
}
function chooseDifficulty(){
 const n=progress.settings.challenge;
 return '<label class="level-choice">Сложность <select data-setting="challenge">'+difficulties.map((d,i)=>'<option value="'+i+'" '+(n===i?'selected':'')+'>'+d.name+'</option>').join('')+'</select></label><p id="difficulty-tip">'+difficulties[n].tip+'</p>';
}
function settings(){
 return '<main class="screen">'+heading('САВАННА','Настройки')+'<div class="settings-grid"><section class="panel stats-card"><h2>Кампания</h2>'+chooseDifficulty()+'<h2>Звук и изображение</h2>'+Object.entries({sfx:'Эффекты',ambience:'Окружение',scale:'Разрешение'}).map(([k,n])=>'<label>'+n+' <input type="range" data-setting="'+k+'" min="'+(k==='scale'?'.65':'0')+'" max="'+(k==='scale'?'1.5':'1')+'" step=".05" value="'+progress.settings[k]+'"></label>').join('')+'<label>Качество <select data-setting="quality"><option value="high" '+(progress.settings.quality==='high'?'selected':'')+'>Высокое</option><option value="low" '+(progress.settings.quality==='low'?'selected':'')+'>Низкое</option></select></label><label>Частицы <input type="checkbox" data-setting="particles" '+(progress.settings.particles?'checked':'')+'></label><label>Освещение <input type="checkbox" data-setting="lighting" '+(progress.settings.lighting?'checked':'')+'></label><h2>Сохранение</h2><div class="setting-actions">'+btn('Экспорт','export','outlined')+btn('Импорт','import','outlined')+btn('Сбросить прогресс','resetProgress','danger')+'<input hidden id="savefile" type="file" accept="application/json,.json"></div><div class="setting-actions">'+btn('Статистика','stats','outlined')+btn('Авторы и лицензии','credits','outlined')+'</div>'+(progress.wins.includes('scar')?btn(progress.form==='gold'?'Теневая форма':'Обычная форма','form','outlined'):'')+'</section><section class="panel stats-card"><h2>Управление</h2>'+Object.keys(controls).map(k=>'<div><span>'+controlLabels[k]+'</span>'+btn(newKey===k?'Нажмите клавишу':keyText(progress.settings.keys[k]),'key:'+k,'outlined')+'</div>').join('')+btn('Сбросить клавиши','resetkeys','outlined')+'</section></div></main>';
}
function footer(){return '<footer><span>FULI · SHADOWS OF THE SAVANNA 2.0</span><div><button data-act="stats">Статистика</button><button data-act="credits">Авторы и лицензии</button></div></footer>';}
function render(){
 const screen=({home,map:worldMap,gear:gearPage,modes:modePage,codex,settings,stats}[page]||home)();
 app.innerHTML=header()+screen+footer()+modalHtml();
 if(modal?.kind==='manual')lessons(app.querySelector('.academy'),build(progress),Object.fromEntries(Object.entries(progress.settings.keys).map(([k,v])=>[k,keyText(v)])));
 app.querySelectorAll('canvas[data-fighter]').forEach(el=>portrait(el,findFighter(el.dataset.fighter),{gear:el.dataset.fighter==='fuli'?modal?.cfg?.gear||build(progress):null,dir:+el.dataset.dir,color:Boolean(el.dataset.color)}));
}
function go(p){page=p;modal=null;scrollTo(0,0);audio.scene('menu','wind');render();}
function open(m){modal=m;render();app.querySelector(m.kind==='skip'?'#skip-password':'.dialog button:not([disabled])')?.focus();}
function dialog(title,body,extra=''){
 return '<div class="backdrop"><section class="dialog '+extra+'" role="dialog" aria-modal="true" aria-label="'+title+'"><button class="close" data-act="close" aria-label="Закрыть">×</button>'+body+'</section></div>';
}
function gearSummary(cfg){
 const g=cfg.gear,e=rivalGear(cfg);
 const rows=[['Уровень','level'],['Атака','weapon'],['Покров','body'],['Венец','helm']];
 return '<div class="versus-stats">'+rows.map(([name,k])=>'<div><small>'+name+'</small><b>'+Math.round(g[k])+' <i>/</i> '+Math.round(e[k])+'</b></div>').join('')+'</div>';
}
function improvement(g,own){
 const n=own?.rank||0;
 const bonus=['Сила когтей','Защита корпуса','Защита головы'][g.slot];
 if(bonus)return bonus+' · '+(g.level+n*1.85).toFixed(1)+(n<5?' → '+(g.level+(n+1)*1.85).toFixed(1)+' на следующем ранге':'');
 return 'Каждый ранг сокращает перезарядку на 0,1 с и усиливает магию на '+(g.slot===3?'2,3':'2,7')+'%.';
}
function modalHtml(){
 if(!modal)return '';
 if(modal.kind==='resetProgress')return dialog('Сброс прогресса',
  '<div class="dialog-body"><span class="eyebrow">СОХРАНЕНИЕ</span><h2>Начать игру заново?</h2>'+
  '<p>Все победы, достижения, покупки, улучшения и статистика будут удалены. Вы начнёте с первого уровня со стартовым снаряжением и запасом валюты.</p>'+
  '<p>Настройки управления, звука и изображения сохранятся.</p>'+
  '<p>Отменить сброс нельзя. Перед сбросом можно экспортировать сохранение.</p>'+
  '<div class="dialog-actions">'+btn('Отмена','close','outlined')+btn('Экспорт','export','outlined')+btn('Сбросить весь прогресс','confirmReset','danger')+'</div></div>');
 if(modal.kind==='manual')return dialog('Энциклопедия приёмов','<div class="dialog-body academy"><span class="eyebrow">ТРЕНИРОВКА · '+manual.length+' ПРИЁМА</span><h2>Энциклопедия приёмов</h2><select aria-label="Выберите приём" id="move-choice"></select><canvas width="960" height="448"></canvas><h3 id="move-desc"></h3><p id="move-stats"></p><p>→ к сопернику, ← от него. Точка разделяет действия. Введите следующую команду под конец предыдущего движения.</p><div class="dialog-actions"><button class="button outlined" id="again">Повтор</button><button class="button outlined" id="stop">Пауза</button><button class="button outlined" id="slow">× 1</button>'+btn('Тренировка','training','gold')+'</div></div>','lesson');
 if(modal.kind==='story'){
  const a=acts[modal.act];
  return dialog(a.hook,'<div class="story-art" style="--arena:url('+img('arena-'+modal.act)+')"></div><div class="dialog-body"><span class="eyebrow">АКТ '+a.numeral+'</span><h2>'+(modal.ending?(modal.act===4?'Рассвет над саванной':'Источник угас'):a.hook)+'</h2><p>'+(modal.ending?a.close:a.scene)+'</p>'+(!modal.ending&&modal.act===0?chooseDifficulty():'')+btn(modal.ending?'Продолжить':'К поединку','storynext','gold')+'</div>','story');
 }
 if(modal.kind==='skip'){
  const {cfg,reward}=modal;
  return dialog('Пропустить противника?', '<div class="dialog-body">'+
   '<span class="eyebrow">'+cfg.enemy.name+' · '+(cfg.mode==='eclipse'?'Затмение':'Кампания')+'</span>'+
   '<h2>Пропустить противника?</h2>'+
   '<p>Вы продолжите путь и получите награду за первое прохождение без бонуса за стиль.</p>'+
   rewardPanel(reward)+
   '<p>Пропуск не засчитывается как победа. За боевыми достижениями можно вернуться на карту и выиграть этот бой.</p>'+
   '<label class="skip-field">Пароль для пропуска<input id="skip-password" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="skip-error" enterkeyhint="done"></label>'+
   '<p id="skip-error" role="alert"></p>'+
   '<div class="dialog-actions">'+btn('Назад','close','outlined')+btn('Пропустить и получить награду','confirmSkip','gold')+'</div></div>');
 }
 if(modal.kind==='prepare'){
  const cfg=modal.cfg,e=cfg.enemy,p=cfg.player;
  const story=cfg.mode==='campaign'||cfg.mode==='eclipse';
 const rating=forecast(cfg);
 const diff=cfg.mode==='training'?'Тренировка':'<strong class="risk risk'+rating.index+'" style="background:'+rating.color+'">'+rating.label+'</strong> · Режим «'+difficulties[progress.settings.challenge].name+'»';
 const hint=({janja:'Когда приближается стая, уходите в перекат.',reirei:'Первая атака рассеивает двойника. Меняйте связки.',makuu:'Перепрыгните низкую волну.',bunga:'Отойдите от переката и отвечайте на выходе.',beshte:'Прыгайте через волны от шагов.',ono:'Уходите от вихря за спину и бейте вверх.',kion:'Пригнитесь под рыком. Ветер слабее у земли.',scar:'Уклоняйтесь от огня. Выходите из меток, перепрыгивайте низкую волну.'})[e.id];
  return dialog(e.name,'<div class="versus" style="--arena:url('+img(arenaArt(cfg.arena))+')"><span class="eyebrow">'+cfg.arena.arena+'</span><div class="versus-cards"><div>'+art(p,230,110,1,cfg.form==='gold')+'<b>'+p.name+'</b></div><strong>VS</strong><div>'+art(e,230,110,-1)+'<b>'+e.name+'</b></div></div></div><div class="dialog-body"><span class="eyebrow">'+diff+' · '+(cfg.rules?.time||99)+' СЕК · '+roundRule(winsRequired(cfg))+'</span><h2>'+e.name+'</h2>'+(cfg.mode!=='training'?gearSummary(cfg):'')+(story?'<p class="quote">«'+e.line+'»</p>':'')+((e.special||cfg.rules?.rule)?'<p>'+[cfg.rules?.rule,e.special].filter(Boolean).join(' · ')+'</p>':'')+(hint?'<p>'+hint+'</p>':'')+'<div class="dialog-actions">'+btn('На арену','launch','gold')+skipButton(cfg)+'</div></div>','prepare');
 }
 if(modal.kind==='item'){
  const g=modal.g,own=progress.owned[g.id],using=progress.equipped.includes(g.id),upgrade=upgradePrice(g,own?.rank);
  const requirements=xp()>=g.level&&progress.coins>=g.price&&progress.stones>=g.stones&&g.id!=='4-6';
  return dialog(g.name,'<div class="dialog-body item-detail"><span class="eyebrow">'+categories[g.slot]+' · '+rarities[g.rarity]+'</span>'+itemArt(g)+'<h2>'+g.name+'</h2><p>'+g.description+'</p><p>'+improvement(g,own)+'</p><p>Уровень '+g.level+' · Комплект «'+g.set+'»<br><small>Пять частей дают +9% здоровья, +12% к набору энергии и открывают приём комплекта после уклонения.</small></p>'+(own?'<div class="dialog-actions">'+btn(using?'Экипировано':'Экипировать','equip:'+g.id,'gold',using||xp()<g.level)+btn('Улучшить · ◉ '+upgrade,'upgrade:'+g.id,'outlined',own.rank===5||progress.coins<upgrade)+btn('Продать · ◉ '+Math.floor(g.price*.5),'sell:'+g.id,'outlined',using||g.price===0||g.id==='4-6')+'</div><p>Улучшение +'+own.rank+' / 5</p>'+((gearTab==='enchant')?'<h3>Зачарования</h3><p>Два зачарования на предмет.</p><div class="charm-grid">'+charms.map(c=>btn(c.name+' · ◈ '+c.cost+'<small>'+effectLabels[c.effect]+' · '+['обычное','редкое','легендарное'][c.rank]+'</small>','charm:'+c.id,'outlined',own.charms.includes(c.id)||own.charms.length>=2||progress.shards<c.cost)).join('')+'</div>'+(own.charms.length?btn('Снять зачарования','uncharm','outlined'):''):''):btn(g.id==='4-6'?'Награда кампании':'Купить · ◉ '+g.price+(g.stones?' · ✦ '+g.stones:''),'buy:'+g.id,'gold',!requirements))+'</div>');
 }
 if(modal.kind==='mode')return modeDialog();
 if(modal.kind==='credits')return dialog('Авторы и лицензии',(modal.finale?'<div class="story-art" style="--arena:url('+img('hero')+')"></div>':'')+'<div class="dialog-body"><span class="eyebrow">FULI</span><h2>'+(modal.finale?'Свет вернулся':'Авторы и лицензии')+'</h2><p>Фанатская игра по мотивам The Lion Guard. Персонажи принадлежат Disney. Иллюстрации, анимация и игровой код созданы для проекта.</p><p>Встроенные резервные треки и звуковые эффекты использованы по лицензиям CC BY 4.0 и CC0.</p><div class="dialog-actions"><a class="button outlined" href="'+asset('credits.html')+'" target="_blank" rel="noopener">Композиции и источники ↗</a>'+(modal.finale?btn('В саванну','home','gold'):'')+'</div></div>');
 if(modal.kind==='result')return resultDialog();
 return '';
}
function modeDialog(){
 const id=modal.id,name=modes.find(x=>x[0]===id)[1],last=openAct(progress);
 let content='';
 if(id==='tournament'){
  const slots=progress.modes.tournament||{};
  content='<div class="filterbar">'+acts.map((a,i)=>btn('Акт '+a.numeral,'tact:'+i,actIndex===i?'current':'',i>last)).join('')+'</div><div class="dialog-grid">'+Array.from({length:12},(_,i)=>btn((slots[actIndex*12+i]?'✓ ':'')+'Бой '+(i+1),'tmatch:'+i,'outlined',i!==0&&!slots[actIndex*12+i-1])).join('')+'</div>';
 }
 if(id==='challenge')content='<div class="dialog-grid">'+trials.map((t,i)=>btn((progress.modes.challenge?.[i]?'✓ ':'')+t.name+'<small>'+t.rule+'</small>','trial:'+i,'outlined')).join('')+'</div>';
 if(id==='spirits')content='<div class="dialog-grid">'+campaign.filter(o=>o.boss).map((o,i)=>btn((progress.modes.spirits?.[i]?'✓ ':'')+o.name,'spirit:'+i,'outlined')).join('')+'</div>';
 if(id==='survival')content='<p>Десять разных противников. После боя восстанавливается 26% здоровья. Награда растёт с каждой победой.</p><p>Рекорд: '+(progress.modes.survival?.[0]||0)+' / 10</p>'+btn('Начать серию','survive','gold');
 if(id==='free')content='<label>Боец <select data-free="player">'+roster.map(o=>'<option value="'+o.id+'" '+(o.id===freePlayer?'selected':'')+'>'+o.name+'</option>').join('')+'</select></label><label>Противник <select data-free="enemy">'+roster.map(o=>'<option value="'+o.id+'" '+(o.id===freeEnemy?'selected':'')+'>'+o.name+'</option>').join('')+'</select></label><label>Арена <select data-free="arena">'+campaign.map(o=>'<option value="'+o.ix+'" '+(o.ix===freeArena?'selected':'')+'>'+o.arena+'</option>').join('')+'</select></label>'+btn('Подготовиться','freefight','gold');
 if(id==='training')content='<p>Здоровье восстанавливается. Энергия доступна сразу. Арена использует выбранное в арсенале снаряжение.</p><label>Соперник <select data-practice><option value="idle">Неподвижный</option><option value="guard" '+(practice==='guard'?'selected':'')+'>Держит стойку</option><option value="sparing" '+(practice==='sparing'?'selected':'')+'>Спарринг</option></select></label>'+btn('Энциклопедия приёмов','manual','outlined')+btn('На тренировку','practice','gold');
 return dialog(name,'<div class="dialog-body"><span class="eyebrow">БОЕВЫЕ РЕЖИМЫ</span><h2>'+name+'</h2>'+content+'</div>');
}
function skipButton(cfg){
 return canSkip(progress,cfg)?btn('Пропустить противника','skip','outlined'):'';
}
function rewardPanel(reward){
 return '<div class="rewards">'+
  '<span>◉ МОНЕТЫ '+sign(reward.coins)+'</span><span>ОПЫТ '+sign(reward.xp)+'</span>'+
  '<span>✦ '+sign(reward.stones)+'</span><span>◈ '+sign(reward.shards)+'</span></div>'+
  (reward.loot?'<p>Реликвия · '+reward.loot+'</p>':'');
}
function resultDialog(){
 const {cfg,res,reward}=lastResult;
 const e=cfg.enemy, main=cfg.mode==='campaign'||cfg.mode==='eclipse';
 const next=main?campaign[e.ix+1]:null;
 const title=res.skipped?'Противник пропущен':res.win?'Победа':'Поражение';
 const details=res.skipped?e.name:cfg.arena.arena+' · '+res.wins+' : '+res.losses;
 const action=res.win&&cfg.mode==='survival'&&cfg.chain<9?btn('Следующий соперник','surviveNext','gold')
  :res.win&&e.boss&&cfg.mode==='campaign'?btn(e.id==='scar'?'Эпилог':'Завершить акт','epilogue','gold')
  :res.win&&next?btn('Следующий бой','next','gold')
  :res.skipped?'':btn('Повторить','retry','gold');
 return dialog('Итоги боя','<div class="result-art" style="--arena:url('+img(arenaArt(cfg.arena))+')">'+
  art(res.win?cfg.player:e,390,170,1,res.win&&cfg.form==='gold')+'</div>'+
  '<div class="dialog-body"><span class="eyebrow">'+details+'</span><h2>'+title+'</h2>'+
  (res.skipped?'':'<p>Стиль · <b>'+ranks[res.style]+'</b> · Попадания '+res.hits+'</p>')+
  rewardPanel(reward)+
  (xp()>reward.levelBefore?'<p class="upgrade-msg">Уровень '+reward.levelBefore+' → '+xp()+'</p>':'')+
  (res.win&&main?'<p class="quote">«'+e.after+'»</p>':'')+
  '<div class="dialog-actions">'+action+(!res.win?skipButton(cfg):'')+btn(main?'На карту':'В меню','close','outlined')+'</div></div>','result');
}
function makeConfig(mode,op,extra={}){
 const rules=extra.rules||{};
 const ids=rules.randomGear?categories.map((_,i)=>{
  const all=gear.filter(x=>x.slot===i&&x.level<=xp()+6);
  return all[Math.floor(Math.random()*all.length)].id;
 }):progress.equipped;
 const {difficulty:bonus=0,...options}=extra;
 const difficulty=opponentDifficulty(op,mode,bonus);
 return {mode,enemy:op,player:hero,arena:op,difficulty,gear:build(progress,ids),settings:progress.settings,form:progress.form,eclipse:mode==='eclipse'||mode==='spirits',...options};
}
function prepare(cfg){open({kind:'prepare',cfg});}
function campaignPrep(op,story=false){
 if(!op||!unlocked(progress,op,eclipse))return;
 const cfg=makeConfig(eclipse?'eclipse':'campaign',op);
 if(story&&!eclipse&&op.order===0&&(op.ix>0||!progress.intro))open({kind:'story',act:op.act,cfg});else prepare(cfg);
}
function leaveFight(){
 if(!battle)return;
 cancelAnimationFrame(frame);battle=null;
 battleResize?.disconnect();battleResize=null;
 if(battleFullscreen?.owned&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
 battleFullscreen=null;
}
function fullscreenControl(){
 const button=app.querySelector('[data-act="fullscreen"]');
 if(!button)return;
 const active=Boolean(document.fullscreenElement);
 button.textContent=active?'Свернуть':'На весь экран';
 button.setAttribute('aria-pressed',String(active));
}
function enterBattleFullscreen(){
 if(!battleFullscreen||!document.fullscreenEnabled||document.fullscreenElement)return;
 const session=battleFullscreen;
 document.documentElement.requestFullscreen().then(()=>{
  if(session===battleFullscreen)session.owned=true;
  else if(document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
 }).catch(()=>{});
}
document.addEventListener('fullscreenchange',fullscreenControl);
async function confirmSkip(){
 const request=modal;
 if(request?.kind!=='skip'||request.checking)return;
 const input=app.querySelector('#skip-password');
 const error=app.querySelector('#skip-error');
 const button=app.querySelector('[data-act="confirmSkip"]');
 const fail=message=>{
   request.checking=false;
   input.disabled=button.disabled=false;
   error.textContent=message;
   input.focus();
 };
 if(!input.value)return fail('Введите пароль для этого пропуска.');
 request.checking=true;
 input.disabled=button.disabled=true;
 error.textContent='';
 let valid;
 try{
   const check=validSkipPassword(input.value);
   input.value='';
   valid=await check;
 }catch{
   if(modal===request)fail('Для проверки пароля откройте игру по HTTPS.');
   return;
 }
 if(modal!==request)return;
 if(!valid)return fail('Неверный пароль. Проверьте регистр букв.');
 const {cfg}=request;
 const result=previewSkip(progress,cfg);
 if(!result)return fail('Этот бой уже пройден.');
 if(!store(result.next))return fail('Не удалось сохранить пропуск. Прогресс не изменён.');
 progress=result.next;
 audio.settings=progress.settings;
 showResult(cfg,{win:true,skipped:true},result.reward);
}
function action(a){
 const [cmd,id]=a.split(':');
 if(cmd!=='launch'){audio.enable();audio.play('menu');}
 if(['home','map','gear','modes','codex','settings','stats'].includes(cmd)){if(cmd==='codex'&&id!==undefined){bestIndex=+id;render();return;}go(cmd);return;}
 switch(cmd){
 case 'continue': {
  const op=readyMain();eclipse=beaten()===campaign.length;actIndex=eclipse?0:op.act;
  if(eclipse){go('map');return;}
  go('map');campaignPrep(op,true);break;
 }
 case 'normal':case 'eclipse':eclipse=cmd==='eclipse';if(eclipse)actIndex=0;render();break;
 case 'region':actIndex=+id;render();break;
 case 'prepare':campaignPrep(findFighter(id),true);break;
 case 'storynext':if(modal.cfg){progress.intro=true;save();prepare(modal.cfg);}else{const i=modal.act;modal=null;actIndex=Math.min(4,i+1);if(i===4){go('home');open({kind:'credits',finale:true});}else go('map');}break;
 case 'launch':launch(modal.cfg);break;
 case 'skip':{
   const cfg=modal?.kind==='prepare'?modal.cfg:modal?.kind==='result'&&!lastResult.res.win?lastResult.cfg:null;
   const preview=cfg&&previewSkip(progress,cfg);
   if(preview)open({kind:'skip',cfg,previous:modal,reward:preview.reward});
   break;
 }
 case 'confirmSkip':confirmSkip();break;
 case 'close':
   if(modal?.kind==='skip'){open(modal.previous);break;}
   modal=null;render();break;
 case 'epilogue':open({kind:'story',act:lastResult.cfg.enemy.act,ending:true});break;
 case 'next':{const op=campaign[lastResult.cfg.enemy.ix+1];actIndex=op.act;campaignPrep(op,true);break;}
 case 'retry':{
  const {cfg}=lastResult;
  prepare({...cfg,gear:cfg.rules?.randomGear?cfg.gear:build(progress),settings:progress.settings});
  break;
 }
 case 'geartab':gearTab=id;render();break;
 case 'slot':slot=+id;render();break;
 case 'item':open({kind:'item',g:item(id)});break;
 case 'buy':case 'equip':case 'upgrade':case 'sell':case 'charm':case 'uncharm':changeGear(cmd,id);break;
 case 'skill':{const s=skills.find(k=>k.id===id);if(s&&points(progress)>0&&xp()>=s.level&&!progress.skills.includes(id)&&(!s.n||progress.skills.includes(s.b+'-'+(s.n-1)))){progress.skills.push(id);save();audio.play('level');render();}break;}
 case 'claim':{const a=achievements.find(x=>x[0]===id);if(a&&a[3](progress)&&!progress.claimed.includes(id)){progress.claimed.push(id);progress.coins+=a[4];save();msg('Награда получена');render();}break;}
 case 'key':newKey=id;render();break;
 case 'resetProgress':newKey=null;open({kind:'resetProgress'});break;
 case 'confirmReset':{
   if(page!=='settings'||modal?.kind!=='resetProgress')break;
   const fresh=resetProgress(progress);
   if(!store(fresh)){msg('Сброс не выполнен. Не удалось записать сохранение.');break;}
   progress=fresh;
   audio.settings=progress.settings;
   actIndex=openAct(progress);eclipse=false;slot=0;gearTab='shop';bestIndex=0;
   lastResult=null;chain=0;carry=1;practice='idle';freePlayer='fuli';freeEnemy='cheezi';freeArena=0;
   go('home');
   msg('Прогресс сброшен. Музыка и настройки сохранены.');
   break;
 }
 case 'resetkeys':progress.settings.keys={...controls};newKey=null;save();render();break;
 case 'form':if(progress.wins.includes('scar')){progress.form=progress.form==='gold'?'shadow':'gold';save();render();}break;
 case 'credits':open({kind:'credits'});break;
 case 'export':{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(progress,null,2)],{type:'application/json'}));link.download='fuli-save.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);break;}
 case 'import':document.querySelector('#savefile').click();break;

 case 'manual':open({kind:'manual'});break;
 case 'training':open({kind:'mode',id:'training'});break;
 case 'mode':{
   if(id==='campaign'||id==='eclipse'){eclipse=id==='eclipse';actIndex=eclipse?0:openAct(progress);go('map');}
   else if(id==='duel'){const op=randomEnemy(); prepare(makeConfig('duel',op,{rules:trials[Math.floor(Math.random()*trials.length)]}));}
   else{actIndex=openAct(progress);open({kind:'mode',id});}
   break;
 }
 case 'tact':actIndex=+id;render();break;
 case 'tmatch':{const list=campaign.filter(o=>o.act===actIndex);const n=+id;const op=n===11?list.at(-1):list[n%(list.length-1)];prepare(makeConfig('tournament',op,{index:actIndex*12+n,difficulty:n*.14}));break;}
 case 'trial':prepare(makeConfig('challenge',randomEnemy(),{rules:trials[+id],index:+id}));break;
 case 'spirit':prepare(makeConfig('spirits',campaign.filter(o=>o.boss)[+id],{rules:trials[(+id+3)%trials.length],index:+id,difficulty:1.5}));break;
 case 'practice':prepare(makeConfig('training',campaign[0],{practice}));break;
 case 'freefight':prepare(makeConfig('free',findFighter(freeEnemy),{arena:campaign[freeArena],player:findFighter(freePlayer),form:freePlayer==='fuli'?progress.form:'shadow'}));break;
 case 'survive':chain=0;carry=1;survival();break;
 case 'surviveNext':chain++;carry=Math.min(1,Math.max(.2,lastResult.res.hp+.26));survival();break;
 case 'pause':togglePause();break;
 case 'fullscreen':if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else enterBattleFullscreen();break;
 case 'resume':togglePause();break;
 case 'quit':leaveFight();go(page);break;
 }
}
function randomEnemy(){const pool=campaign.filter(o=>unlocked(progress,o));return pool[Math.floor(Math.random()*pool.length)];}
function survival(){
 const cap=openAct(progress);
 const opponents=campaign.filter(o=>!o.boss);
 const start=Math.min(opponents.length-10,campaign.filter(o=>!o.boss&&o.act<cap).length);
 const op=opponents[start+chain];
 prepare(makeConfig('survival',{...op,level:Math.min(op.level,xp()+chain+1)},{chain,carry,difficulty:.13*chain}));
}
function changeGear(type,id){
 const g=type==='charm'||type==='uncharm'?modal.g:item(id);
 if(!g)return;
 const own=progress.owned[g.id],eq=progress.equipped.includes(g.id),cost=upgradePrice(g,own?.rank);
 if(type==='buy'&&!own&&xp()>=g.level&&progress.coins>=g.price&&progress.stones>=g.stones&&g.id!=='4-6'){
  progress.coins-=g.price;progress.stones-=g.stones;progress.owned[g.id]={rank:0,charms:[]};audio.play('coin');
 }else if(type==='equip'&&own&&xp()>=g.level){progress.equipped[g.slot]=g.id;msg('Экипировано');}
 else if(type==='upgrade'&&own&&own.rank<5&&progress.coins>=cost){progress.coins-=cost;own.rank++;audio.play('level');}
 else if(type==='sell'&&own&&!eq&&g.price>0&&g.id!=='4-6'){delete progress.owned[g.id];progress.coins+=Math.floor(g.price*.5);modal=null;audio.play('coin');}
 else if(type==='charm'&&own){const c=charms[+id];if(c&&!own.charms.includes(c.id)&&own.charms.length<2&&progress.shards>=c.cost){own.charms.push(c.id);progress.shards-=c.cost;audio.play('magic');}}
 else if(type==='uncharm'&&own)own.charms=[];
 save();render();
}
app.addEventListener('click',ev=>{
 const button=ev.target.closest('[data-act]');if(button&&!button.disabled)action(button.dataset.act);
 else if(ev.target.matches('.backdrop')&&modal)action('close');
});
app.addEventListener('input',ev=>{
 const el=ev.target,k=el.dataset.setting,free=el.dataset.free;
 if(k==='challenge'){progress.settings.challenge=+el.value;app.querySelector('#difficulty-tip').textContent=difficulties[+el.value].tip;save();return;}
 if(k){progress.settings[k]=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;audio.volume();save();}
 if(free==='player')freePlayer=el.value;
 if(free==='enemy')freeEnemy=el.value;
 if(free==='arena')freeArena=+el.value;
 if(el.hasAttribute('data-practice'))practice=el.value;
});
app.addEventListener('change',async ev=>{
 if(ev.target.id==='savefile'&&ev.target.files[0]){
  try{progress=normalize(JSON.parse(await ev.target.files[0].text()));audio.settings=progress.settings;audio.volume();actIndex=openAct(progress);save();render();msg('Сохранение загружено');}
  catch{msg('Не удалось прочитать сохранение');}
 }
});
window.addEventListener('keydown',ev=>{
 if(ev.target.id==='skip-password'&&ev.key==='Enter'&&!ev.isComposing){
   ev.preventDefault();if(!ev.repeat)confirmSkip();return;
 }
 if(newKey){ev.preventDefault();if(ev.code&&!ev.repeat){if(Object.entries(progress.settings.keys).some(([id,key])=>key===ev.code&&id!==newKey)){msg('Клавиша уже используется');return;}progress.settings.keys[newKey]=ev.code;newKey=null;save();render();}return;}
 const k=Object.keys(controls).find(key=>progress.settings.keys[key]===ev.code);
 if(battle&&k){ev.preventDefault();if(ev.repeat)return;if(k==='pause')togglePause();else if(!battle.paused)battle.press(k);}
 else if(ev.code==='Escape'&&modal){ev.preventDefault();action('close');}
});
window.addEventListener('keyup',ev=>{if(battle){const k=Object.keys(controls).find(key=>progress.settings.keys[key]===ev.code);if(k)battle.release(k);}});
window.addEventListener('blur',()=>battle?.clearInput());
function hudFighter(f,cls,target){
 return '<div class="fighter-hud '+cls+'"><span class="name">'+f.name+'</span><div class="health"><i></i></div><div class="energy"><i></i></div><small class="round-wins">'+('◇ '.repeat(target).trimEnd())+'</small></div>';
}
function launch(cfg){
 audio.enable();modal=null;scrollTo(0,0);
 const target=winsRequired(cfg);
 app.innerHTML='<main class="battle-page"><div class="battle-top"><span>'+cfg.arena.arena+'</span>'+btn('Пауза','pause','outlined')+'</div><section class="arena"><canvas id="battle" aria-label="Боевая арена"></canvas><div class="hud">'+hudFighter(cfg.player,'player',target)+'<div class="clock"><span class="timer">'+(cfg.rules?.time??99)+'</span><small>РАУНД <b id="round">1</b></small></div>'+hudFighter(cfg.enemy,'enemy',target)+'</div><div class="phase-note"></div><div class="battle-banner"><b>РАУНД 1</b><small></small></div><div class="match-style"><b class="ammo"></b> · <small>СТИЛЬ</small> <b class="style-rank">Пассивный</b></div><div class="battle-overlay" hidden></div></section><div class="keyboard-hints"><span>'+kbd('left')+kbd('right')+' Ходьба</span><span>'+kbd('jump')+kbd('duck')+' Прыжок / стойка</span><span>'+kbd('light')+kbd('heavy')+' Атаки</span><span>'+kbd('ranged')+kbd('magic')+' Импульс / магия</span><span>'+kbd('dodge')+' Уклонение</span></div><div class="touch-controls"><div class="stick" aria-label="Восьмипозиционный джойстик"><i></i></div><div class="touch-actions">'+[['dodge','↝','Уклонение'],['ranged','◈','Импульс'],['magic','✦','Магия'],['light','J','Лёгкая атака'],['heavy','K','Тяжёлая атака']].map(([k,s,l])=>'<button data-touch="'+k+'" aria-label="'+l+'">'+s+'</button>').join('')+'</div></div></main>';
 const canvas=document.querySelector('#battle');
 const fullscreenButton=document.fullscreenEnabled?btn('На весь экран','fullscreen','outlined'):'';
 app.querySelector('.battle-top').lastElementChild.insertAdjacentHTML('beforebegin',fullscreenButton);
 const arena=app.querySelector('.arena');
 const resize=()=>{
  const density=Math.min(window.devicePixelRatio||1,1.75)*progress.settings.scale;
  const {width,height}=arena.getBoundingClientRect();
  canvas.width=Math.max(1,Math.round(width*density));
  canvas.height=Math.max(1,Math.round(height*density));
 };
 resize();
 battleResize=new ResizeObserver(resize);
 battleResize.observe(arena);
 battleFullscreen={owned:false};
 fullscreenControl();
 enterBattleFullscreen();
 const text=app.querySelector('.battle-banner');
 let hide=0;
 const show=(big,small='',period=650)=>{clearTimeout(hide);text.querySelector('b').textContent=big;text.querySelector('small').textContent=small;text.classList.add('show');hide=setTimeout(()=>text.classList.remove('show'),period);};
 const score=phase=>{const s=scoreFor(cfg,phase);audio.scene(s.theme,s.ambient,s.fallback);};
 const cue=(key,v)=>{
  const op=cfg.enemy;
  if(key==='result'){finish(cfg,v);return;}
  if(key==='sound'){audio.play(v.name,v);return;}
  if(key==='round'){score(0);const r=document.querySelector('#round');if(r)r.textContent=v;show(op.special&&v===1?op.name.toUpperCase():'РАУНД '+v,roundRule(target),970);audio.play('round');}
  else if(key==='fight'){show('БОЙ!',null,540);audio.play('start');}
  else if(key==='warning'){show(v||'ТЕНЬ НАДВИГАЕТСЯ',v?.startsWith('Буря')?'УЙДИТЕ ИЗ МЕТКИ':({makuu:'ПРЫЖОК',beshte:'ПРЫЖОК',kion:'ПРИГНИТЕСЬ',scar:battle.enemy.phase===2?'ПРЫЖОК • УЙДИТЕ ИЗ МЕТКИ':'УКЛОНЕНИЕ',bunga:'ОТОЙДИТЕ',ono:'ЗАЙДИТЕ ЗА СПИНУ'})[op.id]||'УКЛОНЕНИЕ',710);audio.play(op.id==='kion'?'roar':'warning');}
  else if(key==='phase'){score(v);}
  else if(key==='endRound'){show(v?'РАУНД ВАШ':'РАУНД СОПЕРНИКА','',1380);audio.play('round');}
  else if(key==='step')audio.play(['dirt','grass','wet','stone','stone'][v]);
  else if(key==='creature')audio.play(v);
  else audio.play(key);
 };
 battle=new Battle(cfg,cue);
 if(cfg.carry)battle.player.hp=battle.player.maxHp*cfg.carry;

 bindTouch();
 let previous=performance.now(),acc=0,ui=0;
 const loop=now=>{
  const b=battle;if(!b)return;
  acc+=Math.min(65,now-previous);
  previous=now;
  while(acc>=1000/60&&battle===b){b.step();acc-=1000/60;}
  if(battle!==b)return;
  draw(canvas,b);
  if(++ui%3===0)updateHud(arena,b);
  frame=requestAnimationFrame(loop);
 };
 frame=requestAnimationFrame(loop);
}
function togglePause(){
 if(!battle)return;
 battle.paused=!battle.paused;battle.clearInput();
 const el=document.querySelector('.battle-overlay');el.hidden=!battle.paused;
 if(battle.paused)el.innerHTML='<div><span class="eyebrow">ПОЕДИНОК</span><h2>Пауза</h2>'+btn('Продолжить','resume','gold')+btn('Выйти с арены','quit','outlined')+'</div>';
}
function finish(cfg,res){
 leaveFight();
 const reward=award(progress,cfg,res);
 save();
 showResult(cfg,res,reward);
}
function showResult(cfg,res,reward){
 lastResult={cfg,res,reward};
 audio.scene('menu','wind');
 audio.play(xp()>reward.levelBefore?'level':res.win?'win':'loss');
 if(cfg.mode==='campaign'||cfg.mode==='eclipse')page='map';
 else if(cfg.mode!=='training')page='modes';
 open({kind:'result'});
}
function bindTouch(){
 for(const button of app.querySelectorAll('[data-touch]')){
  const k=button.dataset.touch;
  button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);battle?.press(k);};
  button.onlostpointercapture=button.onpointerup=button.onpointercancel=()=>battle?.release(k);
 }
 const stick=app.querySelector('.stick'),handle=stick.querySelector('i');
 let pid=null,dirs=new Set();
 function move(e){
  if(e.pointerId!==pid)return;
  const box=stick.getBoundingClientRect();
  const x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2;
  const angle=Math.atan2(y,x), sector=(Math.round(angle/(Math.PI/4))+8)%8;
  const dir=[['right'],['right','duck'],['duck'],['left','duck'],['left'],['left','jump'],['jump'],['right','jump']][sector];
  const next=new Set(Math.hypot(x,y)>box.width*.16?dir:[]);
  for(const k of dirs)if(!next.has(k))battle?.release(k);
  for(const k of next)if(!dirs.has(k))battle?.press(k);
  dirs=next;
  const limit=box.width*.28,g=Math.min(1,limit/Math.max(1,Math.hypot(x,y)));
  handle.style.transform='translate('+x*g+'px,'+y*g+'px)';
 }
 stick.onpointerdown=e=>{if(pid!==null)return;e.preventDefault();pid=e.pointerId;stick.setPointerCapture(pid);move(e);};
 stick.onpointermove=move;
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(pid!==e.pointerId)return;pid=null;for(const k of dirs)battle?.release(k);dirs.clear();handle.style.transform='';};
}
document.addEventListener('pointerdown',()=>audio.enable(),{once:true});
document.addEventListener('keydown',()=>audio.enable(),{once:true});
go('home');
