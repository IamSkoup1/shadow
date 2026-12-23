import test from 'node:test';
import assert from 'node:assert/strict';
import {Battle,winsRequired} from '../src/battle.js';
import {hero,campaign,trials} from '../src/world.js';
import {gear,skills,load,normalize,build,award,unlocked,openAct,level} from '../src/progress.js';
import {upgradePrice} from '../src/balance.js';
import {pose,motion} from '../src/rig.js';
import {scoreFor} from '../src/audio-library.js';
import {opponentDifficulty} from '../src/ai.js';
const progress=()=>load();
const match=(enemy=campaign[0],more={})=>new Battle({player:hero,enemy,arena:enemy,difficulty:1,gear:build(progress()),mode:'campaign',...more},()=>{},()=>.44);
const seeded=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
test('story opponents share a theme by act, with five dedicated boss themes',()=>{
 const expected=['hyenas','hyenas','hyenas','hyenas','janja',
  'shakals','shakals','shakals','rayray',
  'croko','croko','croko','croko','croko','maku',
  'guard','guard','guard','kion',
  'outlands','outlands','outlands','outlands','outlands','outlands','scar'];
 for(const mode of ['campaign','eclipse','free']){
  assert.deepEqual(campaign.map(enemy=>scoreFor({mode,enemy,arena:campaign[0]}).theme),expected);
 }
 assert.equal(scoreFor({mode:'free',enemy:hero,arena:campaign[1]}).theme,'menu');
});
function play(b,decide,frames=27000){
 for(let i=0;i<frames&&b.stage!=='done';i++){if(b.stage==='fight'&&i%4===0)decide(b,i);b.step();}
 return b;
}
function bot(b,i,variant=0){
 for(const k of ['left','right','duck','jump','light','heavy','ranged','magic','dodge'])b.release(k);
 const {player:a,enemy:e}=b;
 const distance=Math.abs(a.x-e.x),dir=e.x>a.x?'right':'left';
 if(variant&&e.rig.reptile&&e.rig.h<31&&distance<176&&!a.action){
  if(a.y>18){b.press('duck');b.press('heavy');return;}
  if(e.action?.low&&e.action.t>4&&e.action.t<e.action.pre){b.press('jump');return;}
 }
 if(e.action?.id==='cast'&&distance<300){
  if(e.id==='kion'){b.press('duck');return;}
  if(e.id==='makuu'||e.id==='beshte'){if(e.action.t>=22)b.press('jump');return;}
  if(e.action.t>=29&&!a.action)b.press('dodge');
 }
 if(variant&&e.action?.damage&&e.action.t<e.action.pre+e.action.active&&distance<166&&!a.action){
  if(e.action.low){b.press('dodge');return;}
  if(e.action.heavy&&e.action.t>7){b.press('dodge');return;}
  if(!e.action.pierce)return;
 }
 if(distance>163){b.press(dir);if(distance<237&&i%12===0)b.press('heavy');}
 else if((i%6)===0){
  const turn=Math.floor(i/(variant?36:12))+variant;
  if(e.rig.reptile&&e.rig.h<31&&distance<155){
   const low=['light','heavy','ranged','heavy','light','magic'][turn%6];
   if(['light','heavy'].includes(low))b.press('duck');
   if(turn%6===3)b.press('jump');
   b.press(low);
   return;
  }
  if(variant&&turn%7===5)b.press('jump');
  if(variant&&turn%5===2)b.press('duck');
  b.press(['light','heavy','light','ranged'][turn%4]);
 }
 if(e.y>25&&!a.action&&distance<170)b.press('jump');
 if(e.action?.low&&e.action.t>=7&&!a.action)b.press('jump');
}
test('attack phases and hit boxes require physical contact',()=>{
 const b=match(campaign[0],{mode:'training'});
 b.stage='fight';b.enemy.x=b.player.x+370;
 const old=b.enemy.hp;
 b.press('light'); for(let i=0;i<32;i++)b.step();
 assert.equal(b.enemy.hp,old);
 b.release('light');b.enemy.x=b.player.x+86;b.press('light');
 b.step();assert.equal(b.enemy.hp,old);
 for(let i=0;i<14;i++)b.step();
 assert.ok(b.enemy.hp<old);
});
test('neutral guard, directional attacks and eight rules',()=>{
 const b=match();
 b.stage='fight';
 b.step();assert.ok(b.player.guard);
 b.press('right');b.press('light');b.step();assert.equal(b.player.action.id,'lunge');
 const rules=trials.map(t=>match(campaign[0],{rules:t}));
 assert.equal(rules[0].time,36);
 rules[1].player.energy=100;
 assert.equal(rules[1].start(rules[1].player,'spell'),false);
 assert.ok(rules[6].left>rules[0].left);
});
test('magic archetypes, rig states and three phase final encounter',()=>{
 assert.ok(Object.keys(motion).length>=30);
 for(let n=0;n<7;n++){
  const b=match(campaign[0],{gear:{level:34,spell:n,ranged:n%5}});
  const p=b.player;p.energy=100;p.hp=90;
  b.cast(p,b.enemy,'spell');
  assert.ok(p.aura||p.hp>90||b.projectiles.length||b.echoes.length);
 }
 const b=match(campaign.at(-1));b.stage='fight';b.enemy.hp=b.enemy.maxHp*.6;b.step();
 assert.equal(b.enemy.phase,1);
 b.enemy.hp=b.enemy.maxHp*.25;b.step();
 assert.equal(b.enemy.phase,2);assert.ok(b.player.blessing);
 for(const op of campaign)assert.ok(pose(match(op).enemy).circles.length>=4);
});
test('each match ends when either side reaches the required number of rounds',()=>{
 for(const [id,target] of [['cheezi',3],['janja',3],['reirei',4],['makuu',4],['kion',4],['scar',5]]){
  const enemy=campaign.find(o=>o.id===id);
  assert.equal(winsRequired({mode:'eclipse',enemy}),target,id);
  for(const win of [true,false]){
   const b=match(enemy);
   assert.equal(b.winsRequired,target,id);
   for(let i=1;i<=2*target-1;i++){
    b.endRound(i%2===1?win:!win);
    b.next();
    assert.equal(b.stage,i===2*target-1?'done':'ready',id);
   }
   assert.equal(win?b.wins:b.losses,target,id);
  }
 }
 assert.equal(winsRequired({mode:'training',enemy:campaign[0]}),0);
});
test('every opponent has an answer to a crouching player',()=>{
 for(const enemy of campaign){
  const b=match(enemy,{difficulty:opponentDifficulty(enemy,'campaign')});
  b.stage='fight';
  b.enemy.think=0;
  b.enemy.x=b.player.x+100;
  b.press('duck');
  b.step();
  assert.ok(b.enemy.action?.low,enemy.id);
  const hp=b.player.hp;
  for(let i=0;i<38;i++)b.step();
  assert.ok(b.player.hp<hp,enemy.id+' misses a crouching target at close range');
 }
});
test('Reirei reads repeated standing and crouching strikes against starter gear',()=>{
 const enemy=campaign.find(o=>o.id==='reirei');
 const p=progress();p.xp=(enemy.level-1)*150;
 for(const [key,duck] of [['light',false],['light',true],['heavy',true]]){
  const cfg={mode:'campaign',enemy,arena:enemy,player:hero,difficulty:opponentDifficulty(enemy,'campaign'),gear:build(p),settings:{particles:false}};
  const b=new Battle(cfg,()=>{},seeded(3));
  play(b,match=>{
   for(const k of ['left','right','duck',key])match.release(k);
   const distance=Math.abs(match.enemy.x-match.player.x);
   if(distance>119)match.press(match.enemy.x>match.player.x?'right':'left');
   if(duck&&distance<=172)match.press('duck');
   if(distance<230)match.press(key);
  });
  assert.equal(b.losses,b.winsRequired,key+' '+duck);
  assert.ok(b.opponentReads.length>=3);
 }
});
test('all campaign opponents reach their win targets with simulated input',()=>{
 const p=progress();
 assert.equal(campaign.length,26);assert.equal(gear.length,89);assert.equal(skills.length,30);
 assert.equal(unlocked(p,campaign[1]),false);
 let i=0;
 for(const op of campaign){
  assert.ok(unlocked(p,op),op.id);
  p.skills=skills.filter(s=>s.level<=level(p)).sort((a,b)=>a.level-b.level||b.b-a.b).slice(0,level(p)-1).map(s=>s.id);
  // Buy at the shop prices, prioritising the weapon and affordable reinforcements.
  if(op.boss||op.order===0||op.level-build(p).weapon>=4){
   const targetRank=op.boss?2:1;
   for(const slot of [0,1,2]){
    const g=gear.filter(g=>g.slot===slot&&g.level<=level(p)&&g.price<=p.coins&&g.stones<=p.stones).at(-1);
    if(g&&g.tier>gear.find(x=>x.id===p.equipped[slot]).tier&&!p.owned[g.id]&&(op.boss||g.level-build(p)[['weapon','body','helm'][slot]]>=2)){p.owned[g.id]={rank:0,charms:[]};p.equipped[slot]=g.id;p.coins-=g.price;p.stones-=g.stones;}
    const equipped=gear.find(g=>g.id===p.equipped[slot]),own=p.owned[equipped.id];
    while(own.rank<targetRank&&p.coins>=upgradePrice(equipped,own.rank)){
      p.coins-=upgradePrice(equipped,own.rank);own.rank++;
    }
   }
   if(op.boss&&p.shards>=18&&!p.owned[p.equipped[2]].charms.length){
    p.owned[p.equipped[2]].charms.push(2);p.shards-=18;
   }
   if(!p.owned['3-2']&&level(p)>=7&&p.coins>=130){
    p.owned['3-2']={rank:0,charms:[]};p.equipped[3]='3-2';p.coins-=130;
   }
  }
  const config={mode:'campaign',enemy:op,player:hero,arena:op,difficulty:opponentDifficulty(op,'campaign'),gear:build(p)};
  let b;
  for(let strategy=0;strategy<=8;strategy++){
   b=play(new Battle(config,()=>{},seeded(strategy+17)),(match,frame)=>{
    if(strategy<3)return bot(match,frame,strategy);
    if(frame%8)return;
    for(const k of match.keys)match.release(k);
    const a=match.player,e=match.enemy,gap=Math.abs(e.x-a.x),dir=e.x>a.x?'right':'left';
    if(gap>123)match.press(dir);
    if(a.action||a.stun)return;
    const rnd=match.random;
    if(e.action?.damage&&e.action.t>4&&e.action.t<e.action.pre&&rnd()<.6){
     if(e.action.low)match.press('dodge');else match.release(dir);
    }else if(gap>180&&a.charges&&!a.rangeCool&&rnd()<.22)match.press('ranged');
    else if(gap<172){
     if(e.rig.reptile||rnd()<.24)match.press('duck');
     if(rnd()<.1&&!a.cool&&a.energy>=53)match.press('magic');
     else match.press(rnd()<.53?'light':'heavy');
    }
   });
   if(b.stage==='done'&&b.wins===b.winsRequired)break;
   if(b.stage==='done'){
    award(p,config,{win:false,style:2,wins:b.wins,hits:b.hits});
    const lowest=[0,1,2].sort((a,b)=>p.owned[p.equipped[a]].rank-p.owned[p.equipped[b]].rank)[0];
    const g=gear.find(x=>x.id===p.equipped[lowest]),owned=p.owned[g.id];
    const cost=upgradePrice(g,owned.rank);
    if(owned.rank<4&&p.coins>=cost){p.coins-=cost;owned.rank++;}
    config.gear=build(p);
   }
  }
  assert.equal(b.stage,'done',op.id);
  assert.equal(b.wins,winsRequired(config),op.id+' rounds '+b.wins+':'+b.losses+' level '+level(p)+' gear '+JSON.stringify(config.gear));
  award(p,config,{win:true,style:3,hits:b.hits,wins:b.wins});
  i++;
 }
 assert.equal(i,26);assert.equal(level(p),50);assert.equal(openAct(p),4);
 const copy=normalize(JSON.parse(JSON.stringify(p)));
 assert.equal(copy.wins.length,26);assert.equal(copy.form,'gold');
 assert.ok(copy.owned['4-6']);assert.ok(unlocked(copy,campaign[0],true));
});
