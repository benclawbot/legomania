/** Reproduce the public route measurements with the real 120 Hz race solver.
 * node scripts/measure-routes.mjs --all-fields --json docs/route-trials-v7.json
 * An offline scripted fixture, not a claim about human difficulty or device FPS. */
import {createServer} from 'vite';
import {writeFile} from 'node:fs/promises';
const server=await createServer({configFile:false,logLevel:'error',server:{middlewareMode:true,hmr:false},appType:'custom'});
try{
 const {campaign,parseTrack}=await server.ssrLoadModule('/src/track/index.ts');
 const {botInput,createCar,stepCar}=await server.ssrLoadModule('/src/sim/index.ts');
 const {visualKey}=await server.ssrLoadModule('/tests/handling-driver.ts');
 const {RivalRace}=await server.ssrLoadModule('/src/game/rivals.ts');
 const {routeHash}=await server.ssrLoadModule('/src/game/progress.ts');
 const {routeLandmarks}=await server.ssrLoadModule('/src/data/route-art.ts');
 const round=n=>Number(n.toFixed(3)),takeField=process.argv.includes('--all-fields'),rows=[];
 function run(track,mode){
  const car=createCar(track,3),inverted=new Set(),sectors=track.checkpoints.length;let planned=0,steer=0,crashes=0;
  while(!car.finished&&car.tick<120*600){
   let input;
   if(mode==='novice'){
    if(car.tick%24===0)planned=visualKey(track,car,.52);
    if(car.tick%24===9)steer=planned;
    input={throttle:1,brake:0,steer,pitch:0,roll:0,assist:true};
   }else input=botInput(track,car);
   stepCar(track,car,input);
   crashes+=car.events.filter(e=>e.type==='crash').length;
   if(!car.airborne&&car.up.y<-.85&&['LOOP','CORK'].includes(track.blocks[car.block].code))inverted.add(car.lap+':'+car.block);
  }
  const required=track.blocks.filter(b=>b.code==='LOOP'||b.code==='CORK').length*3;
  if(!car.finished||crashes||car.checkpoint!==sectors*3||inverted.size!==required)throw Error(mode+' failed '+track.meta.id+' '+[car.finished,crashes,car.checkpoint,inverted.size,required]);
  return {laps:car.lapTimes.map(round),validatedGates:car.checkpoint,completedInversions:inverted.size,crashes};
 }
 for(const m of campaign){
  const t=parseTrack(m);if(!t.closed||t.errors.length)throw Error(m.id+' '+t.errors);
  const rivals={};
  if(takeField)for(const level of ['easy','sport','expert']){
   const f=new RivalRace(t,level,5,3),p=f.playerStart;
   for(let tick=0;tick<f.maxTicks&&(!f.settled||!p.finished);tick++){
    if(!f.settled)f.step(p);
    if(!p.finished)stepCar(t,p,botInput(t,p));
   }
   if(!f.settled||!p.finished)throw Error('Incomplete field '+m.id+' '+level);
   const field=f.rivals.map(r=>({laps:r.car.lapTimes.map(round),crashes:r.crashes,completed:r.car.completedLaps,gates:r.car.checkpoint}));
   if(field.some(r=>r.completed!==3||r.gates!==t.checkpoints.length*3))throw Error('Field DNF: '+m.id+' '+level);
   rivals[level]=field;
  }
  const row={id:m.id,name:m.name,route:routeHash(m),meters:round(t.length),pieces:t.blocks.length,checkpoints:t.checkpoints.length,
   landmarks:routeLandmarks(t).map(c=>c.name),author:run(t,'author'),novice:run(t,'novice'),...(takeField?{rivals}:{})};
  rows.push(row);console.log(m.id+' | '+(t.length/1000).toFixed(2)+' km | author '+row.author.laps.join('/')+'s | novice '+row.novice.laps.join('/')+'s'+(takeField?' | 15 AI finishers':''));
 }
 const idx=process.argv.indexOf('--json');if(idx!==-1){if(!process.argv[idx+1])throw Error('Missing --json filename');
  await writeFile(process.argv[idx+1],JSON.stringify({version:1,stepHz:120,laps:3,
  novice:'Digital steering, 5 observations/s, 75ms input delay, 0.52s lookahead; full gas; default steering assist.',
  fields:takeField?'Five physical rivals per level per course; separate Easy/Sport/Expert races.':'Not run.',courses:rows},null,2)+'\n');
 }
}finally{await server.close();}
