/**
 * Optional offline QA using REAL game Renderer & materials through native ES3 (or faithful canvas fallback).
 * npm --prefix /tmp/festivalqa install @napi-rs/canvas webgl-node, then:
 * VIS_QA_DEPENDENCIES=/tmp/festivalqa node tests/render-native.mjs /tmp/game-proof [K1,Y1,...]
 * No generated promotional reference is an input. Exports ordinary gameplay frames only.
 */
import {build} from 'esbuild';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';import {mkdirSync,writeFileSync} from 'node:fs';import {resolve} from 'node:path';
const out=resolve(process.argv[2]||'/tmp/legomania-render'),ids=(process.argv[3]||'K1').split(','),W=+(process.env.W||900),H=+(process.env.H||506),soft=process.env.SOFT==='1',bench=process.env.BENCH==='1';
mkdirSync(out,{recursive:true});const file=resolve(out,'harness.mjs');
await build({stdin:{contents:"export {Renderer} from './src/render';export {parseTrack,sampleTrack,campaign} from './src/track';export {createCar,botInput,stepCar} from './src/sim';export {DEFAULT_SETTINGS} from './src/core/contracts';",resolveDir:process.cwd(),sourcefile:'qa.ts'},outfile:file,platform:'node',bundle:true,format:'esm',logLevel:'silent'});
const {Renderer,campaign,parseTrack,sampleTrack,createCar,botInput,stepCar,DEFAULT_SETTINGS}=await import(pathToFileURL(file));
const req=createRequire((process.env.VIS_QA_DEPENDENCIES||'/tmp/festivalqa')+'/package.json'),{createCanvas}=req('@napi-rs/canvas'),{createWebGL2Context}=req('webgl-node');
const sc=soft?null:createWebGL2Context(W,H),gl=sc?.gl;
function canvas(c){c.style??={};c.dataset={};c.setAttribute=()=>{};c.addEventListener=()=>{};c.removeEventListener=()=>{};c.remove=()=>{};Object.defineProperty(c,'clientWidth',{get:()=>W,configurable:true});Object.defineProperty(c,'clientHeight',{get:()=>H,configurable:true});return c}
const cv=()=>canvas(createCanvas(16,16));let first=true;const main=canvas(soft?createCanvas(W,H):sc.canvas);
if(gl){main.getContext=(name)=>name==='webgl2'?gl:null;
 const original=gl.texSubImage2D.bind(gl);gl.texSubImage2D=(...a)=>{const s=a[6];if(a.length===7&&s&&typeof s.getContext==='function'&&gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL)){const tmp=createCanvas(s.width,s.height),g=tmp.getContext('2d');g.translate(0,s.height);g.scale(1,-1);g.drawImage(s,0,0);a[6]=tmp}return original(...a)};
}else{const get=main.getContext.bind(main);main.getContext=(n,o)=>n==='webgl2'?null:get(n,o)}
let fresh=soft?2:1;globalThis.document={createElement:()=>fresh-->0?main:cv(),createElementNS:()=>cv()};globalThis.devicePixelRatio=1;globalThis.window={devicePixelRatio:1};globalThis.getComputedStyle=()=>({position:'relative'});globalThis.self={requestAnimationFrame(){},cancelAnimationFrame(){}};globalThis.ImageData=req('@napi-rs/canvas').ImageData;
const host={clientWidth:W,clientHeight:H,append(){},style:{}},errors=[],warn=console.error;console.error=(...m)=>{errors.push(m.join(' '));warn(...m)};
const render=new Renderer(host),settings={...DEFAULT_SETTINGS,quality:process.env.LOW==='1'?'low':'high',camera:'chase'};
const sample=(tr,s,x=0,boost=0)=>{const at=sampleTrack(tr,Math.max(0,Math.min(tr.length-.01,s))),c=createCar(tr);return{...c,...at,pos:{x:at.pos.x+at.right.x*x,y:at.pos.y+at.right.y*x+.04,z:at.pos.z+at.right.z*x},lateral:x,time:3,boost,speed:36,events:[]}};
function pixels(){const p=new Uint8Array(W*H*4);
 if(!gl){p.set(main.getContext('2d').getImageData(0,0,W,H).data);return p}
 gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,p);const flip=new Uint8Array(p.length);for(let j=0;j<H;j++)flip.set(p.subarray(j*W*4,(j+1)*W*4),(H-1-j)*W*4);return flip}
function shot(name){const p=pixels(),c=createCanvas(W,H),g=c.getContext('2d'),im=g.createImageData(W,H);im.data.set(p);g.putImageData(im,0,0);writeFileSync(out+'/'+name+'.png',c.toBuffer('image/png'));return p}
const delta=(a,b)=>{let sum=0,n=0;for(let i=0;i<a.length;i+=4){const d=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);sum+=d;if(d>6)n++}return{meanRGB:+(sum/(W*H*3)).toFixed(3),changedPixelFraction:+(n/(W*H)).toFixed(4)}};
const report={native:gl?.getParameter(gl.RENDERER)||'Canvas CPU',resolution:[W,H],settings,tracks:[]};
for(const id of ids){
 const tr=parseTrack(campaign.find(c=>c.id===id)),t=performance.now();render.setTrack(tr,settings);const build=Math.round(performance.now()-t);render.setPresentation('race');
 const loop=tr.blocks.find(b=>b.code==='LOOP'),signature=tr.blocks.find(b=>['LOOP','CORK','WALL'].includes(b.code)),near=process.env.S?+process.env.S:signature?Math.max(17,signature.start-38):18,c=sample(tr,near);
 const rival=[{id:1,body:1,color:'#1476ef',name:'Axle',car:sample(tr,near+15,3.2,.5)},{id:2,body:2,color:'#ffcc09',name:'Pip',car:sample(tr,near+27,-2.75,.7)}];render.setRaceCars(rival);
 const times=[];let last;const backend=render.backend,original=backend.frame.bind(backend);backend.frame=(f,s)=>{last=f;return original(f,s)};function frame(car,dt=0){const t=performance.now();render.render(car,null,settings,dt);gl?.finish();times.push(performance.now()-t)}
 frame(c);shot(id+'-race');render.cam=null;frame({...c,boost:.7},.06);const frozen={...last};function draw(f){const t=performance.now();original(f,settings);gl?.finish();times.push(performance.now()-t)}
 // Compare only the signal under test. Camera, gameplay pose, GI, rivals & FOV are held exactly fixed.
 draw({...frozen,jets:frozen.jets.filter((_j,i)=>i>0)});const img=shot(id+'-no-player-boost');draw(frozen);const plus=shot(id+'-boost'),dj=delta(img,plus);
 draw({...frozen,clock:frozen.clock+.26});const tm=delta(plus,shot(id+'-boost-motion'));draw(frozen);
 const stats=render.diagnostics();let gi;
 if(!soft){const v=backend.festival.gain,old=v.value;v.value=0;backend.lastMirror=-1;draw(frozen);const none=shot(id+'-without-bounce');v.value=old;backend.lastMirror=-1;draw(frozen);gi=delta(none,shot(id+'-with-bounce'));if(gi.changedPixelFraction<.001)throw Error('No visible first-bounce delta '+id);}
 if(!soft&&settings.quality==='low'&&stats.roadReflection)throw Error('Low mode paid for a planar reflection');
 if(stats.jetPairs!==3||dj.changedPixelFraction<.0002||tm.changedPixelFraction<.0001)throw Error('Missing live exhaust effect '+id+': '+JSON.stringify({stats,dj,tm}));
 if(loop){render.cam=null;frame(sample(tr,(loop.start+loop.end)*.5));shot(id+'-inversion');if(render.diagnostics().roadReflection)throw Error('Crown incorrectly samples a planar reflection '+id);if(process.env.DEBUG_INVERSION&&!soft){const bb=render.backend,sh=bb.gl.shadowMap.enabled;bb.gl.shadowMap.enabled=false;bb.lastMirror=-1;draw(last);shot(id+'-inversion-noshadow');bb.gl.shadowMap.enabled=sh;
 const oldGain=bb.festival.gain.value;bb.festival.gain.value=0;bb.lastMirror=-1;draw(last);shot(id+'-inversion-nogi');bb.festival.gain.value=oldGain;
 const snap={...last,shadow:null};draw(snap);shot(id+'-inversion-nomirror');}}
 render.cam=null;frame(sample(tr,6));const grid=shot(id+'-grid'),gridPose={...last},gridStats=render.diagnostics();let reflectionDelta;
 if(soft||settings.quality!=='low'){
  if(soft){backend.reflectionEnabled=false;draw(gridPose);backend.reflectionEnabled=true;}
  else{const saved=backend.roadReflection;backend.roadReflection=()=>{backend.festival.showReflection.value=0};draw(gridPose);backend.roadReflection=saved;}
  const flat=shot(id+'-grid-no-reflection');reflectionDelta=delta(grid,flat);
  draw(gridPose);
  if(gridStats.roadReflection&&reflectionDelta.changedPixelFraction<.002)throw Error('Grid reflection did not affect visible road '+id);
 }
 if(process.env.ARCADE_PROOF==='1'){
  // Real track-relative props, same camera and simulation state, no generated overlay.
  const objects=[{id:1,kind:'pickup',item:'turbo',s:18,lateral:0,active:true},{id:2,kind:'crate',s:22,lateral:-3,active:true},{id:3,kind:'trap',s:16,lateral:3,active:true}];
  render.setArcadeObjects(objects);render.cam=null;frame(sample(tr,6));const active=shot(id+'-arcade-active');
  render.setArcadeObjects(objects.map(o=>({...o,active:false})));render.cam=null;frame(sample(tr,6));const hidden=shot(id+'-arcade-inactive');
  const deltaObjects=delta(active,hidden);if(deltaObjects.changedPixelFraction<.001)throw Error('Arcade object visibility switch did not change frame '+id);
  console.log('arcade render',id,JSON.stringify(deltaObjects));render.setArcadeObjects([]);
 }
 // Other public gallery viewpoints use actual fixed-tick drives, rather than placing a car in mid-air.
 if(process.env.VIEWS==='1'){
  const select={K1:['LOOP','TOAST'],K2:['J2','CORK'],K3:['J3','TOAST'],Y1:['J1','CORK'],Y2:['LOOP','LOG'],Y3:['CHOMP','CAN'],A1:['FAN','CORK'],A2:['CAN','J3'],A3:['WALL','FAN'],B1:['SOAP','J2'],B2:['DUCK','WALL'],B3:['CORK','CAN']}[id];
  const shots=select.flatMap((key,i)=>{const e=tr.blocks.find(b=>b.code===key);if(!e)return[];return [-7,.32,.62].map((k,n)=>({at:k<0?e.start+k:e.start+(e.end-e.start)*k,key:`${i}-${n}-${key}`,cam:n===0?'chase':n===1?'far':'hood'}))}).sort((a,b)=>a.at-b.at);
  const gallery=[];render.setRaceCars([]);let actual=createCar(tr,1);
  for(let i=0;shots.length&&i<37000;i++){actual=stepCar(tr,actual,botInput(tr,actual));while(shots.length&&actual.s>=shots[0].at&&!actual.crashed){
   const sh=shots.shift();render.cam=null;settings.camera=sh.cam;frame(actual);shot(id+'-'+sh.key);
   gallery.push({file:id+'-'+sh.key,camera:sh.cam,tick:actual.tick,at:actual.s,airborne:actual.airborne,speed:actual.speed});
  }if(actual.finished)break}settings.camera='chase';writeFileSync(out+'/'+id+'-drive.json',JSON.stringify(gallery));}
 if(bench)for(let i=0;i<18;i++)frame(sample(tr,near+i*.55,0,.6),1/60);
 const item={id,buildMs:build,stats,gridStats,reflectionDelta,boostDelta:dj,motionDelta:tm,giDelta:gi,drawWallMs:times.map(n=>+n.toFixed(1))};console.log(JSON.stringify(item));report.tracks.push(item);backend.frame=original;
}
render.dispose();sc?.destroy();report.errors=errors;writeFileSync(out+'/report.json',JSON.stringify(report,null,2));if(errors.some(e=>/shader error|GL_INVALID|program.*not valid|compile_status|invalid_operation/i.test(e)))process.exitCode=2;
