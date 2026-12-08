import {paintFighter,model,pose} from './rig.js';
import {arenaArt} from './world.js';
import {ranks,rank} from './battle.js';
export const asset=path=>new URL('./'+path,document.baseURI).href;
const images=new Map();
function texture(path){
 if(!images.has(path)){const image=new Image();image.src=asset(path);images.set(path,image);}
 return images.get(path);
}
export function portrait(canvas,c,opts={}){
 const ctx=canvas.getContext('2d'),f=model(c,opts.form);
 f.dir=opts.dir||1;f.pose=pose(f);
 paintFighter(ctx,f,canvas.width*.53,canvas.height*.94,Math.min(canvas.width/264,canvas.height/125)*.93,{color:opts.color});
}
const seed=n=>((Math.sin(n*57.821+20.941)*4517.672)%1+1)%1;
const colors=['#4b281a','#28213e','#284942','#333748','#5c281d'];
function grass(ctx,base,age,op){
 ctx.fillStyle=base;
 ctx.beginPath();ctx.moveTo(0,524);
 for(let x=0;x<=1200;x+=6){
  const seedN=seed(x+op.ix*18);
  const y=514+seed(x)*26;
  const blade=seedN*(x<145||x>1055?82:34)+4;
  ctx.lineTo(x-3,y);
  ctx.quadraticCurveTo(x+2,y-blade*.57,x-7+Math.sin(age*.035+x*.023)*9,y-blade);
  ctx.quadraticCurveTo(x+3,y-blade*.82,x+5,y);
 }
 ctx.lineTo(1200,560);ctx.lineTo(0,560);ctx.closePath();ctx.fill();
}
function sky(ctx,b,view){
 const {arena:op}=b.cfg;
 const act=op.act;
 const bg=texture('art/'+arenaArt(op)+'.webp');
 const drift=Math.sin(b.age*.004)*7+(b.player.x+b.enemy.x-1200)*.014;
 const width=view.right-view.left,height=view.bottom-view.top;
 ctx.fillStyle=colors[act];ctx.fillRect(view.left-24,view.top-24,width+48,height+48);
 if(bg.complete&&bg.naturalWidth){
  const reflect=act===2||op.id==='beshte';
  const viewX=op.order*16;
  if(b.cfg.eclipse||op.ix===23||op.ix===24)ctx.filter='hue-rotate('+op.tint+'deg) saturate('+(b.cfg.eclipse?.63:.85)+')';
  const bgY=view.top-12;
  const bgHeight=Math.max(574,560-view.top);
  const bgWidth=Math.max(width+114+viewX*2,bgHeight*1.75);
  const bgX=(1200-bgWidth)/2+drift;
  ctx.drawImage(bg,bgX,bgY,bgWidth,bgHeight);
  ctx.filter='none';
  if(reflect){
   ctx.save();ctx.beginPath();ctx.rect(view.left,441,width,119);ctx.clip();
   ctx.translate(0,881);ctx.scale(1,-1);ctx.globalAlpha=.31;
   ctx.drawImage(bg,bgX,bgY,bgWidth,bgHeight);ctx.restore();
  }
 }
 const floor=ctx.createLinearGradient(0,360,0,560);
 floor.addColorStop(0,'transparent');floor.addColorStop(.38,colors[act]+'52');floor.addColorStop(1,'#170e0afa');
 ctx.fillStyle=floor;ctx.fillRect(view.left-24,350,width+48,view.bottom-350+24);
 ctx.fillStyle=op.act===2?'#c5e7b9':'#ffcb87';
 if(b.settings.particles!==false){
  for(let i=0;i<(b.settings.quality==='low'?25:62);i++){
   const x=(seed(i)*1240+b.age*(.1+seed(i+541)*.35))%1240-20;
   const y=175+seed(i+219)*330+Math.sin(i+b.age*.018)*9;
   ctx.globalAlpha=seed(i+12)*.42;
   ctx.fillRect(x,y,1.4+seed(i+17)*1.6,1.4+seed(i+17));
  }
  ctx.globalAlpha=1;
 }
 if(op.act===3||op.id==='kiburi'){
  ctx.strokeStyle='#b8c8de55';ctx.lineWidth=1;ctx.beginPath();
  for(let i=0;i<(b.settings.quality==='low'?32:98);i++){
    const x=(seed(i+576)*1280+b.age*2.3)%1280-40;
    const y=(seed(i+451)*600+b.age*8)%600;
    ctx.moveTo(x,y);ctx.lineTo(x-7,y+15);
  }
  ctx.stroke();
  if(b.settings.lighting!==false&&b.age%570<6){ctx.fillStyle='#e4daff49';ctx.fillRect(view.left,view.top,width,height);}
 }
 if(b.enemy.id==='scar'&&b.enemy.phase){
  ctx.fillStyle=b.enemy.phase===1?'#ee3d1635':'#170d2264';ctx.fillRect(view.left,view.top,width,height);
 }
 if(b.cfg.eclipse){ctx.fillStyle='#24144345';ctx.fillRect(view.left,view.top,width,height);}
}
function effect(ctx,p,b){
 const y=b.ground-p.y;
 if(p.kind==='echo'){
   ctx.save();ctx.globalAlpha=Math.min(.48,p.life/38);
   paintFighter(ctx,{...p.owner,y:0,dir:p.dir,aura:20},p.x,b.ground,1.05,{color:false});
   ctx.restore();return;
 }
 ctx.save();ctx.translate(p.x,y);ctx.scale(p.dir,1);ctx.strokeStyle=p.color;ctx.fillStyle=p.color;
 if(b.settings.lighting!==false){ctx.shadowBlur=18;ctx.shadowColor=p.color;}
 ctx.lineWidth=3;
 const waves=p.kind==='wave'||p.kind==='roar'||p.kind==='storm';
 for(let i=0;i<4;i++){
  ctx.globalAlpha=.86-i*.19;ctx.beginPath();
  if(waves)ctx.ellipse(-i*10,0,12+i*5,p.r*(1+i*.12),-.2,-1.48,1.48);
  else ctx.ellipse(-i*9,0,5+i*8,p.r/(2.6+i*.4),0,0,Math.PI*2);
  if(i===0&&!waves)ctx.fill();else ctx.stroke();
 }
 ctx.restore();
}
function lionCloud(ctx,b){
 const a=b.enemy.action;
 if(b.enemy.id!=='kion'||a?.id!=='cast'||a.t>a.pre)return;
 const alpha=Math.min(.42,a.t/a.pre*.5);
 ctx.save();ctx.globalAlpha=alpha;
 for(let i=0;i<3;i++){
  const x=470+i*155,y=160+(i%2)*30;
  ctx.fillStyle='#e5c9a4';ctx.shadowColor='#d9c5ab';ctx.shadowBlur=25;
  ctx.beginPath();ctx.moveTo(x-36,y+9);ctx.quadraticCurveTo(x-55,y-35,x-21,y-33);ctx.lineTo(x-16,y-52);ctx.lineTo(x+1,y-36);ctx.quadraticCurveTo(x+26,y-39,x+30,y-14);ctx.lineTo(x+51,y-8);ctx.quadraticCurveTo(x+49,y+8,x+19,y+13);ctx.lineTo(x+5,y+40);ctx.lineTo(x-11,y+30);ctx.lineTo(x-26,y+42);ctx.fill();
 }
 ctx.restore();
}
export function draw(canvas,b){
 const ctx=canvas.getContext('2d');
 const scale=Math.min(canvas.width/1200,canvas.height/560);
 const side=(canvas.width/scale-1200)/2;
 const vertical=canvas.height/scale-560;
 const top=vertical*.63;
 const view={left:-side,right:1200+side,top:-top,bottom:560+vertical-top};
 ctx.setTransform(scale,0,0,scale,side*scale,top*scale);
 ctx.save();
 ctx.translate(Math.sin(b.age*2.3)*b.shake,Math.cos(b.age*2.8)*b.shake*.56);
 sky(ctx,b,view);lionCloud(ctx,b);
 const {player,enemy,ground}=b;
 for(const f of [player,enemy]){
  const alpha=f.action?.dodge?.62:1;
  ctx.fillStyle='#130e0b67';ctx.beginPath();ctx.ellipse(f.x,ground+5,65*f.rig.sx*(1-f.y/300),7,0,0,Math.PI*2);ctx.fill();
  if(f.clone){ctx.save();ctx.filter='sepia(1) hue-rotate(225deg)';paintFighter(ctx,f,f.x-f.dir*43,ground,1,{alpha:.35});ctx.restore();}
  if(f.barrier){ctx.beginPath();ctx.strokeStyle='#c3c9a568';ctx.ellipse(f.x,ground-f.y-42,91,55,0,0,Math.PI*2);ctx.stroke();}
  paintFighter(ctx,f,f.x,ground,1,{alpha});
 }
 for(const p of b.projectiles)effect(ctx,p,b);
 for(const a of b.particles){
  ctx.globalAlpha=Math.min(1,a.life/22);ctx.fillStyle=a.color;ctx.fillRect(a.x,ground-a.y,a.size*1.5,a.size);
 }
 ctx.globalAlpha=1;grass(ctx,'#150e0deb',b.age,b.cfg.arena);
 if(b.cfg.rules?.fog){
  const g=ctx.createRadialGradient(player.x,ground-player.y-70,62,player.x,ground-player.y-70,392);
  g.addColorStop(0,'#14121b00');g.addColorStop(1,'#14121bf5');ctx.fillStyle=g;ctx.fillRect(0,80,1200,480);
 }
 for(const a of b.floaters){
  ctx.globalAlpha=Math.min(1,a.life/20);
  ctx.font='700 15px system-ui';ctx.textAlign='center';ctx.strokeStyle='#23160d';ctx.lineWidth=4;
  ctx.strokeText(a.t,a.x,ground-a.y);ctx.fillStyle='#ffeecc';ctx.fillText(a.t,a.x,ground-a.y);
 }
 ctx.restore();
}
export function updateHud(el,b){
 const set=(k,t)=>{const n=el.querySelector(k);if(n&&n.textContent!==String(t))n.textContent=t;};
 for(const [cls,f] of [['player',b.player],['enemy',b.enemy]]){
  const bar=el.querySelector('.'+cls+' .health > i');
  bar.style.transform='scaleX('+Math.max(0,f.hp/f.maxHp)+')';
  el.querySelector('.'+cls+' .energy > i').style.transform='scaleX('+f.energy/100+')';
  const won=f.player?b.wins:b.losses;
  set('.'+cls+' .round-wins',('◆ '.repeat(won)+'◇ '.repeat(Math.max(0,b.winsRequired-won))).trimEnd());
 }
 set('.timer',String(Math.max(0,Math.ceil(b.time))).padStart(2,'0'));set('.style-rank',ranks[rank(b.score)]);
}
