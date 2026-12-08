const create=(id,name,pre,active,rec,damage,reach,impulse,extra={})=>({id,name,pre,active,rec,damage,reach,impulse,...extra});
const m=[
 create('jab','Короткий коготь',8,5,14,11,29,1.4),
 create('rake','Двойная засечка',9,7,16,14,37,1.8),
 create('lunge','Длинный выпад',13,7,18,16,49,4.5),
 create('lowSwipe','Подсечка',11,7,19,14,48,1.4,{low:true}),
 create('rising','Восходящий коготь',9,9,17,15,39,2,{high:true}),
 create('backClaw','Ответная лапа',10,6,14,13,34,-1.8,{counter:true}),
 create('double','Две скорости',11,6,18,20,44,3,{follow:'rake'}),
 create('maul','Обвал',20,7,25,25,42,2.6,{heavy:true}),
 create('sweep','Круг песка',15,9,23,21,57,2.1,{low:true,heavy:true}),
 create('pounce','Прыжок гепарда',18,8,25,24,58,5.6,{heavy:true,lift:7.2}),
 create('spin','Танец хвоста',18,10,24,23,63,1.1,{heavy:true,pierce:true}),
 create('retreat','Отскок с разворота',13,8,19,19,49,-4.2,{counter:true,lift:5.4}),
 create('dive','Когти с неба',8,12,17,21,51,4.2,{low:true,heavy:true,dive:true}),
 create('airRake','Воздушная засечка',7,10,17,16,44,3,{high:true}),
 create('airTurn','Круг в воздухе',11,12,19,20,57,2.6,{high:true}),
 create('riposte','Теневой ответ',8,7,18,22,54,4.4,{counter:true}),
 create('bite','Щелчок челюстей',12,8,18,15,45,3,{part:'head'}),
 create('lowBite','Низкий бросок',9,7,14,17,53,4.6,{part:'head',low:true,shove:1.35}),
 create('tail','Подсечка хвостом',15,9,23,20,55,2.5,{low:true,heavy:true}),
 create('charge','Натиск',19,9,26,23,49,4.7,{heavy:true,part:'head'}),
 create('slam','Тяжёлая посадка',23,13,26,27,57,2.0,{heavy:true,low:true,lift:6.4,part:'head',armor:true}),
 create('peck','Удар клювом',9,12,15,14,44,3.2,{part:'head'}),
 create('lowPeck','Бреющий удар',11,9,15,17,52,4,{part:'head',low:true,dive:true,shove:1.35}),
 create('swoop','Пикирование',15,13,21,20,55,4.6,{part:'head',heavy:true,dive:true}),
 create('coil','Бросок из кольца',14,9,21,22,58,4.7,{part:'head',heavy:true}),
 create('feint','Ложный шаг',4,0,14,0,0,-3.2),
 create('roll','Перекат',3,0,18,0,0,5,{dodge:true}),
 create('dodge','Теневой отскок',2,0,18,0,0,-6,{dodge:true}),
 create('ranged','Заряд импульса',13,1,19,0,0,0,{magic:true}),
 create('spell','Печать саванны',22,1,23,0,0,0,{magic:true}),
 create('cast','Сила босса',45,1,26,0,0,0,{magic:true,armor:true})
];
export const moves=Object.fromEntries(m.map(x=>[x.id,x]));
export const commands=[
 ['J','Короткий коготь'],['J · J','Двойная засечка → Две скорости'],['Вперёд + J','Длинный выпад'],['S + J','Подсечка'],['W + J','Восходящий коготь'],['Назад + J','Ответная лапа'],['K','Обвал'],['Вперёд + K','Прыжок гепарда'],['S + K','Круг песка'],['W + K','Танец хвоста'],['Назад + K','Отскок с разворота'],['J в воздухе','Воздушная засечка'],['K в воздухе','Круг в воздухе'],['S + K в воздухе','Когти с неба'],['Уклонение → J','Теневой ответ'],['L / U','Дальний импульс / магия']
];
export function playerMove(f,command,x,s,up){
 if(command==='dodge')return x>0?'roll':'dodge';
 if(command==='ranged'||command==='magic')return command==='magic'?'spell':command;
 const heavy=command==='heavy', species=f.c.species;
 if(species!=='cheetah'){
  if(x<0&&!heavy)return 'feint';
  if(['egret','vulture'].includes(species))return heavy?'swoop':'peck';
  if(species==='cobra')return heavy?'coil':'bite';
  if(f.rig.reptile)return heavy?(x>0?'charge':'tail'):'bite';
  if(species==='hippo')return heavy?'slam':'charge';
  return heavy?(x>0?'charge':'maul'):s?'lowSwipe':'bite';
 }
 if(f.y>12)return heavy?(s?'dive':'airTurn'):'airRake';
 if(s)return heavy?'sweep':'lowSwipe';
 if(up)return heavy?'spin':'rising';
 if(x<0)return heavy?'retreat':'backClaw';
 if(x>0)return heavy?'pounce':'lunge';
 if(!heavy&&f.age-f.lastDodge<28)return 'riposte';
 if(!heavy&&f.age-f.lastLight<48&&f.string<3)return f.string===1?'rake':'double';
 return heavy?'maul':'jab';
}
