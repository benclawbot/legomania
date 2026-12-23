import {describe,expect,it} from 'vitest';
import type {TrackMeta,Ghost,GhostSample,MedalTimes,WorldId} from '../core/contracts';
import {bestFor,formatTime,interpolateGhost,medalCount,medalFor,migrateProgress,freshProgress,openWorlds,recordRun,timeAtS,SaveStore,checkpointRef,partyStandings,routeHash,trackMedal,legacyMedal} from './progress';
const meta=(world:WorldId,n:number):TrackMeta=>({world,id:world+n,name:world+n,layout:'ST S4 FN',description:'Testing save and ghost rules'});
const sample=(t:number,s:number):GhostSample=>({t,s,lateral:0,pos:{x:0,y:0,z:s},forward:{x:0,y:0,z:1},up:{x:0,y:1,z:0},roll:0});
const ghost=(time:number):Ghost=>({time,inputs:[],samples:[sample(0,0),sample(time,10)]});
const medals:MedalTimes={author:10,gold:10.6,silver:11.5,bronze:13};
const tracks=(['kitchen','yard','attic','bath'] as const).flatMap(id=>[meta(id,1),meta(id,2),meta(id,3)]);
describe('campaign records and ghost timing',()=>{
 it('uses author, gold, silver, bronze and no medal inclusive limits',()=>{expect([10,10.6,11.5,13,13.1,Infinity,NaN,0].map(t=>medalFor(t,medals))).toEqual(['author','gold','silver','bronze','none','none','none','none']);});
 it('formats carry at minute and subsecond boundaries',()=>{expect(formatTime(59.9999)).toBe('1:00.000');expect(formatTime(1.001)).toBe('0:01.001');expect(formatTime(Infinity)).toBe('—')});
 it('does not overwrite an equal/slower PB or count finishing without a medal',()=>{const p=freshProgress(),t=tracks[0];expect(recordRun(p,t,ghost(18),'none')).toBe(true);expect(medalCount(p,tracks)).toBe(0);expect(recordRun(p,t,ghost(19),'none')).toBe(false);expect(recordRun(p,t,ghost(12),'bronze')).toBe(true);expect(recordRun(p,t,ghost(12),'bronze')).toBe(false);expect(medalCount(p,tracks)).toBe(1);});
 it('unlocks the next world on two distinct prior courses, including after migration',()=>{const p=freshProgress();for(const i of [0,1,3,4])recordRun(p,tracks[i],ghost(10),'gold');const copy=migrateProgress(JSON.parse(JSON.stringify(p)));expect(openWorlds(copy,tracks)).toEqual(['kitchen','yard','attic']);expect(openWorlds(copy,[{...tracks[0],layout:'ST S5 FN'},...tracks.slice(1)])).toEqual(['kitchen']);});
 it('ignores records from older track layouts, malformed saves and unsafe settings',()=>{const p=freshProgress();recordRun(p,tracks[0],ghost(12),'bronze');expect(bestFor(p,{...tracks[0],layout:'ST FN'})).toBeUndefined();const m=migrateProgress({schema:1,settings:{quality:'x',music:29,keys:{gas:4}},records:{nonsense:{time:NaN}}});expect(m.settings.music).toBe(1);expect(m.settings.quality).toBe('auto');expect(m.settings.keys.gas).toBe('ArrowUp');expect(m.records).toEqual({});});
 it('interpolates a 10Hz trajectory and scales only the medal pace reference',()=>{const g=ghost(10);expect(interpolateGhost(g,5)?.s).toBe(5);expect(interpolateGhost(g,6,1.2)?.s).toBe(5);expect(interpolateGhost(g,12)).toBe(null);expect(timeAtS(g,8)).toBe(8);});
 it('uses the exact 120 Hz checkpoint event, with 10 Hz fallback on legacy ghosts',()=>{const g=ghost(10);g.splits=[7.993];expect(checkpointRef(g,1,8)).toBe(7.993);expect(checkpointRef(ghost(10),1,8)).toBe(8);expect(checkpointRef(null,1,8)).toBeNull();});
 it('gives equal scoreboard ranks to matching displayed milliseconds, without ranking DNFs',()=>{const rows=partyStandings(['A','B','C','D'],[15.00105,15.00096,null,15.004]);expect(rows.map(x=>[x.name,x.rank])).toEqual([['A',1],['B',1],['D',3],['C',null]]);});
 it('does not tween a ghost through a checkpoint respawn discontinuity',()=>{const g:Ghost={time:1,inputs:[],samples:[sample(0,98),sample(1,30)]};expect(interpolateGhost(g,.6)?.s).toBe(98);expect(interpolateGhost(g,1)?.s).toBe(30);});
 it('isolates in-memory runs when persistent storage is disabled',async()=>{const a=new SaveStore(()=>{}),b=new SaveStore(()=>{});await a.open(true);await b.open(true);recordRun(a.progress,tracks[0],ghost(15),'none');await a.write();expect(b.progress.records).toEqual({});expect(a.persistent).toBe(false);});
});

describe('closed circuit save, lap and ghost separation',()=>{
  const old:TrackMeta={id:'K1',name:'Breakfast Sprint',world:'kitchen',layout:'ST S4 CK S2 R S3 L S3 J1 S3 CK BR S3 BOOST LOOP S3 FN',description:'Archive'};
  const circuit={...old,layout:'ST S9 BR S4 BL S5 FN',circuit:true};
  const lapGhost=(laps:number,time:number):Ghost=>({...ghost(time),laps,lapTimes:Array(laps).fill(time/laps)});
  it('never treats a sprint record or medal as a closed-circuit PB; preserves earned unlocks',()=>{
   const p=freshProgress();recordRun(p,old,ghost(12),'gold');
   expect(bestFor(p,circuit,1)).toBeUndefined();expect(bestFor(p,circuit,3)).toBeUndefined();
   expect(trackMedal(p,circuit)).toBe('none');expect(legacyMedal(p,circuit)).toBe('gold');expect(medalCount(p,[circuit])).toBe(1);
   expect(routeHash(old)).not.toBe(routeHash(circuit));expect(recordRun(p,circuit,ghost(12),'gold',3)).toBe(false);
   expect(recordRun(p,circuit,lapGhost(1,23),'bronze',1)).toBe(true);expect(recordRun(p,circuit,lapGhost(3,70),'silver',3)).toBe(true);expect(recordRun(p,circuit,lapGhost(5,132),'gold',5)).toBe(true);
   const after=migrateProgress(JSON.parse(JSON.stringify(p)));expect(Object.keys(after.records)).toHaveLength(4);expect(bestFor(after,old)!.time).toBe(12);
   expect([1,3,5].map(n=>bestFor(after,circuit,n)?.time)).toEqual([23,70,132]);expect(bestFor(after,{...circuit,layout:circuit.layout+' S'},3)).toBeUndefined();expect(trackMedal(after,circuit)).toBe('gold');expect(medalCount(after,[circuit])).toBe(1);
  });
  it('interpolates through the welded seam using unwrapped distance, and keeps lap checkpoint timing exact',()=>{
    const sampleA={...sample(10,99),lap:1,totalDistance:99,pos:{x:0,y:0,z:-1}};
    const sampleB={...sample(10.1,1),lap:2,totalDistance:101,pos:{x:0,y:0,z:1}};
    const g:Ghost={...ghost(30),samples:[sampleA,sampleB],splits:[4.321,14.321],laps:3};
    expect(interpolateGhost(g,10.025)?.totalDistance).toBeCloseTo(99.5,6);
    expect(interpolateGhost(g,10.075)?.s).toBeCloseTo(.5,6);
    expect(interpolateGhost(g,10.075)?.lap).toBe(2);
    expect(timeAtS(g,100)).toBeCloseTo(10.05,6);
    expect(checkpointRef(g,2,105)).toBe(14.321);
  });
});
