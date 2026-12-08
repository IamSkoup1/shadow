import {asset} from './view.js';
import {music,sounds} from './audio-library.js';
export class Sound{
 constructor(settings){this.settings=settings;this.channels={};this.sceneName='menu';this.started=false;this.timers={};}
 enable(){if(this.started)return;this.started=true;this.scene(this.sceneName,this.ambientName);}
 scene(name,ambience){
  this.sceneName=name;this.ambientName=ambience;
  if(!this.started)return;
  this.loop('music',music[name]||music.menu);
  this.loop('ambience',sounds[ambience]?.[0]);
 }
 loop(type,path){
  const previous=this.channels[type];
  if(previous?.path===path)return;
  const current=path?new Audio(asset('audio/'+path)):null;
  this.channels[type]={path,current};
  if(current){current.loop=true;current.volume=0;current.play().catch(()=>{});}
  clearInterval(this.timers[type]);
  previous?.retiring?.pause();
  if(previous?.current)this.channels[type].retiring=previous.current;
  const old=previous?.current;
  let n=0;
  this.timers[type]=setInterval(()=>{
   n++;
   if(current)current.volume=(this.settings[type]||0)*Math.min(1,n/12)*(type==='ambience'?.7:.82);
   if(old)old.volume=Math.min(old.volume,(this.settings[type]||0)*(1-n/12));
   if(n>=12){clearInterval(this.timers[type]);old?.pause();}
  },40);
 }
 play(name){
  if(!this.started||!this.settings.sfx)return;
  const list=sounds[name];if(!list?.length)return;
  const file=list[Math.floor(Math.random()*list.length)];
  const a=new Audio(asset('audio/'+file));a.volume=this.settings.sfx*.66;a.play().catch(()=>{});
 }
 volume(){
  for(const [key,value] of Object.entries(this.channels))if(value.current)value.current.volume=this.settings[key]*(key==='ambience'?.7:.82);
 }
}
