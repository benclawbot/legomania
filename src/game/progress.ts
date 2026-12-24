import {DEFAULT_SETTINGS} from '../core/contracts';
import {V3_CIRCUITS} from '../data/route-archive';
import type {CarState,Ghost,GhostSample,InputFrame,InputRun,Medal,MedalTimes,Settings,TrackMeta,Vec3,WorldId} from '../core/contracts';

export const WORLDS:WorldId[]=['kitchen','yard','attic','bath'];
export const MEDALS:Medal[]=['none','bronze','silver','gold','author'];
export interface Best {time:number;medal:Medal;ghost:Ghost;date:string;layout:string;routeHash?:string;laps?:number}
export interface Progress {
  schema:2; records:Record<string,Best>;settings:Settings;
  appearance:{body:number;paint:number;trail:number;horn:number};ghosts:{best:boolean;target:boolean};
}
export const freshProgress=():Progress=>({schema:2,records:{},settings:{...DEFAULT_SETTINGS,keys:{...DEFAULT_SETTINGS.keys}},appearance:{body:0,paint:0,trail:0,horn:0},ghosts:{best:true,target:true}});
// Keep tick-exact control history without allocating one object per held-key
// tick. Optional fields and -0 are preserved, including transitions between
// Classic and assisted driving. Existing full input arrays remain readable.
function sameFrame(a:InputFrame,b:InputFrame){
  const aa=Object.keys(a) as (keyof InputFrame)[],bb=Object.keys(b);
  return aa.length===bb.length&&aa.every(k=>Object.prototype.hasOwnProperty.call(b,k)&&Object.is(a[k],b[k]));
}
function appendRun(runs:InputRun[],f:InputFrame){
  const last=runs.at(-1);
  if(last&&sameFrame(last.frame,f))last.count++;
  else runs.push({frame:{...f},count:1});
}
function validRuns(value:unknown):value is InputRun[]{
  return Array.isArray(value)&&value.every(r=>r&&typeof r==='object'&&Number.isSafeInteger(r.count)&&r.count>0&&r.frame&&typeof r.frame==='object'&&['steer','throttle','brake','pitch','roll'].every(k=>typeof r.frame[k]==='number'));
}
/** A caller explicitly requesting input replay can stream exact frames without
 * expanding all previous best runs into memory. */
export function* replayInputs(ghost:Ghost):Generator<InputFrame>{
  if(ghost.inputRuns?.length){for(const r of ghost.inputRuns)for(let i=0;i<r.count;i++)yield {...r.frame};}
  else for(const frame of ghost.inputs)yield {...frame};
}
export function inputCount(ghost:Ghost){return ghost.inputRuns?.length?ghost.inputRuns.reduce((n,r)=>n+r.count,0):ghost.inputs.length;}
export function compactGhost(ghost:Ghost):Ghost{
  if(ghost.inputRuns?.length||!ghost.inputs.length)return ghost;
  const runs:InputRun[]=[];for(const f of ghost.inputs)appendRun(runs,f);
  // High-frequency analogue inputs may not repeat. Unlike keyboard/touch runs,
  // retaining them as literal frames is smaller than wrapping every frame.
  return runs.length*1.4<ghost.inputs.length?{...ghost,inputs:[],inputRuns:runs}:ghost;
}

// IndexedDB supports lossless typed arrays. Samples are packed ONLY on disk:
// all renderer/interpolation consumers continue to read ordinary GhostSample
// objects. A weak cache avoids re-packing the immutable samples on settings writes.
interface PackedSamples {version:1;values:Float64Array}
type StoredGhost=Ghost&{packedSamples?:PackedSamples};
type StoredProgress=Omit<Progress,'records'>&{records:Record<string,Omit<Best,'ghost'>&{ghost:StoredGhost}>};
const packedCache=new WeakMap<GhostSample[],PackedSamples>();
const SAMPLE_STRIDE=15;
function packSamples(samples:GhostSample[]):PackedSamples{
  const known=packedCache.get(samples);if(known)return known;
  const values=new Float64Array(samples.length*SAMPLE_STRIDE);
  for(let i=0;i<samples.length;i++){const q=samples[i]!,o=i*SAMPLE_STRIDE;
    values.set([q.t,q.s,q.lateral,q.pos.x,q.pos.y,q.pos.z,q.forward.x,q.forward.y,q.forward.z,q.up.x,q.up.y,q.up.z,q.roll,q.lap??-1,q.totalDistance??-1],o);
  }
  const packed={version:1 as const,values};packedCache.set(samples,packed);return packed;
}
function unpackSamples(raw:unknown):GhostSample[]|null{
  if(!raw||typeof raw!=='object')return null;
  const p=raw as PackedSamples,v=p.values;if(p.version!==1||!(v instanceof Float64Array)||!v.length||v.length%SAMPLE_STRIDE!==0)return null;
  const samples:GhostSample[]=[];
  for(let i=0;i<v.length;i+=SAMPLE_STRIDE){
    for(let j=0;j<SAMPLE_STRIDE;j++)if(!Number.isFinite(v[i+j]))return null;
    const q:GhostSample={t:v[i]!,s:v[i+1]!,lateral:v[i+2]!,pos:{x:v[i+3]!,y:v[i+4]!,z:v[i+5]!},forward:{x:v[i+6]!,y:v[i+7]!,z:v[i+8]!},up:{x:v[i+9]!,y:v[i+10]!,z:v[i+11]!},roll:v[i+12]!,...v[i+13]!>=0?{lap:v[i+13]}:{},...v[i+14]!>=0?{totalDistance:v[i+14]}:{}};
    samples.push(q);
  }
  packedCache.set(samples,p);return samples;
}
/** Storage format is additive and migrates the original schema-2 object. */
export function serializeProgress(progress:Progress):StoredProgress{
  const records:StoredProgress['records']={};
  for(const [key,b] of Object.entries(progress.records)){
    const g=b.ghost;records[key]={...b,ghost:{...g,samples:[],packedSamples:packSamples(g.samples)}};
  }
  return {...progress,records};
}
export function migrateProgress(raw:unknown):Progress{
  const base=freshProgress();if(!raw||typeof raw!=='object')return base;
  const old=raw as Partial<Progress>&{schema?:number};
  if(old.schema!==undefined&&Number(old.schema)>base.schema)return base;
  if(old.settings&&typeof old.settings==='object'){
    const s=old.settings,valid=(a:unknown,min:number,max:number,d:number)=>typeof a==='number'&&Number.isFinite(a)?Math.max(min,Math.min(max,a)):d;
    const keys={...base.settings.keys}; if(s.keys&&typeof s.keys==='object') for(const k of Object.keys(keys)) if(typeof s.keys[k]==='string'&&s.keys[k].length<40) keys[k]=s.keys[k];
    base.settings={...base.settings,keys,music:valid(s.music,0,1,.45),effects:valid(s.effects,0,1,.8),sensitivity:valid(s.sensitivity,.25,3,1),quality:['auto','low','high'].includes(s.quality)?s.quality:'auto',camera:['chase','hood','far'].includes(s.camera)?s.camera:'chase',tilt:s.tilt===true,colorblind:s.colorblind===true,reducedMotion:s.reducedMotion===true,autoThrottle:s.autoThrottle!==false,steeringAssist:s.steeringAssist!==false};
  }
  if(old.appearance) for(const k of ['body','paint','trail','horn'] as const){let n=old.appearance[k]; if(Number.isSafeInteger(n)&&n>=0&&n<=11)base.appearance[k]=n;}
  if(old.ghosts){base.ghosts.best=old.ghosts.best!==false;base.ghosts.target=old.ghosts.target!==false;}
  if(old.records&&typeof old.records==='object')for(const [k,v] of Object.entries(old.records)){
    if(v&&typeof k==='string'&&k.length<=120&&v.time>0&&Number.isFinite(v.time)&&MEDALS.includes(v.medal)&&v.ghost&&Array.isArray(v.ghost.inputs)&&typeof v.layout==='string'){
      const rawGhost=v.ghost as StoredGhost,samples=rawGhost.samples?.length?rawGhost.samples:unpackSamples(rawGhost.packedSamples);
      if(!samples?.length)continue;
      const {packedSamples:_,inputRuns,...rest}=rawGhost;
      if(inputRuns!==undefined&&!validRuns(inputRuns)&&!rest.inputs.length)continue;
      const ghost=compactGhost({...rest,samples,...validRuns(inputRuns)?{inputRuns}:{}});
      base.records[k]={...v,ghost};
    }
  }
  return base;
}
export class SaveStore{
  progress:Progress=freshProgress();persistent=false;private db:IDBDatabase|null=null;private chain=Promise.resolve();private obj='save';private key='player-v3';private revision=0;private savedRevision=0;
  constructor(private onFailure:()=>void){}
  async open(memoryOnly=false,namespace='legomania-v1'):Promise<void>{
    if(memoryOnly)return;try{
      this.db=await new Promise<IDBDatabase>((resolve,reject)=>{const req=indexedDB.open(namespace,2);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('blocked'));req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(this.obj))req.result.createObjectStore(this.obj);};req.onsuccess=()=>resolve(req.result);});
      const read=(key:string)=>new Promise<unknown>((resolve,reject)=>{const req=this.db!.transaction(this.obj).objectStore(this.obj).get(key);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
      // Older builds know only 'player'. Fork the save slot on migration so
      // returning to the previous public version cannot destroy its original
      // uncompressed personal bests or progression.
      const current=await read(this.key);
      const raw=current??await read('player');
      this.progress=migrateProgress(raw);this.persistent=true;
      this.db.onversionchange=()=>{this.db?.close();this.persistent=false;this.onFailure();};
    }catch{this.persistent=false;this.onFailure();}
  }
  async write(){
    if(!this.db||!this.persistent)return;this.revision++;
    this.chain=this.chain.then(()=>new Promise<void>((resolve,reject)=>{
      // A held settings slider may request many saves during one transaction.
      // Skip redundant writes, but commit the newest revision before its promise resolves.
      if(!this.db||!this.persistent||this.savedRevision===this.revision){resolve();return;}
      const revision=this.revision;
      const tx=this.db.transaction(this.obj,'readwrite');tx.objectStore(this.obj).put(serializeProgress(this.progress),this.key);
      tx.oncomplete=()=>{this.savedRevision=revision;resolve();};tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
    })).catch(()=>{this.persistent=false;this.onFailure();});return this.chain;
  }
  dispose(){void this.chain.then(()=>this.db?.close());}
}
export function medalFor(time:number,m:MedalTimes):Medal{if(!Number.isFinite(time)||time<=0)return 'none';return time<=m.author+.0005?'author':time<=m.gold+.0005?'gold':time<=m.silver+.0005?'silver':time<=m.bronze+.0005?'bronze':'none';}
export function nextMedal(m:Medal):Exclude<Medal,'none'>{return m==='none'?'bronze':m==='bronze'?'silver':m==='silver'?'gold':'author';}
export function formatTime(t:number){if(!Number.isFinite(t)||t<0)return '—';let ms=Math.round(t*1000);return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0');}
export function splitTime(t:number){return (t<-.0005?'−':'+')+Math.abs(t).toFixed(3);}
// Layout equality and explicit route version are the compatibility checks. The
// stable fingerprint gives distinct record keys; the full layout guards collisions.
export function routeHash(meta:TrackMeta){let hash=2166136261;const route=(meta.circuit?'circuit-v1|':'sprint-v2|')+meta.layout;for(let i=0;i<route.length;i++){hash^=route.charCodeAt(i);hash=Math.imul(hash,16777619);}return (meta.circuit?'c1-':'s2-')+(hash>>>0).toString(16).padStart(8,'0');}
export function recordLaps(meta:TrackMeta,laps=3){return meta.circuit?(laps===1||laps===5?laps:3):1;}
const recordKey=(meta:TrackMeta,laps=3)=>meta.circuit?meta.id+'@'+recordLaps(meta,laps)+'@'+routeHash(meta):meta.id;
export function bestFor(p:Progress,meta:TrackMeta,laps=3){
  const b=p.records[recordKey(meta,laps)];if(!b||b.layout!==meta.layout)return undefined;
  if(!meta.circuit)return b.routeHash===undefined||b.routeHash===routeHash(meta)?b:undefined;
  return b.routeHash===routeHash(meta)&&b.laps===recordLaps(meta,laps)&&b.ghost.laps===b.laps?b:undefined;
}
const LEGACY_SPRINTS:Record<string,string>={K1:'ST S4 CK S2 R S3 L S3 J1 S3 CK BR S3 BOOST LOOP S3 FN',K2:'ST S4 BL S3 JAM JAM S2 CK BOOST J2 S3 BR S3 BRK S2 CK RU RU S3 RD RD BOOST CORK S3 FN',K3:'ST S3 TOAST S4 BR S3 HAMMER S3 CK BOOST LOOP S4 BL S3 BOOST J3 S3 CK BL S2 WALL S3 FN',Y1:'ST S4 RU S2 J1 S3 L S4 CK SPRING S5 R S3 RD S3 FN',Y2:'ST S4 CK LOG LOG S3 BL S3 BOOST WALL S3 BL S3 CK SPRING S5 BOOST LOOP S3 FN',Y3:'ST S3 RU RU RU S3 BR S3 CK CAN S3 BR S2 CHOMP S3 BOOST J2 S3 CK RD RD RD S3 FN',A1:'ST S4 BOOST J2 S3 CK BL S3 FAN FAN S3 BL S3 CK BOOST CORK S3 FN',A2:'ST S5 LOOP S3 CK BR S3 CAN S3 BR S3 CK BOOST LOOP S3 BOOST J3 S3 FN',A3:'ST S4 BOOST WALL S2 CORK S3 BL S3 CK CAN S3 BL S3 FAN S2 CK BOOST J3 S3 BOOST LOOP S3 FN',B1:'ST S4 SOAP SOAP S3 BR S3 CK BOOST J2 S3 BL S3 DUCK S3 CK RU S2 RD S3 FN',B2:'ST S4 SOAP BL S3 BOOST LOOP S3 CK CAN S3 BL S3 DUCK S2 DUCK S3 CK BOOST J2 S3 FN',B3:'ST S4 BOOST CORK S3 BR S3 SOAP SOAP S2 CK RU RU BOOST J3 S3 BR S3 CK CAN S3 BOOST LOOP S4 WALL S3 FN'};
// Previously earned medals unlock the same cosmetic equipment/worlds. They
// remain archived in the save and are never circuit times or target ghosts.
export function legacyMedal(p:Progress,t:TrackMeta):Medal {
  if(!t.circuit)return 'none';
  const b=p.records[t.id],old=V3_CIRCUITS[t.id];
  let award:Medal=b&&LEGACY_SPRINTS[t.id]!==undefined&&b.layout===LEGACY_SPRINTS[t.id]&&!b.routeHash?b.medal:'none';
  // Accept only the shipped blueprint, not arbitrary same-name custom routes.
  // bestFor also verifies the record key, whole layout, lap count and ghost's laps.
  if(old&&old!==t.layout){
    const previous={...t,layout:old};
    for(const laps of [1,3,5]){const m=bestFor(p,previous,laps)?.medal;if(m&&MEDALS.indexOf(m)>MEDALS.indexOf(award))award=m;}
  }
  return award;
}
export function trackMedal(p:Progress,t:TrackMeta):Medal {
  const candidates=(t.circuit?[1,3,5]:[1]).map(l=>bestFor(p,t,l)?.medal??'none');
  return candidates.sort((a,b)=>MEDALS.indexOf(b)-MEDALS.indexOf(a))[0];
}
export function medalCount(p:Progress,tracks:TrackMeta[],world?:WorldId){return tracks.filter(t=>(!world||t.world===world)&&(trackMedal(p,t)!=='none'||legacyMedal(p,t)!=='none')).length;}
export function openWorlds(p:Progress,tracks:TrackMeta[]):WorldId[]{let n=1;while(n<WORLDS.length&&medalCount(p,tracks,WORLDS[n-1])>=2)n++;return WORLDS.slice(0,n);}
export function partyStandings(names:string[],best:(number|null)[]){
  const rows=names.map((name,i)=>{const time=best[i]??null;return {name,time,ms:time===null?Infinity:Math.round(time*1000),rank:null as number|null};}).sort((a,b)=>a.ms-b.ms);
  let prior=Infinity,rank=0;for(let i=0;i<rows.length;i++){const row=rows[i];if(!Number.isFinite(row.ms))continue;if(row.ms!==prior)rank=i+1;row.rank=rank;prior=row.ms;}return rows;
}
export const BODIES=['Pocket GT','Brick Buggy','Stud Rocket','Box Van','Arrow Six','Superbrick'];
export const PAINTS=[['Tomato','#e51a22'],['Butter','#ffbd49'],['Mint','#4acaa5'],['Lagoon','#38a7df'],['Raspberry','#e04983'],['Midnight','#454973']];
export const TRAILS=['Spark','Mint fizz','Party studs','Gold dust'];
export const HORNS=['Pip','Duck','Fanfare','Arcade'];
export const COSTS={body:[0,1,3,5,8,12],paint:[0,0,1,3,6,9],trail:[0,2,5,9],horn:[0,2,4,8]};
export function recordRun(p:Progress,track:TrackMeta,ghost:Ghost,medal:Medal,laps=3){if(!ghost.time||ghost.time<=0||!Number.isFinite(ghost.time)||!ghost.samples.length)return false;
  const n=recordLaps(track,laps);if(track.circuit&&ghost.laps!==n)return false;
  const b=bestFor(p,track,n);if(b&&b.time<=ghost.time+.000001)return false;
  p.records[recordKey(track,n)]={time:ghost.time,medal,ghost:compactGhost(ghost),date:new Date().toISOString(),layout:track.layout,...track.circuit?{routeHash:routeHash(track),laps:n}:{}};return true;
}
export const cloneVec=(v:Vec3):Vec3=>({x:v.x,y:v.y,z:v.z});
export const mix=(a:number,b:number,n:number)=>a+(b-a)*n;
export const lerpVec=(a:Vec3,b:Vec3,n:number):Vec3=>({x:mix(a.x,b.x,n),y:mix(a.y,b.y,n),z:mix(a.z,b.z,n)});
export const distanceOf=(c:CarState|GhostSample)=>c.totalDistance??c.s;
export const ghostSample=(c:CarState):GhostSample=>({t:c.time,s:c.s,lateral:c.lateral,pos:cloneVec(c.pos),forward:cloneVec(c.forward),up:cloneVec(c.up),roll:c.roll,...c.totalDistance!==undefined?{totalDistance:c.totalDistance,lap:c.lap}:{}});
export function interpolateGhost(g:Ghost|null,t:number,scale=1):GhostSample|null{
  if(!g?.samples.length||!Number.isFinite(t))return null;const seq=g.samples,tm=t/Math.max(.001,scale);
  if(tm>g.time+.8)return null;
  let lo=0,hi=seq.length-1;while(lo<hi){const m=(lo+hi)>>1;if(seq[m].t<tm)lo=m+1;else hi=m;}
  const b=seq[lo],a=seq[Math.max(0,lo-1)],n=Math.min(1,Math.max(0,(tm-a.t)/(b.t-a.t||1)));
  if(Math.abs(distanceOf(a)-distanceOf(b))>20)return tm<b.t?a:b;
  let local=mix(a.s,b.s,n),lap=a.lap;
  const distance=mix(distanceOf(a),distanceOf(b),n),origin=distanceOf(a)-a.s;
  const nextOrigin=distanceOf(b)-b.s;
  if(nextOrigin>origin&&a.totalDistance!==undefined){
    lap=distance>=nextOrigin?b.lap:a.lap;local=distance-(distance>=nextOrigin?nextOrigin:origin);
  }
  return {t,s:local,...a.totalDistance!==undefined&&b.totalDistance!==undefined?{totalDistance:distance,lap}:{}, lateral:mix(a.lateral,b.lateral,n),pos:lerpVec(a.pos,b.pos,n),up:lerpVec(a.up,b.up,n),forward:lerpVec(a.forward,b.forward,n),roll:mix(a.roll,b.roll,n)};
}
export function timeAtS(g:Ghost|null,s:number){if(!g?.samples.length)return null;let a=g.samples[0];for(let i=1;i<g.samples.length;i++){const b=g.samples[i];if(distanceOf(b)>=s&&distanceOf(a)<=s)return mix(a.t,b.t,Math.min(1,Math.max(0,(s-distanceOf(a))/(distanceOf(b)-distanceOf(a)||1))));a=b;}return null;}
export function checkpointRef(ghost:Ghost|null,checkpoint:number,distance:number){const exact=ghost?.splits?.[checkpoint-1];return typeof exact==='number'&&Number.isFinite(exact)&&exact>=0?exact:timeAtS(ghost,distance);}
export function clonePose(c:CarState):CarState{return {...c,pos:cloneVec(c.pos),up:cloneVec(c.up),forward:cloneVec(c.forward),right:cloneVec(c.right),...c.lapTimes?{lapTimes:[...c.lapTimes]}:{},events:[]};}
export function interpolateCar(a:CarState,b:CarState,n:number):CarState{if(Math.abs(distanceOf(a)-distanceOf(b))>15||a.crashed!==b.crashed||a.tick>b.tick)return b;return {...b,pos:lerpVec(a.pos,b.pos,n),forward:lerpVec(a.forward,b.forward,n),up:lerpVec(a.up,b.up,n),right:lerpVec(a.right,b.right,n),roll:mix(a.roll,b.roll,n),pitch:mix(a.pitch,b.pitch,n)};}
export class Recorder{
  inputRuns:InputRun[]=[];samples:GhostSample[]=[];splits:number[]=[];private frames=0;
  constructor(c:CarState){this.samples=[ghostSample(c)];}
  step(c:CarState,input:InputFrame){appendRun(this.inputRuns,input);this.frames++;for(const e of c.events)if(e.type==='checkpoint'&&c.checkpoint>0)this.splits[(e.value??c.checkpoint)-1]=e.time;if(c.tick%12===0||c.finished)this.samples.push(ghostSample(c));}
  finish(c:CarState):Ghost{
    const packed:Ghost={time:c.time,inputs:[],inputRuns:this.inputRuns,samples:this.samples,splits:this.splits,...c.laps?{laps:c.laps,lapTimes:[...(c.lapTimes??[])]}:{}};
    // Avoid retaining needless run wrappers on fully varying analogue logs.
    if(this.inputRuns.length*1.4>=this.frames&&this.frames>0)return {...packed,inputs:Array.from(replayInputs(packed)),inputRuns:undefined};
    return packed;
  }
}
