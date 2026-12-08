import {model,pose,hurts,strike} from './rig.js';
import {moves,playerMove} from './moves.js';
import {aiStep} from './ai.js';
export const ranks=['Пассивный','Активный','Агрессивный','Яростный','Неуловимый','Легендарный'];
const rankAt=[0,20,48,82,125,180];
export const rank=score=>rankAt.filter(v=>score>=v).length-1;
const intersect=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2<(a.r+b.r)**2;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const attacks=['light','heavy','ranged','magic','dodge'];
export function winsRequired({mode,enemy}){
 if(mode==='training')return 0;
 if(!enemy.boss)return 3;
 if(enemy.id==='scar')return 6;
 return enemy.act<3?4:5;
}
export class Battle{
 constructor(cfg, signal=()=>{}, random=Math.random){
  this.cfg=cfg; this.signal=signal; this.random=random;
  this.winsRequired=winsRequired(cfg);
  this.settings=cfg.settings||{};
  this.left=cfg.rules?.narrow?265:112;this.right=1200-this.left;
  this.ground=430;this.age=0;this.time=cfg.rules?.time??99;this.round=1;
  this.wins=0;this.losses=0;this.hits=0;this.score=0;this.combo=0;
  this.opponentReads=[];
  this.keys=new Set();this.queue=[];this.particles=[];this.projectiles=[];this.echoes=[];this.floaters=[];
  this.stage='ready';this.delay=90;this.shake=0;this.freeze=0;this.paused=false;
  this.player=this.fighter(cfg.player,true);this.enemy=this.fighter(cfg.enemy,false);
  this.place();this.signal('round',1);
 }
 fighter(c,player){
  const f=model(c,player?this.cfg.form:'shadow');
  const g=player?this.cfg.gear:{};
  const enemyDifficulty=this.cfg.difficulty;
  f.gear=g;f.player=player;
  f.maxHp=player?Math.round((130+(g.level||1)*1.5)*(1+(g.hp||0))):Math.round((88+(this.cfg.enemy.level||1)*1.46+(c.boss?33:0)+(c.species==='hippo'?47:0))*(1+Math.max(0,enemyDifficulty-2)*.065));
  f.hp=f.maxHp;f.energy=player?18:40;
  f.phase=0;f.vy=0;f.intent=0;f.cool=0;f.stun=0;f.aura=0;f.barrier=g.barrier||0;f.think=22;f.land=0;f.turn=0;
  f.flash=0;f.dropped=0;f.specialClock=c.id==='reirei'?135:170+(c.ix%5)*19;f.lastDodge=-500;f.lastLight=-500;f.history=[];f.string=0;
  return f;
 }
 place(){
  const spread=this.cfg.rules?.narrow?140:230;
  this.player.x=600-spread;this.enemy.x=600+spread;
  this.player.dir=1;this.enemy.dir=-1;
 }
 press(k){
  if(this.keys.has(k))return;
  this.keys.add(k);
  if(attacks.includes(k)||k==='jump'){
   const dir=Number(this.keys.has('right'))-Number(this.keys.has('left'));
   this.queue.push({k,dir,down:this.keys.has('duck'),up:this.keys.has('jump'),age:this.age});
  }
 }
 release(k){this.keys.delete(k);}
 clearInput(){this.queue=[];this.keys.clear();}
 jump(f){
  if(f.y>2||f.stun||f.action||f.land>4)return false;
  f.vy=(f.rig.bird?8.3:11.4)*(1+(f.gear.jump||0)); f.y=1;
  if(f.player)this.signal('jump');
  return true;
 }
 start(f,id,d=f.dir){
  if(f.action||f.stun||f.land>4)return false;
  const m=moves[id], g=f.gear;
  const eclipse=this.cfg.eclipse;
  const dash=id==='roll'||id==='dodge';
  const bias=f.dropped?0:g.claw||0;
  if(id==='ranged'&&(f.cool>0||f.energy<19||this.cfg.rules?.noMagic))return false;
  const spellCost=g.spell===undefined?50:[39,45,52,52,44,65,61][g.spell];
  if(id==='spell'&&(f.cool>0||f.energy<spellCost||this.cfg.rules?.noMagic))return false;
  if(id==='ranged'||id==='spell'){f.energy-=id==='ranged'?19:spellCost;f.cool=Math.max(24,(id==='ranged'?100:155)-(g.cooldown||0));}
  if(f.dir!==d&&d)f.dir=d;
  const pace=(!f.player&&eclipse?.87:1)*(f.aura?.91:1);
  const pre=Math.max(2,Math.round(m.pre*pace*(bias===0&&id==='jab'?.86:bias===1&&m.heavy?1.1:1)));
  const rec=Math.max(7,Math.round(m.rec*(1-Math.min(.36,g.recovery||0))*(bias===4&&f.y>0?.75:1)));
  f.action={...m,t:0,pre,active:m.active,rec,total:pre+m.active+rec,hit:false,fired:false,
   pierce:m.pierce||bias===1&&m.heavy,reach:m.reach+(bias===2&&id==='lunge'?16:0),
   impulse:m.impulse*(1+(g.dash||0))};
  if(dash){f.action.immune=11+(g.dodge||0);f.lastDodge=f.age;}
  if(m.lift&&f.y<2){f.vy=m.lift;f.y=1;}
  if(m.dive&&f.y>2)f.vy=-8.3;
  if(f.player&&m.damage){
   f.history.push(id);
   if(f.history.length>12)f.history.shift();
   if(['jab','rake','double'].includes(id)){f.string=['jab','rake','double'].indexOf(id)+1;f.lastLight=f.age;}
  }
  if(id==='cast')this.signal('warning',f.c.special);
  if(m.damage||dash)this.signal('swing');
  if(!f.player&&m.damage&&this.random()<.14)this.signal('creature',f.rig.bird?'bird':f.rig.reptile||f.rig.snake?'reptile':f.c.species);
  return true;
 }
 playerStep(f){
  const x=Number(this.keys.has('right'))-Number(this.keys.has('left'));
  f.intent=x;f.duck=this.keys.has('duck')&&!f.action;
  this.queue=this.queue.filter(e=>this.age-e.age<=19);
  if(!this.queue.length)return;
  const index=this.queue.findIndex(e=>e.k!=='jump');
  const i=index<0?0:index;
  const e=this.queue[i];
  if(e.k==='jump'){
   if(this.age-e.age>=3&&this.jump(f))this.queue.splice(i,1);
   return;
  }
  const move=playerMove(f,e.k,(e.dir||x)*f.dir,e.down||f.duck,e.up||this.keys.has('jump'));
  const active=f.action;
  if(active?.connected&&!active.heavy&&active.id!=='double'&&active.id!==move&&active.t>=active.pre+active.active+5&&['light','heavy'].includes(e.k))f.action=null;
  if(this.start(f,move)){
   this.queue.splice(i,1);
   this.queue=this.queue.filter(v=>v.k!=='jump'||v.age>e.age);
  }
 }
 animate(f,other){
  f.age++;
  for(const k of ['flash','land','turn','dropped','aura','cool','specialClock'])f[k]=Math.max(0,f[k]-1);
  f.energy=clamp(f.energy+(.048+(f.gear.regen||0))*(this.cfg.rules?.energy||1)*(1+(f.gear.energy||0)),0,100);
  if(!f.action&&!f.stun){
   const facing=other.x>=f.x?1:-1;
   if(facing!==f.dir){f.dir=facing;f.turn=8;}
  }
  const planted=!f.action&&!f.stun&&f.y<2;
  f.guard=planted&&!f.intent&&!f.duck&&(this.cfg.mode!=='training'||f.player||this.cfg.practice!=='idle');
  f.lowGuard=planted&&f.duck&&(f.player?f.intent===-f.dir:f.age<(f.lowGuardUntil||0));
  const g=f.gear;
  const max=(f.player?5.45:f.rig.bird?4.4:f.rig.mass>1.4?3.15:f.c.ai==='quick'?4.85:4.08)*(1+(g.speed||0))*(f.aura?1.29:1);
  const move=f.action;
  const force=move?(move.t<=move.pre+move.active?move.impulse*f.dir:0):f.intent*max*(f.duck?.44:1);
  const factor=f.y>2?.18:.31;
  if(f.stun){f.stun--;f.vx*=.91;}else f.vx+=(force-f.vx)*factor;
  if(this.cfg.rules?.storm&&f.y<1)f.vx+=.21*Math.sin(this.age*.029);
  f.x=clamp(f.x+f.vx,this.left,this.right);
  f.travel+=Math.abs(f.vx);
  if(f.y>0||f.vy>0){
   f.y+=f.vy;
   f.vy-=(f.rig.bird?.3:.62)*(this.cfg.rules?.gravity||1);
   if(f.y>80&&f.rig.bird)f.vy=Math.min(f.vy,-.5);
   if(f.y<=0){f.y=0;f.vy=0;f.land=Math.max(2,8-(g.landing||0));if(f.player)this.signal('land');this.dust(f.x,3,'#b58b5d');}
  }
  if(f.y===0&&Math.abs(f.vx)>3&&!f.action&&f.age%18===0){if(f.player)this.signal('step',this.cfg.arena.act);this.dust(f.x,3,'#99754f');}
  if(move&&++move.t>=move.total)f.action=null;
 }
 dust(x,count,color,y=8){
  if(this.settings.particles===false)return;
  const n=this.settings.quality==='low'?Math.min(5,count):count;
  for(let i=0;i<n;i++)this.particles.push({x,y:y+this.random()*11,vx:(this.random()-.5)*7,vy:.5+this.random()*3,life:17+this.random()*16,color,size:1.2+this.random()*3});
 }
 popup(t,who){
  this.floaters.push({t,x:who.x,y:who.y+127,life:75});
 }
 addStyle(n,f){
  const from=rank(this.score);
  this.score+=n;
  if(rank(this.score)!==from)this.popup(ranks[rank(this.score)].toUpperCase(),f);
 }
 hit(a,b,hit,points,options={}){
  if(b.action?.dodge&&b.action.t<=b.action.immune){
   if(b.player){this.addStyle(10,b);this.popup('УКЛОНЕНИЕ',b);}
   return false;
  }
  if(hit.low&&b.y>35&&options.wave)return false;
  if(options.pulse&&b.duck){if(b.player){this.addStyle(9,b);this.popup('ПОД РЫКОМ',b);}return false;}
  if(a.player&&b.clone>0){b.clone=0;this.dust(b.x,13,'#b4a3d9',32);this.popup('МИРАЖ',b);return false;}
  const counter=Boolean(b.action?.damage&&b.action.t<b.action.pre)||hit.counter&&b.stun>0;
  const guard=!hit.pierce&&(hit.low?b.lowGuard:!hit.high&&b.lowGuard||b.guard);
  const readGuard=guard&&b.age<(b.readGuardUntil||0);
  const critical=!guard&&this.random()<Math.max(.018,.07+(a.gear.crit||0)-(b.gear.critResist||0)+(points?.tag==='head'?.06:0));
  const factor=(1+(hit.magic?a.gear.magic||0:a.dropped?0:a.gear.damage||0))*(counter?1.24+(a.gear.counter||0):1)*(critical?1.46:1);
  let damage=hit.damage*factor*(1-Math.min(.57,b.gear.defense||0));
  if(!a.player)damage*=.78+this.cfg.difficulty*.095;
  else damage*=1+((a.gear.level||1)-1)*.006+(a.blessing?.35:0);
  if(guard){damage*=Math.max(.09,(readGuard?.15:.27)-(b.gear.guard||0));this.signal('block');}
  else this.signal(critical?'critical':'hit');
  if(b.barrier){b.barrier--;damage*=.27;this.popup('БАРЬЕР',b);}
  if(b.auraShield){damage*=.63;}
  b.hp=Math.max(0,b.hp-damage);
  const knock=(hit.heavy?8.1:4.3)+(critical?2.2:0);
  b.vx=a.dir*knock*(readGuard?.43:hit.shove||1)/b.rig.mass;
  if(readGuard)b.patternUntil=b.openingUntil=Math.max(b.openingUntil||0,b.age+36);
  if(!guard){
   if(b.action&&!b.action.armor)b.action=null;
   const amount=(hit.heavy?22:12)+(critical?5:0);
   b.stun=Math.round(amount*(1-Math.min(.62,b.gear.stun||0))/Math.sqrt(b.rig.mass));
   if(critical&&hit.heavy&&!b.dropped&&this.random()<.45){b.dropped=210;this.popup('КОГТИ РАССЕЯНЫ',b);}
  }
  b.flash=8;b.energy=clamp(b.energy+(guard?5:9),0,100);
  a.energy=clamp(a.energy+(guard?4:11)*(1+(a.gear.energy||0)),0,100);
  this.freeze=hit.heavy&&!guard?7:guard?2:3;
  this.shake=hit.heavy&&!guard?(critical?12:8):guard?2:4;
  this.dust(points?.x??b.x,hit.heavy?19:9,hit.magic?'#90caac':guard?'#eed2a5':'#e3af70',points?.y??44);
  if(a.player){
   this.hits++;
   this.combo=this.age-this.lastContact<96?this.combo+1:1;
   this.lastContact=this.age;
   const repeat=a.history.slice(-6).filter(x=>x===hit.id).length;
   if(!guard)this.addStyle(Math.max(0,14-repeat*4)+(counter?11:0)+(critical?5:0)+(this.combo>2?3:0),a);
   if(!this.firstUnblocked&&!guard){this.firstUnblocked=true;this.popup('ПЕРВОЕ ПОПАДАНИЕ',b);}
   if(this.combo>=2&&!guard)this.popup('СВЯЗКА ×'+this.combo,b);
  }else if(!guard)this.combo=0;
  if(critical)this.popup('КРИТИЧЕСКИЙ УДАР',b);
  else if(counter)this.popup('КОНТРАТАКА',b);
  else if(guard)this.popup('БЛОК',b);
  return !guard;
 }
 projectile(f,opts={}){
  const from=f.x+f.dir*(opts.offset??53);
  this.projectiles.push({owner:f,x:from,y:opts.y??f.y+43,dir:f.dir,v:opts.v??7,r:opts.r??16,kind:opts.kind??'spark',life:opts.life??120,damage:opts.damage??21,low:!!opts.low,heavy:!!opts.heavy,pierce:!!opts.pierce,color:opts.color??'#a3d5b1',homing:!!opts.homing});
 }
 cast(f,b,id){
  const g=f.gear;
  const glow='#aed99d';
  this.signal('magic');
  if(id==='ranged'){
   const v=g.ranged||0;
   this.projectile(f,{v:[9,7.7,5.4,9,6.9][v],r:[14,15,25,13,28][v],damage:19+v*2,homing:v===1,low:v===2,heavy:v===4,pierce:v===3,kind:v===2?'wave':'spark',color:['#f3cc8e','#b4b3ef','#88cead','#d396ef','#ffbc6e'][v],life:120*(1+(g.range||0))});
   return;
  }
  if(id==='spell'){
   switch(g.spell??0){
   case 0:f.aura=365;break;
   case 1:f.x=clamp(f.x+f.dir*139,this.left,this.right);this.projectile(f,{v:10,damage:34,life:16,heavy:true,offset:10});break;
   case 2:for(let i=0;i<2+(g.echo||0);i++)this.echoes.push({f,delay:17+i*26,gap:70+i*25,color:'#a9a6ec'});break;
   case 3:this.projectile(f,{v:3.9,r:55,life:61,damage:37,low:true,heavy:true,kind:'storm',color:'#d9a668'});break;
   case 4:f.auraShield=300;f.barrier++;f.hp=Math.min(f.maxHp,f.hp+f.maxHp*.12);break;
   case 5:this.projectile(f,{v:10.5,r:34,damage:52,life:100,heavy:true,pierce:true,color:'#ffac69'});break;
   case 6:f.aura=440;f.hp=Math.min(f.maxHp,f.hp+f.maxHp*.22);for(let i=0;i<3+(g.echo||0);i++)this.echoes.push({f,delay:12+i*25,gap:82+i*28,color:glow});break;
   }
   if(g.echo&&![2,6].includes(g.spell))this.echoes.push({f,delay:31,gap:80,color:glow});
   return;
  }
  const strong=this.cfg.eclipse?1.24:1;
  switch(f.id){
   case 'janja':f.aura=300;for(let i=0;i<(this.cfg.eclipse?3:2);i++)this.echoes.push({f,delay:25+i*37,gap:96+i*32,color:'#daa278'});break;
   case 'reirei':f.clone=380;f.vx=-f.dir*9;this.echoes.push({f,delay:30,gap:160,color:'#b6a3dc'});break;
   case 'makuu':case 'beshte':this.projectile(f,{kind:'wave',v:7,r:19,y:16,damage:33*strong,low:true,heavy:true,color:'#8bd2d3'});break;
   case 'kion':this.projectile(f,{kind:'roar',v:10.2,r:30,y:57,damage:39*strong,heavy:true,pierce:true,color:'#e5c886',pulse:true});break;
   case 'scar':f.clone=f.phase===1?350:0;this.projectile(f,{kind:'fire',v:8+f.phase,r:24+f.phase*4,y:f.phase===2?22:45,damage:(28+f.phase*7)*strong,heavy:true,low:f.phase===2,pierce:f.phase===2,color:'#fb813e'});if(f.phase>0)this.echoes.push({f,delay:31,gap:125,color:'#e69763'});break;
   default:break;
  }
  if(this.cfg.eclipse)this.echoes.push({f,delay:50,gap:190,color:'#b7a1e8'});
 }
 active(a,b){
  const m=a.action;
  if(!m||m.t<m.pre||m.t>=m.pre+m.active)return;
  if(m.magic&&!m.fired){
   m.fired=true;this.cast(a,b,m.id);
  }
  if(!m.damage||m.hit)return;
  const zones=hurts(b);
  let shape=strike(a,m);
  let target=zones.find(v=>intersect(v,shape));
  if(!target&&m.low&&m.part==='head'){
   shape=strike(a,m,true);
   target=zones.find(v=>intersect(v,shape));
  }
  if(!target)return;
  m.hit=true;
  m.connected=this.hit(a,b,m,{...target,x:(target.x+shape.x)/2,y:(target.y+shape.y)/2});
 }
 effects(){
  for(const e of this.echoes){
   if(--e.delay!==0)continue;
   this.projectile(e.f,{offset:e.gap,damage:14,life:38,r:22,kind:'echo',color:e.color});
  }
  this.echoes=this.echoes.filter(e=>e.delay>0);
  for(const p of this.projectiles){
   p.x+=p.dir*p.v;p.life--;
   const b=p.owner.player?this.enemy:this.player;
   if(p.homing){p.y+=(b.y+44-p.y)*.034;}
   const target=hurts(b).find(v=>intersect(v,p));
   if(target){
    this.hit(p.owner,b,{...p,id:p.kind,magic:true},target,{wave:p.low,pulse:p.kind==='roar'});
    p.life=0;
   }
  }
  this.projectiles=this.projectiles.filter(p=>p.life>0&&p.x>this.left-45&&p.x<this.right+45);
 }
 step(){
  if(this.paused||this.stage==='done')return;
  this.age++;this.shake*=.82;
  for(const a of this.particles){a.x+=a.vx;a.y+=a.vy;a.vy-=.17;a.life--;}
  this.particles=this.particles.filter(a=>a.life>0);
  for(const a of this.floaters){a.life--;a.y+=.18;}
  this.floaters=this.floaters.filter(a=>a.life>0);
  if(this.freeze>0){this.freeze--;return;}
  if(this.stage==='ready'){
   this.player.age++;this.enemy.age++;
   if(--this.delay<=0){this.stage='fight';this.signal('fight');}
   return;
  }
  if(this.stage==='between'){
   this.player.age++;this.enemy.age++;
   if(--this.delay<=0)this.next();
   return;
  }
  const a=this.player,b=this.enemy;
  this.time-=1/60;
  this.playerStep(a);aiStep(b,a,this);
  for(const [f,o] of [[a,b],[b,a]]){this.animate(f,o);if(f.clone)f.clone--;if(f.auraShield)f.auraShield--;}
  const separation=(a.rig.mass+b.rig.mass)*24;
  const dx=b.x-a.x;
  if(Math.abs(dx)<separation&&Math.abs(a.y-b.y)<44&&!(a.action?.dodge||b.action?.dodge)){
   const h=(separation-Math.abs(dx))*.56;
   a.x=clamp(a.x-(Math.sign(dx)||a.dir)*h,this.left,this.right);
   b.x=clamp(b.x+(Math.sign(dx)||a.dir)*h,this.left,this.right);
  }
  a.pose=pose(a);b.pose=pose(b);
  this.active(a,b);this.active(b,a);this.effects();
  if(this.cfg.mode==='training'){
   if(a.hp<5||b.hp<5||this.time<1){a.hp=a.maxHp;b.hp=b.maxHp;this.time=99;}
   a.energy=Math.max(75,a.energy);a.cool=Math.min(18,a.cool);return;
  }
  if(b.id==='scar'&&b.phase<2&&b.hp/b.maxHp<(b.phase===0?.67:.33)){
   b.phase++;b.specialClock=1;b.action=null;b.stun=12;b.flash=24;
   if(b.phase===2){a.blessing=true;a.aura=820;a.energy=100;a.barrier++;a.hp=Math.min(a.maxHp,a.hp+a.maxHp*.18);}
   this.signal('phase',b.phase);this.popup(b.phase===1?'ОГНЕННЫЙ ДУХ':'ИСТОЧНИК ТЕНИ',b);
  }
  if(b.id==='kion'&&b.phase===0&&b.hp<b.maxHp*.47){b.phase=1;b.specialClock=1;b.aura=480;this.signal('warning','Второе дыхание Кайона');}
  if(a.hp<=0||b.hp<=0||this.time<=0){
   const fraction=a.hp/a.maxHp-b.hp/b.maxHp;
   const win=b.hp<=0&&a.hp>0||fraction>0;
   this.endRound(win);
  }
 }
 endRound(win){
  if(win)this.wins++;else this.losses++;
  this.player.result=win?'victory':'defeat';this.enemy.result=win?'defeat':'victory';
  this.player.action=null;this.enemy.action=null;
  this.player.pose=pose(this.player);this.enemy.pose=pose(this.enemy);
  this.stage='between';this.delay=126;this.signal('endRound',win);
 }
 next(){
  if(this.winsRequired&&(this.wins>=this.winsRequired||this.losses>=this.winsRequired)){
   this.stage='done';
   this.signal('result',{win:this.wins>=this.winsRequired,wins:this.wins,losses:this.losses,hits:this.hits,style:rank(this.score),hp:this.player.hp/this.player.maxHp});
   return;
  }
  this.round++;this.player=this.fighter(this.cfg.player,true);this.enemy=this.fighter(this.cfg.enemy,false);
  this.player.hp=this.player.maxHp*(this.cfg.carry||1);
  this.player.energy+= Math.round(100*(this.player.gear.heal||0));
  if(this.player.gear.heal&&this.cfg.carry)this.player.hp=Math.min(this.player.maxHp,this.player.hp+this.player.maxHp*this.player.gear.heal);
  this.place();this.clearInput();this.projectiles=[];this.echoes=[];this.time=this.cfg.rules?.time??99;
  this.stage='ready';this.delay=84;this.signal('round',this.round);
 }
}
