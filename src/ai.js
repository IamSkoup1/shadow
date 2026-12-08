const traits={
 erratic:[.63,.22,.13,.22],heavy:[.38,.28,.45,.07],quick:[.61,.33,.20,.23],
 counter:[.38,.71,.28,.11],rush:[.76,.24,.36,.15],adapt:[.57,.68,.34,.19],air:[.63,.31,.25,.57]
};
const lightChain=new Set(['jab','rake','double']);

export function opponentDifficulty(op,mode,bonus=0){
 if(mode==='training')return 1;
 return Math.min(6,.9+op.act*.62+(op.order??0)*.12+(op.boss?.68:0)+(op.id==='reirei'?.42:0)+(mode==='eclipse'?1.35:0)+bonus);
}

function remember(f,action,memory){
 if(!action||(!action.damage&&action.id!=='ranged')||action.t<4)return null;
 if(f.observed!==action){
  f.observed=action;
  f.moveRead=null;
  const group=lightChain.has(action.id)?'light-chain':action.id;
  const repeated=memory.filter(move=>move===group).length;
  f.moveRead={known:memory.length>=3&&repeated>=3,attempted:false};
  memory.push(group);
  if(memory.length>5)memory.shift();
 }
 return f.moveRead;
}

function counterMove(f,gap,low=false){
 if(low){
  if(f.rig.bird)return 'lowPeck';
  if(f.c.species==='hippo')return 'slam';
  return ['skink','gecko'].includes(f.c.species)&&gap<105?'tail':'lowBite';
 }
 if(f.rig.bird)return gap>110?'swoop':'peck';
 if(f.rig.snake)return 'coil';
 if(f.rig.reptile||f.c.species==='hippo')return 'charge';
 return gap>100||f.c.id==='reirei'?'riposte':'bite';
}

function bait(f,p,b,gap,threshold){
 if(f.age<(f.baitUntil||0)||gap>threshold+40||f.y>2||p.y>12||p.action?.t>=4)return false;
 const recent=b.opponentReads.at(-1);
 const repeated=b.opponentReads.filter(move=>move===recent).length>=3;
 if(!repeated)return false;
 const low=recent==='sweep'||recent==='lowSwipe'||recent==='lowBite';
 if(!low&&recent!=='light-chain')return false;
 f.intent=0;
 f.think=15;
 f.baitUntil=f.age+(f.id==='reirei'?32:48);
 f.readGuardUntil=f.age+15;
 if(low){f.duck=true;f.lowGuardUntil=f.readGuardUntil;}
 return true;
}

function respond(f,p,b,read,dir,gap,threshold,react){
 const a=p.action, reirei=f.c.id==='reirei';
 if(!read||read.attempted||f.y>8||
    Math.abs(f.y-p.y)>52||a.t>=a.pre+a.active||gap>threshold+Math.min(78,Math.abs(p.vx)*9+a.reach*.78))return false;
 const adapt=read.known;
 const closeDefense=adapt&&gap<155&&!a.pierce&&(a.low||lightChain.has(a.id));
 if(!closeDefense&&f.age<(f.defenseUntil||0))return false;
 read.attempted=true;
 const chance=Math.min(.91,.19+react*.52+b.cfg.difficulty*.027+(adapt?.22:0));
 if(!adapt&&b.random()>=chance)return false;

 f.intent=0;
 const risky=a.low||a.pierce||a.id==='ranged';
 const escape=!closeDefense&&(adapt||risky||b.random()<.23);
 const retreatRoom=dir>0?f.x-b.left:b.right-f.x;
 const evasive=escape&&(reirei||retreatRoom>34||a.low);
 const evade=evasive&&b.start(f,retreatRoom>38?'dodge':'roll',dir);
 if(escape&&!evade&&a.low&&b.jump(f)){
  f.think=13;
 }else if(!evade){
  if(risky&&!closeDefense)return false;
  f.think=Math.max(1,a.pre+a.active-a.t+1);
  if(closeDefense)f.readGuardUntil=f.age+f.think+1;
  if(a.low){f.duck=true;f.lowGuardUntil=f.age+f.think+1;}
 }
 f.defenseUntil=f.age+(reirei?35:49);
 if(adapt&&(evade||closeDefense)&&f.age>=(f.readNoticeUntil||0)){
  b.popup(reirei?'РЕЙ-РЕЙ ЧИТАЕТ АТАКУ':'СОПЕРНИК ЧИТАЕТ АТАКУ',f);
  f.readNoticeUntil=f.age+85;
 }
 if(adapt||f.c.ai==='counter'||b.cfg.difficulty>=2)f.openingUntil=f.age+(evade?57:36);
 if(adapt)f.patternUntil=f.openingUntil;
 return true;
}

export function aiStep(f,p,b){
 if(b.cfg.mode==='training'&&b.cfg.practice!=='sparing'){f.intent=0;f.duck=false;return;}
 const skill=b.cfg.difficulty, dir=p.x>=f.x?1:-1, gap=Math.abs(p.x-f.x);
 const [press,react,heavy,hop]=traits[f.c.ai]||traits.quick;
 const rnd=b.random;
 const threshold=114+(f.rig.reptile?12:f.rig.bird?-12:0)+f.c.ix%4*4;
 const read=remember(f,p.action,b.opponentReads);

 if(f.think>0)f.think--;
 if(f.action||f.stun||f.land>4)return;
 f.duck=f.age<(f.lowGuardUntil||0);
 if(respond(f,p,b,read,dir,gap,threshold,react))return;

 const action=p.action;
 const low=p.y<12&&(p.duck||action?.low&&action.t>=4);
 const recovery=action&&(action.damage||action.id==='ranged')&&action.t>=action.pre+action.active;
 if(f.age<(f.openingUntil||0)&&gap<threshold+57&&(recovery||!action)){
  f.intent=dir;
  if(b.start(f,counterMove(f,gap,low),dir)){
   if(f.id==='reirei'&&f.action.id==='riposte'&&f.age<(f.patternUntil||0)){
    f.action.damage*=1.27;
    f.action.rec-=7;f.action.total-=7;
   }
   f.openingUntil=0;
   return;
  }
 }
 if(f.think>0)return;
 if(bait(f,p,b,gap,threshold))return;
 f.think=Math.max(6,Math.floor(15+rnd()*8-skill*1.48));
 if(read?.known&&!recovery&&gap<threshold+36){f.intent=0;return;}
 if(f.specialClock<=0&&f.c.special&&gap<520&&Math.abs(f.y-p.y)<85&&b.start(f,'cast',dir)){
  f.specialClock=(f.c.id==='reirei'?436:f.c.boss?540:720)-Math.min(skill,6)*30;
  return;
 }
 if(!low&&f.rig.bird&&f.y<3&&gap>82&&rnd()<hop)b.jump(f);
 if(!low&&gap>threshold&&!f.rig.bird&&rnd()<hop*.19&&f.y<3)b.jump(f);
 if(gap>threshold+23){
  f.intent=dir;
  const closing=190+skill*7;
  if(gap<closing&&rnd()<press*((recovery||low)?.78:.35))b.start(f,counterMove(f,gap,low),dir);
  return;
 }
 f.intent=0;
 if(press*.48+.37+skill*.045+(recovery?.15:0)>rnd()){
  let attack=f.rig.bird?'peck':'bite';
  if(low||recovery&&rnd()<.52)attack=counterMove(f,gap,low);
  else if(rnd()<heavy+skill*.028)attack=f.rig.bird?'swoop':f.rig.snake?'coil':f.c.species==='hippo'?'slam':f.rig.reptile?(rnd()<.55?'tail':'charge'):gap>110?'charge':'maul';
  else if(!f.rig.reptile&&!f.rig.bird&&!f.rig.snake&&rnd()<.26)attack='lowSwipe';
  if(f.c.ai==='erratic'&&rnd()<.11)attack='roll';
  b.start(f,attack,dir);
 }else if(gap<threshold-28&&rnd()<.54)f.intent=-dir;
}
