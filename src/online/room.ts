import type {CarState,Vec3} from '../core/contracts';
import type {RaceVisualCar} from '../render';
import type {Appearance,CreateRoom,RoomPose,RoomSnapshot} from './types';
const API='/api/rooms/',colors=['#e51a22','#007df2','#ffd433','#a55cff'];
const limit=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const mix=(a:Vec3,b:Vec3,t:number):Vec3=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t)});
const normalize=(v:Vec3,alt:Vec3):Vec3=>{const n=Math.hypot(v.x,v.y,v.z);return n>.1?{x:v.x/n,y:v.y/n,z:v.z/n}:alt;};
const cross=(a:Vec3,b:Vec3):Vec3=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
type RelayResponse={token?:string;snapshot?:RoomSnapshot;error?:string};
class RelayError extends Error{constructor(readonly status:number,message:string){super(message);}}
async function post(action:string,data:unknown,token?:string,signal?:AbortSignal,keepalive=false):Promise<RelayResponse>{
 const headers:Record<string,string>={'Content-Type':'application/json'};
 if(token)headers.Authorization='Bearer '+token;
 const r=await fetch(API+action,{method:'POST',headers,body:JSON.stringify(data),cache:'no-store',credentials:'same-origin',signal,keepalive});
 const parsed:RelayResponse=await r.json().catch(()=>({error:'This host has no live room service.'}));
 if(!r.ok)throw new RelayError(r.status,parsed.error||'Room request failed.');
 return parsed;
}
function capture(c:CarState,appearance:Appearance):RoomPose{
 const vec=(v:Vec3)=>({x:v.x,y:v.y,z:v.z});
 return {...appearance,pos:vec(c.pos),forward:vec(c.forward),up:vec(c.up),right:vec(c.right),time:c.time,s:c.s,totalDistance:c.totalDistance??c.s,speed:c.speed,lateral:c.lateral,sideSpeed:c.sideSpeed,heading:c.heading,roll:c.roll,pitch:c.pitch,boost:c.boost,drift:c.drift,lap:c.lap??1,checkpoint:c.checkpoint,block:c.block,respawnTimer:c.respawnTimer,airborne:c.airborne,crashed:c.crashed,finished:c.finished};
}
type Sample={at:number;pose:RoomPose;seq:number};
export class OnlineRoom{
 snapshot:RoomSnapshot;private offset=0;private timer:number|undefined;
 private latest:RoomPose|null=null;private pending=false;private ended=false;
 private listeners=new Set<(value:RoomSnapshot)=>void>();private issues=new Set<(message:string)=>void>();
 private histories=new Map<number,Sample[]>();private requests=new Set<AbortController>();private warned=false;
 private constructor(private token:string,snapshot:RoomSnapshot,clockStart:number){this.snapshot=snapshot;this.apply(snapshot,clockStart);this.schedule(350);}
 static async create(options:CreateRoom,signal?:AbortSignal){const t=Date.now(),r=await post('create',options,undefined,signal);if(!r.token||!r.snapshot)throw Error('No room was created.');return new OnlineRoom(r.token,r.snapshot,t);}
 static async join(code:string,name:string,signal?:AbortSignal){const t=Date.now(),r=await post('join',{code,name},undefined,signal);if(!r.token||!r.snapshot)throw Error('No seat was assigned.');return new OnlineRoom(r.token,r.snapshot,t);}
 get countdown(){return this.snapshot.startAt===null?Infinity:Math.max(0,(this.snapshot.startAt-this.now())/1000);}
 get running(){return this.snapshot.startAt!==null&&this.countdown===0;}
 get elapsed(){return this.snapshot.startAt===null?0:Math.max(0,(this.now()-this.snapshot.startAt)/1000);}
 get isHost(){return this.snapshot.host===this.snapshot.me;}
 get closed(){return this.ended;}
 get seatId(){return this.snapshot.me;}
 private now(){return Date.now()+this.offset;}
 subscribe(f:(s:RoomSnapshot)=>void){this.listeners.add(f);return()=>this.listeners.delete(f);}
 onError(f:(message:string)=>void){this.issues.add(f);return()=>this.issues.delete(f);}
 private apply(s:RoomSnapshot,clockStart:number){
  if(s.serverTime<this.snapshot.serverTime)return;
  this.offset=s.serverTime-(clockStart+Date.now())*.5;this.snapshot=s;
  for(const seat of s.seats)if(seat.id!==s.me&&seat.pose&&!seat.left){
   const h=this.histories.get(seat.id)??[],last=h.at(-1);
   if(!last||seat.seq>last.seq){
    h.push({at:seat.seenAt,pose:seat.pose,seq:seat.seq});while(h.length>6)h.shift();this.histories.set(seat.id,h);
   }
  }
  if(this.warned){this.warned=false;for(const emit of this.issues)emit('');}
  for(const emit of this.listeners)emit(s);
 }
 private schedule(ms:number){if(!this.ended)this.timer=window.setTimeout(()=>void this.sync(),ms);}
 private async sync(){
  if(this.ended)return;
  if(this.pending){this.schedule(180);return;}
  try{await this.op('tick',{pose:this.snapshot.startAt===null?null:this.latest});}
  catch(e){if(!this.ended&&!(e instanceof RelayError&&e.status===429)){
   this.warned=true;const message=e instanceof Error?e.message:'Room connection interrupted.';
   for(const f of this.issues)f(message);
   if(e instanceof RelayError&&[401,403,404].includes(e.status)){this.disconnect();return;}
  }}
  this.schedule(this.snapshot.startAt===null?900:250);
 }
 private async op(action:string,data:Record<string,unknown>={}){
  if(this.ended)throw Error('Room closed.');
  const controller=new AbortController();this.requests.add(controller);this.pending=true;const stamp=Date.now();
  const timeout=window.setTimeout(()=>controller.abort(),5000);
  try{
   const res=await post(action,{...data,code:this.snapshot.code},this.token,controller.signal);
   if(res.snapshot&&!this.ended)this.apply(res.snapshot,stamp);
  }finally{clearTimeout(timeout);this.requests.delete(controller);this.pending=this.requests.size>0;}
 }
 ready(value:boolean){return this.op('ready',{ready:value});}
 start(){return this.op('start');}
 finish(time:number){return this.op('finish',{time});}
 collect(prismId:string){return this.op('collect',{prismId,pose:this.latest});}
 update(c:CarState,appearance:Appearance={body:this.snapshot.me%6,color:colors[this.snapshot.me%colors.length]}){this.latest=capture(c,appearance);}
 /** Network snapshots are rendered ~400 ms behind server time. The local
  * car remains responsive; remote telemetry never enters local physics. */
 renderCars(template:CarState):RaceVisualCar[]{
  const target=this.now()-400,output:RaceVisualCar[]=[];
  for(const seat of this.snapshot.seats){
   if(seat.id===this.snapshot.me||seat.left||!seat.connected||this.now()-seat.seenAt>3000)continue;
   const hs=this.histories.get(seat.id);if(!hs?.length)continue;
   let a=hs[0],b=hs[0];for(const x of hs){b=x;if(x.at>=target)break;a=x;}
   const gap=Math.hypot(a.pose.pos.x-b.pose.pos.x,a.pose.pos.y-b.pose.pos.y,a.pose.pos.z-b.pose.pos.z);
   const f=a===b?0:gap>45||b.pose.time<a.pose.time?1:limit((target-a.at)/Math.max(1,b.at-a.at),0,1);
   const p=a.pose,q=b.pose,v=f<.5?p:q,forward=normalize(mix(p.forward,q.forward,f),q.forward),draftUp=normalize(mix(p.up,q.up,f),q.up),right=normalize(cross(draftUp,forward),q.right),up=normalize(cross(forward,right),q.up);
   const car:CarState={...template,...v,events:[],pos:mix(p.pos,q.pos,f),forward,up,right,s:p.lap===q.lap?lerp(p.s,q.s,f):v.s,lateral:lerp(p.lateral,q.lateral,f),speed:lerp(p.speed,q.speed,f),heading:lerp(p.heading,q.heading,f),sideSpeed:lerp(p.sideSpeed,q.sideSpeed,f),time:lerp(p.time,q.time,f)};
   output.push({id:100+seat.id,name:seat.name,body:v.body,color:v.color,car});
  }
  return output;
 }
 private disconnect(){if(this.ended)return;this.ended=true;clearTimeout(this.timer);for(const c of this.requests)c.abort();this.requests.clear();this.listeners.clear();this.issues.clear();this.histories.clear();}
 close(){if(this.ended)return;const token=this.token,code=this.snapshot.code;this.disconnect();this.token='';void post('leave',{code},token,undefined,true).catch(()=>{});}
}
