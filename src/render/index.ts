import type {CarState,Settings,Track,GhostSample,Vec3,BlockCode} from '../core/contracts';
import type {CustomBuild,CustomBrick,StickerId} from '../core/customization';
import {sampleTrack} from '../track';
import {hazardPose} from '../sim';
import {V,I,Builder,part,add,sub,scale,turn,orient,axis,ax,ay,az,mul,unit,cross,dot,mix,len,clamp,lerpColor,shade,rand,palette,type Part,type Quat} from './geometry';
import {carModel,type Actor} from './props';
import {makeStage,type Stage} from './stage';
import type {Backend,CameraPose,SceneFrame,Decal,Report,CarShadow,Jet} from './backend';
import {GPU} from './gpu';
import {Software} from './software';
export interface ArcadeVisualObject {id:number|string;kind:'pickup'|'crate'|'trap';item?:'turbo'|'shield'|'trap';s:number;lateral:number;active:boolean}
export interface RaceVisualCar {id:number;name:string;color:string;body:number;car:CarState}
type Mode='title'|'countdown'|'race'|'finish'|'garage';
type Particle={p:Vec3;v:Vec3;life:number;ttl:number;size:number;color:number;spin:number;shape:Part['shape'];soft:boolean;flat:boolean};
type Mark={p:Vec3;q:Quat;age:number};
type BodyCache={parts:Part[];decals:Decal[]};
const UP=V(0,1),WHITE=0xffe6ba,defaultPaint=0xe51a22,holos=[0x53efca,0xe5a4ff],cbHolos=[0x21c3ff,0xffb23c];
const color=(v:string|undefined,fallback=defaultPaint)=>{if(!v)return fallback;return /^#?[0-9a-f]{6}$/i.test(v)?parseInt(v.replace('#',''),16):(/^#?[0-9a-f]{3}$/i.test(v)?parseInt(v.replace('#','').split('').map(x=>x+x).join(''),16):fallback)};
const local=(p:Part,origin:Vec3,q:Quat):Part=>({...p,p:add(origin,turn(q,p.p)),q:mul(q,p.q)});
function customBlocks(items:CustomBrick[],driver:boolean,seat=1.25){const ps:Part[]=[],ds:Decal[]=[];for(const item of items.slice(0,96)){if(![item.x,item.y,item.z,item.w,item.h,item.d].every(Number.isFinite)||Math.min(item.w,item.h,item.d)<=0)continue;
  const q=ay(item.rotation*Math.PI/180),t=driver?V(0,seat,.05):V(),p=add(t,V(item.x,item.y,item.z)),c=color(item.color),b=new Builder(p,q);const tag=driver?'customDriver':'custom';
  switch(item.shape){case'stud':b.shape('stud',0,0,0,item.w,item.h,item.d,c);break;case'round':b.cyl(0,0,0,item.w,item.h,item.d,c);break;case'tile':b.box(0,0,0,item.w,item.h,item.d,c);break;case'wedge':b.shape('wedge',0,0,0,item.d,item.h,item.w,c,ay(Math.PI/2));break;case'slope':b.shape('wedge',0,0,0,item.w,item.h,item.d,c);break;default:{const nx=clamp(Math.round(item.w/.38),1,5),nz=clamp(Math.round(item.d/.38),1,6);b.block(0,0,0,item.w,item.h,item.d,c,nx,nz)}}
  for(const piece of b.parts){piece.tag=tag;ps.push(piece)}if(item.sticker&&item.sticker!=='none'){
   const max=Math.min(item.w,item.d)*.78,slope=item.shape==='slope'||item.shape==='wedge',plane=mul(q,item.shape==='wedge'?ay(Math.PI/2):I);
   const decals:Decal[]=[{p:b.at(0,(slope?0:item.h/2)+.012,0),q:mul(plane,ax(-Math.PI/2-(slope?Math.atan2(item.h,item.shape==='wedge'?item.w:item.d):0))),w:max,h:max,id:item.sticker}];
   const sideSize=Math.min(item.h,item.d)*.82,frontSize=Math.min(item.w,item.h)*.82;
   if(!slope){for(const sign of [-1,1])decals.push({p:b.at(sign*(item.w/2+.009),0,0),q:mul(q,ay(sign*Math.PI/2)),w:sideSize,h:sideSize,id:item.sticker});}
   for(const sign of [-1,1])if(!slope||sign===1)decals.push({p:b.at(0,0,sign*(item.d/2+.008)),q:mul(q,ay(sign>0?0:Math.PI)),w:frontSize,h:frontSize,id:item.sticker});
   ds.push(...decals.filter(d=>d.w>.045));
  }
 }return{parts:ps,decals:ds}}
const stockDecals=():Decal[]=>[{p:V(0,1.777,-.75),q:ax(-Math.PI/2),w:.41,h:.41,id:'number7'},{p:V(.02,1.266,1.39),q:ax(-Math.PI/2),w:.54,h:.54,id:'bolt'},...[-1,1].map(s=>({p:V(s*1.171,.95,-.15),q:ay(s*Math.PI/2),w:.48,h:.39,id:'flame' as StickerId}))];
function seatHeight(build:CustomBuild|null){
 if(!build?.car.length)return 1.25;let top=.46;
 for(const p of build.car){const swapped=p.rotation%180!==0,w=swapped?p.d:p.w,d=swapped?p.w:p.d;if(Math.abs(p.x)>.5*w+.002||Math.abs(p.z-.05)>.5*d+.002)continue;
  if(p.shape==='slope'||p.shape==='wedge'){const th=(p.rotation+(p.shape==='wedge'?90:0))*Math.PI/180;const z=(-p.x)*Math.sin(th)+(.05-p.z)*Math.cos(th),rise=p.shape==='wedge'?p.w:p.d;top=Math.max(top,p.y+clamp(z/rise,-.5,.5)*p.h);}
  else top=Math.max(top,p.y+p.h/2+(['plate','brick'].includes(p.shape)?Math.min(p.w,p.d)*.022:0));
 }return top;
}
const driverTags=new Set(['driver','head','hair','armL','armR']);
function stock(w:number,c:number,custom:CustomBuild|null):BodyCache{let ps=carModel(w,c);let decals=stockDecals();const seat=seatHeight(custom);
 if(custom?.car.length){ps=ps.filter((p,i)=>i===0||p.tag==='wheel'||p.tag==='hub'||p.tag==='exhaust'||p.tag==='exhaustOutlet'||(Math.abs(p.p.x)>=1.18&&p.p.y<.95)||(p.tag&&driverTags.has(p.tag))).map((p,i)=>i===0?{...p,p:V(0,.38,0),size:V(1.74,.16,3.66)}:p.tag&&driverTags.has(p.tag)?{...p,p:add(p.p,V(0,seat-.98,0))}:p);
  const a=customBlocks(custom.car,false);ps.push(...a.parts);decals=a.decals}
 if(custom?.driver.length){ps=ps.filter(p=>!p.tag||!driverTags.has(p.tag));const a=customBlocks(custom.driver,true,seat);ps.push(...a.parts);decals.push(...a.decals)}return{parts:ps,decals}
}
const trailPaint:Record<string,number[]>={'Spark':[0xffb13e,0xffd156,0xf76840],'Mint fizz':[0x82ffe4,0x26e9bd,0xc2fff2],'Party studs':[0xf667b8,0x59e8e2,0xffde64,0x8b74ff],'Gold dust':[0xffcd34,0xffea84,0xe49d38]};
const ghostParts=[part('brick',V(0,.71,-.04),V(1.82,.41,3.59),0xffffff),part('wedge',V(0,.98,.64),V(1.6,.48,1.83),0xffffff,ay(Math.PI)),part('ball',V(0,1.28,-.29),V(1.14,.78,1.11),0xffffff),part('brick',V(0,1.39,-1.6),V(2.05,.16,.39),0xffffff),...[-1,1].flatMap(s=>[-1.22,1.18].map(z=>part('tube',V(s*.98,.45,z),V(.9,.38,.9),0xffffff,az(Math.PI/2))))];
export class Renderer {
 private canvas:HTMLCanvasElement;private backend:Backend;private stageData:Stage|null=null;private track:Track|null=null;private clock=0;private lastTime=-1;private mode:Mode='race';private modeTime=0;private presentationT=0;private cam:CameraPose|null=null;private second:GhostSample|null=null;
 private arcadeObjects:readonly ArcadeVisualObject[]=[];private raceCars:readonly RaceVisualCar[]=[];private rivalModels=new Map<number,{paint:number;body:number;near:Part[];mid:Part[]}>();private rivalsVisible=0;
 private body=0;private paint=defaultPaint;private trail='classic';private custom:CustomBuild|null=null;private stock=stock(0,defaultPaint,null);
 private visibleDecals=0;private particles:Particle[]=[];private marks:Mark[]=[];private serial=1;private broken=new Set<number>();private shake=0;private squash=0;private snap=0;private sparks=0;private skid=0;private cpFlare=0;private lastCP=-1;private lastTicks=-1;private low=false;private elapsedFrame=0;private frameLimit=0;private controlDt=0;private worldReset=true;private dead=false;private fxLayer:HTMLCanvasElement;private fx2:CanvasRenderingContext2D|null;
 constructor(private host:HTMLElement){
  const mk=()=>{const c=document.createElement('canvas');c.style.cssText='width:100%;height:100%;display:block;touch-action:none;position:absolute;inset:0;';c.setAttribute('aria-label','Legomania driving view');return c};if(getComputedStyle(host).position==='static')host.style.position='relative';
  this.canvas=mk();host.append(this.canvas);
  let backend:Backend|undefined;try{const gl=this.canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});if(gl)backend=new GPU(this.canvas,gl)}catch(e){console.warn('Toy brick GPU renderer unavailable; switching to Canvas perspective.',e)}
  if(!backend){this.canvas.remove();this.canvas=mk();host.append(this.canvas);backend=new Software(this.canvas)}
  this.backend=backend;this.canvas.dataset.renderer=this.backend.kind;
  this.fxLayer=mk();this.fxLayer.style.pointerEvents='none';this.fxLayer.setAttribute('aria-hidden','true');host.append(this.fxLayer);this.fx2=this.fxLayer.getContext('2d');this.canvas.addEventListener('webglcontextlost',this.contextLost)
 }
 private contextLost=(e:Event)=>{e.preventDefault();if(this.dead)return;this.canvas.removeEventListener('webglcontextlost',this.contextLost);this.backend.dispose();const next=document.createElement('canvas');next.style.cssText=this.canvas.style.cssText;next.setAttribute('aria-label','Legomania driving view');this.canvas.replaceWith(next);this.canvas=next;this.backend=new Software(next);next.dataset.renderer=this.backend.kind;this.worldReset=true};
 setTrack(t:Track,s:Settings){if(!t.samples.length)return;if(this.track!==t||this.worldReset){this.stageData=makeStage(t);this.backend.stage(this.stageData,t,s)}this.worldReset=false;this.track=t;this.cam=null;this.lastTime=-1;this.lastTicks=-1;this.resetFx();this.second=null;this.setRaceCars([]);this.setArcadeObjects([])}
 private resetFx(){this.particles.length=0;this.marks.length=0;this.broken.clear();this.shake=0;this.squash=0;this.snap=0;this.cpFlare=0;this.sparks=0;this.skid=0;this.lastCP=-1}
 setAppearance(body:number,paint:string,trail:string){const b=clamp(Math.floor(Number(body)||0),0,5),c=color(paint);this.trail=trail||'classic';if(b!==this.body||c!==this.paint){this.body=b;this.paint=c;this.stock=stock(this.body,this.paint,this.custom)}}
 setCustomBuild(build:CustomBuild|null){this.custom=build;this.stock=stock(this.body,this.paint,build)}
 setPresentation(mode:Mode,t?:number){if(this.mode!==mode){this.mode=mode;this.modeTime=0;if(mode==='garage'||mode==='title')this.cam=null}if(t!==undefined)this.presentationT=t}
 setSecondaryGhost(g:GhostSample|null){this.second=g}
 /** Live opponents are opaque, independent vehicles, not record ghosts. Input poses use the solver's world coordinates. */
 setRaceCars(cars:readonly RaceVisualCar[]){this.raceCars=cars;if(!cars.length){this.rivalsVisible=0;this.rivalModels.clear()}}
 /** Gameplay owns placement and availability; only draw the reported live items. */
 setArcadeObjects(objects:readonly ArcadeVisualObject[]){this.arcadeObjects=objects}
 private arcade(dst:Part[],eye:Vec3,s:Settings){
  if(!this.track||this.mode!=='race')return;
  for(const o of this.arcadeObjects){if(!o.active||!Number.isFinite(o.s+o.lateral))continue;
   const at=sampleTrack(this.track,o.s);if(!at.ground)continue;
   const p=add(at.pos,scale(at.right,o.lateral));if(len(sub(p,eye))>(this.low?100:155))continue;
   const q=orient(at.forward,at.up),phase=rand(typeof o.id==='number'?o.id:o.id.split('').reduce((a,b)=>a+b.charCodeAt(0),0)),t=s.reducedMotion?0:this.clock;
   if(o.kind==='pickup'){
    const ink=o.item==='shield'?0x32b9ff:o.item==='trap'?0xf61c81:0xffca05,neo=o.item==='shield'?0x96e7ff:o.item==='trap'?0xffb9ee:0xfff1a5;
    const b=new Builder(add(p,scale(at.up,1.50+.16*Math.sin(t*3+phase*6))),mul(q,ay(t*1.55+phase*6)));
    b.box(0,0,0,1.22,1.18,1.22,ink);b.box(0,0,0,1.26,.19,1.26,0xffffff);
    b.stud(0,.65,0,.78,neo,0);for(const side of [-1,1]){
     if(o.item==='shield'){b.box(0,.08,side*.634,.61,.56,.04,0x0862c6,az(Math.PI/4));b.box(0,.10,side*.66,.33,.34,.03,neo,az(Math.PI/4));}
     else if(o.item==='trap'){for(const x of [-.21,.21])b.box(0,.07,side*.638,.13,.73,.04,0x44266a,az(Math.PI/4+x*3.7));}
     else {b.box(-.11,.13,side*.635,.22,.57,.04,0x233951,az(.55));b.box(.10,-.13,side*.635,.22,.57,.04,0x233951,az(.55));}
    }dst.push(...b.parts);
   }else if(o.kind==='crate'){
    const b=new Builder(p,q);for(let j=0;j<3;j++)for(let k=0;k<2;k++)b.block((k-.5)*.86,(j+.5)*.39,(j%2-.5)*.08,.83,.36,1.17,(j+k)%2?0xe6401a:0xffbf09,2,2);
    b.box(0,.53,-.625,1.8,.10,.06,0x663f27);dst.push(...b.parts);
   }else{
    const b=new Builder(p,q);b.box(0,.12,0,1.67,.24,1.62,0x242b40);
    for(let j=-1;j<=1;j++){b.box(j*.45,.258,0,.26,.035,1.62,0xff9b05,ay(.25));}
    b.shape('ring',0,.31,0,1.13,.24,1.13,0xeb1e53);b.cyl(0,.32,0,.55,.15,.55,0xffd64d);
    b.box(0,.425,0,.38,.075,.38,0xf91e3a,ay(this.clock*1.2));dst.push(...b.parts);
   }
  }
 }
 private drawRivals(dst:Part[],cam:CameraPose,shadows:CarShadow[],jets:Jet[]){
  this.rivalsVisible=0;if(this.mode!=='race'&&this.mode!=='countdown'&&this.mode!=='finish')return;
  const front=unit(sub(cam.look,cam.eye));
  for(const r of this.raceCars.slice(0,8)){const c=r.car,delta=sub(c.pos,cam.eye),dist=len(delta);
   if(dist>145||dot(front,delta)<-3||c.crashed&&c.respawnTimer>.32)continue;
   const paint=color(r.color),body=clamp(Math.floor(r.body)||0,0,5);let m=this.rivalModels.get(r.id);
   if(!m||m.paint!==paint||m.body!==body){
    const near=carModel(body,paint).filter(p=>p.detail<2),a=new Builder();
    // Same silhouette at a distance without submitting the tiny hub bolts, face and driver artwork.
    a.box(0,.64,0,1.95,.5,3.70,paint);a.shape('wedge',0,1.0,1.18,1.56,.41,1.26,paint,ay(Math.PI));
    a.box(0,.92,-.97,1.68,.36,1.12,paint);a.box(0,1.43+(body%3)*.06,-1.52,2.12,.18,.5,0xffe35b);
    for(const x of [-1,1])for(const z of [-1.24,1.20])a.cyl(x*1.03,.45,z,.91,.41,.91,0x17243b,az(Math.PI/2));
    a.cyl(0,1.72,-.17,.57,.57,.57,0xffc54d);a.shape('ball',0,1.98,-.17,.65,.34,.68,paint);
    const ink=shade(paint,.40);a.box(0,.85,-1.88,.67,.18,.035,ink);
    m={paint,body,near,mid:a.parts};this.rivalModels.set(r.id,m);
   }
   const basis=orient(c.forward,c.up),q=mul(basis,az(-clamp(c.sideSpeed*.028+c.heading*.16,-.095,.095))),pieces=dist<(this.low?25:43)?m.near:m.mid;
   for(const piece of pieces){const v=local(piece,c.pos,q);if(!v.tag)v.tag='vehicle:body';if(v.tag==='exhaustOutlet')v.color=c.boost>0?0x5bedff:0x253845;dst.push(v)}
   if(c.boost>0&&!c.crashed&&dist<90)jets.push({p:c.pos,q,power:clamp(c.boost/.11,0,1),ground:!c.airborne,seed:r.id*2.19+3});
   const track=sampleTrack(this.track!,c.s),height=Math.max(0,dot(sub(c.pos,track.pos),track.up));
   if(track.ground&&height<7)shadows.push({p:add(add(track.pos,scale(track.right,c.lateral)),scale(track.up,.039)),q:orient(c.forward,track.up),r:1+height*.028,a:clamp(.84-height*.105,.05,.84)});
   this.rivalsVisible++;
  }
 }
 diagnostics(){return {...this.backend.stats(),adaptiveLow:this.low,rivalsSubmitted:this.raceCars.length,rivalsVisible:this.rivalsVisible,bodyPieces:this.stock.parts.length,world:this.track?.meta.world,track:this.track?.meta.id,customCarParts:this.custom?.car.length||0,customDriverParts:this.custom?.driver.length||0,driverSeatHeight:seatHeight(this.custom),decalCount:this.stock.decals.length,visibleDecals:this.visibleDecals,stickerIds:[...new Set(this.stock.decals.map(d=>d.id))]}}
 private spawn(p:Vec3,velocity:Vec3,n:number,colours:number[],force:number,life:number,soft=false,flat=false,size=.23){for(let j=0;j<n;j++){
   const h=this.serial++,a=rand(h)*Math.PI*2,r=(.24+rand(h+21)*.9)*force,k=rand(h+103),v=V(Math.cos(a)*r,(.2+rand(h+77))*force,Math.sin(a)*r);const ttl=life*(.65+rand(h+54)*.64);this.particles.push({p:{...p},v:add(velocity,v),life:ttl,ttl,size:size*(.6+k*.9),color:colours[h%colours.length],spin:(k-.5)*14,shape:soft?'ball':(h%5===1?'stud':'brick'),soft,flat})
  }if(this.particles.length>320)this.particles.splice(0,this.particles.length-320)}
 private eventFX(c:CarState,s:Settings,dt:number){
  const P=palette[this.track!.meta.world],a=c.pos;
  if(c.tick!==this.lastTicks||c.events.some(e=>e.time>this.lastTime)){for(const ev of c.events){
   const freq=s.reducedMotion?.28:1;
   if(ev.type==='crash'){this.spawn(add(a,c.up),V(),Math.round(56*freq),[this.paint,0x2a3745,P.secondary,WHITE],6.5,.67);this.shake=.32}
   if(ev.type==='respawn'){this.snap=.4;this.marks=this.marks.slice(-18);this.broken.clear()}
   if(ev.type==='brick'){this.broken.add(ev.block);this.spawn(add(a,c.forward),scale(c.forward,4),Math.round(200*freq),[0xd96c42,0xeda54e,0xe3533f],8.4,.96,false,false,.45)}
   if(ev.type==='checkpoint'){this.cpFlare=1.05;this.lastCP=ev.block;for(const d of [-1,1])this.spawn(add(a,scale(c.right,d*6.1)),V(0,3),Math.round(27*freq),[P.secondary,0x83eebc,0xf2fcdd],5.9,.9)}
   if(ev.type==='landing'||ev.type==='perfect'){this.squash=.15;this.shake=ev.type==='perfect'?.1:.18;this.spawn(a,V(),Math.round((ev.type==='perfect'?34:15)*freq),ev.type==='perfect'?[0xffd666,0xffb534,WHITE]:[0xc9cbc0,0xb2b1a7],ev.type==='perfect'?4:2.5,.65,ev.type!=='perfect')}
   if(ev.type==='finish'){this.spawn(add(a,scale(c.up,3)),V(0,3),Math.round(100*freq),[P.accent,P.secondary,0x37b9c0,0xf5a2c5],8,2.3,false,true,.37)}
   if(ev.type==='cannon'||ev.type==='spring'){this.spawn(a,scale(c.forward,-1.5),Math.round(31*freq),[0xf1e5bd,0xcbbba3],4,.72,true);this.shake=.15}
  }}
  this.lastTicks=c.tick;
  if(dt>0&&this.mode==='race'){
   this.sparks-=dt;this.skid-=dt;const tc=color(this.trail,0xffad3b);if(this.sparks<=0&&(c.boost>0&&Boolean(trailPaint[this.trail])||c.drift>.14)&&!c.crashed){this.sparks=this.low?.083:.055;const col=c.boost>0?(trailPaint[this.trail]||[0x4aaeff,0x05dcff,0xe5ffff]):c.drift<.6?[0xc0cecb]:c.drift<1.2?[0x5bcdff]:c.drift<2?[0xffaa4a]:[0xff7da8,0xa9ff93,0x72ddff];
    for(const side of [-1,1])this.spawn(add(add(a,scale(c.forward,-1.67)),scale(c.right,side*.85)),scale(c.forward,-2),s.reducedMotion?1:3,col,1.45,.37,false,false,c.boost>0?.24:.12)}
   if(this.skid<=0&&!c.airborne&&c.drift>.17&&c.speed>13){this.skid=.045;const q=orient(c.forward,c.up);for(const side of [-1,1])this.marks.push({p:add(add(add(a,scale(c.up,.022)),scale(c.forward,-1.37)),scale(c.right,side*.98)),q,age:0});if(this.marks.length>88)this.marks.splice(0,this.marks.length-88)}
  }
 }
 private addActors(dst:Part[],c:CarState,eye:Vec3,s:Settings){
  for(const a of this.stageData!.actors){if(len(sub(a.p,eye))>(this.low?76:128))continue;if(a.mode==='BRK'&&this.broken.has(a.block!))continue;let p=a.p,q=a.q,sz=V(1,1,1);const t=this.clock,n=a.phase,sw=Math.sin(t*2+n),at=(x:number,y:number,z:number)=>add(a.p,turn(a.q,V(x,y,z)));
   if(a.block!=null){const h=hazardPose(a.mode as BlockCode,c.time,a.block,this.track!.width);switch(a.mode){
    case'FAN':q=mul(q,ax(c.time*8+n));break;case'LOG':p=at(h.lateral,0,0);q=mul(q,ax(c.time*2));break;case'HAMMER':p=at(h.lateral,h.active?0:3.1,0);q=mul(q,az(Math.sin(h.phase*Math.PI*2)*.13));break;case'CHOMP':p=at(0,h.active?-.15:3.15,0);q=mul(q,ax(h.active?.12:-.22));break;case'DUCK':p=at(h.lateral,.08,0);q=mul(q,az(Math.sin(h.phase*4*Math.PI)*.09));break;
    case'SPRING':if(c.block===a.block)sz.y=1+.48*Math.sin(c.time*22);break;case'TOAST':if(c.block===a.block)p=at(0,.7+Math.abs(Math.sin(c.time*7.1))*.92,0);break;
   }}else if(!s.reducedMotion){
    switch(a.mode){case'steam':p=at(Math.sin(t*.9+n)*.5,(t*.95+n)%2.3,0);sz=V(.9,1+sw*.08,.9);break;case'bubble':{const cycle=(t*.5+n*.17)%1;p=at(Math.sin(t+n),cycle*4,0);const k=.4+Math.sin(cycle*Math.PI)*.73;sz=V(k,k,k);break}case'butterfly':p=at(Math.sin(t*1.4+n)*1.7,Math.sin(t*1.2+n)*.7,Math.cos(t*1.4+n)*1.2);q=mul(q,az(Math.sin(t*13+n)*.35));break;case'blink':{const k=sw>0?1:.29;sz=V(k,k,k);break}case'boat':p=at(0,.18+sw*.18,0);q=mul(q,az(sw*.041));break;case'dino':p=at(0,Math.max(0,sw)*.27,0);q=mul(q,ax(sw*.025));break;case'cat':q=mul(q,az(sw*.14));break;case'cheer':q=mul(q,az(-.52+Math.sin(t*3.8+n)*.48));break}
   }
   for(const v of a.parts){if(v.detail>=2&&this.low)continue;const out=local(v,p,q);if(sz.x!==1||sz.y!==1){out.size=V(v.size.x*sz.x,v.size.y*sz.y,v.size.z*sz.z);out.p=add(p,turn(q,V(v.p.x*sz.x,v.p.y*sz.y,v.p.z*sz.z)))}dst.push(out)}
  }
 }
 private camera(c:CarState,s:Settings,dt:number):CameraPose{
  const at=sampleTrack(this.track!,c.s),up=unit(c.up),uf=at.magnet||at.up.y<.62?at.up:unit(mix(UP,at.up,.48)),fw=c.airborne?at.forward:unit(mix(at.forward,c.forward,.40));let eye:Vec3,look:Vec3,U=uf,zoom=s.reducedMotion?64:64+clamp(c.boost/.7,0,1)*6.4,dist=s.camera==='far'?12.8:6.38;const rise=s.camera==='far'?6.1:3.15,hold=this.mode==='garage'||this.mode==='title';
  if(hold||this.mode==='finish'){const finish=this.mode==='finish',a=(hold?this.modeTime*.20:this.modeTime*.37)+(this.mode==='garage'?2.55:finish?.42:2.26),r=this.mode==='title'?7.5:6.1;eye=add(add(c.pos,scale(c.right,Math.sin(a)*r)),add(scale(c.forward,-Math.cos(a)*r),scale(up,finish?2.7:2.6)));look=add(c.pos,scale(up,1.05));zoom=this.mode==='title'?54:48;
    const asp=this.host.clientWidth/Math.max(1,this.host.clientHeight);if(hold&&asp>1.15){const right=unit(cross(up,sub(look,eye))),offset=scale(right,-2*r*Math.tan(zoom*Math.PI/360)*asp*(this.mode==='garage'?.198:.184));eye=add(eye,offset);look=add(look,offset)}
  }
  else if(s.camera==='hood'&&this.mode!=='countdown'){eye=add(add(c.pos,scale(up,1.70)),scale(c.forward,1.03));look=add(add(c.pos,scale(up,1.37)),scale(c.forward,17));U=up;zoom+=6}
  else{if(this.mode==='countdown'&&!s.reducedMotion)dist+=clamp(this.presentationT,0,3)*.72;eye=add(sub(c.pos,scale(fw,dist)),scale(U,rise));const lead=sampleTrack(this.track!,this.track!.closed?(c.s+10)%this.track!.length:Math.min(this.track!.length,c.s+10));look=add(mix(add(c.pos,scale(fw,10)),add(lead.pos,scale(lead.right,c.lateral)),.38),scale(U,s.camera==='far'?.85:1.55));
    // A fixed straight boom can be *behind the driving ribbon* inside a fast corkscrew.
    // Place the camera on the preceding physical track frame instead. Shorten proportionally
    // to frame curvature until the rear camera normal and the driver's normal are within 43°.
    const track=this.track!,sampleBehind=(d:number)=>sampleTrack(track,track.closed?(c.s-d+track.length)%track.length:Math.max(0,c.s-d));
    let rear=sampleBehind(dist);if(at.magnet||rear.magnet){let d=Math.min(dist,s.camera==='far'?8.8:5.8);rear=sampleBehind(d);
     for(let i=0;i<8&&(dot(rear.up,up)<.73||dot(rear.forward,fw)<.73)&&d>2.95;i++){d=Math.max(2.95,d*.83);rear=sampleBehind(d)}
     const lift=s.camera==='far'?3.65:2.97;eye=add(add(rear.pos,scale(rear.right,c.lateral)),scale(rear.up,lift));
     U=unit(mix(rear.up,up,.65));look=add(add(c.pos,scale(up,1.15)),scale(fw,Math.min(4.3,d*.65)));
    }
    eye.y=Math.max(this.stageData!.floor+.35,eye.y)
  }
  if(this.shake>.001&&!s.reducedMotion&&!hold)eye=add(eye,scale(U,Math.sin(this.clock*67)*this.shake*.55));
  const desired={eye,look,up:U,fov:zoom},snap=this.cam===null||dt>.21||len(sub(this.cam.eye,eye))>18||this.mode==='countdown'&&this.modeTime<.03||s.camera==='hood';if(snap||!this.cam)this.cam=desired;else {const h=1-Math.exp(-Math.max(.001,dt)*(hold||this.mode==='finish'?8:21));this.cam={eye:mix(this.cam.eye,eye,h),look:mix(this.cam.look,look,h),up:unit(mix(this.cam.up,U,1-Math.exp(-Math.max(.001,dt)*19))),fov:this.cam.fov+(zoom-this.cam.fov)*h}}return this.cam
 }
 private car(dst:Part[],decals:Decal[],c:CarState,cam:CameraPose,s:Settings,jets:Jet[]){const q=orient(c.forward,c.up),dir=clamp(c.sideSpeed*.04+c.heading*.18,-.13,.13),motion=s.reducedMotion?0:1,bodyQ=mul(q,az(-dir*motion)),bob=(Math.sin(this.clock*7)*.013+Math.sin(c.s*3.2)*Math.min(.03,c.speed*.0005))*motion;const airborne=c.airborne?.45:0,origin=add(c.pos,scale(c.up,Math.max(0,bob)));const hood=s.camera==='hood'&&this.mode==='race';const lambda=Math.max(0,c.crashed?clamp(1-c.respawnTimer/.4,0,1):this.snap/.4);
  if(c.boost>0&&!c.crashed&&this.mode==='race')jets.unshift({p:origin,q:bodyQ,power:clamp(c.boost/.11,0,1),ground:!c.airborne,seed:.91});
  const dance=this.mode==='finish'&&!s.reducedMotion?Math.sin(this.modeTime*7)*.1:0;
  for(let i=0;i<this.stock.parts.length;i++){const v=this.stock.parts[i];if(hood&&(v.p.z<.76||v.p.y>1.19))continue;let a=v;const swingV=v.tag==='armL'||v.tag==='armR',driver=swingV||v.tag==='head'||v.tag==='hair'||v.tag==='driver'||v.tag==='customDriver';
   if(driver||lambda||this.squash>0){a={...v,p:{...v.p},size:{...v.size}};
    if(swingV){const arm=airborne+Math.abs(dance)*.95;a.p.y+=arm;a.q=mul(a.q,ax(-arm*2.4))}
    if(v.tag==='head'||v.tag==='hair'){a.q=mul(ay(clamp(c.heading*.6,-.24,.24)),a.q);if(v.tag==='hair')a.q=mul(a.q,ax(Math.sin(this.clock*13)*.12*motion))}
    a.p.y+=driver?dance:0;if(this.squash>0&&a.p.y>.65){const k=this.squash/.15*motion;a.p.y*=1-k*.12;a.size.y*=1-k*.1}
    if(lambda&&motion){const g=lambda*(c.crashed?1:.9);a.p=add(a.p,scale(V((rand(i*7+3)-.5)*4.4,rand(i+32)*3.8,(rand(i*5)-.5)*4.8),g));a.q=mul(ay(rand(i+61)*g*5.2),a.q)}
   }
   const pv=local(a,origin,bodyQ);if(!pv.tag||pv.tag==='custom'||pv.tag==='chassis')pv.tag='vehicle:body';if(pv.tag==='exhaustOutlet')pv.color=c.boost>0?0x5bedff:0x253845;dst.push(pv)
  }
  if(!c.crashed&&!hood)for(const d of this.stock.decals){const pos=add(origin,turn(bodyQ,d.p)),dq=mul(bodyQ,d.q);if(dot(turn(dq,V(0,0,1)),sub(cam.eye,pos))<=0)continue;decals.push({...d,p:pos,q:dq})}
 }
 private ghost(arr:Part[],g:GhostSample|null,c:CarState,co:number,s:Settings){if(!g||len(sub(g.pos,c.pos))>210||len(sub(g.pos,c.pos))<1.6)return;const q=orient(g.forward,g.up);
  for(const p of ghostParts)arr.push(local({...p,color:p.shape==='tube'?shade(co,.7):co},g.pos,q));
  if(s.colorblind){const d=new Builder(g.pos,q);for(const side of [-1,1])d.box(side*.83,1.04,0,.09,.09,3.5,0xfefcff);arr.push(...d.parts)}
 }
 render(c:CarState,g:GhostSample|null,s:Settings,dt:number){
  if(this.dead||!this.track||!this.stageData||!this.host.clientWidth||!this.host.clientHeight)return;
  if(this.worldReset){this.backend.stage(this.stageData,this.track,s);this.worldReset=false}
  dt=clamp(Number.isFinite(dt)?dt:0,0,.25);if(c.time<this.lastTime-.001||c.tick<this.lastTicks){this.resetFx();this.cam=null}this.clock+=dt;this.modeTime+=dt;this.shake=Math.max(0,this.shake-dt);this.squash=Math.max(0,this.squash-dt);this.snap=Math.max(0,this.snap-dt);this.cpFlare=Math.max(0,this.cpFlare-dt);
  this.eventFX(c,s,dt);this.lastTime=c.time;const cam=this.camera(c,s,dt),ps:Part[]=[],gs:Part[]=[],decals:Decal[]=[];
  const studio=this.mode==='garage';if(!studio){this.addActors(ps,c,cam.eye,s);this.arcade(ps,cam.eye,s)}else{
   const b=new Builder(c.pos,orient(c.forward,c.up));b.cyl(0,-.36,0,6.36,.5,6.36,0x273e50);b.cyl(0,-.14,0,6.24,.14,6.24,0xed9b46);b.cyl(0,-.055,0,6.16,.105,6.16,0xa4b5be);b.cyl(0,-.105,0,24,.05,24,0x556b80);
   for(let i=0;i<28;i++){const a=i*2*Math.PI/28;b.box(Math.sin(a)*2.91,.004,Math.cos(a)*2.91,.037,.012,i%7===0?.27:.13,i%7===0?0xd67343:0x547383,ay(a))}ps.push(...b.parts)}
  const rivalShadows:CarShadow[]=[],jets:Jet[]=[];this.drawRivals(ps,cam,rivalShadows,jets);this.car(ps,decals,c,cam,s,jets);this.visibleDecals=decals.length;this.ghost(gs,g,c,s.colorblind?cbHolos[0]:holos[0],s);this.ghost(gs,this.second,c,s.colorblind?cbHolos[1]:holos[1],s);
  const gravity=12;for(let i=this.particles.length-1;i>=0;i--){const v=this.particles[i];v.life-=dt;if(v.life<=0){this.particles.splice(i,1);continue}v.v.y-=gravity*dt*(v.soft?.18:1);v.p=add(v.p,scale(v.v,dt));if(v.p.y<this.stageData.floor+.1){v.p.y=this.stageData.floor+.1;v.v.y=Math.abs(v.v.y)*.26}const k=clamp(v.life/v.ttl*3,0,1),size=v.size*(v.soft?(2-v.life/v.ttl):1)*k;ps.push(part(v.shape,v.p,V(size,size*(v.flat?.18:v.soft?.8:.74),size*(v.flat?1.4:1)),v.color,mul(ax(v.spin*(v.ttl-v.life)),ay(v.spin*this.clock))))}
  this.marks=this.marks.filter(m=>{m.age+=dt;return m.age<4});for(const m of this.marks)ps.push(part('tile',m.p,V(.19,.019,1.16),lerpColor(0x263443,palette[this.track!.meta.world].road,m.age/4),m.q));
  if(this.cpFlare>0&&this.lastCP>=0&&!s.reducedMotion){const b=this.track.blocks[this.lastCP];if(b){const at=sampleTrack(this.track,(b.start+b.end)/2);for(let j=0;j<7;j++){const k=1+Math.sin(this.clock*8+j)*.2;ps.push(part('stud',add(add(at.pos,scale(at.up,8.68)),scale(at.right,(j-3)*1.73)),V(k,.2,k),0xa7ffc2,orient(at.forward,at.up)))}}}
  const pos=sampleTrack(this.track,c.s),height=Math.max(0,dot(sub(c.pos,pos.pos),pos.up));const shadow=pos.ground?{p:add(add(pos.pos,scale(pos.right,c.lateral)),scale(pos.up,.04)),q:orient(pos.forward,pos.up),r:1+height*.025,a:clamp(1-height*.09,.05,.94)}:null;
  this.controlDt=this.controlDt===0?dt:this.controlDt*.96+dt*.04;this.elapsedFrame+=dt;if(this.elapsedFrame>2&&s.quality==='auto'){
   if(this.controlDt>.028||this.backend.stats().triangles>475000||this.backend.kind!=='WebGL2')this.low=true;else if(this.controlDt<.017&&this.backend.stats().triangles<220000)this.low=false;this.elapsedFrame=0
  }const frame:SceneFrame={studio,stunt:pos.magnet,rivalShadows,jets,camera:cam,parts:ps,ghosts:gs,decals,shadow:studio?{p:add(c.pos,scale(c.up,.012)),q:orient(c.forward,c.up),r:.88,a:.85}:shadow,clock:this.clock,boost:c.boost,shake:this.shake,zoom:cam.fov,low:s.quality==='low'||(s.quality==='auto'&&this.low)};this.backend.frame(frame,s);this.fx(c,s)
 }
 private fx(c:CarState,s:Settings){if(!this.fx2)return;const w=this.fxLayer.clientWidth,h=this.fxLayer.clientHeight,ctx=this.fx2;if(this.fxLayer.width!==w||this.fxLayer.height!==h){this.fxLayer.width=w;this.fxLayer.height=h}
  if(!s.reducedMotion&&c.boost>0&&this.mode==='race'){
   ctx.clearRect(0,0,w,h);this.frameLimit=1;ctx.save();ctx.strokeStyle='rgba(255,241,192,.34)';ctx.lineCap='round';ctx.lineWidth=1.4;const a=Math.min(w,h);for(let j=0;j<21;j++){let ang=j*.769+rand(j);const k=(this.clock*1.9+rand(j*3))%1;const x=Math.cos(ang),y=Math.sin(ang),cx=w*.5,cy=h*.52,r=a*(.48+k*.30);ctx.beginPath();ctx.moveTo(cx+x*r*1.6,cy+y*r);ctx.lineTo(cx+x*(r+11+17*k)*1.6,cy+y*(r+11+17*k));ctx.stroke()}ctx.restore()
  }else if(this.frameLimit){ctx.clearRect(0,0,w,h);this.frameLimit=0}
 }
 dispose(){if(this.dead)return;this.dead=true;this.canvas.removeEventListener('webglcontextlost',this.contextLost);this.backend.dispose();this.canvas.remove();this.fxLayer.remove();this.resetFx();this.setRaceCars([]);this.track=null;this.stageData=null}
}
export default Renderer;

export {stock as assembleAdventureCar};
