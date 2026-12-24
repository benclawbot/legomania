import type {BlockCode,CarState,InputFrame,Track,SimEvent} from '../core/contracts';
import {botInput,createGridCar,FIXED_DT,stepCar,TUNING,raceLaps,raceLength,type BotProfile} from '../sim';
import {clonePose,interpolateCar,distanceOf} from './progress';
import {ArcadeRace} from './arcade';

export type RivalLevel='easy'|'sport'|'expert';
export type FieldSize=3|5;
export const LEVEL_NAMES:Record<RivalLevel,string>={easy:'Easy',sport:'Sport',expert:'Expert'};
export const DRIVERS=[
  {id:1,name:'Axle',color:'#007df2',body:1,lane:-3.1,skill:.92},
  {id:2,name:'Pip',color:'#ffd433',body:2,lane:3.1,skill:.48},
  {id:3,name:'Violet',color:'#a55cff',body:4,lane:-1.65,skill:.72},
  {id:4,name:'Zest',color:'#53e73f',body:3,lane:1.5,skill:.25},
  {id:5,name:'Flash',color:'#ff3982',body:5,lane:0,skill:1},
] as const;
type Driver={id:number;name:string;color:string;body:number;lane:number;skill:number};
export interface Rival extends Driver {car:CarState;prev:CarState;input:InputFrame;dnf:boolean;crashes:number;}
export interface Standing {id:number;name:string;color:string;player:boolean;rank:number;distance:number;time:number|null;dnf:boolean}
interface Plan {guard:number;minCruise:number;laneScale:number}
const stunts=new Set<BlockCode>(['J1','J2','J3','LOOP','CORK','WALL','CAN','SPRING','TOAST']);
const obstacles=new Set<BlockCode>(['HAMMER','CHOMP','LOG','DUCK','FAN']);
const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n));
// Distance to the next launch/magnet, not distance to the player. Even Easy
// drivers need the same minimum runway speed to physically clear the jumping gaps.
function plan(track:Track):Plan[]{let next=Infinity,minCruise=0;
  // Include the next lap when planning the final meters of a circuit.
  const history=track.closed?[...track.blocks,...track.blocks.map(b=>({...b,start:b.start+track.length,end:b.end+track.length}))]:track.blocks;
  return history.map(b=>({b})).reverse().map(({b})=>{
    if(stunts.has(b.code)){next=b.start;minCruise=b.code==='J3'?64:b.code==='J2'?54:b.code==='J1'?43:b.code==='CAN'?42:39;}
    const guard=clamp((145-Math.max(0,next-b.end))/85,0,1);
    const laneScale=stunts.has(b.code)||obstacles.has(b.code)?.14:
      b.code==='L'||b.code==='R'||b.code==='BL'||b.code==='BR'?.40:1;
    return {guard,minCruise,laneScale};
  }).reverse().slice(0,track.blocks.length);
}
// Two columns, six metres between rows. No wheel or nose overlaps another at rest.
// The player starts in the last row with a rival next to them, not already in P1.
function grid(track:Track,index:number,count:FieldSize,laps:number){
  const rows=(count+1)/2,slot=index===0?(rows-1)*2:index===count?count:index-1;
  return createGridCar(track,1+6.2*(rows-1-Math.floor(slot/2))+(slot%2===0?.7:0),slot%2===0?-2.85:2.85,laps);
}
const pace:Record<RivalLevel,[number,number,number]>={easy:[32,21,30],sport:[47,27,43],expert:[62,32.2,52]};
// Long circuits retain a close, readable pack. Easy is a patient driver,
// not a parking brake for kilometres; expert never exceeds the solver's cap.
const circuitPace:typeof pace={easy:[49,25,41],sport:[57,29,48],expert:[63,32.2,53]};
export class RivalRace {
  readonly rivals:Rival[];readonly playerStart:CarState;readonly maxTicks:number;readonly laps:number;readonly length:number;private rivalSplits=new Map<string,number>();private plans:Plan[];
  tick=0;readonly arcade:ArcadeRace|null;
  constructor(readonly track:Track,readonly level:RivalLevel='easy',readonly count:FieldSize=3,laps?:number,interactive=false){
    this.arcade=interactive?new ArcadeRace(track):null;
    this.laps=raceLaps(track,laps);this.length=raceLength(track,this.laps);
    this.playerStart=grid(track,0,count,this.laps);this.plans=plan(track);
    this.maxTicks=Math.ceil(Math.max(100,45+this.length/7)/FIXED_DT);
    this.rivals=DRIVERS.slice(0,count).map((d,i)=>{const car=grid(track,i+1,count,this.laps);return {...d,car,prev:clonePose(car),input:{throttle:1,steer:0,brake:0,pitch:0,roll:0},dnf:false,crashes:0};});
  }
  private controls(r:Rival,player:CarState):InputFrame{
    const c=r.car,near=this.plans[c.block],p=(this.track.closed?circuitPace:pace)[this.level];
    const caution=near.guard,level=(n:number,a:number,b:number)=>Math.min(b,n+r.skill*a);
    const mix=(a:number,b:number)=>a+(b-a)*caution;
    const guardLane=near.laneScale*(1-.57*caution);
    // Near another bumper choose a clear side of the road when feasible. No peer's
    // position enters throttle, acceleration, grip, top speed or race timing.
    let lane=r.lane+.35*Math.sin(c.s*.016+r.id);
    const pickup=near.laneScale>.8&&c.speed<48?this.arcade?.preferredLane(c,r.id):null;
    if(pickup!==null&&pickup!==undefined)lane=pickup;
    if(near.laneScale>.8&&!c.airborne){let nearest=17;
      for(const other of [player,...this.rivals.map(d=>d.car)]){
        const gap=this.track.closed?(other.s-c.s+this.track.length)%this.track.length:other.s-c.s;
        if(other!==c&&!other.finished&&!other.crashed&&gap>0&&gap<nearest&&Math.abs(other.lateral-c.lateral)<2.8){
          nearest=gap;const side=c.lateral>other.lateral+.3?1:c.lateral<other.lateral-.3?-1:r.lane>0?1:-1;
          lane=clamp(other.lateral+3.25*side,-4.8,4.8);
        }
      }
    }
    const profile:BotProfile={
      lane:lane*guardLane,
      cruise:Math.max(level(p[0],5.5,TUNING.botCruise),near.minCruise*caution),
      flat:mix(level(p[1],2.5,TUNING.botFlat),TUNING.botFlat*Math.min(1,near.minCruise/59)),
      banked:mix(level(p[2],5,TUNING.botBanked),Math.max(p[2],Math.min(TUNING.botBanked,near.minCruise)))
    };
    const frame=botInput(this.track,c,profile);
    // The gentler fields feather their accelerator, except when a jump requires
    // full power. Starting with identical timers is not a scripted head start.
    const throttle=this.level==='easy'?(this.track.closed?.76:.57)+.20*r.skill:this.level==='sport'?(this.track.closed?.86:.81)+.13*r.skill:1;
    frame.throttle*=mix(throttle,1);
    return frame;
  }
  step(player:CarState,useItem=false,jump=false){
    this.tick++;
    // Input is sensed at 30 Hz; dynamic simulation and hazard contact still run
    // at 120 Hz. All drivers observe the same pre-step grid, independent of order.
    for(const r of this.rivals){if(!r.car.finished&&!r.dnf&&(r.car.tick%4===0||r.car.events.some(e=>e.type==='respawn')))r.input=this.controls(r,player);}
    for(const r of this.rivals){
      if(r.car.finished||r.dnf)continue;
      r.prev=clonePose(r.car);stepCar(this.track,r.car,r.input);
      for(const e of r.car.events){const key=raceSplitKey(e);if(key){const old=this.rivalSplits.get(key)??Infinity;if(e.time<old)this.rivalSplits.set(key,e.time);}}
      if(r.car.events.some(e=>e.type==='crash'))r.crashes++;
      if(!r.car.finished&&this.tick>=this.maxTicks)r.dnf=true;
    }
    if(this.arcade)this.arcade.step([{id:0,car:player,use:useItem,hop:jump},...this.rivals.filter(r=>!r.dnf).map(r=>({id:r.id,car:r.car,use:this.arcade!.botUse(r.car,r.id,player)}))]);
  }
  arcadeObjects(){return this.arcade?.visible()??[];}
  arcadeStatus(id=0){return this.arcade?.status(id)??null;}
  sectorReference(key:string){return this.rivalSplits.get(key)??null;}
  get settled(){return this.rivals.every(r=>r.car.finished||r.dnf);}
  renderCars(alpha:number){return this.rivals.filter(r=>!r.dnf&&(!r.car.finished||this.tick-r.car.tick<95)).map(r=>({id:r.id,name:r.name,color:r.color,body:r.body,car:interpolateCar(r.prev,r.car,alpha)}));}
  standings(player:CarState):Standing[]{
    const rows=[{id:0,name:'You',color:'#ffffff',car:player,dnf:false},...this.rivals].map(r=>({id:r.id,name:r.name,color:r.color,player:r.id===0,rank:0,distance:distanceOf(r.car),time:r.car.finished?r.car.time:null,dnf:r.dnf}));
    rows.sort((a,b)=>a.time!==null&&b.time!==null?a.time-b.time||a.id-b.id:a.time!==null?-1:b.time!==null?1:Number(a.dnf)-Number(b.dnf)||b.distance-a.distance||a.id-b.id);
    return rows.map((r,i)=>({...r,rank:i+1}));
  }
}
export const raceSplitKey=(event:SimEvent)=>event.value!==undefined&&(event.type==='checkpoint'||event.type==='lap')?event.type+':'+event.value:null;
export const ordinal=(n:number)=>String(n)+(n===1?'st':n===2?'nd':n===3?'rd':'th');
