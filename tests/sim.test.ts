import {describe,it,expect} from 'vitest';
import type {Track,TrackMeta,InputFrame} from '../src/core/contracts';
import {parseTrack,sampleTrack,dailyTrack} from '../src/track';
import {legacyCampaign as campaign} from './legacy-sprint-tracks';
import {FIXED_DT,TUNING,createCar,createCarAt,stepCar,botInput,runBot,medalsFor,sampleGhost,driftTier,hazardPose} from '../src/sim';
const straight=(layout='ST S100 FN'):Track=>parseTrack({id:'QA',name:'QA skidpan',world:'kitchen',description:'',layout});
const gas:InputFrame={steer:0,throttle:1,brake:0,pitch:0,roll:0};
const neutral={...gas,throttle:0};
const k1=parseTrack(campaign[0]!);
function playIndependent(t:Track,keep=false){
 const c=createCar(t),inputs:InputFrame[]=[],events:string[]=[];let crashes=0,peak=0,peakLat=0;
 while(!c.finished&&c.tick<14000){
   const i=botInput(t,c);if(keep)inputs.push(i);stepCar(t,c,i);peak=Math.max(peak,c.speed);peakLat=Math.max(peakLat,Math.abs(c.lateral));for(const e of c.events){events.push(e.type);if(e.type==='crash')crashes++;}
 }
 return {c,inputs,events,crashes,peak,peakLat};
}
describe('120 Hz simulation and feel gates',()=>{
 it('hits 50 m/s in 3–4 s with four loaded suspension rays and straight equilibrium',()=>{
   const t=straight(),c=createCar(t);
   while(c.speed<50&&c.tick<600)stepCar(t,c,gas);
   expect(c.time).toBeGreaterThanOrEqual(3);expect(c.time).toBeLessThanOrEqual(4);
   expect(c.dynamics.wheelCompression).toHaveLength(4);for(const x of c.dynamics.wheelCompression)expect(x).toBeCloseTo(TUNING.mass*TUNING.gravity/(4*TUNING.spring),4);
   expect(c.lateral).toBe(0);expect(Math.abs(c.dynamics.rideV)).toBeLessThan(.000001);
 });
 it('steers in the first tick and holds/charges/releases each drift tier on a wide test pad',()=>{
   const t=straight();t.width=900;
   for(const [hold,tier,bonus] of [[.72,1,6],[1.34,2,12],[2.12,3,20]]){
     const c=createCar(t);c.speed=35;
     const i={...gas,steer:.22,brake:.31};
     stepCar(t,c,i);expect(c.heading).toBeGreaterThan(0);
     for(let j=1;j<Math.ceil(hold/FIXED_DT);j++)stepCar(t,c,i);
     expect(c.crashed).toBe(false);expect(driftTier(c.drift)).toBe(tier);expect(c.lateral).toBeGreaterThan(.1);
     const at=c.speed;stepCar(t,c,{...neutral,steer:.16});expect(c.events.some(e=>e.type==='boost'&&e.value===bonus)).toBe(true);
     for(let j=0;j<55;j++)stepCar(t,c,neutral);
     expect(c.speed).toBeGreaterThan(at+bonus*.4);
   }
 });
 it('restart immediately clears every subsystem, including airborne/crashed and finish animations',()=>{
   const t=straight(),c=createCar(t);for(let j=0;j<220;j++)stepCar(t,c,gas);
   c.crashed=true;c.finished=true;c.airborne=true;c.dynamics.rollV=9;
   const start=performance.now();stepCar(t,c,{...neutral,restart:true});
   expect(performance.now()-start).toBeLessThan(300);expect(c).toEqual(createCar(t));
 });
 it('brakes to a stop with no backwards progress and does not invent yaw on a flat stopped car',()=>{
   const t=straight(),c=createCar(t);c.speed=12;for(let j=0;j<120;j++)stepCar(t,c,{...neutral,brake:1});
   const s=c.s;expect(c.speed).toBe(0);for(let j=0;j<30;j++)stepCar(t,c,{...neutral,steer:-1});expect(c.s).toBe(s);expect(c.heading).toBe(0);
 });
 it('does not auto-steer a flat turn; opposite input mirrors the steering response',()=>{
   const t=straight('ST S5 R S5 FN'),n=createCarAt(t,6);n.speed=65;
   for(let j=0;j<250&&!n.crashed;j++)stepCar(t,n,gas);
   expect(n.crashed||Math.abs(n.lateral)>5).toBe(true);
   const pad=straight(),left=createCar(pad),right=createCar(pad);left.speed=right.speed=38;
   for(let j=0;j<30;j++){stepCar(pad,left,{...gas,steer:-.8});stepCar(pad,right,{...gas,steer:.8});}
   expect(left.lateral).toBeCloseTo(-right.lateral,9);expect(left.s).toBeCloseTo(right.s,9);
 });
 it('keeps speed under boost ceiling and a jam reduces high speed',()=>{
   const t=straight('ST S3 BOOST S2 JAM S2 FN'),c=createCarAt(t,4);c.speed=86;
   let pad=false,jam=false;
   for(let j=0;j<1200&&!c.finished;j++){stepCar(t,c,gas);expect(c.speed).toBeLessThanOrEqual(100);pad||=c.events.some(e=>e.type==='boost');if(t.blocks[c.block]?.code==='JAM'&&c.speed<85)jam=true;}
   expect(pad&&jam).toBe(true);
 });
});
describe('air, hazards and timing',()=>{
 it('takes off ballistically, obeys air torque/brake and does not snap attitude to the landing surface',()=>{
   const t=straight('ST S5 SPRING S12 FN'),c=createCarAt(t,6);
   while(!c.airborne&&c.tick<300)stepCar(t,c,{...gas,roll:1});
   expect(c.airborne).toBe(true);expect(c.dynamics.airV).toBeGreaterThan(23);expect(c.dynamics.rollV).toBeGreaterThan(2);
   for(let j=0;j<12;j++)stepCar(t,c,{...gas,roll:1});const vy=c.dynamics.airV,angle=c.roll;
   stepCar(t,c,{...gas,brake:1,roll:1});
   expect(c.dynamics.rollV).toBe(0);expect(c.roll).toBe(angle);expect(vy-c.dynamics.airV).toBeCloseTo(TUNING.gravity*FIXED_DT,8);
 });
 it('permits a real full airborne rotation and reports a cosmetic trick without slowing the clock',()=>{
   const t=straight('ST S5 SPRING S12 FN'),c=createCarAt(t,6);let trick=false;
   for(let j=0;j<420&&!trick;j++){stepCar(t,c,{...gas,roll:1});trick=c.events.some(e=>e.type==='trick');}
   expect(trick).toBe(true);expect(c.time).toBe(c.tick*FIXED_DT);expect(Math.abs(c.roll)).toBeGreaterThanOrEqual(2*Math.PI);
 });
 it('rejects an unpowered short jump; grounded checkpoint restores a playable state',()=>{
   const t=straight('ST S6 CK S3 J2 S8 FN'),c=createCarAt(t,10);c.speed=22;
   let crashed=false;for(let j=0;j<1600&&!crashed;j++){stepCar(t,c,neutral);crashed=c.events.some(e=>e.type==='crash');}
   expect(crashed).toBe(true);const oldTime=c.time;stepCar(t,c,{...neutral,respawn:true});expect(c.s).toBe(t.checkpoints[0]);expect(c.time).toBeGreaterThan(oldTime);expect(c.crashed).toBe(false);
 });
 it('loses magnet contact below 27 m/s on an inverted loop but a fast car rotates through inversion',()=>{
   const t=straight('ST S6 LOOP S6 FN'),loop=t.blocks.find(b=>b.code==='LOOP')!;
   const slow=createCarAt(t,loop.index);slow.speed=19;let detached=false;
   for(let j=0;j<1600&&!slow.crashed;j++){stepCar(t,slow,neutral);detached||=slow.airborne;}
   expect(detached&&slow.crashed).toBe(true);
   const fast=createCarAt(t,loop.index);fast.speed=48;let inverted=false;for(let i=0;i<900&&!fast.finished;i++){stepCar(t,fast,gas);inverted||=fast.up.y<-.75;}
   expect(inverted).toBe(true);expect(fast.crashed).toBe(false);
 });
 it('resolves real hazard phase and impacts; a fast car breaks a wall, a slow one crashes',()=>{
   expect(hazardPose('CHOMP',0,1)).toEqual(hazardPose('CHOMP',0,1));expect(hazardPose('DUCK',0,4).lateral).not.toBe(hazardPose('DUCK',.7,4).lateral);
   const t=straight('ST S3 BRK S3 FN');for(const [speed,event] of [[25,'brick'],[12,'crash']] as const){
     const c=createCarAt(t,4);c.speed=speed;let hit=false;for(let j=0;j<160&&!hit;j++){stepCar(t,c,neutral);hit=c.events.some(e=>e.type===event);}
     expect(hit).toBe(true);
   }
 });
 it('cannon has an actual airborne interval over the seven-tile void and lands on the net',()=>{
   const t=parseTrack(campaign.find(m=>m.id==='A2')!),r=playIndependent(t);
   expect(r.events).toContain('cannon');const g=runBot(t);
   const gap=t.blocks.find(b=>b.code==='CAN')!;
   const flight=g.samples.filter(x=>x.s>gap.start+25&&x.s<gap.end-22);
   expect(flight.length).toBeGreaterThan(5);expect(Math.max(...flight.map(x=>x.pos.y-sampleTrack(t,x.s).pos.y))).toBeGreaterThan(6);
 });
 it('crashes on a roof landing and snaps back after the 0.4 s debris interval',()=>{
   const t=straight('ST S5 SPRING S12 FN'),c=createCarAt(t,6);let lock=false,detected=false;
   for(let j=0;j<500&&!detected;j++){if(c.roll>2.8)lock=true;stepCar(t,c,{...gas,roll:lock?0:1,brake:lock?1:0});detected=c.events.some(e=>e.type==='crash'&&e.detail==='hard landing');}
   expect(lock&&detected).toBe(true);expect(c.crashed).toBe(true);
   const tick=c.tick;while(c.crashed&&c.tick-tick<75)stepCar(t,c,neutral);expect(c.crashed).toBe(false);
   expect((c.tick-tick)*FIXED_DT).toBeCloseTo(.4,7);expect(c.events.some(e=>e.type==='respawn')).toBe(true);
 });
 it('physical obstacle contacts only fire when phase and lateral position overlap',()=>{
   for(const code of ['LOG','HAMMER','CHOMP','DUCK'] as const){
     const t=straight('ST S4 '+code+' S3 FN'),b=t.blocks[5]!;
     for(const hit of [true,false]){
       const c=createCarAt(t,5);c.s=(b.start+b.end)/2-.125;c.speed=42;
       let ticks=1;while(!hazardPose(code,ticks/120,5,16).active||Math.abs(hazardPose(code,ticks/120,5,16).lateral)>3)ticks++;
       c.tick=ticks-1;const h=hazardPose(code,ticks/120,5,16);
       c.lateral=hit?h.lateral:(h.lateral>=0?-5.9:5.9);
       stepCar(t,c,gas);expect(c.events.some(e=>e.type==='hazard'&&e.detail===code),code).toBe(hit);
     }
   }
 });
 it('fan side force and slippery soap produce different physical trajectories from a straight',()=>{
   const test=(code:string,steer:number)=>{const t=straight('ST S4 '+code+' S3 FN'),c=createCarAt(t,5);c.speed=33;c.sideSpeed=5;for(let j=0;j<35;j++)stepCar(t,c,{...gas,steer});return c;};
   expect(Math.abs(test('FAN',0).lateral-test('S',0).lateral)).toBeGreaterThan(.02);
   expect(Math.abs(test('SOAP',0).lateral)).toBeGreaterThan(Math.abs(test('S',0).lateral)*2);
 });
 it('finish time is the crossing within a tick and frozen after the line',()=>{
   const c=createCar(k1),g=runBot(k1);for(const input of g.inputs)stepCar(k1,c,input);
   expect(c.finished).toBe(true);expect(c.time).toBeLessThanOrEqual(c.tick*FIXED_DT);expect(c.time).toBeGreaterThan((c.tick-1)*FIXED_DT);
   const before=c.time;stepCar(k1,c,gas);expect(c.time).toBe(before);
 });
});
describe('spec gates: campaign, bot and replays',()=>{
 it('finishes all twelve courses, visits every checkpoint, and has zero crashes',()=>{
   for(const meta of campaign){const t=parseTrack(meta),r=playIndependent(t);expect(t.errors,meta.id).toEqual([]);expect(r.c.finished,meta.id).toBe(true);expect(r.crashes,meta.id).toBe(0);expect(r.c.checkpoint,meta.id).toBe(t.checkpoints.length);expect(r.events.at(-1)).toBe('finish');}
 });
 it('K1 independent control bot returns the exact same time ten times',()=>{
   const first=playIndependent(k1).c.time;for(let i=0;i<9;i++)expect(playIndependent(k1).c.time).toBe(first);
 });
 it('replays a single recorded input log 100 times, checking exact time, pose, tick, block and speed',()=>{
   const g=runBot(k1),clean=createCar(k1);for(const i of g.inputs)stepCar(k1,clean,i);
   for(let n=0;n<100;n++){const c=createCar(k1);for(const i of g.inputs)stepCar(k1,c,i);expect(c.time).toBe(g.time);expect(c).toEqual(clean);}
 },20000);
 it('records input every tick, 10 Hz world-space ghost samples, exact finish and medal multipliers',()=>{
   const g=runBot(k1),m=medalsFor(k1);
   expect(g.inputs.length).toBe(Math.ceil(g.time/FIXED_DT));expect(g.samples[1]!.t-g.samples[0]!.t).toBeCloseTo(.1,10);
   const a=sampleGhost(g,.15);expect(a.t).toBe(.15);expect(a.s).toBeGreaterThan(g.samples[1]!.s);expect(a.s).toBeLessThan(g.samples[2]!.s);
   expect(m).toEqual({author:g.time,gold:g.time*1.06,silver:g.time*1.15,bronze:g.time*1.30});
 });
 it('records exact 120-Hz checkpoint event times with author ghost',()=>{
   const ghost=runBot(k1),car=createCar(k1),times:number[]=[];
   for(const input of ghost.inputs){
     stepCar(k1,car,input);
     for(const e of car.events)if(e.type==='checkpoint')times[e.value!-1]=e.time;
   }
   expect(ghost.splits).toEqual(times);expect(ghost.splits).toHaveLength(k1.checkpoints.length);
 });
 it('finishes K1 using only digital 10-Hz key decisions, no analogue inputs or state changes',()=>{
   const c=createCar(k1),held={...neutral};let es=0,eg=0,eb=0,hits=0;
   while(!c.finished&&c.tick<10000){
     if(c.tick%12===0){const u=botInput(k1,c);es+=u.steer;eg+=u.throttle;eb+=u.brake;
       held.steer=Math.abs(es)>=.5?Math.sign(es):0;held.throttle=eg>=.5?1:0;held.brake=eb>=.5?1:0;
       es-=held.steer;eg-=held.throttle;eb-=held.brake;}
     stepCar(k1,c,held);if(c.events.some(e=>e.type==='crash'))hits++;
   }
   expect(c.finished).toBe(true);expect(c.checkpoint).toBe(2);expect(hits).toBe(0);expect(c.time).toBeLessThan(23);
 });
 it('daily fixtures must be valid and actually completed by the same bot',()=>{
   for(const date of ['2026-12-23','2026-12-24','2026-12-31','2027-01-01','2027-02-14']){const t=parseTrack(dailyTrack(date));expect(t.errors,date).toEqual([]);expect(runBot(t).time,date).toBeGreaterThan(0);}
 });
});
