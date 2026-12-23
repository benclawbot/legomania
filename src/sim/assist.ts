/**
 * Optional human driving aids. These functions provide finite pedals/steering
 * forces, never a pose, route follower, invisible wall or protection from a gap.
 * Inputs are evaluated only on the 120 Hz physics clock.
 */
import type {TrackBlock,Track} from '../core/contracts';

const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
/** Radius-aware pace preserves the original 32 m turn calibration. Larger
 * circuit curves carry more speed according to the square root of radius. */
export function curvePace(track:Track,block:TrackBlock,flat:number,bank:number){
  const code=block.code;
  if(code!=='L'&&code!=='R'&&code!=='BL'&&code!=='BR')return Infinity;
  const limit=code==='L'||code==='R'?flat:bank;
  const scale=track.closed?Math.sqrt(Math.max(1,(block.end-block.start)/(Math.PI*16))):1;
  return limit*scale;
}
/** Brake early for authored bends with a finite deceleration envelope. Never
 * reduce top speed on an open straight or brake across a jump run-up. */
export function bendPace(track:Track,blockIndex:number,s:number,speed:number,flat:number,bank:number){
  const here=track.blocks[blockIndex];
  if(!here)return Infinity;
  let target=Infinity;
  const decel=18, distance=Math.min(210,Math.max(28,(speed*speed-flat*flat)/(2*decel)+28));
  const n=track.blocks.length;
  for(let j=blockIndex;j<(track.closed?blockIndex+n:n);j++){
    const b=track.blocks[j%n]!,offset=j>=n?track.length:0,ahead=Math.max(0,b.start+offset-s);
    if(ahead>distance)break;
    let corner=curvePace(track,b,flat,bank);
    if(b.code==='SPRING'){
      for(let i=j+1;i<Math.min(track.closed?j+n:n,j+12);i++){
        const next=track.blocks[i%n]!,bend=curvePace(track,next,flat,bank);
        if(!Number.isFinite(bend))continue;
        // The launch is ballistic; conserve the braking distance needed AFTER landing.
        const avail=Math.max(0,next.start+Math.floor(i/n)*track.length-offset-(b.start+b.end)*.5-5),flight=1.6;
        corner=Math.min(corner,Math.max(25,-decel*flight+Math.sqrt((decel*flight)**2+bend*bend+2*decel*avail)));
        break;
      }
    }
    // Gaps, magnet rides and cannon flights own their speed. Do not brake for a
    // corner on the far side until the stunt is clear (a spring is handled above).
    if(b.code==='J1'||b.code==='J2'||b.code==='J3'||b.code==='CAN'||b.code==='LOOP'||b.code==='CORK'||b.code==='WALL')break;
    if(corner!==Infinity)target=Math.min(target,Math.sqrt(corner*corner+2*decel*Math.max(0,ahead-5)));
  }
  return target;
}
/** Progressive first press; faster release/countersteer. Digital keys and touch
 * buttons can make small corrections without sacrificing full sustained lock. */
export function easeWheel(last:number,demand:number,dt:number){
  const release=last*demand<0||Math.abs(demand)<Math.abs(last);
  return last+(demand-last)*(-Math.expm1(-(release?18:6.5)*dt));
}
export function assistedYaw(wheel:number,speed:number,authority:number,curvatureYaw:number,lateral:number,sideSpeed:number,width:number,drifting:boolean,slippery:boolean){
  const high=clamp((speed-12)/36,0,1);
  // The direct input controls yaw. Small taps bend the actual path; holding the
  // key still reaches full lock. Banked curves need less extra corner authority.
  const effective=wheel*(.72+.28*wheel*wheel);
  const turnIn=Math.max(0,Math.sign(curvatureYaw)*effective);
  const turnHelp=turnIn*Math.min(1.5,Math.abs(curvatureYaw))*.47*Math.sign(curvatureYaw);
  const look=lateral+sideSpeed*.22;
  const half=Math.max(1,width*.5);
  const near=clamp((Math.abs(look)/half-.48)/.47,0,1);
  const cushion=near*near*(3-2*near);
  // Push back only near the shoulder, never target centre or erase momentum.
  const participation=clamp(Math.abs(effective)*1.5,0,1);
  const edge=-Math.sign(look)*cushion*authority*(.28+.64*participation);
  const road=slippery?.28:1;
  const yaw=authority*effective+(turnHelp+edge)*road*(drifting?.58:1);
  // Damping relative to the road frame is useful for a tap on a straight,
  // but would secretly steer an untouched car through a turn. Fade that
  // alignment in bends unless the driver actually turns into them.
  const bend=clamp(Math.abs(curvatureYaw)*.85,0,1);
  const damping=(drifting?1.05:2.4+2.1*high)*(1-.94*bend*(1-turnIn))*(slippery?.43:1);
  return {yaw,damping};
}
