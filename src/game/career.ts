import type { FieldSize, RivalLevel, Standing } from './rivals';
import { DRIVERS } from './rivals';

/** Offline championship progress is deliberately separate from V3's PB/ghost
 * IndexedDB. Cup rounds are scored once, from actual settled race standings;
 * refresh, replay and unranked debug practice never earn duplicate points. */
export const CUPS = [
  {id:'syrup',name:'Syrup Cup',subtitle:'Kitchen festival',color:'#f3bd27',tracks:['K1','K2','K3'],count:3},
  {id:'backyard',name:'Backyard Cup',subtitle:'Garden adventure',color:'#69d44d',tracks:['Y1','Y2','Y3'],count:3},
  {id:'orbit',name:'Orbit Cup',subtitle:'Attic spaceport',color:'#aa78fa',tracks:['A1','A2','A3'],count:5},
  {id:'splash',name:'Splash Cup',subtitle:'Bath splashdown',color:'#36c7f0',tracks:['B1','B2','B3'],count:5},
  {id:'masters',name:'Masters Cup',subtitle:'Four-world grand finale',color:'#f75c84',tracks:['K3','Y3','A3','B3'],count:5},
] as const;
export type CupId=typeof CUPS[number]['id'];
type Cup=typeof CUPS[number];
export type CupRank=1|2|3|4|5|6;
const POINTS=[15,12,10,8,6,4] as const;
const levelMultiplier:Record<RivalLevel,number>={easy:1,sport:1.25,expert:1.5};
const defaultKey='legomania.career.v1';
const makeId=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);
export interface CupRound {
  runId:string;cupId:CupId;round:number;trackId:string;laps:1;level:RivalLevel;count:FieldSize;
}
export interface Finisher {id:number;rank:CupRank;time:number|null;points:number}
export interface RoundResult {trackId:string;finishers:Finisher[]}
export interface ActiveCup {runId:string;cupId:CupId;level:RivalLevel;rounds:RoundResult[]}
export interface CupResult {cupId:CupId;level:RivalLevel;rank:CupRank;points:number;date:string}
export interface CareerProgress {schema:1;xp:number;adventurePoints?:number;active:ActiveCup|null;best:Partial<Record<CupId,CupResult>>}
export interface CupStanding {id:number;name:string;color:string;player:boolean;rank:CupRank;points:number;wins:number;podiums:number;rounds:number}
const fresh=():CareerProgress=>({schema:1,xp:0,active:null,best:{}});
export const cupById=(id:string):Cup|undefined=>CUPS.find(c=>c.id===id);
const isLevel=(v:unknown):v is RivalLevel=>v==='easy'||v==='sport'||v==='expert';
const isRank=(v:unknown):v is CupRank=>Number.isInteger(v)&&Number(v)>=1&&Number(v)<=6;
const validRunId=(v:unknown):v is string=>typeof v==='string'&&v.length>=1&&v.length<=128;
const points=(rank:number,time:number|null)=>time===null?0:POINTS[rank-1]??0;
function validateFinishers(value:unknown,count:FieldSize):Finisher[]|null{
  if(!Array.isArray(value)||value.length!==count+1)return null;
  const ids=new Set<number>(),ranks=new Set<number>(),out:Finisher[]=[];
  for(const row of value){
    if(row===null||typeof row!=='object')return null;
    const {id,rank,time}=row;
    if(!Number.isInteger(id)||id<0||id>count||ids.has(id)||!isRank(rank)||rank>count+1||ranks.has(rank))return null;
    if(time!==null&&(typeof time!=='number'||!Number.isFinite(time)||time<=0||time>86400))return null;
    if(id===0&&time===null)return null;
    ids.add(id);ranks.add(rank);out.push({id,rank,time,points:points(rank,time)});
  }
  // Settled standings are ordered by actual elapsed time, with DNFs last.
  out.sort((a,b)=>a.rank-b.rank);
  let last=0;
  for(const row of out){
    const time=row.time??Infinity;
    if(time<last)return null;
    last=time;
  }
  return out;
}
function validateProgress(raw:unknown):CareerProgress{
  const next=fresh();
  if(!raw||typeof raw!=='object')return next;
  const o=raw as Record<string,unknown>;
  if(o.schema!==1)return next;
  if(Number.isSafeInteger(o.xp)&&Number(o.xp)>=0)next.xp=Math.min(10000000,Number(o.xp));
  if(Number.isSafeInteger(o.adventurePoints)&&Number(o.adventurePoints)>=0)next.adventurePoints=Math.min(2000,Number(o.adventurePoints));
  if(o.best&&typeof o.best==='object'){
    for(const cup of CUPS){
      const b=(o.best as Record<string,unknown>)[cup.id] as CupResult|undefined;
      if(b&&b.cupId===cup.id&&isRank(b.rank)&&b.rank<=cup.count+1&&isLevel(b.level)&&Number.isInteger(b.points)&&b.points>=0&&b.points<=cup.tracks.length*15&&typeof b.date==='string'&&b.date.length<=48)next.best[cup.id]={cupId:b.cupId,level:b.level,rank:b.rank,points:b.points,date:b.date};
    }
  }
  const active=o.active as ActiveCup|null;
  if(!active||typeof active!=='object')return next;
  const cup=cupById(active.cupId);
  if(!cup||!isLevel(active.level)||!validRunId(active.runId)||!Array.isArray(active.rounds)||active.rounds.length>cup.tracks.length)return next;
  const rounds:RoundResult[]=[];
  for(let n=0;n<active.rounds.length;n++){
    const round=active.rounds[n];
    if(!round||round.trackId!==cup.tracks[n])return next;
    const finishers=validateFinishers(round.finishers,cup.count);if(!finishers)return next;
    rounds.push({trackId:round.trackId,finishers});
  }
  next.active={runId:active.runId,cupId:cup.id,level:active.level,rounds};
  return next;
}
export function cupStandings(active:ActiveCup):CupStanding[]{
  const cup=cupById(active.cupId);
  if(!cup)return [];
  const racers=Array.from({length:cup.count+1},(_,id)=>{
    const driver=DRIVERS[id-1],times=active.rounds.map(r=>r.finishers.find(f=>f.id===id)!);
    return {id,name:id===0?'You':driver!.name,color:id===0?'#ff5849':driver!.color,player:id===0,points:times.reduce((n,r)=>n+r.points,0),
      wins:times.filter(r=>r.time!==null&&r.rank===1).length,podiums:times.filter(r=>r.time!==null&&r.rank<=3).length,rounds:times.filter(r=>r.time!==null).length,
      places:Array.from({length:cup.count+1},(_,place)=>times.filter(r=>r.time!==null&&r.rank===place+1).length),total:times.reduce((n,r)=>n+(r.time??Infinity),0)};
  });
  racers.sort((a,b)=>b.points-a.points||a.places.reduce((order,n,i)=>order||b.places[i]-n,0)||(a.total<b.total?-1:a.total>b.total?1:0)||a.id-b.id);
  return racers.map(({places:_,total:__,...row},i)=>({...row,rank:(i+1) as CupRank}));
}
export const careerLevel=(xp:number)=>Math.floor(Math.sqrt(Math.max(0,xp)/70))+1;
export const careerTitle=(xp:number)=>careerLevel(xp)>=8?'Festival legend':careerLevel(xp)>=6?'Cup champion':careerLevel(xp)>=4?'Stunt ace':careerLevel(xp)>=2?'Club racer':'Rookie';
function nativeStorage():Storage|null{try{return globalThis.localStorage??null}catch{return null}}
export class CareerStore {
  readonly progress:CareerProgress;
  private storage:Storage|null;
  private stored=false;
  get persistent(){return this.stored}
  constructor(private readonly key=defaultKey,storage:Storage|null=nativeStorage()){
    this.storage=storage;
    let value:unknown=null;
    try{value=JSON.parse(this.storage?.getItem(this.key)??'null');this.stored=!!this.storage}catch{/* keep session progress */}
    this.progress=validateProgress(value);
  }
  private save(){
    try{if(!this.storage)throw Error('Storage unavailable');this.storage.setItem(this.key,JSON.stringify(this.progress));this.stored=true}catch{this.stored=false}
  }
  /** Award only previously uncredited local adventure progress, not online claims or repeats. */
  recordAdventure(points:number){if(!Number.isSafeInteger(points)||points<0||points>2000)return false;const prior=this.progress.adventurePoints??0;if(points<=prior)return false;this.progress.adventurePoints=points;this.progress.xp=Math.min(10000000,this.progress.xp+points-prior);this.save();return true;}
  unlocked(id:string){const i=CUPS.findIndex(c=>c.id===id);return i===0||i>0&&this.progress.best[CUPS[i-1].id]!==undefined}
  start(cupId:string,level:RivalLevel):boolean{
    const cup=cupById(cupId);
    if(!cup||!isLevel(level)||!this.unlocked(cupId)||this.nextRound())return false;
    this.progress.active={runId:makeId(),cupId:cup.id,level,rounds:[]};
    this.save();return true;
  }
  abandon(){if(!this.progress.active)return false;this.progress.active=null;this.save();return true}
  nextRound():CupRound|null{
    const a=this.progress.active,cup=a&&cupById(a.cupId);
    if(!a||!cup||a.rounds.length>=cup.tracks.length)return null;
    return {runId:a.runId,cupId:cup.id,round:a.rounds.length,trackId:cup.tracks[a.rounds.length],laps:1,level:a.level,count:cup.count};
  }
  /** Ranked player must have crossed the line. A settled DNF can be scored
   * for a rival, but a still-running rival or practice run is rejected. */
  recordRound(round:CupRound,rows:readonly Standing[],ranked:boolean){
    const next=this.nextRound();
    if(!ranked||!next||!round||Object.entries(next).some(([k,v])=>round[k as keyof CupRound]!==v))return false;
    if(!Array.isArray(rows)||rows.some(s=>!s||s.time===null&&!s.dnf||s.time!==null&&s.dnf||s.player!==(s.id===0)))return false;
    const finishers=validateFinishers(rows,next.count);
    if(!finishers)return false;
    const a=this.progress.active!,cup=cupById(a.cupId)!;
    a.rounds.push({trackId:round.trackId,finishers});
    this.progress.xp=Math.min(10000000,this.progress.xp+Math.round((10+finishers.find(r=>r.id===0)!.points)*levelMultiplier[a.level]));
    if(a.rounds.length===cup.tracks.length){
      const result=this.lastResult()!,best=this.progress.best[cup.id];
      if(!best||result.rank<best.rank||result.rank===best.rank&&(levelMultiplier[result.level]>levelMultiplier[best.level]||result.level===best.level&&result.points>best.points))this.progress.best[cup.id]=result;
      this.progress.xp=Math.min(10000000,this.progress.xp+(result.rank===1?50:result.rank<=3?30:20));
    }
    this.save();return true;
  }
  lastResult():CupResult|null{
    const a=this.progress.active,cup=a&&cupById(a.cupId);
    if(!a||!cup||a.rounds.length!==cup.tracks.length)return null;
    const you=cupStandings(a).find(r=>r.player)!;
    return {cupId:cup.id,level:a.level,rank:you.rank,points:you.points,date:new Date().toISOString()};
  }
}
