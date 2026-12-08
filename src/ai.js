const traits={
 erratic:[.63,.16,.13,.22],heavy:[.27,.21,.45,.07],quick:[.58,.24,.20,.23],
 counter:[.25,.62,.28,.11],rush:[.73,.14,.36,.15],adapt:[.49,.54,.34,.19],air:[.56,.20,.25,.57]
};
export function aiStep(f,p,b){
 const skill=b.cfg.difficulty;
 const dir=Math.sign(p.x-f.x);
 const gap=Math.abs(p.x-f.x);
 if(b.cfg.mode==='training'){
  f.intent=0;f.duck=false;
  if(b.cfg.practice==='guard')return;
  if(b.cfg.practice!=='sparing'){f.intent=0;return;}
 }
 if(f.think>0){f.think--;return;}
 const [press,react,heavy,hop]=traits[f.c.ai]||traits.quick;
 const rnd=b.random;
 f.think=Math.max(6,Math.floor(18+rnd()*14-skill*2.5+f.c.ix%4));
 f.duck=false;
 if(f.action||f.stun)return;
 if(f.specialClock<=0&&f.c.special&&b.age>145&&gap<570&&b.start(f,'cast',dir)){
   f.specialClock=(f.c.boss?540:720)-Math.min(skill,6)*30;
   return;
 }
 const threshold=118+(f.rig.reptile?12:f.rig.bird?-15:0)+f.c.ix%4*5;
 let evade=.55*react+skill*.028;
 const repetitive=p.history.length>3&&p.history.slice(-4).every(x=>x===p.history.at(-1));
 if(repetitive&&(f.c.ai==='adapt'||b.cfg.eclipse))evade+=.22;
 const detected=p.action&&p.action.damage&&p.action.t>=4&&p.action.t<p.action.pre+3;
 if(gap<threshold+25&&detected&&rnd()<evade){
  f.intent=0;
  if(p.action.low&&f.y<1){b.jump(f);return;}
  if(p.action.high&&rnd()<.7){f.duck=true;return;}
  if(rnd()<.36&&f.x>b.left+50&&f.x<b.right-50)b.start(f,'dodge',dir);
  return;
 }
 if(f.rig.bird&&f.y<3&&gap>82&&rnd()<hop)b.jump(f);
 if(gap>threshold&&!f.rig.bird&&rnd()<hop*.32&&f.y<3)b.jump(f);
 if(gap>threshold+28){
  f.intent=dir;
  if(gap<260&&rnd()<press*.21)b.start(f,f.rig.bird?'swoop':'charge',dir);
  return;
 }
 f.intent=0;
 if(press*.54+.26+skill*.046>rnd()){
  let attack=f.rig.bird?'peck':f.rig.snake?'bite':'bite';
  if(rnd()<heavy+skill*.035)attack=f.rig.bird?'swoop':f.rig.snake?'coil':f.c.species==='hippo'?'slam':f.rig.reptile?(rnd()<.55?'tail':'charge'):gap>125?'charge':'maul';
  else if(!f.rig.reptile&&!f.rig.bird&&!f.rig.snake&&rnd()<.28)attack='lowSwipe';
  if(f.c.ai==='erratic'&&rnd()<.14)attack='roll';
  if(f.c.ai==='adapt'&&rnd()<.16)attack='feint';
  b.start(f,attack,dir);
 }else if(gap<threshold-22&&rnd()<.62)f.intent=-dir;
}
