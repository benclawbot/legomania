import {ACTIVITIES,BUILDINGS,COLLECT_RADIUS,PORTALS,PRISMS,PRISM_IDS,RAMP,SIZE,SPAWN,angle,clamp,dist,normAngle,p,rayTouches,surface,type ActivityId,type Form,type Point} from './world';
import type {CarState} from '../core/contracts';
export const STEP=1/90;
export const PROFILE='legomania:prism-county:v1';
export interface Progress{version:1;collectedIds:string[];completedActivities:ActivityId[];best:Partial<Record<ActivityId,number>>;points:number}
export const credit=(id:string)=>PRISM_IDS.has(id)?10:0;
export function progress(raw:any={}):Progress{
 const ids=Array.isArray(raw?.collectedIds)?Array.from(new Set<string>(raw.collectedIds.filter((x:unknown)=>typeof x==='string'&&PRISM_IDS.has(x)))):[];
 const completed:ActivityId[]=[],best:Partial<Record<ActivityId,number>>={};
 for(const a of ACTIVITIES){const v=raw?.best?.[a.id];if(Number.isFinite(v)&&v>0&&v<=a.limit&&raw?.completedActivities?.includes?.(a.id)){completed.push(a.id);best[a.id]=v}}
 return {version:1,collectedIds:ids,completedActivities:completed,best,points:ids.length*10+ACTIVITIES.reduce((n,a)=>n+(completed.includes(a.id)?a.reward:0),0)};
}
export function loadProgress(store?:Pick<Storage,'getItem'>){try{return progress(JSON.parse(store?.getItem(PROFILE)||'{}'))}catch{return progress()}}
export function saveProgress(s:Progress,store?:Pick<Storage,'setItem'>){try{store?.setItem(PROFILE,JSON.stringify(progress(s)))}catch{/* quota/private mode: keep driving */}}
export type RoamEvent={type:'transform'|'jump'|'land'|'smash'|'gate'|'collect'|'win'|'timeout'|'boost'|'collide';id?:string;value?:number};
export type Controls={steer:number;gas:number;brake:number;boost?:boolean;hop?:boolean};
export interface Session{index:number;time:number;count:number;crates:number[];bestJump:number;launched:boolean}
export interface DriveState extends Point{y:number;yaw:number;vx:number;vz:number;vy:number;speed:number;tick:number;time:number;dist:number;form:Form;oldForm:Form;morph:number;grounded:boolean;ramp:boolean;airAt:Point|null;airStartY:number;rampLaunch:boolean;boostMeter:number;boosting:boolean;hopHeld:boolean;lastCollide:number;session:Session|null;events:RoamEvent[];progress:Progress}
export function createDrive(saved=progress(),spawn=SPAWN):DriveState{const f=surface(spawn.x,spawn.z);return {...spawn,y:f.y,yaw:spawn.yaw,vx:0,vz:0,vy:0,speed:0,tick:0,time:0,dist:0,form:f.form,oldForm:f.form,morph:1,grounded:true,ramp:f.onRamp,airAt:null,airStartY:f.y,rampLaunch:false,boostMeter:1,boosting:false,hopHeld:false,lastCollide:-1,session:null,events:[],progress:progress(saved)}}
export const nearActivity=(s:Point)=>ACTIVITIES.findIndex(v=>dist(s,v.start)<8);
export const nearPortal=(s:Point)=>PORTALS.find(v=>dist(s,v)<7);
export function canStart(s:DriveState,index:number){return Boolean(ACTIVITIES[index])&&dist(s,ACTIVITIES[index].start)<8;}
export function startActivity(s:DriveState,index:number){if(!canStart(s,index))return false;s.session={index,time:0,count:0,crates:[],bestJump:0,launched:false};return true}
export function awardPrism(s:DriveState,id:string){if(!PRISM_IDS.has(id)||s.progress.collectedIds.includes(id))return false;s.progress.collectedIds.push(id);s.progress.points+=10;return true}
function finish(s:DriveState){const c=s.session!,a=ACTIVITIES[c.index],v=Math.max(STEP,+c.time.toFixed(3));s.progress.best[a.id]=Math.min(s.progress.best[a.id]??v,v);if(!s.progress.completedActivities.includes(a.id)){s.progress.completedActivities.push(a.id);s.progress.points+=a.reward}s.events.push({type:'win',id:a.id,value:v});s.session=null}
function challenge(s:DriveState,old:Point,dt:number){const c=s.session;if(!c)return;const a=ACTIVITIES[c.index];c.time+=dt;if(c.time>a.limit){s.events.push({type:'timeout',id:a.id});s.session=null;return}
 if(a.kind==='gates'||a.kind==='slalom'){const v=a.targets[c.count];if((a.kind!=='slalom'||s.form==='boat')&&rayTouches(old,s,v,4)){c.count++;s.events.push({type:'gate',id:a.id,value:c.count});if(c.count===a.targets.length)finish(s)}}
 else if(a.kind==='smash'){a.targets.forEach((v,i)=>{if(!c.crates.includes(i)&&Math.abs(s.speed)>3.2&&rayTouches(old,s,v,3.55)){c.crates.push(i);c.count++;s.events.push({type:'smash',id:a.id,value:i});s.speed*=.88;s.vx*=.90;s.vz*=.90}});if(c.count===a.targets.length)finish(s)}
 else {for(const e of s.events){if(e.type==='jump'&&e.id==='ramp')c.launched=true;if(e.type==='land'&&c.launched){c.launched=false;c.bestJump=Math.max(c.bestJump,e.value||0);if(c.bestJump>=18){finish(s);return}}}}
}
const limits={street:{top:31,pull:11,grip:7.0,turn:1.91,drag:.31},offroad:{top:23.5,pull:8.6,grip:4,turn:1.66,drag:.40},boat:{top:26,pull:8.3,grip:2.4,turn:1.23,drag:.43}};
/** Mutable 90-Hz fixed step owned by the adventure session. A collision or a miss never completes a task. */
export function tick(s:DriveState,input:Controls,dt=STEP,remote?:readonly string[]){
 s.events.length=0;s.tick++;s.time+=dt;const old=p(s.x,s.z),speed0=s.speed,prevSurface=surface(s.x,s.z),k=limits[s.form];
 const gas=clamp(input.gas||0,0,1),brake=clamp(input.brake||0,0,1),steer=clamp(input.steer||0,-1,1),air=s.grounded?1:.14;
 // Holding brake first slows forward motion; holding past a stop engages reverse.
 const b=!!input.boost&&gas>.08&&s.boostMeter>.025&&s.grounded;
 if(b&&!s.boosting)s.events.push({type:'boost'});s.boosting=b;s.boostMeter=clamp(s.boostMeter+(b?-.32:.085)*dt,0,1);
 const top=k.top*(b?1.44:1),pull=(gas*(k.pull+(b?12:0))-(brake*(s.speed>1?19:6.4)))*air;
 s.speed=clamp(s.speed+pull*dt,-7,top+6);if(s.speed>top)s.speed=Math.max(top,s.speed-10*dt);
 const roll=(.62+Math.abs(s.speed)*k.drag*.13+(s.form==='boat'?Math.abs(s.speed)*.03:0))*dt;s.speed=Math.sign(s.speed)*Math.max(0,Math.abs(s.speed)-roll);
 s.yaw=normAngle(s.yaw+steer*k.turn*(.08+.92*clamp(Math.abs(s.speed)/7.2,0,1))*(s.speed<-.25?-1:1)*air*dt);
 const t=1-Math.exp(-k.grip*air*dt);s.vx+=(Math.sin(s.yaw)*s.speed-s.vx)*t;s.vz+=(Math.cos(s.yaw)*s.speed-s.vz)*t;
 const nx=clamp(s.x+s.vx*dt,-SIZE.x+3,SIZE.x-3),nz=clamp(s.z+s.vz*dt,-SIZE.z+3,SIZE.z-3);s.x=nx;s.z=nz;
 let hit=Math.abs(nx)>=SIZE.x-3||Math.abs(nz)>=SIZE.z-3;
 for(const v of BUILDINGS){if(Math.abs(s.x-v.x)>=v.hw+1||Math.abs(s.z-v.z)>=v.hd+1||s.y>surface(v.x,v.z).y+12)continue;const dx=v.hw+1-Math.abs(s.x-v.x),dz=v.hd+1-Math.abs(s.z-v.z);if(dx<dz){s.x=v.x+Math.sign(s.x-v.x||1)*(v.hw+1);s.vx=0}else{s.z=v.z+Math.sign(s.z-v.z||1)*(v.hd+1);s.vz=0}hit=true}
 if(hit&&s.time-s.lastCollide>.24){if(Math.abs(speed0)>3)s.events.push({type:'collide'});s.lastCollide=s.time;s.speed*=.29;s.vx*=.48;s.vz*=.48}
 const f=surface(s.x,s.z),rampEdge=s.grounded&&prevSurface.onRamp&&!f.onRamp&&s.z>=RAMP.z+RAMP.len&&s.vz>4.5;
 const manualHop=input.hop&&!s.hopHeld&&s.grounded&&!rampEdge&&s.form!=='boat';s.hopHeld=!!input.hop;
 if(rampEdge||manualHop){s.grounded=false;s.vy=rampEdge?clamp(s.vz*(RAMP.rise/RAMP.len)+2.0,3.9,10):4.0;s.airAt=p(s.x,s.z);s.airStartY=s.y;s.rampLaunch=rampEdge;s.events.push({type:'jump',id:rampEdge?'ramp':'hop'})}
 if(!s.grounded){s.vy-=13.8*dt;s.y+=s.vy*dt;if(s.y<=f.y+.01&&s.vy<0){s.y=f.y;s.vy=0;s.grounded=true;const d=s.airAt?dist(s.airAt,s):0;s.events.push({type:'land',id:s.rampLaunch?'ramp':'hop',value:d});s.airAt=null}}else {s.y=f.y;s.vy=0}
 if(s.grounded&&s.form!==f.form){s.oldForm=s.form;s.form=f.form;s.morph=0;s.events.push({type:'transform',id:f.form})}s.morph=clamp(s.morph+dt*2.9,0,1);s.ramp=f.onRamp;s.dist+=dist(old,s);
 for(const v of PRISMS)if(!(remote===undefined?s.progress.collectedIds:remote).includes(v.id)&&rayTouches(old,s,v,COLLECT_RADIUS)&&Math.abs(s.y-surface(v.x,v.z).y)<5){if(remote===undefined)awardPrism(s,v.id);s.events.push({type:'collect',id:v.id})}
 challenge(s,old,dt);
 return s;
}
export function asCar(s:DriveState):CarState {const forward={x:Math.sin(s.yaw),y:0,z:Math.cos(s.yaw)};return {tick:s.tick,time:s.time,pos:{x:s.x,y:s.y,z:s.z},forward,up:{x:0,y:1,z:0},right:{x:forward.z,y:0,z:-forward.x},s:s.dist,lateral:0,speed:Math.abs(s.speed),sideSpeed:s.vx*forward.z-s.vz*forward.x,heading:s.yaw,pitch:0,roll:0,airborne:!s.grounded,drift:0,boost:s.boosting?1:0,checkpoint:s.session?.count||0,finished:false,crashed:false,respawnTimer:0,block:0,events:[]}}
/** A driver used only for repeatable QA, uses bounded steering/throttle, not position writes. */
export function towards(s:DriveState,target:Point,cruise=14):Controls{const err=normAngle(angle(s,target)-s.yaw),speed=cruise*(1-.64*clamp(Math.abs(err)/1.65,0,1));return {steer:clamp(err*2,-1,1),gas:s.speed<speed?1:0,brake:s.speed>speed+1?.44:0}}
