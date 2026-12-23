import {describe,it,expect} from 'vitest';
import {campaign,parseTrack} from '../src/track';
import {botInput,createGridCar,stepCar,raceLength} from '../src/sim';
import {RivalRace,type RivalLevel} from '../src/game/rivals';
import {defaultRivalOptions} from '../src/game/rival-view';
import {freshProgress,migrateProgress,distanceOf} from '../src/game/progress';

describe('race grid',()=>{
  const t=parseTrack(campaign[0]);
  it('uses separate, stationary slots inside the actual start tile, no overlap',()=>{
    for(const count of [3,5] as const){
      const f=new RivalRace(t,'easy',count),cars=[f.playerStart,...f.rivals.map(x=>x.car)];
      expect(new Set(f.renderCars(1).map(d=>d.color)).size).toBe(count);
      for(const [i,a] of cars.entries()){
        expect([a.tick,a.time,a.speed,a.block]).toEqual([0,0,0,0]);
        expect(a.s).toBeLessThan(16);expect(Math.abs(a.lateral)+1.1).toBeLessThan(t.width/2);
        for(const b of cars.slice(i+1))expect(Math.abs(a.s-b.s)>4||Math.abs(a.lateral-b.lateral)>2.2).toBe(true);
      }
      expect(f.standings(f.playerStart).map(r=>r.rank)).toEqual(cars.map((_,i)=>i+1));
    }
    expect(defaultRivalOptions()).toEqual({trackId:'K1',level:'easy',count:3,laps:3});
  });
  it('runs repeatable, replayable physical inputs (same first tick, not recorded splines)',()=>{
    const f=new RivalRace(t,'sport',3),copy=new RivalRace(t,'sport',3);
    const racer=f.rivals[1],independent=createGridCar(t,racer.car.s,racer.car.lateral);
    for(let i=0;i<850;i++){f.step(f.playerStart);copy.step(copy.playerStart);stepCar(t,independent,{...racer.input});}
    expect(independent.pos).toEqual(racer.car.pos);expect(independent.speed).toBe(racer.car.speed);
    expect(f.standings(f.playerStart)).toEqual(copy.standings(copy.playerStart));
    expect(f.rivals.every(r=>r.car.tick===850&&!r.input.assist)).toBe(true);
    expect(Math.abs(f.rivals[0].car.lateral-f.rivals[1].car.lateral)+Math.abs(distanceOf(f.rivals[0].car)-distanceOf(f.rivals[1].car))).toBeGreaterThan(.1);
  });
  it('orders by finish crossing time then live distance, with deterministic equal-time ties and explicit DNF',()=>{
    const f=new RivalRace(t,'easy',3),p=f.playerStart;
    p.s=t.length;p.time=14.0016;p.finished=true;
    Object.assign(f.rivals[0].car,{s:t.length,time:14.0014,finished:true});
    Object.assign(f.rivals[1].car,{s:t.length,time:p.time,finished:true});
    f.rivals[2].car.s=t.length-.15;
    expect(f.standings(p).map(r=>r.id)).toEqual([1,0,2,3]);
    expect(f.standings(p)[3].time).toBeNull();
    f.tick=f.maxTicks-1;f.step(p);
    expect(f.settled).toBe(true);expect(f.standings(p)[3]).toMatchObject({dnf:true,time:null});
  });
  it('shares checkpoint recovery rules, not an instant teleport forward',()=>{
    const f=new RivalRace(t,'easy',3),r=f.rivals[0];
    while(r.car.checkpoint===0&&r.car.tick<10000)f.step(f.playerStart);
    expect(r.car.checkpoint).toBeGreaterThan(0);const oldS=r.car.s,oldTime=r.car.time;r.car.crashed=true;r.car.respawnTimer=.20;
    f.step(f.playerStart);expect(r.car.crashed).toBe(true);
    for(let i=0;i<24;i++)f.step(f.playerStart);
    expect(r.car.crashed).toBe(false);expect(r.car.time).toBeGreaterThan(oldTime);expect(r.car.s).toBeLessThan(oldS+2);
  });
  it('new assists default on for legacy saves and preserve explicit off',()=>{
    const original=freshProgress();const settings={...original.settings} as Partial<typeof original.settings>;delete settings.steeringAssist;
    expect(migrateProgress({...original,settings}).settings.steeringAssist).toBe(true);
    expect(migrateProgress({...original,settings:{...settings,steeringAssist:false}}).settings.steeringAssist).toBe(false);
  });
});
describe('world exhibition races',()=>{
  for(const m of campaign)it(m.id+' — all five rivals finish each difficulty; easier fields really take longer',()=>{
    const t=parseTrack(m);const median:number[]=[];
    for(const l of ['easy','sport','expert'] as RivalLevel[]){
      const f=new RivalRace(t,l,5),p=f.playerStart;
      while(!f.settled||!p.finished&&p.tick<f.maxTicks){if(!f.settled)f.step(p);if(!p.finished)stepCar(t,p,botInput(t,p));}
      const leaderboard=f.standings(p);expect(leaderboard).toHaveLength(6);expect(leaderboard.every(r=>!r.dnf&&r.time!==null&&r.time>0)).toBe(true);
      const sorted=leaderboard.map(r=>r.time!);expect(sorted).toEqual([...sorted].sort((a,b)=>a-b));
      for(const r of f.rivals){expect(r.car.checkpoint).toBe(t.checkpoints.length*f.laps);expect(distanceOf(r.car)).toBeCloseTo(raceLength(t,f.laps),4);if(t.closed){expect(r.car.completedLaps).toBe(f.laps);expect(r.car.lapTimes).toHaveLength(f.laps);expect(r.car.lapTimes?.reduce((a,b)=>a+b,0)).toBeCloseTo(r.car.time,6);}}
      median.push(leaderboard.filter(r=>!r.player)[2].time!);
    }
    expect(median[0]).toBeGreaterThan(median[1]*1.04);expect(median[1]).toBeGreaterThan(median[2]*1.03);
  },90000);
});

it('later laps outrank cars farther along a previous lap, and optional five laps are real race distance',()=>{
 const t=parseTrack(campaign[0]);expect(t.closed).toBe(true);
 const f=new RivalRace(t,'easy',3,5),p=f.playerStart;
 Object.assign(p,{s:20,totalDistance:t.length+20,lap:2,completedLaps:1});
 Object.assign(f.rivals[0].car,{s:t.length-10,totalDistance:t.length-10,lap:1,completedLaps:0});
 expect(f.standings(p)[0].player).toBe(true);expect(f.length).toBeCloseTo(t.length*5);
 const actual=new RivalRace(t,'expert',3,5),car=actual.playerStart;
 for(let i=0;i<actual.maxTicks&&(!actual.settled||!car.finished);i++){if(!actual.settled)actual.step(car);if(!car.finished)stepCar(t,car,botInput(t,car));}
 expect(car.completedLaps).toBe(5);expect(actual.rivals.every(r=>r.car.completedLaps===5&&r.car.finished)).toBe(true);
 expect(actual.sectorReference('lap:1')).toBeGreaterThan(10);expect(actual.sectorReference('lap:5')).toBeGreaterThan(actual.sectorReference('lap:1')!);
},90000);
