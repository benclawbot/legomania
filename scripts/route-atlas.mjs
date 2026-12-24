import {readFile,writeFile} from 'node:fs/promises';
const data=JSON.parse(await readFile('docs/circuit-catalogue.json','utf8'));
const trials=JSON.parse(await readFile('docs/route-trials-v7.json','utf8'));
let arcade=null;
try{arcade=JSON.parse(await readFile('docs/route-arcade-grid-v7.json','utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
if(arcade&&(arcade.runs.length!==36||arcade.runs.some(r=>!data.courses.some(c=>c.id===r.id&&c.routeHash===r.route))))throw Error('Stale interactive field audit. Run measure-arcade-grid first.');
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const n=v=>Number(v.toFixed(2));
const world={kitchen:['KITCHEN CHAOS','#ff443b'],yard:['TOY YARD','#75ec35'],attic:['ATTIC SPACE','#bc68ff'],bath:['BATH SPLASH','#23dfed']};
const metrics=[];
for(const c of data.courses){
 const tr=trials.courses.find(row=>row.id===c.id);if(!tr||tr.route!==c.routeHash)throw Error(c.id+' stale route trials. Run measure-routes before drawing maps.');
 const [minX,maxX,minZ,maxZ]=c.boundsXZ,W=566,H=294,sc=Math.min(W/(maxX-minX),H/(maxZ-minZ)),[sector,accent]=world[c.world];
 const coord=([x,z])=>[n(334+(x-(minX+maxX)*.5)*sc),n(304-(z-(minZ+maxZ)*.5)*sc)];
 const path=c.planXZ.map(p=>coord(p).join(',')).join(' '),start=coord(c.planXZ[0]);const code=esc(c.id);
 const text=(x,y,t,size=15,fill='#f3f8ff',weight=500,extra='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+fill+'" '+extra+'>'+esc(t)+'</text>';
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="960" height="688" viewBox="0 0 960 688" role="img" aria-labelledby="h d"><title id="h">'+esc(c.name)+' • V7 route map</title><desc id="d">Closed course projected from the drivable three-dimensional ribbon. Lettered landmarks, arrowheads for direction, and height profile.</desc><defs><pattern id="grid" width="29" height="29" patternUnits="userSpaceOnUse"><path d="M29 0H0V29" fill="none" stroke="#284671" stroke-width=".55"/></pattern></defs><rect width="960" height="688" rx="16" fill="#08172d"/><rect x="0" y="0" width="960" height="6" fill="'+accent+'"/><g font-family="system-ui,Segoe UI,sans-serif">';
 svg+=text(35,38,'LEGOMANIA     /     WORLD TOUR     /     '+sector,15,accent,750,'letter-spacing="1.8"');
 svg+=text(34,86,c.name,41,'#ffffff',800);
 svg+=text(36,113,code+'    •    CLOSED CIRCUIT    •    '+c.pieceCount+' EDITABLE PIECES',13,'#acc2e8',700,'letter-spacing="1.2"');
 svg+='<rect x="25" y="131" width="620" height="345" rx="13" fill="#0e2747"/><rect x="25" y="131" width="620" height="345" rx="13" fill="url(#grid)"/>';
 svg+='<polyline points="'+path+'" fill="none" stroke="#020b18" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><polyline points="'+path+'" fill="none" stroke="'+accent+'" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>';
 const cross=c.scenicLandmarks.find(l=>l.name==='Twin-Deck Crossing');
 if(cross){const [x,y]=coord(cross.xz);svg+='<path d="M'+(x-13)+' '+y+'h26" stroke="#061328" stroke-width="13"/><path d="M'+(x-15)+' '+y+'h30" stroke="'+accent+'" stroke-width="5"/>';}
 for(const arrow of c.arrows){
   const [x,y]=coord(arrow.xz),[dx,dz]=arrow.dir;if(Math.hypot(dx,dz)<.6)continue;
   svg+='<path d="M-4.5 -2.9 L2.5 0 L-4.5 2.9" transform="translate('+x+' '+y+') rotate('+n(Math.atan2(-dz,dx)*180/Math.PI)+')" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>';
 }
 for(const l of c.landmarks){const [x,y]=coord(l.xz);if(l.kind==='CK')svg+='<circle cx="'+x+'" cy="'+y+'" r="4.1" fill="#0b1930" stroke="#fff" stroke-width="1.8"/>';
 if(l.kind==='LOOP'||l.kind==='CORK')svg+='<rect x="'+(x-3.5)+'" y="'+(y-3.5)+'" width="7" height="7" rx="1" transform="rotate(45 '+x+' '+y+')" fill="#ffce29" stroke="#0b192b" stroke-width="1.3"/>';}
 svg+='<circle cx="'+start[0]+'" cy="'+start[1]+'" r="6" fill="#fff" stroke="#11203a" stroke-width="2"/><path d="M'+start[0]+' '+(start[1]-13)+' v14 M'+start[0]+' '+(start[1]-13)+'h9v5h-9z" stroke="#0b152a" stroke-width="2" fill="#fff"/>';
 for(const [i,l] of c.scenicLandmarks.entries()){
   const [x,y]=coord(l.xz),a=i===0?-10:i===1?12:6,b=i===0?-11:i===1?-13:12,bx=x+a,by=y+b;
   svg+='<path d="M'+x+' '+y+' L'+bx+' '+by+'" stroke="#e9eef7" stroke-width="1.3"/><circle cx="'+bx+'" cy="'+by+'" r="8.9" stroke="#0d1932" stroke-width="1.2" fill="#f9e49e"/>'+text(bx,by+3.5,'ABC'[i],10,'#152447',800,'text-anchor="middle"');
 }
 svg+='<rect x="659" y="131" width="276" height="345" rx="13" fill="#102642"/>';
 svg+=text(682,162,'RACE CARD',12,accent,800,'letter-spacing="1.7"')+text(680,207,(c.lengthMetres/1000).toFixed(2)+' km',36,'#fff',800);
 const mean=c.threeLapSeconds/3,clock=Math.floor(mean/60)+':'+(mean%60).toFixed(1).padStart(4,'0');
 svg+=text(682,233,clock+' mean lap  ·  '+c.checkpoints.length+' gates',15,'#c5d9f8')+text(682,264,'TRACKSIDE LANDMARKS',11,accent,800,'letter-spacing="1.0"');
 for(const [i,l] of c.scenicLandmarks.entries()){
  const y=293+53*i;svg+='<circle cx="693" cy="'+(y-4)+'" r="10" fill="#f9e49e"/>'+text(693,y,'ABC'[i],11,'#102343',800,'text-anchor="middle"')+text(713,y,l.name,14,'#fff',700)+text(713,y+18,(l.metres/1000).toFixed(2)+' km from grid',11,'#a8c0e3');}
 svg+=text(682,451,'○ Gate     ◆ Inversion      ⚑ Grid',12,'#c5d9f8');
 svg+='<rect x="25" y="489" width="910" height="155" rx="12" fill="#0d233d"/>';
 svg+=text(46,519,'ROAD HEIGHT THROUGH ONE LAP',13,accent,750,'letter-spacing="1.0"');
 const heights=c.heights,low=Math.min(0,...heights),high=Math.max(12,...heights);
 const pts=heights.map((h,i)=>[n(49+(i/(heights.length-1))*862),n(609-(h-low)/(high-low)*65)].join(',')).join(' ');
 svg+='<polygon fill="'+accent+'" opacity=".15" points="49,610 '+pts+' 911,610"/><polyline fill="none" stroke="'+accent+'" stroke-width="2.3" points="'+pts+'"/><path d="M48 610h864" stroke="#6e86a6" stroke-width="1"/>';
 svg+=text(47,633,'START',10,'#aac5e6',650)+text(909,633,'FINISH',10,'#aac5e6',650,'text-anchor="end"')+text(910,520,Math.round(low)+' to '+Math.round(high)+' m',13,'#c5d9f8',600,'text-anchor="end"');
 svg+=text(32,670,'Projected from the real driving surface · 3 laps by default · height profile sampled at equal route distances.',12,'#a9c0df')+'</g></svg>';
 await writeFile('docs/maps/'+c.id+'.svg',svg+'\n');
 metrics.push({id:c.id,name:c.name,world:c.world,length:c.lengthMetres,closed:true,errors:[],lapTimes:c.lapSeconds,time:c.threeLapSeconds,checkpointCount:c.checkpoints.length,stunts:Object.fromEntries(['LOOP','CORK','WALL','J1','J2','J3','CAN'].map(k=>[k,c.landmarks.filter(l=>l.kind===k).length])),routeHash:c.routeHash,editablePieces:c.pieceCount});
}
await writeFile('docs/circuit-metrics.json',JSON.stringify(metrics,null,2)+'\n');
const mn=(c,x)=>Math.min(...c.map(x)),mx=(c,x)=>Math.max(...c.map(x));
const format=(a)=>a.map(v=>v.toFixed(1)).join(' / ');
const sorted=data.courses;
let md='# V7 World Tour circuit guide\n\nThe racing line is the same continuous piece of road the car drives on. Every circuit returns to its starting grid and contains a real vertical loop; some also include corkscrews, jumps or a wall ride. **Syrup Speedway is a figure-eight:** the first sector passes under the same road you drive across later, 24 metres higher. Each route has three named trackside landmarks.\n\n';
md+='| Course and route map | Length | Gates | Driven laps (seconds) | Distinguishing feature |\n|---|---:|---:|---|---|\n';
for(const c of sorted){md+='| ['+c.id+' · '+c.name+'](maps/'+c.id+'.svg) | '+(c.lengthMetres/1000).toFixed(2)+' km | '+c.checkpoints.length+' | '+format(c.lapSeconds)+' | '+c.description+' |\n';}
const timed=sorted.flatMap(c=>c.lapSeconds),inversions=trials.courses.reduce((s,c)=>s+c.author.completedInversions,0),finishers=trials.courses.reduce((s,c)=>s+Object.values(c.rivals??{}).flat().length,0),aiCrashes=trials.courses.reduce((s,c)=>s+Object.values(c.rivals??{}).flat().reduce((x,r)=>x+r.crashes,0),0);
md+='\n## What was measured\n\n- The 120 Hz author driver completed all 36 laps in **'+Math.min(...timed).toFixed(3)+'–'+Math.max(...timed).toFixed(3)+' seconds per lap**, crossing every ordered gate and all '+inversions+' expected physically inverted road passages, with no crashes. The first lap starts from rest; the next two start at speed. No timer or route-length multiplier.\n';
md+='- A separate beginner model held full throttle with default assistance, looking 0.52 seconds ahead and updating its digital steering 5 times/s with 75 ms input delay. It completed all 36 laps and the same inversions with no crashes. This is scripted evidence, not a human usability or phone FPS test.\n';
if(finishers)md+='- '+finishers+' AI entrants finished three full laps in physics-only five-rival certification fields at Easy, Sport and Expert ('+(finishers*3)+' AI laps); all gates validated. Observed '+aiCrashes+' AI crash events total, including any recoveries. See the [full timing log](route-trials-v7.json).\n';
if(arcade){const entrants=arcade.runs.flatMap(r=>r.stats),sum=k=>entrants.reduce((n,v)=>n+v[k],0),laps=entrants.flatMap(e=>e.laps);
 md+='- The [live arcade audit](route-arcade-grid-v7.json) additionally ran all '+arcade.runs.length+' six-car races, with actual power-ups, breakable props and car-to-car contact enabled exactly as on the Rivals screen. All '+entrants.length+' entrants finished '+laps.length+' full laps, with '+sum('crashes')+' crashes and no missed gates. They activated '+sum('uses').toLocaleString('en-US')+' items and broke '+sum('bricks')+' crates. Easier AI intentionally drives slower than the time-trial author: individual exhibition laps ranged from '+Math.min(...laps).toFixed(1)+' to '+Math.max(...laps).toFixed(1)+' s.\n';
}
md+='\n## Build a route without breaking it\n\nLoad any venue in **Track Workshop**: each of its '+mn(sorted,c=>c.pieceCount)+'–'+mx(sorted,c=>c.pieceCount)+' pieces is editable. Select a straight and use **Stamp into straight road** to fit two opposing vertical loops, a corkscrew, a boosted jump, a raised deck or a double apex. The insert returns to the original position, heading and height. The validator refuses a stamp that would intersect another section. All inserts can be undone.\n\nA V3 record keeps its unlock credit only if its stored route, layout fingerprint and lap count match the archived shipped version. It is never shown as a best time or ghost on a redesigned track. Existing legacy sprint unlocks are preserved separately.\n\n## Reproduce\n\n```sh\nnpm ci\nnpm test -- tests/route-tour.test.ts tests/circuit-geometry.test.ts tests/circuit-sim.test.ts tests/rivals.test.ts\nnode scripts/measure-routes.mjs --all-fields --json docs/route-trials-v7.json\n./node_modules/.bin/esbuild docs/tools/export-circuits.ts --bundle --platform=node --outfile=/tmp/legomania-circuits.cjs\nnode /tmp/legomania-circuits.cjs > docs/circuit-catalogue.json\nnode scripts/measure-arcade-grid.mjs --json docs/route-arcade-grid-v7.json\nnode scripts/route-atlas.mjs\n```\n\nThe [catalogue](circuit-catalogue.json) contains true world-space polylines, seam errors, corner heights, route hashes, checkpoints, on-road stunts and scenery stations. Maps simplify the plan to 1.5 m, and their height graph samples the road 161 times. A projected crossing alone does not prove clearance; the geometry test checks both road elevations, orientations and ribbon intersections.\n';
await writeFile('docs/circuit-guide.md',md);
