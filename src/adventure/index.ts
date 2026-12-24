import './style.css';
import {DEFAULT_SETTINGS,type Settings,type CarState,type SimEventType} from '../core/contracts';
import type {CustomBuild} from '../core/customization';
import type {RaceVisualCar} from '../render';
import {drawCountyMap} from './map';
import {ACTIVITIES,DISTRICTS,PORTALS,SPAWN,districtAt,dist,p,type Form,type Point} from './world';
import {STEP,asCar,awardPrism,createDrive,loadProgress,nearActivity,nearPortal,progress,saveProgress,startActivity,tick,type Progress,type RoamEvent,type Controls} from './model';
import {CountyView} from './view';
export interface RoamRoom{readonly snapshot:{collected?:string[]};update(car:CarState,appearance:{body:number;color:string}):void;collect(id:string):Promise<unknown>;renderCars(car:CarState):RaceVisualCar[]}
export interface DriveFrame{paused:boolean;car:CarState;dt:number;form:Form;events:RoamEvent[]}
export interface AdventureOptions{settings?:Partial<Settings>;body?:number;color?:string;build?:CustomBuild|null;online?:RoamRoom|null;onExit?:()=>void;onRace?:(trackId:string)=>void;onProgress?:(p:Progress)=>void;onDrive?:(f:DriveFrame)=>void}
const audioIDs:Partial<Record<RoamEvent['type'],SimEventType>>={jump:'jump',land:'landing',boost:'boost',gate:'checkpoint',collect:'brick',smash:'brick',collide:'crash',win:'perfect'};
const formText:Record<Form,string>={street:'STREET RACER',offroad:'TRAIL BUGGY',boat:'JET BOAT'};
const name=(id?:string)=>ACTIVITIES.find(x=>x.id===id)?.name||'Challenge';
function getStorage(){try{return window.localStorage}catch{return undefined}}
/** Standalone, reversible mount. Parent retains audio ownership and decides when/how to enter shared race courses. */
export function mountAdventure(host:HTMLElement,opts:AdventureOptions={}){
 const settings:Settings={...DEFAULT_SETTINGS,...opts.settings,keys:{...DEFAULT_SETTINGS.keys,...opts.settings?.keys}},store=getStorage();let s=createDrive(loadProgress(store));
 const scene=document.createElement('section');scene.className='prism-county';scene.tabIndex=-1;scene.setAttribute('aria-label','Prism County free drive');scene.innerHTML=`
 <div class="pc-world"></div><div class="pc-hud"><div class="pc-titlebar"><button class="pc-pause" aria-label="Pause free drive">Ⅱ</button><div class="pc-title"><span class="pc-eyebrow">Prism County · Free drive</span><strong class="pc-district"></strong></div></div>
 <div class="pc-topright"><button class="pc-mapopen" aria-label="Open county map"><canvas class="pc-minimap" aria-hidden="true"></canvas><small>MAP / M</small></button><span class="pc-counters"></span></div>
 <div class="pc-status"></div><div class="pc-toast" role="status" aria-live="polite"></div>
 <button class="pc-context" hidden></button><div class="pc-speed"><strong>0</strong> <small>KM/H</small><span>STREET RACER</span><i class="pc-boostbar"><i></i></i></div>
 <div class="pc-controls">WASD / arrows: drive · Shift: boost · Space: hop · E: interact · M: map</div>
 <div class="pc-touch pc-left"><button data-key="left" aria-label="Steer left">◀</button><button data-key="right" aria-label="Steer right">▶</button></div>
 <div class="pc-touch pc-right"><div class="pc-stack"><button class="pc-little" data-key="hop" aria-label="Hop">HOP</button><button class="pc-brake" data-key="brake" aria-label="Brake or reverse">BRK</button></div><div class="pc-stack"><button class="pc-little" data-key="boost">BOOST</button><button class="pc-go" data-key="gas" aria-label="Accelerate">GO</button></div></div></div>
 <div class="pc-modal" role="dialog" aria-modal="true" aria-label="Prism County menu" hidden><div class="pc-sheet"></div></div>`;host.append(scene);
 const $=<T extends HTMLElement>(q:string)=>scene.querySelector<T>(q)!;
 const hud=$('.pc-hud'),world=$('.pc-world'),modal=$('.pc-modal'),sheet=$('.pc-sheet'),district=$('.pc-district'),stats=$('.pc-counters'),status=$('.pc-status'),toast=$('.pc-toast'),speed=$('.pc-speed strong'),veh=$('.pc-speed span'),meter=$('.pc-boostbar i'),context=$<HTMLButtonElement>('.pc-context'),mini=$<HTMLCanvasElement>('.pc-minimap');
 const view=new CountyView(world,settings,opts);let nav:Point|null=null,title='',mapIdx=0,modalMode:''|'pause'|'map'='',paused=false,dead=false,raf=0,last=0,acc=0,uiLag=0,tMsg=0,remoteCars:RaceVisualCar[]=[],totalPts=s.progress.points;
 const room=opts.online||null,pending=new Map<string,number>(),pressed=new Set<string>(),hold=new Map<number,string>();const appearance={body:opts.body||0,color:opts.color||'#ed312d'};const keys=new AbortController(),ls=keys.signal;
 let gamepadButtons=new Set<number>(),mapDir=0,navPress=0;const gcode=(n:number)=>gamepadButtons.has(n);
 const snd=(f:DriveFrame)=>{if(opts.onDrive)opts.onDrive(f)};
 const sync=()=>{saveProgress(s.progress,store);opts.onProgress?.(progress(s.progress));totalPts=s.progress.points};
 const announce=(txt:string,t=2.0)=>{toast.textContent=txt;tMsg=t};
 const bound=(v:number)=>Math.max(-1,Math.min(1,v));
 const shared=()=>Array.isArray(room?.snapshot?.collected)?room!.snapshot.collected!:undefined;
 function clearInput(){pressed.clear();hold.clear();scene.querySelectorAll<HTMLElement>('[data-held]').forEach(b=>delete b.dataset.held);acc=0;last=0}
 function stopAudio(){snd({paused:true,car:asCar(s),dt:0,form:s.form,events:[]})}
 function hide(){modal.hidden=true;modalMode='';paused=false;hud.removeAttribute('inert');clearInput();scene.focus({preventScroll:true})}
 function open(which:'pause'|'map'){if(dead)return;paused=true;modalMode=which;modal.hidden=false;hud.setAttribute('inert','');clearInput();stopAudio();drawSheet()}
 function closeAction(exit:boolean,track?:string){if(dead)return;api.destroy();if(track)opts.onRace?.(track);else if(exit)opts.onExit?.()}
 function act(){if(paused||dead)return;const i=nearActivity(s),gate=nearPortal(s);if(i>=0&&!s.session){startActivity(s,i);const a=ACTIVITIES[i];nav=null;announce(a.guide,3.2);uiLag=.3;return}if(gate&&!s.session&&opts.onRace){closeAction(false,gate.track);return}}
 function button(label:string,cb:()=>void,cl=''){const b=document.createElement('button');b.textContent=label;b.className=cl;b.addEventListener('click',cb);return b}
 function drawSheet(){
  if(!modalMode)return;sheet.replaceChildren();const head=document.createElement('div');head.className='pc-sheet-top';const cap=document.createElement('div');cap.innerHTML='<span class="pc-eyebrow">BRICK LEAGUE / PRISM COUNTY</span><h2></h2>';cap.querySelector('h2')!.textContent=modalMode==='map'?'County map':'Free drive paused';head.append(cap,button('Back',hide));sheet.append(head);
  if(modalMode==='pause'){const note=document.createElement('p');note.textContent='Prisms and activity records save on this device. Race entrances are the white squares on your map.';sheet.append(note);const actions=document.createElement('div');actions.className='pc-actions';actions.append(button('Resume driving',hide,'pc-primary'),button('County map',()=>open('map')));
   if(s.session)actions.append(button('Abandon challenge',()=>{s.session=null;nav=null;hide();announce('Challenge ended. Explore freely.')}));
   actions.append(button('Recover car',()=>{s=createDrive(s.progress);nav=null;hide();announce('Back at the festival grid.')}),button('Return to festival',()=>closeAction(true)));sheet.append(actions);queueMicrotask(()=>actions.querySelector('button')?.focus());return}
  const body=document.createElement('div');body.className='pc-mapbody';const canvas=document.createElement('canvas');canvas.className='pc-bigmap';canvas.setAttribute('aria-label','County roads, race entrances, activities, remaining prisms and your position');canvas.setAttribute('role','img');const list=document.createElement('div');list.className='pc-activities';
  ACTIVITIES.forEach((a,i)=>{const b=button((i+1)+'. '+a.name+(s.progress.completedActivities.includes(a.id)?' ✓':''),()=>{mapIdx=i;drawSheet()});b.style.setProperty('--color',DISTRICTS[i].color);b.setAttribute('aria-pressed',String(i===mapIdx));list.append(b)});body.append(canvas,list);sheet.append(body);
  const a=ACTIVITIES[mapIdx],note=document.createElement('p');note.className='pc-details';note.textContent=DISTRICTS[mapIdx].name+' · '+a.guide+' '+a.limit+'s limit.'+(s.progress.best[a.id]?' Best: '+s.progress.best[a.id]!.toFixed(1)+'s.':'');sheet.append(note);
  const legend=document.createElement('small');legend.className='pc-hint';legend.textContent='▲ You  ·  ● Activities  ·  ■ Race gates  ·  ◆ Prisms'+(room?'  ·  Pink: crew':'');sheet.append(legend);
  const ac=document.createElement('div');ac.className='pc-actions';ac.append(button('Set waypoint',()=>{nav=a.start;title=a.name;hide();announce('Route marked: '+a.name)},'pc-primary'));
  if(!s.session&&!room)ac.append(button('Fast travel to start',()=>{s=createDrive(s.progress,{...a.start,yaw:a.yaw});nav=null;hide();announce('Arrived. Start '+a.name+' when ready.')}));
  if(nav)ac.append(button('Clear waypoint',()=>{nav=null;hide()}));sheet.append(ac);requestAnimationFrame(()=>{if(!dead&&modalMode==='map'&&canvas.isConnected)drawCountyMap(canvas,s,a.start,true,shared(),remoteCars.map(r=>r.car.pos))});queueMicrotask(()=>list.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus());
 }
 const tabStops=()=>[...sheet.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
 function advanceFocus(dir:number){const arr=tabStops();if(!arr.length)return;const i=Math.max(0,arr.indexOf(document.activeElement as HTMLButtonElement));arr[(i+dir+arr.length)%arr.length].focus()}
 const mediaKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight','KeyE','KeyM','Escape',...Object.values(settings.keys)]);
 window.addEventListener('keydown',e=>{if(dead)return;if(modalMode&&(e.key==='Tab'||e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();e.stopImmediatePropagation();advanceFocus(e.shiftKey||e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:1);return}if(!mediaKeys.has(e.code)||e.ctrlKey||e.metaKey||e.altKey)return;
  if(modalMode&&['Space','Enter','NumpadEnter'].includes(e.code))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){if(e.code==='Escape'){if(paused)hide();else open('pause');return}if(e.code==='KeyM'){if(modalMode==='map')hide();else open('map');return}if(e.code==='KeyE'){if(!paused)act();return}}if(!paused)pressed.add(e.code);
 },{capture:true,signal:ls});
 window.addEventListener('keyup',e=>{pressed.delete(e.code);if(mediaKeys.has(e.code)&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.code!=='Space')e.stopImmediatePropagation()},{capture:true,signal:ls});
 const pcTouch=[...scene.querySelectorAll<HTMLElement>('[data-key]')];for(const b of pcTouch){const key=b.dataset.key!;
  b.addEventListener('pointerdown',e=>{e.preventDefault();hold.set(e.pointerId,key);b.dataset.held='true';try{b.setPointerCapture(e.pointerId)}catch{}},{signal:ls});
  const release=(e:PointerEvent)=>{hold.delete(e.pointerId);if(![...hold.values()].includes(key))delete b.dataset.held};
  b.addEventListener('pointerup',release,{signal:ls});b.addEventListener('pointercancel',release,{signal:ls});b.addEventListener('lostpointercapture',release,{signal:ls})}
 $('.pc-pause').addEventListener('click',()=>open('pause'),{signal:ls});$('.pc-mapopen').addEventListener('click',()=>open('map'),{signal:ls});context.addEventListener('click',act,{signal:ls});
 window.addEventListener('blur',()=>{if(!paused&&!dead)open('pause')},{signal:ls});document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused&&!dead)open('pause')},{signal:ls});
 function poll():Controls{let g:Gamepad|undefined;try{g=Array.from(navigator.getGamepads?.()||[]).find((p):p is Gamepad=>!!p&&p.connected)}catch{}
 const old=gamepadButtons;gamepadButtons=new Set<number>();if(g)g.buttons.forEach((b,i)=>{if(b.pressed||b.value>.52)gamepadButtons.add(i)});
 const rise=(n:number)=>gcode(n)&&!old.has(n);
 if(rise(9)||rise(1)){if(paused)hide();else open('pause')}
 else if(rise(3)){if(modalMode==='map')hide();else open('map')}
 else if(rise(0)){if(paused)(document.activeElement as HTMLElement)?.click();else act()}
 const x=g?.axes[0]||0,y=g?.axes[1]||0;const d=gcode(12)||gcode(14)||y<-.6||x<-.6?-1:gcode(13)||gcode(15)||y>.6||x>.6?1:0;
 if(paused&&d&&(d!==mapDir||performance.now()-navPress>310)){advanceFocus(d);navPress=performance.now()}mapDir=d;
 const ht=new Set(hold.values()),yes=(key:string,...alt:string[])=>ht.has(key)||alt.some(k=>pressed.has(k));
 return {steer:bound((yes('right','KeyD','ArrowRight',settings.keys.right)||gcode(15)?1:0)-(yes('left','KeyA','ArrowLeft',settings.keys.left)||gcode(14)?1:0)+(Math.abs(x)>.12?x:0)),
 gas:Math.max(yes('gas','KeyW','ArrowUp',settings.keys.gas)?1:0,g?.buttons[7]?.value||0),brake:Math.max(yes('brake','KeyS','ArrowDown',settings.keys.brake)?1:0,g?.buttons[6]?.value||0),hop:yes('hop','Space')||gcode(2),boost:yes('boost','ShiftLeft','ShiftRight')||gcode(5)}
 }
 function onEvents(ev:RoamEvent[]){for(const e of ev){if(e.type==='collect'&&e.id){const id=e.id;if(room){if(pending.has(id)&&s.time-pending.get(id)!<1.08)continue;pending.set(id,s.time);room.update(asCar(s),appearance);room.collect(id).then(()=>{if(dead)return;if(awardPrism(s,id)){sync();announce('Prism secured · +10',1.2)}}).catch(()=>{/* retry when still nearby, never credit a rejected claim */})}else announce('Prism secured · +10',1.15)}
  if(e.type==='transform')announce(formText[s.form],.95);if(e.type==='win')announce(name(e.id)+' complete · '+(e.value||0).toFixed(1)+'s',3.6);if(e.type==='timeout')announce('Time up. Return to the start to retry.',2.3);
  if(e.type==='land'&&e.id==='ramp'&&e.value&&e.value>=7&&s.session)announce('Landed '+e.value.toFixed(1)+' m',1.15);
 }}
 function drawHUD(){const D=districtAt(s);scene.style.setProperty('--district',D.color);district.textContent=D.name;speed.textContent=String(Math.round(Math.abs(s.speed)*3.6));veh.textContent=formText[s.form];meter.style.transform='scaleX('+s.boostMeter.toFixed(3)+')';
 stats.textContent=(room?'CREW ◆ '+(shared()?.length||0)+'/24':'◆ '+s.progress.collectedIds.length+'/24')+'   ·   '+s.progress.completedActivities.length+'/4';const active=s.session;if(active){const a=ACTIVITIES[active.index];status.textContent=a.name+' · '+(a.kind==='jump'?(active.launched?'In the air!':'Land 18 m'):(active.count+'/'+a.targets.length+' '+(a.kind==='smash'?'crates':'gates')))+' · '+Math.max(0,a.limit-active.time).toFixed(1)+'s';
  nav=a.kind==='smash'?a.targets.find((_x,i)=>!active.crates.includes(i))||null:a.kind==='jump'?a.targets[active.launched?2:1]:a.targets[active.count]||null;title=a.name
 }else {if(nav&&dist(s,nav)<6)nav=null;if(nav)status.textContent=title+' · '+Math.round(dist(s,nav))+' m';else status.textContent=room?'Crew free drive · shared prisms':''}
 const a=nearActivity(s),r=nearPortal(s);const ctx=!active&&(a>=0?'Start '+ACTIVITIES[a].name:r&&opts.onRace?'Enter '+r.track+' race':'');context.hidden=!ctx;context.textContent=ctx||'';
 drawCountyMap(mini,s,nav,false,shared(),remoteCars.map(v=>v.car.pos));
 }
 function frame(t:number){if(dead)return;const input=poll();if(dead)return;const dt=last?Math.min(.09,Math.max(0,(t-last)/1000)):0;last=t;
  if(!paused){acc+=dt;const ev:RoamEvent[]=[];let n=0;while(acc>=STEP&&n++<9){tick(s,input,STEP,shared());ev.push(...s.events);acc-=STEP}
   if(n>=9)acc=Math.min(acc,STEP);onEvents(ev);if(s.progress.points!==totalPts||ev.some(e=>e.type==='win'))sync();if(ev.some(e=>e.type==='win'||e.type==='timeout'))nav=null;
   const car=asCar(s);car.events=ev.flatMap(e=>audioIDs[e.type]?[{type:audioIDs[e.type]!,time:s.time,block:0,value:e.value,detail:e.id}]:[]);room?.update(car,appearance);remoteCars=room?.renderCars(car)||[];
   view.render(s,dt,shared(),remoteCars,nav);snd({paused:false,car,dt,events:ev,form:s.form});uiLag+=dt;tMsg-=dt;if(tMsg<=0)toast.textContent='';if(uiLag>.09||ev.length||!s.tick){drawHUD();uiLag=0}
  }
  if(!dead)raf=requestAnimationFrame(frame)
 }
 const api={destroy(){if(dead)return;dead=true;cancelAnimationFrame(raf);stopAudio();saveProgress(s.progress,store);keys.abort();view.dispose();scene.remove()},pause(){if(!dead)open('pause')},resume(){if(!dead)hide()},diagnostics:()=>({graphics:view.diagnostics(),form:s.form,district:districtAt(s).name,progress:progress(s.progress),tick:s.tick,paused}),getState:()=>({x:s.x,y:s.y,z:s.z,yaw:s.yaw,form:s.form,activity:s.session&&ACTIVITIES[s.session.index].id})};
 if(!opts.onRace)scene.dataset.racePortals='disabled';drawHUD();scene.focus({preventScroll:true});raf=requestAnimationFrame(frame);return api;
}
export default mountAdventure;
