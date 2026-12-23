import {describe,expect,it} from 'vitest';
import type {InputFrame} from '../src/core/contracts';
import {parseTrack} from '../src/track';
import {legacyCampaign as campaign} from './legacy-sprint-tracks';
import {createCar,createCarAt,stepCar,runBot,medalsFor,driftTier,FIXED_DT} from '../src/sim';
import {driveDigital,visualKey} from './handling-driver';

const fixture=(layout:string)=>parseTrack({id:'feel',name:'Road test',world:'kitchen',layout,description:''});
const flat=fixture('ST S100 FN'), bend=fixture('ST S10 R S10 FN'), k1=parseTrack(campaign[0]!);
const held:InputFrame={steer:0,throttle:1,brake:0,roll:0,pitch:0};
const authorTimes=[15.53473302523731,15.255161005867267,17.50657920875359,15.04267453220777,14.660279725704592,15.912468476184262,12.069791211543075,17.817619076912813,18.693197074462542,13.001306892667353,16.400397162113816,19.859651651005564];

describe('V3 human driving assist',()=>{
  it('defaults only at the input boundary; old author times and medal targets remain valid',()=>{
    campaign.forEach((m,i)=>{const track=parseTrack(m);const ghost=runBot(track);expect(ghost.time).toBeCloseTo(authorTimes[i]!,8);expect(ghost.inputs.length).toBe(Math.ceil(authorTimes[i]!/FIXED_DT));expect(medalsFor(track).gold).toBeCloseTo(authorTimes[i]!*1.06,8);});
  });
  it('a 75 ms tap makes a controllable correction without moving the car sideways after release',()=>{
    const trial=(assist:boolean)=>{const c=createCar(flat);c.speed=55;for(let j=0;j<78;j++)stepCar(flat,c,{...held,steer:j<9?1:0,assist});return c;};
    const classic=trial(false),easy=trial(true);
    expect(easy.lateral).toBeGreaterThan(.3);expect(easy.lateral).toBeLessThan(classic.lateral*.25);
    expect(Math.abs(easy.sideSpeed)).toBeLessThan(.3);expect(easy.speed).toBe(classic.speed);
    const left=createCar(flat);left.speed=55;for(let j=0;j<78;j++)stepCar(flat,left,{...held,steer:j<9?-1:0,assist:true});
    expect(left.lateral).toBeCloseTo(-easy.lateral,9);
  });
  it('makes progress under real finite forces; soft shoulder leaves a real choice of line',()=>{
    const max:number[]=[];
    for(const assist of [false,true]){
      const c=createCar(flat);c.speed=48;c.lateral=4.6;c.sideSpeed=8;c.heading=.19;let outer=c.lateral;
      for(let j=0;j<110;j++){
        const prev=c.lateral,sp=c.speed;stepCar(flat,c,{...held,assist,steer:j<24?0:-.5});
        expect(Math.abs(c.lateral-prev)).toBeLessThan(.20);expect(Math.abs(c.speed-sp)).toBeLessThan(.18);
        expect(c.crashed).toBe(false);outer=Math.max(outer,c.lateral);
      }max.push(outer);
    }
    expect(max[0]).toBeGreaterThan(7.5);expect(max[1]).toBeLessThan(6.1);
    const c=createCar(flat);c.lateral=2.8;c.speed=45;
    for(let j=0;j<90;j++)stepCar(flat,c,{...held,assist:true});
    expect(c.lateral).toBe(2.8); // no automatic centreline snap
  });
  it('does not shave speed out of an open straight; tight bends slow progressively even at full gas',()=>{
    const a=createCar(flat),b=createCar(flat);
    for(let j=0;j<1100;j++){stepCar(flat,a,held);stepCar(flat,b,{...held,assist:true});}
    expect(b.speed).toBe(a.speed);expect(b.s).toBe(a.s);
    const c=createCar(bend);let before=false,atEntry=0,curved=false;
    for(let j=0;j<900&&!curved;j++){
      const prev=c.speed;stepCar(bend,c,{...held,assist:true});
      expect(Math.abs(c.speed-prev)).toBeLessThan(.28);
      if(c.dynamics.assistBraking>1&&bend.blocks[c.block]?.code!=='R')before=true;
      if(bend.blocks[c.block]?.code==='R'){atEntry=c.speed;curved=true;}
    }
    expect(before).toBe(true);expect(curved).toBe(true);expect(atEntry).toBeGreaterThan(32);expect(atEntry).toBeLessThan(37);
  });
  it('is not an autopilot: holding gas alone can miss a turn and cannot land on nonexistent road',()=>{
    const c=createCar(bend);let crash=false,phantom=false;
    for(let j=0;j<1600&&!crash;j++){
      stepCar(bend,c,{...held,assist:true});
      crash=c.events.some(e=>e.type==='crash');phantom||=Math.abs(c.lateral)>bend.width/2+1&&c.events.some(e=>e.type==='landing');
    }
    expect(crash).toBe(true);expect(c.finished).toBe(false);expect(phantom).toBe(false);
  });
  it('a firm brake works even with gas held; a brake tap in a turn does not accidentally earn drift',()=>{
    const c=createCar(flat),old=createCar(flat);c.speed=old.speed=40;
    let t=0;while(c.speed>.001&&t++<600)stepCar(flat,c,{...held,assist:true,brake:1});
    for(let i=0;i<t;i++)stepCar(flat,old,{...held,brake:1});
    expect(t).toBeLessThan(175);expect(c.s).toBeLessThan(28);expect(old.speed).toBeGreaterThan(8);
    const driftPad=fixture('ST S100 FN');driftPad.width=500;
    const driver=createCar(driftPad);driver.speed=45;
    for(let i=0;i<12;i++)stepCar(driftPad,driver,{...held,steer:.6,brake:.34,assist:true});
    expect(driver.drift).toBe(0);
    for(let i=0;i<85;i++)stepCar(driftPad,driver,{...held,steer:.6,brake:.34,assist:true});
    expect(driftTier(driver.drift)).toBe(1);stepCar(driftPad,driver,{...held,assist:true});
    expect(driver.events.some(e=>e.type==='boost'&&e.detail==='drift'&&e.value===6)).toBe(true);
    const light=createCar(driftPad);light.speed=45;for(let i=0;i<90;i++)stepCar(driftPad,light,{...held,steer:.22,brake:.34,assist:true});
    expect(light.drift).toBe(0);
  });
  it('jump takeoff, flight, landing and velocity remain physical; no changes to a straight J2 run',()=>{
    const track=fixture('ST S12 J2 S12 FN'),a=createCarAt(track,13),b=createCarAt(track,13);
    const events:string[]=[];for(let i=0;i<350;i++){
      stepCar(track,a,held);stepCar(track,b,{...held,assist:true});events.push(...b.events.map(e=>e.type));
      expect(b.pos).toEqual(a.pos);expect(b.speed).toBe(a.speed);expect(b.airborne).toBe(a.airborne);
    }expect(events).toEqual(expect.arrayContaining(['jump','landing']));
  });
  it('5-Hz digital vision driver plus 75 ms response delay: 12 full-throttle clean assisted finishes vs 9 classic finishes and 61 crashes',()=>{
    const legacy=campaign.map(m=>driveDigital(parseTrack(m),false,24,9,.52,65));
    const aided=campaign.map(m=>driveDigital(parseTrack(m),true,24,9,.52,65));
    expect(legacy.filter(r=>r.finished)).toHaveLength(9);expect(legacy.reduce((n,r)=>n+r.crashes,0)).toBe(61);
    expect(aided.filter(r=>r.finished&&r.crashes===0)).toHaveLength(12);
    expect(aided[0]!.time).toBeCloseTo(16.15,1);expect(aided[0]!.landings).toBeGreaterThan(0);
    // Safe novice driving is no longer a free author medal on every course.
    expect(aided.filter((r,i)=>r.time<authorTimes[i]!).length).toBeLessThan(5);
  });
  it('works across 4-Hz and 3.33-Hz digital decisions with distinct reaction lag, not one scripted racing line',()=>{
    for(const [cadence,delay,preview,budget] of [[30,12,.49,1],[36,14,.46,0]]){
      let crashes=0;
      for(const m of campaign){const r=driveDigital(parseTrack(m),true,cadence,delay,preview,65);expect(r.finished,m.id).toBe(true);crashes+=r.crashes;}
      // A2's narrow post-cannon approach may need one retry at the 4-Hz cadence.
      // Across the same profiles Classic needed 57 and 155 restarts respectively.
      expect(crashes).toBeLessThanOrEqual(budget);
    }
  });
  it('record/replay of an actually assisted run through stepCar remains deterministic',()=>{
    const c=createCar(k1),inputs:InputFrame[]=[];let steer=0;
    while(!c.finished&&inputs.length<5000){if(c.tick%24===0)steer=visualKey(k1,c);const f={...held,steer,assist:true};inputs.push(f);stepCar(k1,c,f);}
    expect(c.finished).toBe(true);const copy:InputFrame[]=JSON.parse(JSON.stringify(inputs));
    for(let n=0;n<3;n++){const r=createCar(k1);for(const f of copy)stepCar(k1,r,f);expect(r).toEqual(c);}
    expect(c.time).toBeLessThanOrEqual(c.tick*FIXED_DT);
  });
});
