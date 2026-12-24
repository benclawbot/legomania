/** Session-only physical arcade interactions. Never read or write campaign
 * ghosts, medals, track syntax or the legacy noninteractive rival races. */
import type {CarState,SimEventType,Track} from '../core/contracts';
import {arcadeGround,arcadeBoost,arcadeHop,refreshArcadePose,FIXED_DT,TUNING} from '../sim';
import {sampleTrack} from '../track';

export type ArcadeItem='turbo'|'shield'|'trap';
export interface ArcadeObject {id:number;kind:'pickup'|'crate'|'trap';item?:ArcadeItem;s:number;lateral:number;active:boolean}
interface ObjectState extends ArcadeObject {ready:number;owner:number}
export interface ArcadeStatus {held:ArcadeItem|null;shield:number;bricks:number;contacts:number;pickups:number;uses:number;hops:number}
interface RacerState extends ArcadeStatus {shieldUntil:number;hopReady:number;trapReady:number}
type Racer={id:number;car:CarState;use?:boolean;hop?:boolean};
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
const items:ArcadeItem[]=['turbo','shield','trap'];
const live=(c:CarState)=>!c.crashed&&!c.finished;
const wrap=(s:number,l:number)=>(s%l+l)%l;
export class ArcadeRace {
  private objects:ObjectState[]=[];private cells=new Map<number,ObjectState[]>();
  private state=new Map<number,RacerState>();private bumpReady=new Map<string,number>();
  private nextId=1;tick=0;
  constructor(readonly track:Track){
    const half=track.width*.5, lanes=[-half*.57,0,half*.57];let row=0,last=-100;
    // Only visibly drivable, non-overlapping ground stations. Protect start,
    // checkpoints/stunt entrances, and the entire inverted/ramp section.
    const safe=(s:number)=>{
      const q=sampleTrack(track,s),a=sampleTrack(track,Math.max(0,s-12)),b=sampleTrack(track,Math.min(track.length,s+12));
      return [q,a,b].every(x=>x.ground&&!x.magnet&&x.up.y>.84&&['S','BOOST','ST','CK'].includes(x.code))&&
        track.checkpoints.every(x=>Math.abs(x-s)>13);
    };
    for(let s=37;s<track.length-30;s+=13){
      if(s-last<79||!safe(s))continue;
      for(let i=0;i<lanes.length;i++)this.add('pickup',s,lanes[i],items[(i+row)%3]);
      // Crates sit at alternating verges, outside the central lap line. The
      // central driver is never forced into a destruction challenge.
      if(safe(s+16))this.add('crate',s+16,(row%2?1:-1)*half*.80);
      if(safe(s+23))this.add('crate',s+23,(row%2?1:-1)*half*.80);
      row++;last=s;
    }
  }
  private add(kind:ArcadeObject['kind'],s:number,lateral:number,item?:ArcadeItem,owner=-1,lifetime=Infinity){
    const o:ObjectState={id:this.nextId++,kind,item,s,lateral,active:true,ready:lifetime,owner};
    this.objects.push(o);const k=Math.floor(s/16);if(!this.cells.has(k))this.cells.set(k,[]);this.cells.get(k)!.push(o);return o;
  }
  private driver(id:number):RacerState{
    let x=this.state.get(id);
    if(!x){x={held:null,shield:0,bricks:0,contacts:0,pickups:0,uses:0,hops:0,shieldUntil:0,hopReady:0,trapReady:0};this.state.set(id,x);}
    return x;
  }
  private get now(){return this.tick*FIXED_DT;}
  status(id=0):ArcadeStatus{
    const d=this.driver(id),shield=Math.max(0,d.shieldUntil-this.now);
    return {held:d.held,shield,bricks:d.bricks,contacts:d.contacts,pickups:d.pickups,uses:d.uses,hops:d.hops};
  }
  visible():readonly ArcadeObject[]{
    return this.objects; // readonly view; renderer does not mutate simulation objects
  }
  private emit(c:CarState,type:SimEventType,detail:string,value?:number){c.events.push({type,detail,value,time:c.time,block:c.block});}
  private gap(s:number,other:number){const d=other-s;return this.track.closed?wrap(d+this.track.length*.5,this.track.length)-this.track.length*.5:d;}
  private local(s:number,range:number){
    const bins=new Set<number>(),start=s-range,end=s+range,L=this.track.length;
    const include=(a:number,b:number)=>{for(let k=Math.floor(Math.max(0,a)/16);k<=Math.floor(Math.min(L,b)/16);k++)bins.add(k);};
    include(start,end);if(this.track.closed&&start<0)include(L+start,L);if(this.track.closed&&end>L)include(0,end-L);
    return Array.from(bins).flatMap(k=>this.cells.get(k)??[]);
  }
  private nearby(c:CarState,o:ObjectState){return Math.abs(this.gap(c.s,o.s))<2.35&&Math.abs(c.lateral-o.lateral)<1.70;}
  private consume(r:Racer,kind:ArcadeItem){
    const c=r.car,d=this.driver(r.id);if(!live(c))return false;
    if(kind==='turbo'){
      if(!arcadeGround(this.track,c))return false;
      // A straight-line surge feeds the existing solver; no extra max speed,
      // hidden catch-up multiplier, fake time or forced steering.
      const q=sampleTrack(this.track,c.s);
      if(!['S','BOOST','ST','CK'].includes(q.code))return false;
      arcadeBoost(c,13,1.05,'arcade-turbo');
    }else if(kind==='shield')d.shieldUntil=this.now+4.75;
    else{
      if(!arcadeGround(this.track,c)||c.speed<9||this.now<d.trapReady)return false;
      let s=c.s-4.8;if(!this.track.closed&&s<10)return false;
      if(this.track.closed)s=wrap(s,this.track.length);
      const q=sampleTrack(this.track,s);
      if(!q.ground||q.magnet||!['S','BOOST','ST','CK'].includes(q.code))return false;
      this.add('trap',s,clamp(c.lateral,-this.track.width*.36,this.track.width*.36),'trap',r.id,this.now+8.5);
      d.trapReady=this.now+1;
    }
    d.held=null;d.uses++;this.emit(c,'arcade-item',kind);return true;
  }
  private collect(r:Racer){
    const c=r.car,d=this.driver(r.id);if(!live(c)||c.airborne)return;
    for(const o of this.local(c.s,2.35)){
      if(!o.active||!this.nearby(c,o))continue;
      if(o.kind==='pickup'){
        if(d.held!==null)continue;
        d.held=o.item!;d.pickups++;
        o.active=false;o.ready=this.now+7;
        this.emit(c,'arcade-pickup',d.held);
      }else if(o.kind==='crate'){
        o.active=false;o.ready=this.now+12;
        d.bricks++;c.speed=Math.max(0,c.speed-1.8);this.emit(c,'arcade-smash','crate',d.bricks);
        if(d.bricks%3===0)arcadeBoost(c,5,.75,'brick-combo');
      }else if(o.owner!==r.id){
        o.active=false;o.ready=this.now;
        if(d.shieldUntil>this.now){this.emit(c,'arcade-hit','shield',0);continue;}
        c.speed=Math.max(0,c.speed-Math.min(7,c.speed*.21));
        this.emit(c,'arcade-hit','trap',1);d.contacts++;
      }
    }
  }
  private contact(a:Racer,b:Racer){
    const A=a.car,B=b.car;if(!live(A)||!live(B)||A.airborne||B.airborne)return;
    // Distances use physical lane/station in the authored ribbon chart. Do
    // not interact on adjacent levels of an overpass or in airborne stunts.
    const dx=this.gap(A.s,B.s),dy=B.lateral-A.lateral;
    if(Math.abs(dx)>3.6||Math.abs(dy)>2.18||Math.abs(A.pos.y-B.pos.y)>1.5||!arcadeGround(this.track,A)||!arcadeGround(this.track,B))return;
    const qa=sampleTrack(this.track,A.s),qb=sampleTrack(this.track,B.s);
    if(qa.forward.x*qb.forward.x+qa.forward.y*qb.forward.y+qa.forward.z*qb.forward.z<.45)return;
    const ma=this.driver(a.id),mb=this.driver(b.id),shieldA=ma.shieldUntil>this.now,shieldB=mb.shieldUntil>this.now;
    const edge=this.track.width*.5-1.32;
    const longitudinal=Math.abs(dx)/3.6>Math.abs(dy)/2.18;
    // Overlap resolution never jumps stations/checkpoints. Rear-end contact
    // transfers forward momentum; flank contact pushes into a free lane.
    const side=Math.abs(dy)>.05?Math.sign(dy):(a.id<b.id?1:-1);
    let separation=Math.max(0,2.19-Math.abs(dy));
    const fraction=longitudinal?.14:.58;
    if(shieldA&&!shieldB)B.lateral=clamp(B.lateral+side*separation*fraction,-edge,edge);
    else if(shieldB&&!shieldA)A.lateral=clamp(A.lateral-side*separation*fraction,-edge,edge);
    else{A.lateral=clamp(A.lateral-side*separation*fraction*.5,-edge,edge);B.lateral=clamp(B.lateral+side*separation*fraction*.5,-edge,edge);}
    const key=a.id+':'+b.id,ready=this.bumpReady.get(key)??0;
    if(this.now<ready){refreshArcadePose(this.track,A);refreshArcadePose(this.track,B);return;}
    this.bumpReady.set(key,this.now+.38);
    const closing=dx>=0?A.speed-B.speed:B.speed-A.speed;
    if(longitudinal&&closing>.3){
      const rear=dx>=0?A:B,front=dx>=0?B:A,rearShield=dx>=0?shieldA:shieldB,frontShield=dx>=0?shieldB:shieldA;
      const impulse=Math.min(8,closing*.50);
      if(!rearShield)rear.speed=Math.max(0,rear.speed-impulse);
      if(!frontShield)front.speed=Math.min(TUNING.boostMax,front.speed+impulse*.63);
    }else if(!longitudinal){
      const impulse=clamp(Math.abs(A.sideSpeed-B.sideSpeed)*.22+.7,.7,3.1);
      if(!shieldA){A.sideSpeed=clamp(A.sideSpeed-side*impulse,-3.6,3.6);A.speed=Math.max(0,A.speed-1.25);}
      if(!shieldB){B.sideSpeed=clamp(B.sideSpeed+side*impulse,-3.6,3.6);B.speed=Math.max(0,B.speed-1.25);}
    }
    if(!shieldA)ma.contacts++;if(!shieldB)mb.contacts++;
    this.emit(A,'arcade-hit',shieldA?'shield':'rival',Math.abs(closing));
    this.emit(B,'arcade-hit',shieldB?'shield':'rival',Math.abs(closing));
    refreshArcadePose(this.track,A);refreshArcadePose(this.track,B);
  }
  /** Rivals may prefer an uncollected lane in the next safe straight. */
  preferredLane(car:CarState,id:number):number|null{
    if(this.driver(id).held||!arcadeGround(this.track,car))return null;
    const q=sampleTrack(this.track,car.s);if(!['S','ST','BOOST','CK'].includes(q.code))return null;
    let lane:number|null=null,best=Infinity;
    for(const o of this.local(car.s,37)){
      if(o.kind!=='pickup'||!o.active)continue;const d=this.gap(car.s,o.s);
      if(d<8||d>37||Math.abs(o.lateral-car.lateral)>3.2)continue;
      const score=d+Math.abs(o.lateral-car.lateral)*9;
      if(score<best){best=score;lane=o.lateral;}
    }return lane;
  }
  /** Safe-forward item use by bots: same item timing/physics, not rubberbanding. */
  botUse(car:CarState,id:number,player:CarState):boolean{
    const d=this.driver(id);if(!d.held||car.airborne||car.crashed||car.finished)return false;
    const q=sampleTrack(this.track,car.s);
    if(d.held==='shield')return Math.abs(this.gap(car.s,player.s))<8;
    if(d.held==='trap')return ['S','ST','BOOST','CK'].includes(q.code)&&this.gap(car.s,player.s)<-3&&this.gap(car.s,player.s)>-18;
    const next=this.track.blocks[q.block+1];return q.code==='S'&&!!next&&next.code==='S'&&q.ground&&car.speed>21&&car.speed<56;
  }
  step(racers:readonly Racer[]){
    this.tick++;
    for(const o of this.objects){
      if(o.kind==='trap'){if(this.now>=o.ready)o.active=false;}
      else if(!o.active&&this.now>=o.ready)o.active=true;
    }
    if(this.objects.some(o=>o.kind==='trap'&&!o.active)){
      for(const o of this.objects.filter(o=>o.kind==='trap'&&!o.active)){const k=Math.floor(o.s/16),cell=this.cells.get(k);if(cell)this.cells.set(k,cell.filter(x=>x!==o));}
      this.objects=this.objects.filter(o=>o.kind!=='trap'||o.active);
    }
    for(const r of racers){
      if(!live(r.car))continue;
      const d=this.driver(r.id);
      if(r.car.events.some(e=>e.type==='respawn')){d.held=null;d.shieldUntil=0;}
      if(r.hop&&this.now>=d.hopReady&&arcadeHop(this.track,r.car)){d.hopReady=this.now+1.7;d.hops++;}
      if(r.use&&d.held)this.consume(r,d.held);
      this.collect(r);
    }
    for(let i=0;i<racers.length;i++)for(let j=i+1;j<racers.length;j++)this.contact(racers[i],racers[j]);
  }
}
