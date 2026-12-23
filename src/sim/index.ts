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
function frame(track:Track,s:number){return sampleTrack(track,clamp(s,0,track.length));}

interface Dynamics {
  ride:number;rideV:number;rayLengths:number[];wheelCompression:number[];
  steer:number;airY:number;airV:number;airTargetSpeed:number;pitchV:number;rollV:number;airElapsed:number;launch:'jump'|'cannon'|'spring'|'toast'|'fall';tricks:number;
  driftPower:number;boostAccel:number;boostFeed:number;checkpointS:number;checkpointSpeed:number;lastHazard:number;lastPad:number;lastCrash:string;offroadTime:number;
}
export interface SimCar extends CarState {dynamics:Dynamics}
function equilibrium(){return Math.max(.02,TUNING.springRest-TUNING.mass*TUNING.gravity/(4*TUNING.spring)-TUNING.rayMount);}
function dynamics():Dynamics{return {ride:equilibrium(),rideV:0,rayLengths:Array(4).fill(TUNING.rayMount+equilibrium()),wheelCompression:Array(4).fill(.25),steer:0,airY:0,airV:0,airTargetSpeed:0,pitchV:0,rollV:0,airElapsed:0,launch:'jump',tricks:0,driftPower:0,boostAccel:0,boostFeed:0,checkpointS:0,checkpointSpeed:0,lastHazard:-1,lastPad:-1,lastCrash:'',offroadTime:0};}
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
function fresh(track:Track,s:number,currentCheckpoint:number,speed=0):SimCar{
  const q=frame(track,s),d=dynamics();
  d.checkpointS=currentCheckpoint>0?track.checkpoints[currentCheckpoint-1]!:0;
  const c:SimCar={tick:0,time:0,pos:{...q.pos},forward:{...q.forward},up:{...q.up},right:{...q.right},s:q.s,lateral:0,speed,sideSpeed:0,heading:0,pitch:0,roll:0,airborne:false,drift:0,boost:0,checkpoint:currentCheckpoint,finished:false,crashed:false,respawnTimer:0,block:q.block,events:[],dynamics:d};
  pose(c,q);return c;
}
export function createCar(track:Track):SimCar{return fresh(track,0,0);}
export function createCarAt(track:Track,index:number):SimCar{
  if(index<=0)return createCar(track);
  const s=track.blocks[clamp(Math.floor(index),0,track.blocks.length-1)]?.start??0;
  const code=track.blocks[Math.min(track.blocks.length-1,Math.floor(index))]?.code;
  const entry=code==='J3'?59:code==='J2'?49:code==='J1'?37:code==='LOOP'||code==='CORK'||code==='WALL'?42:TUNING.respawnSpeed;
  return fresh(track,s,track.checkpoints.filter(x=>x<=s).length,entry);
}
export const placeAtBlock=createCarAt;
function event(c:SimCar,type:SimEventType,value?:number,detail?:string){c.events.push({type,time:c.time,block:c.block,...value===undefined?{}:{value},...detail===undefined?{}:{detail}});}
function respawn(track:Track,c:SimCar){
  const tick=c.tick,time=c.time,count=c.checkpoint,s=c.dynamics.checkpointS;
  const entry=s>0?clamp(c.dynamics.checkpointSpeed,TUNING.respawnSpeed,60):0;
  Object.assign(c,fresh(track,s,count,entry),{tick,time});c.dynamics.checkpointSpeed=entry;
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
  if(q.ground&&d.airElapsed>.065&&rate<0&&d.airY<=base.y+equilibrium()){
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
    if(a<TUNING.perfectAngle){c.speed=Math.min(TUNING.boostMax,c.speed+TUNING.perfectBonus);event(c,'perfect',TUNING.perfectBonus);}
  }
}
export function stepCar(track:Track,state:CarState,input:InputFrame):SimCar{
  const c=state as SimCar;
  if(!c.dynamics)Object.assign(c,{dynamics:dynamics()});
  if(input.restart){Object.assign(c,createCar(track));return c;}
  c.events=[];
  if(c.finished)return c;
  c.tick++;c.time=c.tick*dt;
  if(c.tick===1)event(c,'start');
  if(input.respawn){respawn(track,c);return c;}
  if(c.crashed){c.respawnTimer-=dt;if(c.respawnTimer<=1e-9)respawn(track,c);return c;}
  const d=c.dynamics,q=frame(track,c.s),ahead=frame(track,c.s+1),k=angularCurvature(q,ahead);
  const gas=clamp(finite(input.throttle),0,1),brake=clamp(finite(input.brake),0,1),steer=clamp(finite(input.steer),-1,1);
  d.steer+=(steer-d.steer)*(1-Math.exp(-TUNING.steerResponse*dt));
  const wantDrift=!c.airborne&&brake>.21&&Math.abs(steer)>(c.drift>0?.08:.19)&&c.speed>TUNING.driftSpeed-(c.drift>0?3:0);
  if(wantDrift){
    const old=driftTier(c.drift);c.drift+=dt;
    if(driftTier(c.drift)>old)event(c,'drift',driftTier(c.drift),'charge');
  }else if(c.drift>0){
    const tier=driftTier(c.drift);c.drift=0;
    if(tier){const bonus=[0,TUNING.driftBonus1,TUNING.driftBonus2,TUNING.driftBonus3][tier]!;
      d.boostAccel=bonus/TUNING.driftBoostTime;d.boostFeed=TUNING.driftBoostTime;c.boost=Math.max(c.boost,TUNING.driftBoostTime);
      event(c,'boost',bonus,'drift');
    }
  }
  if(!c.airborne&&q.code==='BOOST'&&d.lastPad!==q.block){d.lastPad=q.block;c.boost=TUNING.padDuration;c.speed=Math.min(TUNING.boostMax,c.speed+TUNING.padBonus);event(c,'boost',TUNING.padBonus,'pad');}
  const cap=q.code==='JAM'&&!c.airborne?TUNING.jamMax:c.boost>0?TUNING.boostMax:TUNING.maxSpeed;
  const propulsion=c.airborne?gas*.08:gas;
  const acc=TUNING.acceleration*(1-(Math.min(c.speed,cap)/cap)**2)*propulsion;
  const drag=(1-propulsion)*(TUNING.coastDrag+c.speed*c.speed*TUNING.coastQuadratic);
  const brakeF=c.airborne?0:brake*TUNING.braking*(wantDrift?.12:1);
  const slopeForce=c.airborne||q.magnet?0:-TUNING.gravity*q.forward.y;
  c.speed=clamp(c.speed+(acc-drag-brakeF+slopeForce)*dt+(d.boostFeed>0?Math.min(dt,d.boostFeed)*d.boostAccel:0),0,TUNING.boostMax);
  if(c.speed>cap)c.speed=Math.max(cap,c.speed-(q.code==='JAM'?95:5.5)*dt);
  c.boost=Math.max(0,c.boost-dt);d.boostFeed=Math.max(0,d.boostFeed-dt);
  const tr=Math.asin(clamp(c.sideSpeed/Math.max(c.speed,1),-.96,.96));
  const mapFactor=clamp(1-k*c.lateral,.65,1.5);
  const along=c.speed*Math.max(.2,Math.cos(tr))/mapFactor;
  // Magnet sections keep local heading stable against the rotating road frame.
  const transport=q.magnet?0:k*along;
  const neutral=TUNING.neutralReturn*(1-Math.abs(d.steer));
  const steerYaw=d.steer*yawAuthority(c.speed,q.code,wantDrift)*(c.airborne?.22:1);
  c.heading=clamp(c.heading+(steerYaw-transport-neutral*c.heading)*dt,-1.37,1.37);
  const grip=c.airborne?.014:q.code==='SOAP'?TUNING.soapGrip:wantDrift?TUNING.driftGrip:TUNING.groundGrip;
  const mixGrip=1-(1-grip)**(dt/.1);
  c.sideSpeed-=transport*c.speed*dt;
  c.sideSpeed+=(Math.sin(c.heading)*c.speed-c.sideSpeed)*mixGrip;
  if(q.code==='FAN'){const gust=Math.sin((c.time/2.25+q.block*.137)*tau);c.sideSpeed+=(8.5+4.5*gust)*(q.block%2?1:-1)*dt;c.heading+=(q.block%2?1:-1)*.085*dt;}
  c.sideSpeed=clamp(c.sideSpeed,-Math.max(1,c.speed*.96),Math.max(1,c.speed*.96));
  const oldS=c.s;c.lateral+=c.sideSpeed*dt;c.s=Math.min(track.length,c.s+along*dt);
  const next=frame(track,c.s);c.block=next.block;
  while(c.checkpoint<track.checkpoints.length&&c.s>=track.checkpoints[c.checkpoint]!){d.checkpointS=track.checkpoints[c.checkpoint]!;d.checkpointSpeed=c.speed;c.checkpoint++;event(c,'checkpoint',c.checkpoint);}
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
  if(!c.crashed&&c.s>=track.length-1e-8){
    c.finished=true;
    if(along>0)c.time=(c.tick-1)*dt+(track.length-oldS)/along;
    event(c,'finish',c.time);
  }
  return c;
}

/** Geometric look-ahead bot: never writes car state, never uses a privileged
 * trajectory. Identical input frames can be replayed through the public step. */
export function botInput(track:Track,c:CarState):InputFrame{
  const q=frame(track,c.s),lead=clamp(c.speed*TUNING.botLookAhead,2,8.5),a=frame(track,c.s+lead),b=frame(track,c.s+lead+3);
  const kNear=angularCurvature(q,frame(track,c.s+2)),kLead=angularCurvature(a,b);
  let wanted=TUNING.botCruise,targetLane=0;
  const cc=track.blocks[q.block];
  for(let i=Math.max(0,q.block);i<track.blocks.length;i++){
    const block=track.blocks[i]!,dist=Math.max(0,block.start-c.s);
    if(dist>170)break;
    let max=(block.code==='L'||block.code==='R')?TUNING.botFlat:(block.code==='BL'||block.code==='BR')?TUNING.botBanked:1e3;
    // Brake BEFORE a long spring flight if a bend follows the landing. The air
    // brake arrests rotation, it cannot remove the car's forward momentum.
    if(block.code==='SPRING'){
      const bend=track.blocks.slice(i+1,i+10).find(x=>x.code==='R'||x.code==='L'||x.code==='BL'||x.code==='BR');
      if(bend){const available=Math.max(0,bend.start-(block.start+block.end)/2-8);
        const flight=2*TUNING.springLaunch/TUNING.gravity,vt=(bend.code==='L'||bend.code==='R')?TUNING.botFlat:TUNING.botBanked;
        max=Math.min(max,Math.max(24,-25*flight+Math.sqrt((25*flight)**2+vt*vt+2*25*available)));
      }
    }
    wanted=Math.min(wanted,Math.sqrt(max*max+2*25*Math.max(0,dist-6)));
    if(['HAMMER','LOG','CHOMP','DUCK'].includes(block.code)){
      const hit=(block.start+block.end)/2,remaining=hit-c.s;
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
export function recordSample(c:CarState):GhostSample{return {t:c.time,s:c.s,lateral:c.lateral,pos:{...c.pos},forward:{...c.forward},up:{...c.up},roll:c.roll};}
export function sampleGhost(g:Ghost,t:number):GhostSample{
  const s=g.samples;if(!s.length)throw new Error('Empty ghost recording');
  if(t<=s[0]!.t)return s[0]!;
  if(t>=s[s.length-1]!.t)return s[s.length-1]!;
  let lo=0,hi=s.length-1;while(hi-lo>1){const m=(hi+lo)>>>1;if(s[m]!.t<=t)lo=m;else hi=m;}
  const a=s[lo]!,b=s[hi]!,u=clamp((t-a.t)/Math.max(1e-8,b.t-a.t),0,1);
  return {t,s:a.s+(b.s-a.s)*u,lateral:a.lateral+(b.lateral-a.lateral)*u,pos:mix(a.pos,b.pos,u),forward:norm(mix(a.forward,b.forward,u)),up:norm(mix(a.up,b.up,u)),roll:a.roll+(b.roll-a.roll)*u};
}
const cache=new WeakMap<Track,{key:string;ghost:Ghost}>();
export function runBot(track:Track):Ghost{
  if(track.errors.length)throw new Error('Invalid track: '+track.errors.join('; '));
  const key=JSON.stringify(TUNING),cached=cache.get(track);if(cached?.key===key)return cached.ghost;
  const c=createCar(track),inputs:InputFrame[]=[],samples:GhostSample[]=[recordSample(c)],splits:number[]=[];
  const maxTicks=Math.ceil((30+Math.max(track.length/9,55))*120);let crashes=0;
  for(let i=0;i<maxTicks&&!c.finished;i++){
    const input=botInput(track,c);inputs.push(input);stepCar(track,c,input);
    for(const e of c.events)if(e.type==='checkpoint'&&e.value!==undefined)splits[e.value-1]=e.time;
    if(c.events.some(e=>e.type==='crash')&&++crashes>8)break;
    if(c.tick%12===0||c.finished)samples.push(recordSample(c));
  }
  if(!c.finished)throw new Error('Bot could not finish '+track.meta.id+' at '+c.s.toFixed(1)+' m / '+track.length.toFixed(1)+' ('+crashes+' crashes, '+c.dynamics.lastCrash+')');
  const ghost={time:c.time,inputs,samples,splits};cache.set(track,{key,ghost});return ghost;
}
export function medalsFor(track:Track):MedalTimes{const a=runBot(track).time;return {author:a,gold:a*1.06,silver:a*1.15,bronze:a*1.30};}
