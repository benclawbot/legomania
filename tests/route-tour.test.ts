import {describe,expect,it} from 'vitest';
import {campaign,parseTrack,sampleTrack,expandLayout} from '../src/track';
import {V3_CIRCUITS} from '../src/data/route-archive';
import {routeLandmarks} from '../src/data/route-art';
import {bestFor,freshProgress,legacyMedal,medalCount,recordRun,routeHash,trackMedal} from '../src/game/progress';
import {WorkshopModel,circuitTemplate,draftKey,INLAYS,makeMeta} from '../src/editor/model';
import {botInput,createCar,stepCar} from '../src/sim';
import type {Ghost} from '../src/core/contracts';

describe('Festival World Tour route contracts',()=>{
 it('ships twelve individually editable new courses and thirty-six unique road-aligned landmarks',()=>{
  const keys=new Set<string>(),names=new Set<string>(),signatures=new Set<string>();
  for(const m of campaign){
   expect(V3_CIRCUITS[m.id],m.id).toBeTruthy();expect(V3_CIRCUITS[m.id],m.id).not.toBe(m.layout);
   const t=parseTrack(m),d=circuitTemplate(m.id);expect(t.closed,m.id).toBe(true);
   const exp=expandLayout(makeMeta(d).layout);expect(exp.codes).toEqual(expandLayout(m.layout).codes);expect(exp.variants).toEqual(expandLayout(m.layout).variants);
   expect(t.blocks.some(b=>b.code==='LOOP'),m.id+' physical vertical loop').toBe(true);
   expect(t.blocks.filter(b=>['BL','BR'].includes(b.code)).length,m.id).toBeGreaterThanOrEqual(8);
   signatures.add(t.blocks.filter(b=>['RU','RD','BL','BR','CORK','LOOP','CAN','WALL'].includes(b.code)).map(b=>b.code+':'+Math.round(b.start)).join(' '));
   const marks=routeLandmarks(t);expect(marks).toHaveLength(3);
   for(const cue of marks){keys.add(cue.key);names.add(cue.name);expect(cue.s).toBeGreaterThan(0);expect(cue.s).toBeLessThan(t.length);expect(Number.isFinite(sampleTrack(t,cue.s).pos.y)).toBe(true);}
  }
  expect([keys.size,names.size,signatures.size]).toEqual([36,36,12]);
 });
 it('K1 actually crosses itself in plan with perpendicular roads and 24 m of deck separation',()=>{
  const t=parseTrack(campaign[0]!);const upper=sampleTrack(t,routeLandmarks(t).find(c=>c.name==='Twin-Deck Crossing')!.s);
  const low=t.samples.filter(q=>q.ground&&Math.abs(q.pos.y)<.02&&Math.abs(q.forward.z)>.999).reduce((a,q)=>Math.hypot(q.pos.x-upper.pos.x,q.pos.z-upper.pos.z)<Math.hypot(a.pos.x-upper.pos.x,a.pos.z-upper.pos.z)?q:a);
  expect(Math.hypot(upper.pos.x-low.pos.x,upper.pos.z-low.pos.z)).toBeLessThan(1);
  expect(upper.pos.y-low.pos.y).toBeCloseTo(24,3);expect(Math.abs(upper.forward.x)).toBeGreaterThan(.999);
  expect(upper.s-low.s).toBeGreaterThan(1000);expect(t.errors).toEqual([]);
 });
 it('migrates a V3 circuit only as earned unlock credit, never a new PB, ghost or current medal',()=>{
  const m=campaign[0]!,old={...m,layout:V3_CIRCUITS[m.id]!};
  const p=freshProgress(),ghost=(laps:number):Ghost=>({time:99*laps,inputs:[],samples:[{t:0,s:0,lateral:0,pos:{x:0,y:0,z:0},forward:{x:0,y:0,z:1},up:{x:0,y:1,z:0},roll:0}],laps});
  recordRun(p,old,ghost(3),'gold',3);expect(legacyMedal(p,m)).toBe('gold');expect(medalCount(p,[m])).toBe(1);
  expect(trackMedal(p,m)).toBe('none');expect(bestFor(p,m,3)).toBeUndefined();expect(bestFor(p,old,3)!.time).toBe(297);
  const decoy={...old,layout:old.layout+' S'};expect(routeHash(m)).not.toBe(routeHash(old));
  const other=freshProgress();recordRun(other,decoy,ghost(3),'author',3);expect(legacyMedal(other,m)).toBe('none');
  recordRun(p,m,ghost(3),'bronze',3);expect(Object.keys(p.records)).toHaveLength(2);
  expect(bestFor(p,m,3)?.medal).toBe('bronze');expect(bestFor(p,old,3)?.medal).toBe('gold');expect(legacyMedal(p,m)).toBe('gold');
 });
});
const makeWorkshop=(layout:string)=>{
 const e=expandLayout(layout);
 return new WorkshopModel({name:'Geometry test',world:'yard',blocks:e.codes,variants:e.variants,rotation:0,circuit:true});
};
describe('drop-in stunts keep their connection to the rest of the circuit',()=>{
 for(const spec of INLAYS)it(spec.title+' uses the same ports, passes validation, drives a full lap, then undoes exactly',()=>{
  const m=makeWorkshop('ST S24 CK S6 R:5 S28 R:5 S33 R:5 S28 R:5 FN'),oldKey=draftKey(m.d);
  const original=parseTrack(makeMeta(m.d));expect(original.errors).toEqual([]);
  m.select(12);expect(m.stampInlay(spec.id)).toBe('');
  const mod=parseTrack(makeMeta(m.d));expect(mod.closed).toBe(true);expect(mod.errors).toEqual([]);
  const before=original.blocks.find(b=>b.code==='CK')!,after=mod.blocks.find(b=>b.code==='CK')!;
  for(const axis of ['x','y','z'] as const)expect(after.origin[axis]).toBeCloseTo(before.origin[axis],10);expect(after.heading).toBeCloseTo(before.heading,12);
  const car=createCar(mod,1);let crashes=0,inverted=0;
  for(let i=0;i<40000&&!car.finished;i++){stepCar(mod,car,botInput(mod,car));crashes+=car.events.filter(e=>e.type==='crash').length;if(car.up.y<-.9)inverted++;}
  expect(car.finished).toBe(true);expect(crashes).toBe(0);if(['loops','roll','reverse-roll'].includes(spec.id))expect(inverted).toBeGreaterThan(8);
  expect(m.undo()).toBe(true);expect(draftKey(m.d)).toBe(oldKey);expect(m.redo()).toBe(true);expect(makeMeta(m.d).layout).toBe(mod.meta.layout);
 });
 it('does not erase checkpoints or accept new intersections on an adjacent lane',()=>{
  const m=makeWorkshop('ST S27 CK S3 R R S33 R R FN');expect(parseTrack(makeMeta(m.d)).errors).toEqual([]);
  m.select(0);const k=draftKey(m.d);expect(m.stampInlay('loops')).toContain('uninterrupted');expect(draftKey(m.d)).toBe(k);
  m.select(12);expect(m.stampInlay('esses')).toContain('clearance');expect(draftKey(m.d)).toBe(k);expect(m.past).toHaveLength(0);
 });
});
