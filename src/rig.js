const species={
 cheetah:[1,1,45,53,59,17,'#bea45e','#a3c77e'], hyena:[1.04,1.02,48,58,47,21,'#927453','#d6a66c'],
 jackal:[.93,.94,43,54,45,16,'#a97845','#e5b77f'], lion:[1.15,1.08,52,60,53,22,'#a8793e','#f9cc7e'],
 spirit:[1.37,1.24,55,67,53,26,'#b1502c','#ffb150'], badger:[.84,.68,44,51,38,21,'#8f8881','#dbcdad'],
 hippo:[1.29,1.16,54,64,47,35,'#7b686f','#dcb4ba'], croc:[1.26,.77,54,67,29,16,'#697f52','#afcf76'],
 gecko:[.77,.71,37,49,30,11,'#6b8953','#d3e49b'], skink:[.88,.63,42,50,27,12,'#52655b','#d6b752'],
 monitor:[1.10,.76,49,59,31,15,'#7d764b','#e9c56b'], cobra:[.95,1.02,46,39,49,14,'#8d6b43','#f3d475'],
 egret:[.83,1.11,30,49,60,15,'#c5bda6','#e4c478'], vulture:[1.05,1.03,33,56,53,18,'#665355','#e8a45d']
};
export function profile(c){
 const [sx,sy,back,front,h,thick,fur,eye]=species[c.species];
 const v=c.ix<0?0:Math.sin(c.ix*2.17);
 const reptile=['gecko','skink','croc','monitor'].includes(c.species);
 const bird=['egret','vulture'].includes(c.species);
 const snake=c.species==='cobra';
 return {sx:sx*(1+v*.085),sy:sy*(1-v*.075),back,front,h,thick,fur,eye,reptile,bird,snake,mass:c.species==='hippo'?1.8:c.species==='croc'||c.species==='spirit'?1.5:c.ai==='heavy'?1.22:.88+sx*.2};
}

export const motion={
 jab:[9,8,0,1,13,6], rake:[13,14,-9,1,24,12], lunge:[32,16,-3,1,43,10],
 lowSwipe:[14,20,24,1,28,-8], rising:[19,-6,-15,1,32,24], backClaw:[-6,5,-10,1,28,5],
 double:[18,12,-4,1,37,12], maul:[24,17,-14,1,29,18], sweep:[25,25,21,1,36,-10],
 pounce:[35,-6,-9,1,52,24], spin:[7,-7,9,2,46,7], retreat:[-22,-8,-5,1,31,17],
 dive:[29,25,12,1,39,-5], airRake:[16,11,-19,1,30,16],
 airTurn:[6,-10,2,2,40,15], riposte:[30,11,-13,1,46,13],
 bite:[25,24,12,0,0,0], lowBite:[31,25,27,0,0,0], tail:[-7,-12,11,2,34,-5], charge:[36,11,7,0,0,0],
 slam:[20,14,10,0,0,0], peck:[25,27,3,0,0,0], lowPeck:[28,24,29,0,0,0], swoop:[30,21,1,0,0,0],
 coil:[21,33,-5,0,0,0], feint:[-16,-18,-13,1,6,9], roll:[15,-14,27,2,0,0],
 ranged:[-6,-18,-10,0,0,0], spell:[-8,-16,-19,1,9,15], cast:[10,-7,-17,1,1,23],
 dodge:[-17,-12,23,2,0,0], sprint:[30,15,-6,0,0,0], brake:[-12,-10,-5,1,12,6],
 turn:[-9,-7,6,0,0,0], hit:[-18,-14,-6,0,0,0], stagger:[-25,-17,9,1,-10,15],
 fall:[-7,-25,33,0,0,0], recover:[-7,-8,18,1,5,7], victory:[2,-7,-18,1,7,14],
 defeat:[-15,-18,27,0,0,0], fatigue:[0,-3,10,0,0,0], land:[4,2,15,0,0,0],
 guard:[-8,-10,8,0,0,0], crouch:[0,3,25,0,0,0], jump:[9,-7,-13,1,11,12],
 walk:[4,4,0,0,0,0], run:[15,10,-4,0,0,0], battle:[-1,3,5,0,0,0], idle:[0,0,0,0,0,0]
};
const TAU=Math.PI*2;
const circle=(x,y,r,tag)=>({x,y,r,tag});
export function pose(f){
 const p=f.rig;
 const airborne=f.y>2;
 const action=f.action;
 let id=action?.id || (f.result||(f.stun?(f.stun>19?'stagger':'hit'):f.land?'land':f.turn?'turn':f.duck?'crouch':airborne?'jump':Math.abs(f.vx)>5?'sprint':Math.abs(f.vx)>3.3?'run':Math.abs(f.vx)>1?'walk':Math.abs(f.vx)>.2?'brake':f.hp<f.maxHp*.18?'fatigue':f.guard?'battle':'idle'));
 const data=motion[id]||motion.idle;
 const phase=action?Math.min(1,action.t/Math.max(1,action.total)):0;
 const peak=action?(action.t<action.pre?.36*action.t/Math.max(1,action.pre):Math.sin(Math.PI*(.28+.72*(phase-action.pre/action.total)/(1-action.pre/action.total)))):Math.min(1,(id==='land'?f.land/8:1));
 const cycle=p.reptile?39:p.bird?58:74;
 const walking=Math.abs(f.vx)>1&&!airborne&&!action;
 const gait=walking?f.travel/cycle:0;
 const breath=Math.sin(f.age*.092+f.offset)*1.7;
 const stretch=(walking?Math.sin(gait*TAU)*(p.reptile?3:Math.min(9,Math.abs(f.vx)*1.6)):0)+data[0]*peak*.48;
 const drop=data[2]*peak;
 const hip={x:-p.back+1-stretch,y:-p.h+6+drop+breath};
 const chest={x:p.front-17+stretch,y:-p.h-4+drop+breath};
 const head={x:chest.x+23+data[1]*peak,y:chest.y-(p.bird?30:p.reptile?3:15)+Math.sin(f.age*.079)*2-data[5]*peak*.26};
 if(p.snake){head.x=21+data[1]*peak;head.y=-p.h-27+drop;}
 if(f.id==='scar'&&f.phase===2)head.y-=18;
 const fls=[];
 for(let i=0;i<4;i++){
  const hind=i<2;
  const root=hind?hip:chest;
  const q=(gait+[0,.49,.22,.76][i])%1;
  const support=.59;
  const swing=Math.max(0,(q-support)/(1-support));
  const cycleX=q<support?support*.5-q:support*(swing*swing*(3-2*swing)-.5);
  const footBase=(hind?-p.back-3:p.front-14);
  const footX=footBase+(walking?cycleX*cycle/p.sx*Math.sign(f.vx)*f.dir:root.x-(hind?-p.back+1:p.front-17));
  const step=walking?Math.sin(swing*Math.PI)*(p.reptile?7:Math.min(23,7+Math.abs(f.vx)*3)):0;
  const raised=data[3]&&i>=2&&(i===2||data[3]===2);
  const foot={x:footX+(raised?data[4]*peak:0)+(airborne?(i<2?-10:10):0),y:-(airborne?(i%2===0?16:23):step)-(raised?(20+data[5])*peak:0)};
  const knee={x:root.x*.45+foot.x*.55+(hind?12:-8),y:root.y*.47+foot.y*.53};
  if(p.reptile){knee.x+=hind?-19:14;knee.y-=6;}
  fls.push({root:{...root},knee,foot});
 }
 const tailLength=p.reptile?78:p.bird?27:p.snake?69:p.thick>25?18:f.c.species==='hyena'?29:f.c.species==='jackal'?49:75;
 const tail=[hip];
 for(let i=1;i<=5;i++){const u=i/5;tail.push({x:hip.x-u*tailLength+Math.sin(f.age*.065+i)*u*(walking?8:5),y:hip.y+(p.reptile||p.snake?24:-5)*u+Math.sin(f.age*.095-i*.7)*u*(walking?13:9)+drop*u*.4});}
 const circles=[circle(hip.x,hip.y,p.thick*.84,'body'),circle((hip.x+chest.x)/2,(hip.y+chest.y)/2+3,p.thick,'body'),circle(chest.x,chest.y,p.thick*.94,'body'),circle(head.x,head.y,p.bird?11:p.thick*.73+5,'head')];
 if(p.snake)circles[0]=circle(-20,-15,18,'body');
 if(!p.bird&&!p.snake)circles.push(circle(fls[2].knee.x,fls[2].knee.y,9,'leg'));
 return {p,id,peak,chest,hip,head,fls,tail,circles,jaw:['bite','lowBite','coil','maul','charge','cast'].includes(id)?peak:0,wing:p.bird?Math.sin(f.age*(airborne?.27:.1)+f.offset)*(.2+(airborne?.72:0))+peak*.35:0};
}
export function world(f,b){return{x:f.x+f.dir*b.x*f.rig.sx,y:f.y-b.y*f.rig.sy,r:b.r*Math.sqrt(f.rig.sx*f.rig.sy),tag:b.tag};}
export const hurts=f=>(f.pose||pose(f)).circles.map(b=>world(f,b));
export function strike(f,move,near=false){
 const r=f.pose||pose(f);
 const root=move.part==='tail'?r.tail[3]:move.part==='head'?r.head:r.fls[2].foot;
 const direction=move.back?-1:1;
 const x=near?r.chest.x+15:move.part==='tail'?root.x-direction*6:Math.max(root.x+4,r.chest.x+13)+move.reach*.36;
 const y=move.low?(f.rig.reptile?-21:-24):move.high?Math.min(root.y-10,-77):(r.chest.y+root.y)*.5-4;
 return world(f,{x,y,r:near?24:move.reach*.36+14});
}
function line(ctx,points,width,color){
 ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);
 for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);
 ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=color;ctx.stroke();
}
function shape(ctx,fill,commands){
 ctx.beginPath();
 for(const [m,...args] of commands){ctx[m](...args);}
 ctx.closePath();ctx.fillStyle=fill;ctx.fill();
}
const M=(...a)=>['moveTo',...a], L=(...a)=>['lineTo',...a], Q=(...a)=>['quadraticCurveTo',...a], B=(...a)=>['bezierCurveTo',...a];
function oval(ctx,x,y,rx,ry,color,angle=0){ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,TAU);ctx.fillStyle=color;ctx.fill();}
function limb(ctx,l,p,c){
 const {root:r,knee:k,foot:f}=l;
 if(p.bird){line(ctx,[r,k,f],4,c);line(ctx,[{x:f.x-4,y:f.y},f,{x:f.x+10,y:f.y+1}],2.6,c);return;}
 const w=p.reptile?5:p.thick*.46;
 shape(ctx,c,[M(r.x-w,r.y-5),Q(r.x+w*1.65,r.y-w,r.x+w,r.y+4),L(k.x+w*.53,k.y),Q(k.x+w*.7,k.y+5,f.x+w*.48,f.y-6),Q(f.x+w*1.36,f.y-5,f.x+w*1.42,f.y),L(f.x-w*.68,f.y+1),Q(f.x-w*.75,f.y-7,k.x-w*.55,k.y+2),L(r.x-w,r.y+13)]);
}
function catHead(ctx,f,r,c,detail){
 const p=r.p, h=r.head, type=f.c.species;
 const hippo=type==='hippo', dog=['hyena','jackal'].includes(type), lion=['lion','spirit'].includes(type);
 const width=hippo?31:p.reptile?32:dog?24:20;
 if(lion)shape(ctx,c,[M(h.x-26,h.y+13),Q(h.x-38,h.y-8,h.x-29,h.y-28),L(h.x-21,h.y-25),L(h.x-21,h.y-37),L(h.x-10,h.y-30),L(h.x-1,h.y-41),L(h.x+12,h.y-24),Q(h.x+24,h.y-17,h.x+17,h.y+18),L(h.x+2,h.y+39),L(h.x-9,h.y+32),L(h.x-15,h.y+40),L(h.x-26,h.y+23)]);
 if(p.snake)shape(ctx,c,[M(h.x+2,h.y-12),Q(h.x-23,h.y-20,h.x-34,h.y+6),Q(h.x-42,h.y+25,h.x-22,h.y+46),Q(h.x-8,h.y+55,h.x+12,h.y+31),L(h.x+17,h.y+7)]);
 if(p.reptile){
  shape(ctx,c,[M(h.x-25,h.y-5),Q(h.x-2,h.y-22,h.x+5,h.y-10),L(h.x+width,h.y-5),Q(h.x+width+11,h.y-1,h.x+width,h.y+6),L(h.x+6,h.y+7),L(h.x+width*.7,h.y+10+r.jaw*13),Q(h.x+22,h.y+19+r.jaw*11,h.x-10,h.y+13)]);
 } else {
  if(!p.snake){
   if(type==='jackal')shape(ctx,c,[M(h.x-19,h.y-7),Q(h.x-24,h.y-23,h.x-17,h.y-38),Q(h.x-4,h.y-25,h.x-2,h.y-12),L(h.x+7,h.y-30),L(h.x+12,h.y-4)]);
   else {oval(ctx,h.x-13,h.y-(hippo?13:17),hippo?6:8,hippo?7:9,c,-.43);oval(ctx,h.x+1,h.y-17,hippo?5:6,7,c,.32);}
  }
  shape(ctx,c,[M(h.x-22,h.y+8),Q(h.x-22,h.y-12,h.x-8,h.y-16),Q(h.x+7,h.y-20,h.x+12,h.y-7),Q(h.x+width,h.y-6,h.x+width+3,h.y+2),Q(h.x+width+6,h.y+13,h.x+width-5,h.y+14+r.jaw*8),Q(h.x+1,h.y+23+r.jaw*5,h.x-15,h.y+15)]);
 }
 const ex=h.x+(hippo?11:dog?8:6),ey=h.y-3;
 ctx.shadowBlur=f.c.id==='fuli'?7:2;ctx.shadowColor=p.eye;
 shape(ctx,p.eye,[M(ex-5,ey),Q(ex,ey-4,ex+5,ey-2),Q(ex+1,ey+3,ex-3,ey+2)]);
 ctx.shadowBlur=0;
 if(detail){oval(ctx,ex+1,ey-.45,1.15,2,'#15110a');if(f.c.id==='fuli')line(ctx,[{x:ex+3,y:ey+3},{x:ex+5,y:ey+10},{x:ex+13,y:ey+13}],2.4,'#352016');}
}
export function paintFighter(ctx,f,x,ground,scale=1,options={}){
 const r=f.pose||pose(f),p=r.p;
 const {hip,chest,head,fls,tail}=r;
 const isGold=f.form==='gold' || options.color;
 const spirit=f.c.id==='scar'&&f.phase>=1;
 const base=isGold?p.fur:'#120e12';
 const far=isGold?'#493128':'#251919';
 ctx.save();
 ctx.translate(x,ground-f.y*scale);ctx.scale(f.dir*p.sx*scale,p.sy*scale);
 if(options.alpha!==undefined)ctx.globalAlpha*=options.alpha;
 if(f.flash)ctx.globalAlpha*=.86;
 if(spirit||f.aura){ctx.shadowBlur=24;ctx.shadowColor=spirit?'#fc6527':'#9dd2a1';}
 if(!p.snake){limb(ctx,fls[1],p,far);limb(ctx,fls[3],p,far);}
 for(let i=1;i<tail.length;i++)line(ctx,[tail[i-1],tail[i]],Math.max(p.bird?5:2,(p.reptile?16:8)*(1-i/(tail.length+.6)))+2,base);
 if(p.snake){
   line(ctx,[{x:-63,y:-4},{x:-43,y:-7},{x:-19,y:-13},{x:7,y:-8},{x:34,y:-8},{x:30,y:-23},{x:head.x-9,y:head.y+7}],13,base);
 } else {
   shape(ctx,base,[M(hip.x-14,hip.y+4),Q(hip.x-18,hip.y-p.thick,hip.x+3,hip.y-p.thick*.71),B(hip.x+25,hip.y-p.thick*.72,chest.x-30,chest.y-p.thick*.9,chest.x-4,chest.y-p.thick*.9),Q(chest.x+13,chest.y-p.thick*.64,head.x-16,head.y-6),L(head.x+1,head.y+10),Q(chest.x+20,chest.y+6,chest.x+10,chest.y+p.thick*.65),Q(chest.x-11,chest.y+p.thick*1.14,chest.x-25,chest.y+p.thick*.63),Q(hip.x+12,hip.y+p.thick*.35,hip.x+8,hip.y+p.thick*.9),Q(hip.x-14,hip.y+p.thick,hip.x-14,hip.y+4)]);
   if(p.reptile)for(let i=0;i<10;i++){const a=hip.x+i*(chest.x-hip.x)/10;shape(ctx,base,[M(a-6,hip.y-8),L(a+1,hip.y-17-(i%2)*3),L(a+9,hip.y-8)]);}
   if(f.c.species==='hyena'){
    const crest=(f.c.ix%5)*2.6;
    shape(ctx,base,[M(chest.x-59,chest.y-7),Q(chest.x-51,chest.y-17,chest.x-42,chest.y-18),L(chest.x-47,chest.y-24),Q(chest.x-36,chest.y-25,chest.x-29,chest.y-21),L(chest.x-33,chest.y-28-crest),Q(chest.x-18,chest.y-31-crest,chest.x-14,chest.y-23),L(chest.x-13,chest.y-34+crest*.22),Q(chest.x+1,chest.y-26,chest.x+6,chest.y-12),L(chest.x,chest.y+4)]);
   }
   if(isGold&&f.c.id==='fuli')for(let i=0;i<17;i++){const a=hip.x+5+(i*17%(chest.x-hip.x-9));oval(ctx,a,chest.y-8+i*11%26,2.5+(i%3)*.65,2.1,'#53412a',i*.7);}
   limb(ctx,fls[0],p,base);limb(ctx,fls[2],p,base);
 }
 if(p.bird){
   const w=r.wing, bx=chest.x-2, by=chest.y-7, wx=bx-45, wy=by-18-w*49, tx=wx-33, ty=wy-w*45;
   shape(ctx,base,[M(bx+17,by-2),Q(bx-4,by-25,wx+3,wy-10),Q(wx-13,wy-22,tx,ty),L(tx+6,ty+9),L(tx-5,ty+13),L(tx+14,ty+18),L(tx+10,ty+24),Q(wx+14,wy+33,bx+6,by+13)]);
   line(ctx,[{x:chest.x+9,y:chest.y+2},{x:head.x-16,y:head.y+14},head],f.c.species==='egret'?9:14,base);
   oval(ctx,head.x,head.y,12,9,base,-.23);
   shape(ctx,isGold?'#bf842f':base,[M(head.x+6,head.y-4),L(head.x+31,head.y+1),Q(head.x+23,head.y+9,head.x+21,head.y+5),L(head.x+7,head.y+5)]);
   oval(ctx,head.x+4,head.y-2,2.4,1.8,p.eye);
 }else catHead(ctx,f,r,base,isGold);
 if(f.phase===2&&f.c.id==='scar'){
    ctx.shadowBlur=0;ctx.strokeStyle='#f5ab63';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(0,-49);ctx.lineTo(14,-22);ctx.lineTo(0,-2);ctx.lineTo(-14,-22);ctx.closePath();ctx.stroke();
 }
 if(f.action&&f.action.t>=f.action.pre&&f.action.t<f.action.pre+f.action.active&&!f.action.magic&&f.action.damage){
   ctx.shadowBlur=6;ctx.shadowColor=f.gear.clawTier?'#cfa656':'#f8e3bb';
   ctx.strokeStyle=f.gear.clawTier?['#f0c583','#d29ce8','#9bd2b2','#d89661','#d3bcf4'][f.gear.claw||0]:'#f8e3bb';
   ctx.globalAlpha*=.7;ctx.lineWidth=2;
   for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(chest.x+43-i*8,chest.y+i*6,33,24,-.42,-.83,.93);ctx.stroke();}
 }
 ctx.restore();
}
export function model(c,form='shadow'){
 const f={id:c.id,c,rig:profile(c),age:0,y:0,x:0,dir:1,hp:100,maxHp:100,offset:(c.ix+1)*.9,vx:0,travel:0,gear:{},form};
 f.pose=pose(f);
 return f;
}
