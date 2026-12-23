import {describe,expect,it,vi} from 'vitest';
import type {Ghost,InputFrame,TrackMeta} from '../src/core/contracts';
import {Recorder,SaveStore,compactGhost,freshProgress,inputCount,migrateProgress,recordRun,replayInputs,serializeProgress,bestFor,interpolateGhost,checkpointRef} from '../src/game/progress';
import {createCar,stepCar,botInput} from '../src/sim';
import {parseTrack} from '../src/track';
const meta:TrackMeta={id:'storage',name:'Save circuit',world:'kitchen',description:'',layout:'ST S4 CK S2 R S8 R S9 R S8 R FN',circuit:true};
const t=parseTrack(meta),gas:InputFrame={steer:0,throttle:1,brake:0,pitch:0,roll:-0,assist:true};

describe('compact persistent ghosts and lossless migration',()=>{
 it('preserves every control tick, optional flags and numeric bits, including previously stored input arrays',()=>{
  const f=[...Array.from({length:400},()=>({...gas})),{...gas,assist:false,respawn:true},...Array.from({length:35},()=>({...gas,steer:-.42})),{...gas,assist:undefined,brake:.7},...Array.from({length:60},()=>({...gas,assist:false}))];
  const c=createCar(t,1),r=new Recorder(c);
  for(const frame of f){stepCar(t,c,frame);r.step(c,frame);}
  const g=r.finish(c);
  expect(g.inputs.length).toBe(0);expect(g.inputRuns?.length).toBe(5);expect(inputCount(g)).toBe(f.length);
  expect(Array.from(replayInputs(g))).toEqual(f);
  const original={...g,inputRuns:undefined,inputs:f};
  expect(Array.from(replayInputs(compactGhost(original)))).toEqual(f);
  const replay=createCar(t,1);for(const frame of replayInputs(g))stepCar(t,replay,frame);expect(replay).toEqual(c);
  const legacyProgress=freshProgress();legacyProgress.records[meta.id]={time:g.time,medal:'silver',layout:meta.layout,date:'2000-01-01',ghost:original};
  const restored=migrateProgress(structuredClone(legacyProgress)).records[meta.id]!.ghost;
  expect(restored.inputs.length).toBe(0);expect(Array.from(replayInputs(restored))).toEqual(f);
 });
 it('does not inflate continuously varying analogue inputs with unnecessary repeat wrappers',()=>{
  const c=createCar(t,1),r=new Recorder(c);
  const f=Array.from({length:500},(_,i)=>({...gas,steer:Math.sin(i*.02)*.15}));
  for(const i of f){stepCar(t,c,i);r.step(c,i);}
  const g=r.finish(c);expect(g.inputRuns).toBeUndefined();expect(g.inputs).toHaveLength(f.length);
  expect(Array.from(replayInputs(g))).toEqual(f);
 });
 it('round-trips a real multi-lap ghost through the structured-clone storage codec, including exact rendered samples on a seam',()=>{
  const c=createCar(t,3),r=new Recorder(c);let edges=0;
  while(!c.finished&&c.tick<18000){const i=botInput(t,c);stepCar(t,c,i);r.step(c,i);edges+=c.events.filter(e=>e.type==='lap').length;}
  expect(c.finished).toBe(true);expect(edges).toBe(3);
  const original=r.finish(c),p=freshProgress();expect(recordRun(p,meta,original,'author',3)).toBe(true);
  const serialized=serializeProgress(p),[record]=Object.values(serialized.records);
  expect(record!.ghost.samples).toEqual([]);expect(record!.ghost.packedSamples?.values).toBeInstanceOf(Float64Array);
  expect(record!.ghost.packedSamples!.values.byteLength).toBe(original.samples.length*15*8);
  const back=migrateProgress(structuredClone(serialized)),g=bestFor(back,meta,3)?.ghost;
  expect(g).toBeDefined();expect(g!.samples).toEqual(original.samples);expect(g!.lapTimes).toEqual(original.lapTimes);
  expect(Array.from(replayInputs(g!))).toEqual(Array.from(replayInputs(original)));
  const seam=g!.samples.findIndex((s,i)=>i>0&&s.lap!==g!.samples[i-1]!.lap);
  const at=(g!.samples[seam-1]!.t+g!.samples[seam]!.t)/2;
  expect(interpolateGhost(g!,at)).toEqual(interpolateGhost(original,at));
  expect(checkpointRef(g!,2,t.length+t.checkpoints[0]!)).toBe(checkpointRef(original,2,t.length+t.checkpoints[0]!));
  const replay=createCar(t,3);for(const frame of replayInputs(g!))stepCar(t,replay,frame);expect(replay).toEqual(c);
  // Identical immutable sample buffers are reused across settings updates.
  expect(Object.values(serializeProgress(p).records)[0]!.ghost.packedSamples).toBe(record!.ghost.packedSamples);
 });
 it('old sprint samples remain readable with no fabricated lap metadata',()=>{
  const old={...meta,circuit:false,layout:'ST S6 CK S6 FN'},track=parseTrack(old),c=createCar(track),r=new Recorder(c);
  while(!c.finished){stepCar(track,c,gas);r.step(c,gas);}
  const first=r.finish(c),p=freshProgress();recordRun(p,old,first,'gold',1);
  const restored=bestFor(migrateProgress(structuredClone(serializeProgress(p))),old,1)?.ghost as Ghost;
  expect(restored.samples).toEqual(first.samples);expect(restored.samples.some(q=>q.lap!==undefined||q.totalDistance!==undefined)).toBe(false);
  expect(inputCount(restored)).toBe(c.tick);
 });
 it('forks old save into player-v3 without touching rollback bytes, coalesces writes, reloads latest records',async()=>{
  // Minimal asynchronous IDB contract harness; every put is actually cloned,
  // not held as a reference to the current mutable Progress object.
  const old={...meta,id:'legacy-open',layout:'ST S6 FN',circuit:false},prior=freshProgress();
  const oldTrack=parseTrack(old),oldCar=createCar(oldTrack),oldRecorder=new Recorder(oldCar);
  for(let i=0;i<200;i++){stepCar(oldTrack,oldCar,gas);oldRecorder.step(oldCar,gas);}
  const previous=oldRecorder.finish(oldCar);previous.inputs=Array.from(replayInputs(previous));delete previous.inputRuns;
  prior.records[old.id]={time:previous.time,medal:'silver',layout:old.layout,date:'2026-12-20',ghost:previous};prior.settings.music=.18;
  const slots=new Map<string,unknown>([['player',structuredClone(prior)]]),putKeys:string[]=[];
  let puts=0;const outstanding:(()=>void)[]=[];
  const db={objectStoreNames:{contains:()=>true},close(){},transaction(_store:string,mode?:string){
    const tx:{oncomplete?:()=>void;objectStore:()=>unknown}={objectStore:()=>({
      put(v:unknown,key:string){slots.set(key,structuredClone(v));putKeys.push(key);puts++;if(mode==='readwrite')outstanding.push(()=>tx.oncomplete?.());},
      get(key:string){const req:{onsuccess?:()=>void;result:unknown}={result:structuredClone(slots.get(key))};queueMicrotask(()=>req.onsuccess?.());return req;}
    })};return tx;
  }};
  const open=()=>{const req:{onsuccess?:()=>void;result:unknown}={result:db};queueMicrotask(()=>req.onsuccess?.());return req;};
  vi.stubGlobal('indexedDB',{open});
  try{
    const store=new SaveStore(()=>{throw new Error('unexpected IDB failure');});await store.open();
    expect(store.progress.settings.music).toBe(.18);expect(bestFor(store.progress,old)?.time).toBe(previous.time);
    expect(Array.from(replayInputs(bestFor(store.progress,old)!.ghost))).toEqual(previous.inputs);
    expect(puts).toBe(0);expect(slots.has('player-v3')).toBe(false);
    const car=createCar(t,1),r=new Recorder(car);for(let i=0;i<420;i++){stepCar(t,car,gas);r.step(car,gas);}
    const g=r.finish(car);recordRun(store.progress,meta,g,'gold',1);
    const a=store.write();await Promise.resolve();expect(puts).toBe(1);
    const writes:Promise<void>[]=[];
    for(let i=1;i<=15;i++){store.progress.settings.music=i/15;writes.push(store.write());}
    outstanding.shift()!();await a;await Promise.resolve();await Promise.resolve();
    expect(puts).toBe(2);outstanding.shift()!();await Promise.all(writes);
    expect(puts).toBe(2);expect(putKeys).toEqual(['player-v3','player-v3']);
    expect(slots.get('player')).toEqual(prior);expect(slots.has('player-v3')).toBe(true);
    expect(migrateProgress(slots.get('player')).records[old.id]!.ghost.samples).toEqual(previous.samples);
    store.dispose();
    const loaded=new SaveStore(()=>{throw new Error('unexpected load failure');});await loaded.open();
    expect(loaded.progress.settings.music).toBe(1);expect(bestFor(loaded.progress,old)?.time).toBe(previous.time);
    const recovered=bestFor(loaded.progress,meta,1)!.ghost;expect(recovered.samples).toEqual(g.samples);expect(Array.from(replayInputs(recovered))).toEqual(Array.from(replayInputs(g)));
    loaded.dispose();
  }finally{vi.unstubAllGlobals();}
 });
});
