/** Post-integration live exhibition audit, including the car-to-car contact,
 * breakable scenery and item systems used by the actual Rivals screen. */
import {createServer} from 'vite';
import {writeFile} from 'node:fs/promises';
const server=await createServer({root:process.cwd(),configFile:false,logLevel:'error',server:{middlewareMode:true,hmr:false},appType:'custom'});
try{
 const {campaign,parseTrack}=await server.ssrLoadModule('/src/track/index.ts');
 const {botInput,stepCar}=await server.ssrLoadModule('/src/sim/index.ts');
 const {RivalRace}=await server.ssrLoadModule('/src/game/rivals.ts');
 const {routeHash}=await server.ssrLoadModule('/src/game/progress.ts');
 const runs=[],selected=process.env.COURSE;
 for(const m of campaign.filter(m=>!selected||m.id===selected)){
  const t=parseTrack(m),summary=[];
  for(const level of ['easy','sport','expert']){
   const race=new RivalRace(t,level,5,3,true),p=race.playerStart;
   if(!race.arcade)throw Error('Requires the integrated World Tour arcade physics.');
   let contactReports=0,ticks=0,playerCrashes=0;
   // Use the same ordering as the live screen. The driver requests items
   // only when held, not on every frame; the six cars share one 120-Hz clock.
   for(;ticks<race.maxTicks&&(!race.settled||!p.finished);ticks++){
    if(!p.finished){
     const input={...botInput(t,p),arcade:true};stepCar(t,p,input);
     playerCrashes+=p.events.filter(e=>e.type==='crash').length;
    }
    if(!race.settled){race.step(p,ticks%60===0&&!!race.arcadeStatus(0)?.held,false);
     for(const a of [p,...race.rivals.map(r=>r.car)])if(!a.finished)contactReports+=a.events.filter(e=>e.type==='arcade-hit').length;
    }
   }
   const stats=[{id:0,car:p,crashes:playerCrashes},...race.rivals].map(r=>{
     const st=race.arcadeStatus(r.id);return{id:r.id,laps:r.car.lapTimes.map(n=>Number(n.toFixed(3))),gates:r.car.checkpoint,crashes:r.crashes,pickups:st.pickups,uses:st.uses,bricks:st.bricks};
   });
   if(!race.settled||!p.finished||stats.some(s=>s.laps.length!==3||s.gates!==3*t.checkpoints.length))throw Error('Incomplete race '+m.id+':'+level+' / '+JSON.stringify(stats));
   const row={id:m.id,route:routeHash(m),level,stepCount:ticks,contactReports,stats};runs.push(row);
   summary.push(level+': '+stats.length+' cars, '+stats.reduce((s,a)=>s+a.crashes,0)+' crashes, '+stats.reduce((s,a)=>s+a.uses,0)+' items');
  }
  console.log(m.id+' | '+summary.join(' / '));
 }
 const i=process.argv.indexOf('--json');if(i>=0)await writeFile(process.argv[i+1],JSON.stringify({version:1,stepHz:120,
  method:'Live-interactive five-rival/one-player, three-lap fields, same ordering as game. Bot drives the player with arcade handling and requests held items every 0.5 sim seconds. AI participants use their own physics and item decisions. Contact reports count the arcade-hit events emitted to cars (not unique impacts).',runs},null,2)+'\n');
}finally{await server.close();}
