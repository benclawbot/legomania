import {describe,it,expect} from 'vitest';
import {campaign,parseTrack,sampleTrack} from '../src/track';
import {driveDigital} from './handling-driver';
import {FIXED_DT,createCar,createCarAt,createGridCar,botInput,stepCar,runBot,sampleGhost,raceLaps,raceLength,medalsFor,recordSample} from '../src/sim';
import type {InputFrame} from '../src/core/contracts';

const gas:InputFrame={steer:0,throttle:1,brake:0,pitch:0,roll:0};
const circuit=()=>parseTrack({id:'circuit-test',name:'Physics loop',world:'kitchen',description:'',layout:'ST S4 CK S2 R S8 R S9 R S8 R FN',circuit:true});
const distance=(a:{x:number;y:number;z:number},b:{x:number;y:number;z:number})=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
describe('closed circuit simulation',()=>{
 it('recognizes a valid circuit, exposes a 1/3/5-lap clock without changing old sprint APIs',()=>{
  const t=circuit(),s=parseTrack({...t.meta,circuit:false,layout:'ST S10 FN'});
  expect(t.errors).toEqual([]);expect(t.closed).toBe(true);
  expect(raceLaps(t)).toBe(3);expect(raceLength(t)).toBe(t.length*3);
  expect(createCar(t)).toMatchObject({lap:1,laps:3,totalDistance:0,completedLaps:0,lapTimes:[]});
  expect(createCar(t,5).laps).toBe(5);expect(createCar(s,5).laps).toBeUndefined();
  expect(raceLength(s,5)).toBe(s.length);expect(createCarAt(t,2).laps).toBe(1);
  expect(createGridCar(t,3,2.5,5)).toMatchObject({s:3,totalDistance:3,lateral:2.5,laps:5});
 });
 it('crosses the seam with contiguous poses, velocity and a continuous race distance; times and ordered gates accumulate',()=>{
  const t=circuit(),c=createCar(t),laps:number[]=[],clock:number[]=[];
  let crossings=0;
  while(!c.finished&&c.tick<18000){
    const s=c.s,p={...c.pos},v=c.speed,tick=c.tick;
    stepCar(t,c,botInput(t,c));
    expect(c.crashed).toBe(false);
    if(c.s<s){
      crossings++;
      expect(distance(p,c.pos)).toBeLessThan(1.4);
      expect(Math.abs(v-c.speed)).toBeLessThan(.3);
      expect(c.tick).toBe(tick+1);
      expect(c.s).toBeLessThan(1);
      expect(c.totalDistance).toBeCloseTo(c.completedLaps!*t.length+c.s,8);
    }
    for(const e of c.events){if(e.type==='lap')laps.push(e.value!);if(e.type==='checkpoint')clock.push(e.time);}
  }
  expect(c.finished).toBe(true);expect(crossings).toBe(2);expect(c.completedLaps).toBe(3);expect(laps).toEqual([1,2,3]);
  expect(c.lap).toBe(3);expect(c.s).toBe(t.length);expect(c.totalDistance).toBe(t.length*3);
  expect(c.lapTimes).toHaveLength(3);expect(c.lapTimes!.reduce((a,b)=>a+b,0)).toBeCloseTo(c.time,9);
  expect(c.checkpoint).toBe(t.checkpoints.length*3);expect(clock).toHaveLength(t.checkpoints.length*3);
  expect(clock.every((v,i)=>i===0||v>clock[i-1]!)).toBe(true);
  expect(c.time).toBeLessThanOrEqual(c.tick*FIXED_DT);expect(c.time).toBeGreaterThan((c.tick-1)*FIXED_DT);
 });
 it('no missing/outside-ribbon checkpoint or seam can produce a valid lap; reset stays on last verified gate',()=>{
  const t=circuit(),missing=createCar(t);
  missing.s=t.length-.05;missing.speed=35;
  stepCar(t,missing,gas);expect(missing.crashed).toBe(true);expect(missing.completedLaps).toBe(0);expect(missing.finished).toBe(false);
  stepCar(t,missing,{...gas,respawn:true});expect(missing.s).toBe(0);
  const cp=createCar(t);cp.s=t.checkpoints[0]!-.04;cp.speed=35;cp.lateral=t.width*.5+.55;
  stepCar(t,cp,gas);expect(cp.crashed).toBe(true);expect(cp.events.some(e=>e.detail==='missed checkpoint')).toBe(true);
  const outside=createCarAt(t,t.blocks.length-1,1);
  outside.s=t.length-.05;outside.lateral=t.width*.5+.75;outside.speed=35;
  stepCar(t,outside,gas);expect(outside.crashed).toBe(true);expect(outside.events.some(e=>e.detail==='missed lap gate')).toBe(true);
  expect(outside.finished).toBe(false);
 });
 it('respawn after an intermediate seam preserves completed lap times and all verified checkpoint ordinals',()=>{
  const t=circuit(),c=createCar(t,5);
  while(c.completedLaps===0&&c.tick<9000)stepCar(t,c,botInput(t,c));
  expect(c.completedLaps).toBe(1);expect(c.lap).toBe(2);const duration=c.lapTimes![0],crossed=c.checkpoint;
  const time=c.time;stepCar(t,c,{...gas,respawn:true});
  expect(c.lapTimes).toEqual([duration]);expect(c.s).toBe(0);expect(c.totalDistance).toBe(t.length);expect(c.time).toBeGreaterThan(time);
  expect(c.checkpoint).toBe(crossed);expect(c.lap).toBe(2);expect(c.completedLaps).toBe(1);
  while(c.checkpoint===crossed&&c.tick<15000)stepCar(t,c,botInput(t,c));
  expect(c.checkpoint).toBe(crossed+1);
  stepCar(t,c,{...gas,respawn:true});expect(c.s).toBe(t.checkpoints[0]);expect(c.totalDistance).toBe(t.length+t.checkpoints[0]!);
  expect(c.lapTimes).toEqual([duration]);stepCar(t,c,{...gas,restart:true});expect(c).toEqual(createCar(t,5));
 });
 it('isolates cached ghost versions by lap count and interpolates spatial/pacing data cleanly across a seam',()=>{
  const t=circuit(),one=runBot(t,1),g=runBot(t),five=runBot(t,5);
  expect(one.lapTimes).toHaveLength(1);expect(g.lapTimes).toHaveLength(3);expect(five.lapTimes).toHaveLength(5);
  expect(medalsFor(t,1).author).toBe(one.time);expect(runBot(t)).toBe(g);expect(runBot(t,5)).toBe(five);
  expect(g.splits).toHaveLength(t.checkpoints.length*3);
  const idx=g.samples.findIndex((a,i)=>i>0&&a.s<g.samples[i-1]!.s);
  expect(idx).toBeGreaterThan(0);
  const a=g.samples[idx-1]!,b=g.samples[idx]!,t0=(a.t+b.t)/2,m=sampleGhost(g,t0);
  expect(m.totalDistance).toBeCloseTo((a.totalDistance!+b.totalDistance!)/2,7);
  expect(m.s).toBeLessThanOrEqual(t.length);expect(Math.min(m.s,t.length-m.s)).toBeLessThan(8);
  expect(distance(a.pos,m.pos)).toBeLessThan(5);
  const c=createCar(t);for(const f of JSON.parse(JSON.stringify(g.inputs)))stepCar(t,c,f);
  expect(recordSample(c)).toEqual(g.samples.at(-1));expect(c.time).toBe(g.time);expect(c.lapTimes).toEqual(g.lapTimes);
 });
 it('certifies every authored campaign circuit for three actual laps; all checkpoint ordinals and lap times are present',()=>{
  for(const m of campaign){
   const t=parseTrack(m);expect(t.closed,m.id).toBe(true);expect(t.errors,m.id).toEqual([]);
   const g=runBot(t),c=createCar(t);let crashes=0;
   const inverted=new Set<number>(),wallSide=new Set<number>(),flight=new Set<number>(),landed=new Set<number>();let maxStep=0;
   for(const input of g.inputs){
    const prev={...c.pos};stepCar(t,c,input);
    maxStep=Math.max(maxStep,distance(prev,c.pos));
    crashes+=c.events.filter(e=>e.type==='crash').length;
    const code=t.blocks[c.block]!.code;
    if(!c.airborne&&(code==='LOOP'||code==='CORK')&&c.up.y<-.8)inverted.add(c.block);
    if(!c.airborne&&code==='WALL'&&Math.abs(c.up.y)<.2)wallSide.add(c.block);
    if(c.airborne&&['J1','J2','J3','CAN'].includes(code)&&c.dynamics.airY>sampleTrack(t,c.s).pos.y+1)flight.add(c.block);
    if(c.events.some(e=>e.type==='landing'))landed.add(c.block);
   }
   for(const b of t.blocks){
    if(b.code==='LOOP'||b.code==='CORK')expect(inverted.has(b.index),m.id+':'+b.index).toBe(true);
    if(b.code==='WALL')expect(wallSide.has(b.index),m.id+':'+b.index).toBe(true);
    if(['J1','J2','J3','CAN'].includes(b.code))expect(flight.has(b.index),m.id+':'+b.index).toBe(true);
   }
   expect(landed.size,m.id).toBeGreaterThan(0);expect(maxStep,m.id).toBeLessThan(2);
   expect(c.finished,m.id).toBe(true);expect(c.completedLaps,m.id).toBe(3);expect(c.checkpoint,m.id).toBe(t.checkpoints.length*3);
   expect(c.lapTimes,m.id).toHaveLength(3);expect(c.lapTimes!.every(n=>n<=130&&n>=110),m.id).toBe(true);
   expect(c.time,m.id).toBe(g.time);expect(crashes,m.id).toBe(0);
  }
 },30000);
 it('a reaction-limited held-gas beginner completes three laps on all routes with the default assist',()=>{
  for(const m of campaign){
    const result=driveDigital(parseTrack(m),true,24,9,.52,500);
    expect(result.finished,m.id).toBe(true);expect(result.crashes,m.id).toBe(0);
  }
 },30000);
});
