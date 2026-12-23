/** Slow digital driver used to compare two handling profiles, NOT the author AI.
 * Looks only at the rendered road ahead, not a target trajectory or the physics
 * bot's controls. Holds full gas (like touch auto-throttle), turns only left,
 * right or not at all. Reaction cadence and a small delay are explicit. */
import type {InputFrame,Track} from '../src/core/contracts';
import {createCar,stepCar,type SimCar} from '../src/sim';
import {sampleTrack} from '../src/track';

const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
export function visualKey(track:Track,c:SimCar,lookSeconds=.52):number{
  if(c.airborne)return 0;
  const q=sampleTrack(track,c.s);
  if(q.magnet)return 0;
  let ahead=clamp(7+c.speed*lookSeconds,13,44);
  // When the road rolls into a tunnel/inverts, follow the runway, not the
  // tunnel's far exit (it can be directly behind the current view).
  for(let k=q.block+1;k<track.blocks.length;k++){
    const b=track.blocks[k]!;if(b.start-c.s>ahead)break;
    if(b.code==='LOOP'||b.code==='CORK'||b.code==='WALL'){ahead=Math.max(2,b.start-c.s);break;}
  }
  const far=sampleTrack(track,c.s+ahead).pos;
  const x=far.x-c.pos.x,y=far.y-c.pos.y,z=far.z-c.pos.z;
  const side=x*c.right.x+y*c.right.y+z*c.right.z;
  const front=x*c.forward.x+y*c.forward.y+z*c.forward.z;
  const yaw=Math.atan2(side,Math.max(3,front));
  return Math.abs(yaw)>.08?Math.sign(yaw):0;
}
export function driveDigital(track:Track,assist:boolean,cadence=24,delay=9,look=.52,maxSeconds=75){
  const c=createCar(track),frame:InputFrame={steer:0,throttle:1,brake:0,pitch:0,roll:0,...assist?{assist:true}:{}};
  let planned=0,crashes=0,edgeTicks=0,peakOffset=0,throttledBrake=0,landings=0;
  const reasons:Record<string,number>={};
  while(!c.finished&&c.tick<maxSeconds*120){
    if(c.tick%cadence===0)planned=visualKey(track,c,look);
    if(c.tick%cadence===delay)frame.steer=planned;
    stepCar(track,c,frame);
    if(!c.crashed&&!c.airborne){
      if(Math.abs(c.lateral)>track.width*.40)edgeTicks++;
      peakOffset=Math.max(peakOffset,Math.abs(c.lateral));
    }
    throttledBrake=Math.max(throttledBrake,c.dynamics.assistBraking);
    for(const e of c.events){
      if(e.type==='crash'){crashes++;const key=e.detail??'';reasons[key]=(reasons[key]??0)+1;}
      if(e.type==='landing')landings++;
    }
  }
  return{finished:c.finished,last:c.block,s:c.s,crashes,peakOffset,edgeSeconds:edgeTicks/120,time:c.time,reasons,landings,throttledBrake};
}
