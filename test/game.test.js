import test from 'node:test';
import assert from 'node:assert/strict';
import {Battle,winsRequired} from '../src/battle.js';
import {hero,campaign,trials} from '../src/world.js';
import {gear,skills,load,normalize,build,award,unlocked,openAct,level} from '../src/progress.js';
import {pose,motion} from '../src/rig.js';
import {battleMusic,personalScenes} from '../src/audio-library.js';
const progress=()=>load();
const match=(enemy=campaign[0],more={})=>new Battle({player:hero,enemy,arena:enemy,difficulty:1,gear:build(progress()),mode:'campaign',...more},()=>{},()=>.44);
test('personal music routes training, ordinary opponents and bosses separately',()=>{
 const scenes=campaign.map(enemy=>battleMusic({mode:'campaign',enemy}).scene);
 assert.equal(scenes.filter(scene=>scene==='duel').length,21);
 assert.deepEqual(scenes.filter(scene=>scene!=='duel'),['janja','reirei','makuu','kion','scar']);
 assert.equal(battleMusic({mode:'training',enemy:campaign[0]}).scene,'practice');
 assert.ok(scenes.every(scene=>personalScenes[scene]));
});
function play(b,decide,frames=27000){
 for(let i=0;i<frames&&b.stage!=='done';i++){if(b.stage==='fight'&&i%4===0)decide(b,i);b.step();}
 return b;
}
function bot(b,i){
 for(const k of ['left','right','duck','jump','light','heavy','ranged','magic','dodge'])b.release(k);
 const {player:a,enemy:e}=b;
 const distance=Math.abs(a.x-e.x),dir=e.x>a.x?'right':'left';
 if(e.action?.id==='cast'&&distance<300){
  if(e.id==='kion'){b.press('duck');return;}
  if(e.id==='makuu'||e.id==='beshte'){if(e.action.t>=22)b.press('jump');return;}
  if(e.action.t>=29&&!a.action)b.press('dodge');
 }
 if(distance>163){b.press(dir);if(distance<237&&i%12===0)b.press('heavy');}
 else if((i%6)===0){
  if(e.rig.reptile&&e.rig.h<31&&distance<155)b.press('duck');
  b.press(['light','heavy','light','ranged'][Math.floor(i/12)%4]);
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
 for(const [id,target] of [['cheezi',3],['janja',4],['reirei',4],['makuu',4],['kion',5],['scar',6]]){
  const enemy=campaign.find(o=>o.id===id);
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
test('all campaign opponents reach their win targets with simulated input',()=>{
 const p=progress();
 assert.equal(campaign.length,26);assert.equal(gear.length,70);assert.equal(skills.length,30);
 assert.equal(unlocked(p,campaign[1]),false);
 let i=0;
 for(const op of campaign){
  assert.ok(unlocked(p,op),op.id);
  if(op.boss||op.order===0){
   for(const slot of [0,1,2]){
    const g=gear.filter(g=>g.slot===slot&&g.level<=level(p)&&g.price<=p.coins-140&&g.stones<=p.stones).at(-1);
    if(g&&g.tier>0&&!p.owned[g.id]){p.owned[g.id]={rank:0,charms:[]};p.equipped[slot]=g.id;p.coins-=g.price;p.stones-=g.stones;}
    const own=p.owned[p.equipped[slot]],cost=90+own.rank*74+(g?.tier||0)*18;
    if(own.rank<5&&p.coins>=cost){own.rank++;p.coins-=cost;}
   }
  }
  const config={mode:'campaign',enemy:op,player:hero,arena:op,difficulty:.62+op.act*.51+op.order*.1+(op.boss?.45:0),gear:build(p)};
  const b=play(new Battle(config,()=>{},()=>.43),bot);
  assert.equal(b.stage,'done',op.id);
  assert.equal(b.wins,winsRequired(config),op.id+' rounds '+b.wins+':'+b.losses);
  award(p,config,{win:true,style:3,hits:b.hits,wins:b.wins});
  i++;
 }
 assert.equal(i,26);assert.equal(level(p),50);assert.equal(openAct(p),4);
 const copy=normalize(JSON.parse(JSON.stringify(p)));
 assert.equal(copy.wins.length,26);assert.equal(copy.form,'gold');
 assert.ok(copy.owned['4-6']);assert.ok(unlocked(copy,campaign[0],true));
});
