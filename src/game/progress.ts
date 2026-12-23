import {DEFAULT_SETTINGS} from '../core/contracts';
import type {CarState,Ghost,GhostSample,InputFrame,Medal,MedalTimes,Settings,TrackMeta,Vec3,WorldId} from '../core/contracts';

export const WORLDS:WorldId[]=['kitchen','yard','attic','bath'];
export const MEDALS:Medal[]=['none','bronze','silver','gold','author'];
export interface Best {time:number;medal:Medal;ghost:Ghost;date:string;layout:string}
export interface Progress {
  schema:2; records:Record<string,Best>;settings:Settings;
  appearance:{body:number;paint:number;trail:number;horn:number};ghosts:{best:boolean;target:boolean};
}
export const freshProgress=():Progress=>({schema:2,records:{},settings:{...DEFAULT_SETTINGS,keys:{...DEFAULT_SETTINGS.keys}},appearance:{body:0,paint:0,trail:0,horn:0},ghosts:{best:true,target:true}});
export function migrateProgress(raw:unknown):Progress{
  const base=freshProgress();if(!raw||typeof raw!=='object')return base;
  const old=raw as Partial<Progress>&{schema?:number};
  if(old.schema!==undefined&&Number(old.schema)>base.schema)return base;
  if(old.settings&&typeof old.settings==='object'){
    const s=old.settings,valid=(a:unknown,min:number,max:number,d:number)=>typeof a==='number'&&Number.isFinite(a)?Math.max(min,Math.min(max,a)):d;
    const keys={...base.settings.keys}; if(s.keys&&typeof s.keys==='object') for(const k of Object.keys(keys)) if(typeof s.keys[k]==='string'&&s.keys[k].length<40) keys[k]=s.keys[k];
    base.settings={...base.settings,keys,music:valid(s.music,0,1,.45),effects:valid(s.effects,0,1,.8),sensitivity:valid(s.sensitivity,.25,3,1),quality:['auto','low','high'].includes(s.quality)?s.quality:'auto',camera:['chase','hood','far'].includes(s.camera)?s.camera:'chase',tilt:s.tilt===true,colorblind:s.colorblind===true,reducedMotion:s.reducedMotion===true,autoThrottle:s.autoThrottle!==false};
  }
  if(old.appearance) for(const k of ['body','paint','trail','horn'] as const){let n=old.appearance[k]; if(Number.isSafeInteger(n)&&n>=0&&n<=11)base.appearance[k]=n;}
  if(old.ghosts){base.ghosts.best=old.ghosts.best!==false;base.ghosts.target=old.ghosts.target!==false;}
  if(old.records&&typeof old.records==='object')for(const [k,v] of Object.entries(old.records)){
    if(v&&typeof k==='string'&&k.length<=120&&v.time>0&&Number.isFinite(v.time)&&MEDALS.includes(v.medal)&&v.ghost?.samples?.length&&Array.isArray(v.ghost.inputs)&&typeof v.layout==='string')base.records[k]=v;
  }
  return base;
}
export class SaveStore{
  progress:Progress=freshProgress();persistent=false;private db:IDBDatabase|null=null;private chain=Promise.resolve();private obj='save';
  constructor(private onFailure:()=>void){}
  async open(memoryOnly=false,namespace='legomania-v1'):Promise<void>{
    if(memoryOnly)return;try{
      this.db=await new Promise<IDBDatabase>((resolve,reject)=>{const req=indexedDB.open(namespace,2);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('blocked'));req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(this.obj))req.result.createObjectStore(this.obj);};req.onsuccess=()=>resolve(req.result);});
      const raw=await new Promise<unknown>((resolve,reject)=>{const req=this.db!.transaction(this.obj).objectStore(this.obj).get('player');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
      this.progress=migrateProgress(raw);this.persistent=true;
      this.db.onversionchange=()=>{this.db?.close();this.persistent=false;this.onFailure();};
    }catch{this.persistent=false;this.onFailure();}
  }
  async write(){if(!this.db||!this.persistent)return;this.chain=this.chain.then(()=>new Promise<void>((resolve,reject)=>{if(!this.persistent||!this.db){resolve();return;}const tx=this.db.transaction(this.obj,'readwrite');tx.objectStore(this.obj).put(this.progress,'player');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);})).catch(()=>{this.persistent=false;this.onFailure();});return this.chain;}
  dispose(){void this.chain.then(()=>this.db?.close());}
}
export function medalFor(time:number,m:MedalTimes):Medal{if(!Number.isFinite(time)||time<=0)return 'none';return time<=m.author+.0005?'author':time<=m.gold+.0005?'gold':time<=m.silver+.0005?'silver':time<=m.bronze+.0005?'bronze':'none';}
export function nextMedal(m:Medal):Exclude<Medal,'none'>{return m==='none'?'bronze':m==='bronze'?'silver':m==='silver'?'gold':'author';}
export function formatTime(t:number){if(!Number.isFinite(t)||t<0)return '—';let ms=Math.round(t*1000);return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');}
export function splitTime(t:number){return (t<-.0005?'−':'+')+Math.abs(t).toFixed(3);}
export function bestFor(p:Progress,meta:TrackMeta){const b=p.records[meta.id];return b?.layout===meta.layout?b:undefined;}
export function medalCount(p:Progress,tracks:TrackMeta[],world?:WorldId){return tracks.filter(t=>(!world||t.world===world)&&bestFor(p,t)&&bestFor(p,t)!.medal!=='none').length;}
export function openWorlds(p:Progress,tracks:TrackMeta[]):WorldId[]{let n=1;while(n<WORLDS.length&&medalCount(p,tracks,WORLDS[n-1])>=2)n++;return WORLDS.slice(0,n);}
export function partyStandings(names:string[],best:(number|null)[]){
  const rows=names.map((name,i)=>{const time=best[i]??null;return {name,time,ms:time===null?Infinity:Math.round(time*1000),rank:null as number|null};}).sort((a,b)=>a.ms-b.ms);
  let prior=Infinity,rank=0;for(let i=0;i<rows.length;i++){const row=rows[i];if(!Number.isFinite(row.ms))continue;if(row.ms!==prior)rank=i+1;row.rank=rank;prior=row.ms;}return rows;
}
export const BODIES=['Pocket GT','Brick Buggy','Stud Rocket','Box Van','Arrow Six','Superbrick'];
export const PAINTS=[['Tomato','#f15335'],['Butter','#ffbd49'],['Mint','#4acaa5'],['Lagoon','#38a7df'],['Raspberry','#e04983'],['Midnight','#454973']];
export const TRAILS=['Spark','Mint fizz','Party studs','Gold dust'];
export const HORNS=['Pip','Duck','Fanfare','Arcade'];
export const COSTS={body:[0,1,3,5,8,12],paint:[0,0,1,3,6,9],trail:[0,2,5,9],horn:[0,2,4,8]};
export function recordRun(p:Progress,track:TrackMeta,ghost:Ghost,medal:Medal){if(!ghost.time||ghost.time<=0||!Number.isFinite(ghost.time)||!ghost.samples.length)return false;const b=bestFor(p,track);if(b&&b.time<=ghost.time+.000001)return false;p.records[track.id]={time:ghost.time,medal,ghost,date:new Date().toISOString(),layout:track.layout};return true;}
export const cloneVec=(v:Vec3):Vec3=>({x:v.x,y:v.y,z:v.z});
export const mix=(a:number,b:number,n:number)=>a+(b-a)*n;
export const lerpVec=(a:Vec3,b:Vec3,n:number):Vec3=>({x:mix(a.x,b.x,n),y:mix(a.y,b.y,n),z:mix(a.z,b.z,n)});
export const ghostSample=(c:CarState):GhostSample=>({t:c.time,s:c.s,lateral:c.lateral,pos:cloneVec(c.pos),forward:cloneVec(c.forward),up:cloneVec(c.up),roll:c.roll});
export function interpolateGhost(g:Ghost|null,t:number,scale=1):GhostSample|null{
  if(!g?.samples.length||!Number.isFinite(t))return null;const seq=g.samples,tm=t/Math.max(.001,scale);
  if(tm>g.time+.8)return null;
  let lo=0,hi=seq.length-1;while(lo<hi){const m=(lo+hi)>>1;if(seq[m].t<tm)lo=m+1;else hi=m;}
  const b=seq[lo],a=seq[Math.max(0,lo-1)],n=Math.min(1,Math.max(0,(tm-a.t)/(b.t-a.t||1)));
  if(Math.abs(a.s-b.s)>20)return tm<b.t?a:b;
  return {t,s:mix(a.s,b.s,n),lateral:mix(a.lateral,b.lateral,n),pos:lerpVec(a.pos,b.pos,n),up:lerpVec(a.up,b.up,n),forward:lerpVec(a.forward,b.forward,n),roll:mix(a.roll,b.roll,n)};
}
export function timeAtS(g:Ghost|null,s:number){if(!g?.samples.length)return null;let a=g.samples[0];for(let i=1;i<g.samples.length;i++){const b=g.samples[i];if(b.s>=s&&a.s<=s)return mix(a.t,b.t,Math.min(1,Math.max(0,(s-a.s)/(b.s-a.s||1))));a=b;}return null;}
export function checkpointRef(ghost:Ghost|null,checkpoint:number,distance:number){const exact=ghost?.splits?.[checkpoint-1];return typeof exact==='number'&&Number.isFinite(exact)&&exact>=0?exact:timeAtS(ghost,distance);}
export function clonePose(c:CarState):CarState{return {...c,pos:cloneVec(c.pos),up:cloneVec(c.up),forward:cloneVec(c.forward),right:cloneVec(c.right),events:[]};}
export function interpolateCar(a:CarState,b:CarState,n:number):CarState{if(Math.abs(a.s-b.s)>15||a.crashed!==b.crashed||a.tick>b.tick)return b;return {...b,pos:lerpVec(a.pos,b.pos,n),forward:lerpVec(a.forward,b.forward,n),up:lerpVec(a.up,b.up,n),right:lerpVec(a.right,b.right,n),roll:mix(a.roll,b.roll,n),pitch:mix(a.pitch,b.pitch,n)};}
export class Recorder{
  inputs:InputFrame[]=[];samples:GhostSample[]=[];splits:number[]=[];
  constructor(c:CarState){this.samples=[ghostSample(c)];}
  step(c:CarState,input:InputFrame){this.inputs.push({...input});for(const e of c.events)if(e.type==='checkpoint'&&c.checkpoint>0)this.splits[c.checkpoint-1]=e.time;if(c.tick%12===0||c.finished)this.samples.push(ghostSample(c));}
  finish(c:CarState):Ghost{return {time:c.time,inputs:this.inputs,samples:this.samples,splits:this.splits};}
}
