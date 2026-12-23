import {isDeepStrictEqual} from 'node:util';
import {campaign,parseTrack} from '../../src/track';
import {createCar,stepCar} from '../../src/sim';
import {freshProgress,recordRun,migrateProgress,bestFor,Recorder,inputCount,serializeProgress,replayInputs} from '../../src/game/progress';
import {visualKey} from '../../tests/handling-driver';
const p=freshProgress();let frames=0,poses=0,runs=0,rleRuns=0,maxInputs=0,failures=[];
for(const m of campaign){
 const t=parseTrack(m);
 for(const n of [1,3,5]){
  const c=createCar(t,n),r=new Recorder(c);let planned=0,steer=0,prev='',crashes=0;
  while(!c.finished&&c.tick<120*800){
   if(c.tick%24===0)planned=visualKey(t,c);
   if(c.tick%24===9)steer=planned;
   const frame={steer,throttle:1,brake:0,pitch:0,roll:0,assist:true};
   stepCar(t,c,frame);r.step(c,frame);
   const key=JSON.stringify(frame);if(key!==prev){rleRuns++;prev=key;}
   if(c.events.some(e=>e.type==='crash'))crashes++;
  }
  if(!c.finished||crashes||c.checkpoint!==n*t.checkpoints.length||c.completedLaps!==n)failures.push({id:m.id,n,finished:c.finished,crashes,cp:c.checkpoint,lap:c.completedLaps});
  if(c.finished){const g=r.finish(c);frames+=inputCount(g);poses+=g.samples.length;maxInputs=Math.max(maxInputs,inputCount(g));runs++;recordRun(p,m,g,'gold',n);}
 }
 console.log(m.id,'records',Object.keys(p.records).length,'frames',frames,'samples',poses,'heap MB',Math.round(process.memoryUsage().heapUsed/1e6));
}
console.log('all', {frames,poses,runs,rleRuns,maxInputs,failures});
global.gc?.();console.log('pre stringify',process.memoryUsage().heapUsed/1e6);
let a=performance.now();const payload=serializeProgress(p);
const binary=Object.values(payload.records).reduce((n,b)=>n+(b.ghost.packedSamples?.values.byteLength??0),0);
const json=JSON.stringify(payload,(key,value)=>key==='values'&&value instanceof Float64Array?'[binary]':value);
console.log('stored payload', {binary,metadataJSON:Buffer.byteLength(json),total:Buffer.byteLength(json)+binary,serializeMs:performance.now()-a});
global.gc?.();console.log('pre clone',process.memoryUsage().heapUsed/1e6);
a=performance.now();const cloned=structuredClone(payload);console.log('structured clone ms',performance.now()-a,'heapMB',process.memoryUsage().heapUsed/1e6);
a=performance.now();const migrated=migrateProgress(cloned);console.log('migrate ms',performance.now()-a);
let altered=0;for(const m of campaign)for(const n of [1,3,5]){const b=bestFor(migrated,m,n),orig=bestFor(p,m,n);
 if(!b||!orig||inputCount(b.ghost)!==inputCount(orig.ghost)||!isDeepStrictEqual(b.ghost.samples,orig.ghost.samples)||!isDeepStrictEqual([...replayInputs(b.ghost)],[...replayInputs(orig.ghost)])){console.log('MISSING OR ALTERED',m.id,n);altered++;}
}

if(failures.length||altered||runs!==36)process.exitCode=1;else console.log('36/36 lossless persistent PB variants verified');
