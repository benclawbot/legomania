/**
 * Deterministic toy-car dynamics. Distances metres; angles radians; time seconds.
 * Travel uses arc length + lateral offset in the sampled ribbon frame rather
 * than world-coordinate nearest-point tests (unambiguous even on inverted loops).
 * We integrate velocity, steer, separate travel slip and chassis attitude. The
 * centreline is a coordinate chart, NOT an autopilot: release steer in a sharp
 * curve and conservation of heading sends the car to the outside.
 */
import type {BlockCode,CarState,Ghost,GhostSample,InputFrame,MedalTimes,SimEventType,Track,TrackSample,Vec3} from '../core/contracts';
import {sampleTrack} from '../track';
import values from '../data/tuning.json';
import {assistedYaw,bendPace,curvePace,easeWheel} from './assist';

export const FIXED_DT=1/120;
export const TUNING={...values};
export const tuning=TUNING;
export function resetTuning(){Object.assign(TUNING,values);}
const dt=FIXED_DT,tau=Math.PI*2;
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
const finite=(x:number,d=0)=>Number.isFinite(x)?x:d;
const normAngle=(x:number)=>Math.atan2(Math.sin(x),Math.cos(x));
const dot=(a:Vec3,b:Vec3)=>a.x*b.x+a.y*b.y+a.z*b.z;
const v=(x:number,y:number,z:number):Vec3=>({x,y,z});
const mix=(a:Vec3,b:Vec3,t:number)=>v(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);
const norm=(a:Vec3)=>{const n=Math.hypot(a.x,a.y,a.z)||1;return v(a.x/n,a.y/n,a.z/n);};
const cross=(a:Vec3,b:Vec3)=>v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
function comb(a:Vec3,ka:number,b:Vec3,kb:number){return v(a.x*ka+b.x*kb,a.y*ka+b.y*kb,a.z*ka+b.z*kb);}
function plusScaled(a:Vec3,b:Vec3,s:number){return v(a.x+b.x*s,a.y+b.y*s,a.z+b.z*s);}
function surface(q:TrackSample,l:number){return plusScaled(q.pos,q.right,l);}
function frame(track:Track,s:number):TrackSample{
  // A closed ribbon's suspension and steering preview must see road on both
  // sides of the seam. Unwrapped station keeps angular curvature continuous.
  if(track.closed&&track.length>0&&(s<0||s>track.length)){
    const local=((s%track.length)+track.length)%track.length;
    return {...sampleTrack(track,local),s};
  }
  return sampleTrack(track,clamp(s,0,track.length));
}
export const DEFAULT_LAPS=3;
export function raceLaps(track:Track,laps=DEFAULT_LAPS){
  return track.closed?clamp(Math.floor(finite(laps,DEFAULT_LAPS)),1,5):1;
}
export function raceLength(track:Track,laps?:number){return track.length*raceLaps(track,laps);}
const completed=(c:CarState)=>c.completedLaps??0;
function setDistance(track:Track,c:SimCar){if(track.closed)c.totalDistance=completed(c)*track.length+c.s;}


interface Dynamics {
  ride:number;rideV:number;rayLengths:number[];wheelCompression:number[];
  steer:number;assistDriftHold:number;assistBraking:number;airY:number;airV:number;airTargetSpeed:number;pitchV:number;rollV:number;airElapsed:number;launch:'jump'|'cannon'|'spring'|'toast'|'fall'|'hop';tricks:number;
  driftPower:number;boostAccel:number;boostFeed:number;checkpointS:number;checkpointSpeed:number;lastHazard:number;lastPad:number;lastCrash:string;offroadTime:number;
}
export interface SimCar extends CarState {dynamics:Dynamics}
function equilibrium(){return Math.max(.02,TUNING.springRest-TUNING.mass*TUNING.gravity/(4*TUNING.spring)-TUNING.rayMount);}
function dynamics():Dynamics{return {ride:equilibrium(),rideV:0,rayLengths:Array(4).fill(TUNING.rayMount+equilibrium()),wheelCompression:Array(4).fill(.25),steer:0,assistDriftHold:0,assistBraking:0,airY:0,airV:0,airTargetSpeed:0,pitchV:0,rollV:0,airElapsed:0,launch:'jump',tricks:0,driftPower:0,boostAccel:0,boostFeed:0,checkpointS:0,checkpointSpeed:0,lastHazard:-1,lastPad:-1,lastCrash:'',offroadTime:0};}
function pose(c:SimCar,q:TrackSample){
  const d=c.dynamics, base=surface(q,c.lateral);
  c.pos=c.airborne?v(base.x,d.airY,base.z):plusScaled(base,q.up,d.ride);
  // In flight the attitude is inertial in world space: a sloped landing passing
  // underneath cannot rotate the car before its wheels actually touch it.
  const roadF=c.airborne?norm(v(q.forward.x,0,q.forward.z)):q.forward;
  const roadR=c.airborne?v(roadF.z,0,-roadF.x):q.right,roadU=c.airborne?v(0,1,0):q.up;
  const face=comb(roadF,Math.cos(c.heading),roadR,Math.sin(c.heading));
  const side=comb(roadR,Math.cos(c.heading),roadF,-Math.sin(c.heading));
  const tiltUp=comb(roadU,Math.cos(c.pitch),face,-Math.sin(c.pitch));
  c.forward=norm(comb(face,Math.cos(c.pitch),roadU,Math.sin(c.pitch)));
  c.right=norm(comb(side,Math.cos(c.roll),tiltUp,Math.sin(c.roll)));
  c.up=norm(cross(c.forward,c.right));
}
function fresh(track:Track,s:number,currentCheckpoint:number,speed=0,laps?:number,completedLaps=0,lapTimes:number[]=[]):SimCar{
  const q=frame(track,s),d=dynamics();
  const localCount=currentCheckpoint-completedLaps*track.checkpoints.length;
  d.checkpointS=localCount>0?track.checkpoints[localCount-1]!:0;
  const c:SimCar={tick:0,time:0,pos:{...q.pos},forward:{...q.forward},up:{...q.up},right:{...q.right},s:q.s,lateral:0,speed,sideSpeed:0,heading:0,pitch:0,roll:0,airborne:false,drift:0,boost:0,checkpoint:currentCheckpoint,finished:false,crashed:false,respawnTimer:0,block:q.block,events:[],dynamics:d};
  if(track.closed)Object.assign(c,{lap:completedLaps+1,laps:raceLaps(track,laps),completedLaps,totalDistance:completedLaps*track.length+c.s,lapTimes:[...lapTimes]});
  pose(c,q);return c;
}
export function createCar(track:Track,laps?:number):SimCar{return fresh(track,0,0,0,laps);}
/** Staggered start grid inside the starting piece; the wheels start at rest. */
export function createGridCar(track:Track,s:number,lane:number,laps?:number):SimCar{
  const c=fresh(track,clamp(finite(s),0,Math.max(0,Math.min((track.blocks[0]?.end??1)-1,15))),0,0,laps);
  c.lateral=clamp(finite(lane),-track.width*.36,track.width*.36);pose(c,frame(track,c.s));return c;
}
export function createCarAt(track:Track,index:number,laps=1):SimCar{
  if(index<=0)return createCar(track,laps);
  const s=track.blocks[clamp(Math.floor(index),0,track.blocks.length-1)]?.start??0;
  const code=track.blocks[Math.min(track.blocks.length-1,Math.floor(index))]?.code;
  const entry=code==='J3'?59:code==='J2'?49:code==='J1'?37:code==='LOOP'||code==='CORK'||code==='WALL'?42:TUNING.respawnSpeed;
  return fresh(track,s,track.checkpoints.filter(x=>x<=s).length,entry,laps);
}
export const placeAtBlock=createCarAt;
function event(c:SimCar,type:SimEventType,value?:number,detail?:string){c.events.push({type,time:c.time,block:c.block,...value===undefined?{}:{value},...detail===undefined?{}:{detail}});}
function respawn(track:Track,c:SimCar){
  const tick=c.tick,time=c.time,count=c.checkpoint,s=c.dynamics.checkpointS;
  const entry=s>0||completed(c)>0?clamp(c.dynamics.checkpointSpeed,TUNING.respawnSpeed,60):0;
  Object.assign(c,fresh(track,s,count,entry,c.laps,completed(c),c.lapTimes??[]),{tick,time});c.dynamics.checkpointSpeed=entry;
  event(c,'respawn');
}
function crash(c:SimCar,reason:string){
  if(c.crashed)return;c.crashed=true;c.respawnTimer=TUNING.respawnTime;c.dynamics.lastCrash=reason;c.drift=0;c.boost=0;
  event(c,'crash',c.speed,reason);
}
export function hazardPose(code:BlockCode,time:number,blockIndex:number,width=16){
  const periods:Partial<Record<BlockCode,number>>={LOG:2.8,HAMMER:2.5,CHOMP:3,DUCK:3.4,FAN:2.25};
  const period=periods[code]??3,phase=((time/period+blockIndex*.137)%1+1)%1,sw=Math.sin(phase*tau);
  return {lateral:(code==='CHOMP'?0:sw*width*.33),phase,active:code==='CHOMP'?phase>.43&&phase<.69:code==='HAMMER'?phase>.18&&phase<.66:true};
}
export function driftTier(seconds:number){return seconds>=TUNING.driftTier3?3:seconds>=TUNING.driftTier2?2:seconds>=TUNING.driftTier1?1:0;}
function angularCurvature(q:TrackSample,a:TrackSample){
  const ds=a.s-q.s;if(ds<.001)return 0;
  return Math.atan2(dot(a.forward,q.right),dot(a.forward,q.forward))/ds;
}
function yawAuthority(speed:number,code:BlockCode,drift:boolean){
  const t=clamp(speed/TUNING.maxSpeed,0,1);
  const base=TUNING.yawLow+(TUNING.yawHigh-TUNING.yawLow)*t;
  return base*(code==='BL'||code==='BR'?TUNING.bankYawMultiplier:1)*(drift?TUNING.driftYawMultiplier:1)*clamp(speed/5,0,1);
}
/** Four suspension rays: tangent-plane intersection at each actual tyre contact
 * station (including steering heading and bank); one spring-damper per wheel. */
function suspend(track:Track,c:SimCar,q:TrackSample){
  const d=c.dynamics,ct=Math.cos(c.heading),st=Math.sin(c.heading);
  const base=surface(q,c.lateral),offset=TUNING.rayMount+d.ride;
  let force=0,n=0,i=0;
  for(const z of [TUNING.wheelbase/2,-TUNING.wheelbase/2])for(const x of [-TUNING.wheelTrack/2,TUNING.wheelTrack/2]){
    const lon=z*ct-x*st,lat=z*st+x*ct;
    const wheel=frame(track,c.s+lon);
    const anchor=plusScaled(plusScaled(plusScaled(base,q.forward,lon),q.right,lat),q.up,offset);
    const plane=surface(wheel,c.lateral+lat),den=dot(q.up,wheel.up);
    const dist=den>.2?dot(v(anchor.x-plane.x,anchor.y-plane.y,anchor.z-plane.z),wheel.up)/den:1;
    const hit=wheel.ground&&Math.abs(c.lateral+lat)<track.width/2+.3&&dist<TUNING.springRest+.02;
    const compression=hit?clamp(TUNING.springRest-dist,0,TUNING.springRest+.1):0;
    if(hit){
      const close=clamp((d.rayLengths[i]!-dist)/dt,-10,10);
      force+=clamp(compression*TUNING.spring+close*TUNING.damper,0,TUNING.mass*TUNING.gravity*2);n++;
    }
    d.rayLengths[i]=clamp(dist,-.1,TUNING.springRest+.05);d.wheelCompression[i]=compression;i++;
  }
  d.rideV+=(force/TUNING.mass-(q.magnet?TUNING.gravity:Math.max(3,TUNING.gravity*q.up.y)))*dt;
  d.ride=clamp(d.ride+d.rideV*dt,-.06,.78);
  if(d.ride<=-.06&&d.rideV<0)d.rideV=0;
  return n;
}
function launch(c:SimCar,q:TrackSample,vy:number,kind:Dynamics['launch'],targetSpeed=c.speed){
  if(c.airborne)return;
  const d=c.dynamics,base=surface(q,c.lateral);
  c.pitch=Math.asin(clamp(c.forward.y,-1,1));c.roll=Math.asin(clamp(c.right.y,-1,1));
  c.airborne=true;d.airY=base.y+d.ride*q.up.y;d.airV=vy;d.airTargetSpeed=targetSpeed;d.pitchV=0;d.rollV=0;d.airElapsed=0;d.tricks=0;d.launch=kind;
  if(kind==='cannon')event(c,'cannon');else if(kind==='spring')event(c,'spring');
  event(c,'jump',vy,kind);
}
/** Arcade-only abilities are invoked by the exhibition session after its fixed tick.
 * They use the existing physical pose and boost integration, never station teleportation. */
export function arcadeBoost(car:CarState,amount:number,duration:number,detail:string){
  if(car.finished||car.crashed)return false;
  const c=car as SimCar,d=c.dynamics;
  if(!d)return false;
  const oldFeed=d.boostFeed;d.boostFeed=Math.max(oldFeed,clamp(duration,.3,1.5));
  const acceleration=clamp(amount,0,24)/Math.max(.3,clamp(duration,.3,1.5));
  d.boostAccel=oldFeed>0?Math.max(d.boostAccel,acceleration):acceleration;
  c.boost=Math.max(c.boost,duration);
  event(c,'boost',amount,detail);return true;
}
export const arcadeGround=(track:Track,c:CarState)=>{
  if(c.crashed||c.finished||c.airborne)return false;
  const q=frame(track,c.s);
  return q.ground&&!q.magnet&&(q.code==='S'||q.code==='ST'||q.code==='BOOST'||q.code==='CK'||q.code==='L'||q.code==='R'||q.code==='BL'||q.code==='BR')&&q.up.y>.75;
};
export function arcadeHop(track:Track,car:CarState){
  if(!arcadeGround(track,car)||car.speed<7)return false;
  const c=car as SimCar,q=frame(track,c.s),vy=7.8,flight=2*vy/TUNING.gravity;
  const length=Math.max(6,c.speed*flight+5);
  // An optional hop must not consume a mandatory ramp or the ordered checkpoint.
  for(const gate of [...track.checkpoints,track.length]){
    const gap=track.closed?(gate-c.s+track.length)%track.length:gate-c.s;
    if(gap>=0&&gap<length)return false;
  }
  for(let s=2;s<length;s+=2){
    const f=frame(track,c.s+s);
    if(!f.ground||f.magnet||f.up.y<.70||['SPRING','TOAST','HAMMER','LOG','CHOMP','FAN','DUCK','J1','J2','J3','CAN','BRK'].includes(f.code))return false;
  }
  launch(c,q,vy,'hop');return true;
}
export function refreshArcadePose(track:Track,c:CarState){
  if(!c.crashed&&!c.airborne&&(c as SimCar).dynamics)pose(c as SimCar,frame(track,c.s));
}
function activeHazard(track:Track,c:SimCar,q:TrackSample){
  const b=track.blocks[q.block],d=c.dynamics;
  if(!b||d.lastHazard===q.block||c.s<b.start+(b.end-b.start)*.48)return;
  if(q.code==='TOAST'||q.code==='SPRING'){
    d.lastHazard=q.block;
    if(!c.airborne){
      const vy=q.code==='SPRING'?TUNING.springLaunch:TUNING.toastLaunch,flight=2*vy/TUNING.gravity;
      const end=track.blocks.slice(q.block+1).find(x=>x.code!=='S'&&x.code!=='CK');
      const speedAim=end?clamp((end.start-c.s-2)/flight,c.speed*.89,c.speed):c.speed;
      launch(c,q,vy,q.code==='SPRING'?'spring':'toast',speedAim);
    }
  }
  if(!['LOG','HAMMER','CHOMP','DUCK','BRK'].includes(q.code))return;
  d.lastHazard=q.block;
  if(c.airborne&&d.airY>surface(q,c.lateral).y+1.5)return;
  if(q.code==='BRK'){
    if(c.speed>=TUNING.brickSmashSpeed){event(c,'brick',200,'BRK');c.speed=Math.max(0,c.speed-2.2);}
    else crash(c,'brick wall');return;
  }
  const h=hazardPose(q.code,c.time,q.block,track.width);
  const hitRadius=q.code==='CHOMP'?2.6:q.code==='LOG'?2.35:2;
  if(!h.active||Math.abs(c.lateral-h.lateral)>hitRadius)return;
  const dir=c.lateral===h.lateral?(q.block%2?1:-1):Math.sign(c.lateral-h.lateral);
  c.sideSpeed+=dir*(q.code==='HAMMER'?12:q.code==='LOG'?7:6);
  c.heading+=dir*(q.code==='HAMMER'?.22:.09);
  c.speed*=q.code==='CHOMP'?.56:q.code==='HAMMER'?.76:.87;
  event(c,'hazard',Math.abs(c.sideSpeed),q.code);
}
function advanceAir(track:Track,c:SimCar,q:TrackSample,input:InputFrame){
  const d=c.dynamics;d.airElapsed+=dt;
  if(input.brake>.25){d.pitchV=0;d.rollV=0;}
  else{
    // Deliberately holding trick input across the launch preloads rotation.
    // Steering in midair alone remains torque-limited; no time scaling.
    if(d.airElapsed<=dt+1e-9&&d.launch!=='fall'){
      if(Math.abs(input.pitch)>.45)d.pitchV+=2.25*clamp(finite(input.pitch),-1,1);
      if(Math.abs(input.roll)>.45)d.rollV+=2.25*clamp(finite(input.roll),-1,1);
    }
    d.pitchV+=clamp(finite(input.pitch),-1,1)*TUNING.airTorque*dt;
    d.rollV+=clamp(finite(input.roll),-1,1)*TUNING.airTorque*dt;
    if(Math.abs(input.pitch)<.02&&Math.abs(c.pitch)<.55){
      const trim=clamp(Math.atan2(d.airV,Math.max(8,c.speed))*.24,-.18,.18);
      d.pitchV+=clamp(7*(trim-c.pitch)-3.8*d.pitchV,-TUNING.airTorque,TUNING.airTorque)*dt;
    }
    d.pitchV*=1-.1*dt;d.rollV*=1-.1*dt;
  }
  c.pitch+=d.pitchV*dt;c.roll+=d.rollV*dt;
  const tricks=Math.floor(Math.max(Math.abs(c.pitch),Math.abs(c.roll))/tau);
  if(tricks>d.tricks){d.tricks=tricks;event(c,'trick',tricks,Math.abs(c.pitch)>Math.abs(c.roll)?'FLIP':'ROLL');}
  d.airY+=d.airV*dt-.5*TUNING.gravity*dt*dt;d.airV-=TUNING.gravity*dt;
  // Trim only mild excess speed; a poor takeoff can still miss the landing.
  if(d.launch!=='fall')c.speed+=clamp(d.airTargetSpeed-c.speed,-5,5)*TUNING.airTrim*dt;
  const base=surface(q,c.lateral);
  if(d.launch==='fall'&&(d.airElapsed>.3||d.airY<base.y-1.2)){crash(c,'lost contact');return;}
  if(Math.abs(c.lateral)>8.5&&d.airElapsed>.32){crash(c,'off the road');return;}
  if(!q.ground&&d.airY<base.y-1.6){crash(c,'short of landing');return;}
  const rate=d.airV-q.forward.y*c.speed;
  // A ground station is not support when all four wheels are outside its width.
  // Old recordings retain the former test; new assists cannot "land" every
  // 0.15 s on the mathematical plane of a road that is nowhere under the car.
  const overRibbon=!track.closed&&input.assist!==true||Math.abs(c.lateral)<=track.width*.5+TUNING.wheelTrack*.45;
  if(overRibbon&&q.ground&&d.airElapsed>.065&&rate<0&&d.airY<=base.y+equilibrium()){
    const net=d.launch==='cannon'&&q.code==='CAN';
    const flatForward=norm(v(q.forward.x,0,q.forward.z)),flatRight=v(flatForward.z,0,-flatForward.x);
    const velocity=comb(flatForward,Math.sqrt(Math.max(0,c.speed*c.speed-c.sideSpeed*c.sideSpeed)),flatRight,c.sideSpeed);velocity.y=d.airV;
    const normalImpact=Math.max(0,-dot(velocity,q.up));
    pose(c,q);
    const agreement=clamp(dot(c.up,q.up),-1,1);let a=Math.acos(agreement);
    // A centre that's aligned over a lip isn't by itself a perfect four-wheel
    // landing: all contact stations must actually have road and pass the angle.
    for(const z of [-TUNING.wheelbase/2,TUNING.wheelbase/2])for(const x of [-TUNING.wheelTrack/2,TUNING.wheelTrack/2]){
      const contact=frame(track,c.s+z*Math.cos(c.heading)-x*Math.sin(c.heading));
      const contactLateral=c.lateral+z*Math.sin(c.heading)+x*Math.cos(c.heading);
      a=Math.max(a,!contact.ground||Math.abs(contactLateral)>track.width/2?Math.PI:Math.acos(clamp(dot(c.up,contact.up),-1,1)));
    }
    if((normalImpact>TUNING.crashNormalSpeed&&!net)||agreement<0){crash(c,'hard landing');return;}
    const relP=Math.asin(clamp(dot(c.forward,q.up),-1,1)),relR=Math.asin(clamp(dot(c.right,q.up),-1,1));
    c.airborne=false;d.ride=equilibrium();d.rideV=clamp(rate*.12,-3.4,0);d.rayLengths.fill(TUNING.rayMount+d.ride);c.pitch=relP;c.roll=relR;
    event(c,'landing',normalImpact,net?'net':d.launch);
    if(a<TUNING.perfectAngle&&d.launch!=='hop'){c.speed=Math.min(TUNING.boostMax,c.speed+TUNING.perfectBonus);event(c,'perfect',TUNING.perfectBonus);}
  }
}
export function stepCar(track:Track,state:CarState,input:InputFrame):SimCar{
  const c=state as SimCar;
  if(!c.dynamics)Object.assign(c,{dynamics:dynamics()});
  if(input.restart){Object.assign(c,createCar(track,c.laps));return c;}
  c.events=[];
  if(c.finished)return c;
  c.tick++;c.time=c.tick*dt;
  if(c.tick===1)event(c,'start');
  if(input.respawn){respawn(track,c);return c;}
  if(c.crashed){c.respawnTimer-=dt;if(c.respawnTimer<=1e-9)respawn(track,c);return c;}
  const d=c.dynamics,q=frame(track,c.s),ahead=frame(track,c.s+1),k=angularCurvature(q,ahead);
  const gas=clamp(finite(input.throttle),0,1),brake=clamp(finite(input.brake),0,1),steer=clamp(finite(input.steer),-1,1);
  // Opt-in is carried by the recorded frame, not by a global or a UI timer.
  // Pre-assist ghosts (no flag), bots and Classic still use the original equations.
  const aided=input.assist===true&&!c.airborne&&q.ground;
  if(aided)d.steer=easeWheel(d.steer,steer,dt);
  else d.steer+=(steer-d.steer)*(1-Math.exp(-TUNING.steerResponse*dt));
  const arcade=input.arcade===true;
  const driftCommand=!c.airborne&&brake>(arcade?.18:.21)&&Math.abs(steer)>(c.drift>0?.08:arcade?.22:aided?.39:.19)&&c.speed>(arcade?15:TUNING.driftSpeed)-(c.drift>0?3:0);
  d.assistDriftHold=aided&&driftCommand?d.assistDriftHold+dt:0;
  const wantDrift=driftCommand&&(!aided||c.drift>0||d.assistDriftHold>=(arcade?.065:TUNING.assistDriftHold));
  if(wantDrift){
    const old=driftTier(c.drift);c.drift+=dt*(arcade?1.25:1);
    if(driftTier(c.drift)>old)event(c,'drift',driftTier(c.drift),'charge');
  }else if(c.drift>0){
    const tier=driftTier(c.drift);c.drift=0;
    if(tier){const bonus=[0,TUNING.driftBonus1,TUNING.driftBonus2,TUNING.driftBonus3][tier]!*(arcade?1.14:1);
      d.boostAccel=bonus/TUNING.driftBoostTime;d.boostFeed=TUNING.driftBoostTime;c.boost=Math.max(c.boost,TUNING.driftBoostTime);
      event(c,'boost',bonus,'drift');
    }
  }
  if(!c.airborne&&q.code==='BOOST'&&d.lastPad!==q.block){d.lastPad=q.block;c.boost=TUNING.padDuration;c.speed=Math.min(TUNING.boostMax,c.speed+TUNING.padBonus);event(c,'boost',TUNING.padBonus,'pad');}
  const cap=q.code==='JAM'&&!c.airborne?TUNING.jamMax:c.boost>0?TUNING.boostMax:TUNING.maxSpeed;
  const pace=aided?bendPace(track,q.block,c.s,c.speed,TUNING.assistBend,TUNING.assistBank):Infinity;
  const over=c.speed-pace;
  const wantedBrake=clamp(over*4,0,TUNING.assistBrakeMax);
  d.assistBraking=aided?d.assistBraking+(wantedBrake-d.assistBraking)*(-Math.expm1(-12*dt)):0;
  const propulsion=c.airborne?gas*.08:aided?gas*(1-brake*(wantDrift?(arcade?.32:.7):.95))*clamp((1.5-over)/2.2,0,1):gas;
  const acc=TUNING.acceleration*(1-(Math.min(c.speed,cap)/cap)**2)*propulsion;
  const drag=(1-propulsion)*(TUNING.coastDrag+c.speed*c.speed*TUNING.coastQuadratic);
  const brakeF=c.airborne?0:Math.max(d.assistBraking,brake*TUNING.braking*(wantDrift?(aided?(arcade?.24:.47):.12):1));
  const slopeForce=c.airborne||q.magnet?0:-TUNING.gravity*q.forward.y;
  c.speed=clamp(c.speed+(acc-drag-brakeF+slopeForce)*dt+(d.boostFeed>0?Math.min(dt,d.boostFeed)*d.boostAccel:0),0,TUNING.boostMax);
  if(c.speed>cap)c.speed=Math.max(cap,c.speed-(q.code==='JAM'?95:5.5)*dt);
  c.boost=Math.max(0,c.boost-dt);d.boostFeed=Math.max(0,d.boostFeed-dt);
  const tr=Math.asin(clamp(c.sideSpeed/Math.max(c.speed,1),-.96,.96));
  const mapFactor=clamp(1-k*c.lateral,.65,1.5);
  const along=c.speed*Math.max(.2,Math.cos(tr))/mapFactor;
  // Magnet sections keep local heading stable against the rotating road frame.
  const transport=q.magnet?0:k*along;
  const authority=yawAuthority(c.speed,q.code,wantDrift);
  const help=aided?assistedYaw(d.steer,c.speed,authority,transport,c.lateral,c.sideSpeed,track.width,wantDrift,q.code==='SOAP'):null;
  const neutral=help?.damping??(TUNING.neutralReturn*(1-Math.abs(d.steer)));
  const steerYaw=help?.yaw??(d.steer*authority*(c.airborne?.22:1));
  c.heading=clamp(c.heading+(steerYaw-transport-neutral*c.heading)*dt,-1.37,1.37);
  const grip=c.airborne?.014:q.code==='SOAP'?TUNING.soapGrip:wantDrift?TUNING.driftGrip:TUNING.groundGrip;
  const mixGrip=1-(1-grip)**(dt/.1);
  c.sideSpeed-=transport*c.speed*dt;
  c.sideSpeed+=(Math.sin(c.heading)*c.speed-c.sideSpeed)*mixGrip;
  if(q.code==='FAN'){const gust=Math.sin((c.time/2.25+q.block*.137)*tau);c.sideSpeed+=(8.5+4.5*gust)*(q.block%2?1:-1)*dt;c.heading+=(q.block%2?1:-1)*.085*dt;}
  c.sideSpeed=clamp(c.sideSpeed,-Math.max(1,c.speed*.96),Math.max(1,c.speed*.96));
  const oldS=c.s,unwrappedS=oldS+along*dt;
  c.lateral+=c.sideSpeed*dt;c.s=Math.min(track.length,unwrappedS);setDistance(track,c);
  const next=frame(track,c.s);c.block=next.block;
  if(!track.closed)while(c.checkpoint<track.checkpoints.length&&c.s>=track.checkpoints[c.checkpoint]!){d.checkpointS=track.checkpoints[c.checkpoint]!;d.checkpointSpeed=c.speed;c.checkpoint++;event(c,'checkpoint',c.checkpoint);}
  if(!c.airborne){
    if(q.ground&&!next.ground){
      if(next.code==='CAN'){
        const b=track.blocks[next.block]!,target=b.end-8;c.speed=clamp(c.speed,63,83);
        const flight=(target-c.s)/Math.max(1,c.speed);
        const dy=surface(frame(track,target),c.lateral).y-surface(q,c.lateral).y;
        launch(c,q,Math.max(8,.5*TUNING.gravity*flight+dy/flight),'cannon');
      }else{
        const b=track.blocks[next.block]!,target=Math.min(track.length,b.end+5),flight=clamp((target-c.s)/Math.max(1,c.speed),.18,3);
        const yDiff=surface(frame(track,target),c.lateral).y-surface(q,c.lateral).y;
        const required=.5*TUNING.gravity*flight+yDiff/flight;
        const natural=c.speed*Math.sin(Math.PI/12);
        launch(c,q,Math.max(0,Math.min(natural,Math.max(natural*(1-TUNING.airTrim),required))),'jump');
      }
    }else if(next.magnet&&c.speed<TUNING.magnetSpeed&&next.up.y<.55){
      launch(c,q,q.forward.y*c.speed,'fall');
    }else if(Math.abs(c.lateral)>track.width/2+TUNING.fallMargin){
      launch(c,q,2,'fall');
    }else{
      suspend(track,c,next);
      const edge=track.width/2-TUNING.kerbMargin,excess=Math.abs(c.lateral)-edge;
      if(excess>0&&Math.sign(c.sideSpeed)===Math.sign(c.lateral)){
        // Low kerbs catch shallow glances but cannot rescue a perpendicular hit.
        if(Math.abs(c.sideSpeed)>TUNING.crashNormalSpeed){crash(c,'kerb impact');}
        else if(Math.abs(c.sideSpeed)<10){c.lateral=Math.sign(c.lateral)*edge;c.sideSpeed*=-.15;c.speed=Math.max(0,c.speed-1.3*dt);}
      }
      c.pitch*=Math.exp(-7*dt);c.roll+=(clamp(-d.steer*c.speed*.0019,-.16,.16)-c.roll)*(1-Math.exp(-8*dt));
    }
  }
  if(!c.crashed){activeHazard(track,c,next);if(c.airborne)advanceAir(track,c,next,input);}
  pose(c,next);
  if(track.closed&&!c.crashed){
    // A circuit gate is an ordered physical crossing of the grounded ribbon,
    // not merely proximity to another part of the route or a jump outside it.
    const count=track.checkpoints.length,base=completed(c)*count;
    const validGate=()=>next.ground&&!c.airborne&&Math.abs(c.lateral)<=track.width*.5&&along>0;
    const crossingTime=(at:number)=>(c.tick-1)*dt+clamp((at-oldS)/Math.max(along,1e-9),0,dt);
    while(c.checkpoint<base+count){
      const gate=track.checkpoints[c.checkpoint-base]!;
      if(gate>c.s)break;
      if(oldS>=gate||!validGate()){crash(c,'missed checkpoint');break;}
      d.checkpointS=gate;d.checkpointSpeed=c.speed;c.checkpoint++;
      c.events.push({type:'checkpoint',time:crossingTime(gate),block:c.block,value:c.checkpoint});
    }
    if(!c.crashed&&unwrappedS>=track.length){
      if(c.checkpoint!==base+count||!validGate()||oldS>=track.length){crash(c,'missed lap gate');return c;}
      const time=crossingTime(track.length),laps=completed(c)+1;
      const previous=c.lapTimes?.reduce((sum,n)=>sum+n,0)??0;
      c.lapTimes=[...(c.lapTimes??[]),time-previous];c.completedLaps=laps;
      c.events.push({type:'lap',time,block:c.block,value:laps});
      if(laps>=raceLaps(track,c.laps)){
        c.finished=true;c.time=time;c.lap=c.laps;c.totalDistance=raceLength(track,c.laps);
        event(c,'finish',c.time);
      }else{
        // Preserve all velocities and attitudes and consume the fixed step's
        // residual distance. The matching seam frame makes this one continuous
        // road, not a restart or a checkpoint teleport.
        c.lap=laps+1;c.s=unwrappedS-track.length;setDistance(track,c);
        d.checkpointS=0;d.checkpointSpeed=c.speed;d.lastHazard=-1;d.lastPad=-1;
        const seam=frame(track,c.s);c.block=seam.block;pose(c,seam);
      }
    }
  }else if(!track.closed&&!c.crashed&&c.s>=track.length-1e-8&&!(input.assist===true&&c.airborne&&d.launch==='fall')){
    c.finished=true;
    if(along>0)c.time=(c.tick-1)*dt+(track.length-oldS)/along;
    event(c,'finish',c.time);
  }
  return c;
}

/** Geometric look-ahead bot: never writes car state, never uses a privileged
 * trajectory. Identical input frames can be replayed through the public step. */
export interface BotProfile {lane?:number;cruise?:number;flat?:number;banked?:number}
export function botInput(track:Track,c:CarState,profile?:BotProfile):InputFrame{
  const flat=profile?.flat??TUNING.botFlat, banked=profile?.banked??TUNING.botBanked;
  const q=frame(track,c.s),lead=clamp(c.speed*TUNING.botLookAhead,2,8.5),a=frame(track,c.s+lead),b=frame(track,c.s+lead+3);
  const kNear=angularCurvature(q,frame(track,c.s+2)),kLead=angularCurvature(a,b);
  let wanted=profile?.cruise??TUNING.botCruise,targetLane=profile?.lane??0;
  const cc=track.blocks[q.block],n=track.blocks.length;
  for(let i=Math.max(0,q.block);i<(track.closed?q.block+n:n);i++){
    const block=track.blocks[i%n]!,offset=i>=n?track.length:0,dist=Math.max(0,block.start+offset-c.s);
    if(dist>170)break;
    let max=curvePace(track,block,flat,banked);if(max===Infinity)max=1e3;
    // Brake BEFORE a long spring flight if a bend follows the landing. The air
    // brake arrests rotation, it cannot remove the car's forward momentum.
    if(block.code==='SPRING'){
      const bend=track.closed?Array.from({length:Math.min(9,n-1)},(_,j)=>{
        const k=i+j+1, x=track.blocks[k%n]!;
        return {...x,start:x.start+Math.floor(k/n)*track.length-offset,end:x.end+Math.floor(k/n)*track.length-offset};
      }).find(x=>x.code==='R'||x.code==='L'||x.code==='BL'||x.code==='BR'):track.blocks.slice(i+1,i+10).find(x=>x.code==='R'||x.code==='L'||x.code==='BL'||x.code==='BR');
      if(bend){const available=Math.max(0,bend.start-(block.start+block.end)/2-8);
        const flight=2*TUNING.springLaunch/TUNING.gravity,vt=curvePace(track,bend,flat,banked);
        max=Math.min(max,Math.max(24,-25*flight+Math.sqrt((25*flight)**2+vt*vt+2*25*available)));
      }
    }
    wanted=Math.min(wanted,Math.sqrt(max*max+2*25*Math.max(0,dist-6)));
    if(['HAMMER','LOG','CHOMP','DUCK'].includes(block.code)){
      const hit=(block.start+block.end)/2+offset,remaining=hit-c.s;
      if(remaining>-3&&remaining<55){
        const prediction=hazardPose(block.code,c.time+Math.max(0,remaining)/Math.max(10,c.speed),block.index,track.width);
        if(prediction.active&&Math.abs(prediction.lateral)<4)targetLane=prediction.lateral>=0?-4.2:4.2;
        break;
      }
    }
  }
  const turning=!!cc&&(cc.code==='L'||cc.code==='R'),drifting=!c.airborne&&turning&&c.speed>30;
  const lookahead=Math.max(9,c.speed*.38);
  const desiredHeading=clamp((targetLane-c.lateral)/lookahead-c.sideSpeed/Math.max(70,c.speed*2.5),-.56,.56);
  const curve=(q.magnet?0:(kNear*.60+kLead*.40));
  const correction=(desiredHeading-c.heading)*3.7;
  const steer=clamp((curve*c.speed+correction)/Math.max(.18,yawAuthority(c.speed,q.code,drifting)),-1,1);
  const tooFast=c.speed-wanted;
  const brake=c.airborne?((Math.abs(c.pitch)<.06&&Math.abs(c.roll)<.08)?1:0):tooFast>2?clamp(.2+tooFast*.18,.2,1):drifting?.34:0;
  return {steer,throttle:tooFast>1?0:clamp(.62+(wanted-c.speed)*.25,0,1),brake,pitch:0,roll:0};
}
export function recordSample(c:CarState):GhostSample{return {t:c.time,s:c.s,lateral:c.lateral,pos:{...c.pos},forward:{...c.forward},up:{...c.up},roll:c.roll,...c.totalDistance!==undefined?{totalDistance:c.totalDistance,lap:c.lap}:{} };}
export function sampleGhost(g:Ghost,t:number):GhostSample{
  const s=g.samples;if(!s.length)throw new Error('Empty ghost recording');
  if(t<=s[0]!.t)return s[0]!;
  if(t>=s[s.length-1]!.t)return s[s.length-1]!;
  let lo=0,hi=s.length-1;while(hi-lo>1){const m=(hi+lo)>>>1;if(s[m]!.t<=t)lo=m;else hi=m;}
  const a=s[lo]!,b=s[hi]!,u=clamp((t-a.t)/Math.max(1e-8,b.t-a.t),0,1);
  let local=a.s+(b.s-a.s)*u,extra:Partial<GhostSample>={};
  if(a.totalDistance!==undefined&&b.totalDistance!==undefined){
    if(Math.abs(b.totalDistance-a.totalDistance)>20)return t<b.t?a:b;
    const distance=a.totalDistance+(b.totalDistance-a.totalDistance)*u;
    let lap=a.lap??1;
    if(b.s<a.s&&b.totalDistance>=a.totalDistance){
      const length=(b.totalDistance-b.s)-(a.totalDistance-a.s);
      if(length>0){const seam=(a.totalDistance-a.s)+length;lap=distance<seam?lap:(b.lap??lap);local=distance-(a.totalDistance-a.s)-(distance>=seam?length:0);}
    }
    extra={totalDistance:distance,lap};
  }
  return {t,s:local,lateral:a.lateral+(b.lateral-a.lateral)*u,pos:mix(a.pos,b.pos,u),forward:norm(mix(a.forward,b.forward,u)),up:norm(mix(a.up,b.up,u)),roll:a.roll+(b.roll-a.roll)*u,...extra};
}
// Six-minute recordings can contain 45,000+ input frames. Bound retained
// caches across ALL routes/lap variants so a phone browsing the campaign
// does not keep hundreds of thousands of otherwise unreachable objects.
type CachedGhost={ghost:Ghost;owner:Map<string,CachedGhost>;key:string};
const cache=new WeakMap<Track,Map<string,CachedGhost>>();
const recentlyUsed=new Map<CachedGhost,number>();
const MAX_CACHED_INPUTS=240000;
let cacheInputs=0;
function used(entry:CachedGhost){
  if(recentlyUsed.has(entry))recentlyUsed.delete(entry);
  else cacheInputs+=entry.ghost.inputs.length;
  recentlyUsed.set(entry,entry.ghost.inputs.length);
  while(cacheInputs>MAX_CACHED_INPUTS&&recentlyUsed.size>1){
    const oldest=recentlyUsed.entries().next().value;
    if(!oldest)break;
    const [e,n]=oldest;recentlyUsed.delete(e);e.owner.delete(e.key);cacheInputs-=n;
  }
  return entry.ghost;
}
export function runBot(track:Track,laps?:number):Ghost{
  if(track.errors.length)throw new Error('Invalid track: '+track.errors.join('; '));
  const targetLaps=raceLaps(track,laps),key=JSON.stringify(TUNING)+':'+targetLaps,cached=cache.get(track);if(cached?.has(key))return used(cached.get(key)!);
  const c=createCar(track,targetLaps),inputs:InputFrame[]=[],samples:GhostSample[]=[recordSample(c)],splits:number[]=[];
  const maxTicks=Math.ceil((30+Math.max(track.length/9,55))*targetLaps*120);let crashes=0;
  for(let i=0;i<maxTicks&&!c.finished;i++){
    const input=botInput(track,c);inputs.push(input);stepCar(track,c,input);
    for(const e of c.events)if(e.type==='checkpoint'&&e.value!==undefined)splits[e.value-1]=e.time;
    if(c.events.some(e=>e.type==='crash')&&++crashes>8*targetLaps)break;
    if(c.tick%12===0||c.finished)samples.push(recordSample(c));
  }
  if(!c.finished)throw new Error('Bot could not finish '+track.meta.id+' at '+c.s.toFixed(1)+' m / '+track.length.toFixed(1)+' ('+crashes+' crashes, '+c.dynamics.lastCrash+')');
  const ghost={time:c.time,inputs,samples,splits,...track.closed?{laps:targetLaps,lapTimes:c.lapTimes}:{} };const entries=cached??new Map<string,CachedGhost>();const entry={ghost,owner:entries,key};entries.set(key,entry);cache.set(track,entries);return used(entry);
}
export function medalsFor(track:Track,laps?:number):MedalTimes{const a=runBot(track,laps).time;return {author:a,gold:a*1.06,silver:a*1.15,bronze:a*1.30};}
