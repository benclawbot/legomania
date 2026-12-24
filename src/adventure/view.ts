import type {CarState,Settings,Vec3} from '../core/contracts';
import type {CustomBuild} from '../core/customization';
import {assembleAdventureCar,type RaceVisualCar} from '../render';
import {V,I,Builder,ax,ay,az,mul,turn,add,scale,sub,dot,len,mix,unit,orient,clamp,shade,type Part,type Quat} from '../render/geometry';
import type {Backend,CameraPose,Decal,Jet,SceneFrame} from '../render/backend';
import {GPU} from '../render/gpu';
import {Software} from '../render/software';
import {showBrick} from '../render/kit';
import {ACTIVITIES,DISTRICTS,PRISMS,PORTALS,SEA,angle,dist,ground,p,surface,type Point,type Form} from './world';
import {asCar,type DriveState} from './model';
import {COUNTY_TRACK,countyScene} from './scene';
export type Appearance={body?:number;color?:string;build?:CustomBuild|null};
const paint=(v?:string)=>/^#?[a-f\d]{6}$/i.test(v||'')?parseInt(v!.replace('#',''),16):0xea252b;
const basis=(v:Part,pos:Vec3,q:Quat):Part=>({...v,p:add(pos,turn(q,v.p)),q:mul(q,v.q)});
const EPS=.015;
function rig(body:number,co:number,custom:CustomBuild|null){return assembleAdventureCar(body,co,custom)}
type Rig=ReturnType<typeof rig>;
function formBlend(s:DriveState,form:Form){const k=s.morph*s.morph*(3-2*s.morph);return (s.form===form?k:0)+(s.oldForm===form?1-k:0)}
/** Same WebGL2 or Canvas3D rendering backend, daylight probes, race car, current driver and stickers as circuit driving. */
export class CountyView{
 private cv:HTMLCanvasElement;private backend:Backend;private lastCamera:CameraPose|null=null;private stateStage=countyScene();private model:Rig;private co:number;
 private peers=new Map<string,Rig>();private fragments:{p:Vec3;v:Vec3;co:number;ttl:number}[]=[];private eventsTick=-1;private lastT=0;private adaptive=0;private dead=false;
 constructor(private host:HTMLElement,private settings:Settings,look:Appearance={}){
  this.co=paint(look.color);this.model=rig(look.body||0,this.co,look.build||null);
  const make=()=>{const c=document.createElement('canvas');c.className='county-viewport';c.setAttribute('aria-label','3D Prism County open world');c.style.cssText='width:100%;height:100%;display:block;position:absolute;inset:0;touch-action:none;';return c};
  this.cv=make();host.append(this.cv);let b:Backend|undefined;
  try{const gl=this.cv.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});if(gl)b=new GPU(this.cv,gl)}catch{/* Actual live fallback below. */}
  if(!b){this.cv.remove();this.cv=make();host.append(this.cv);b=new Software(this.cv)}this.backend=b;this.cv.dataset.renderer=b.kind;
  this.backend.stage(this.stateStage,COUNTY_TRACK,settings);this.cv.addEventListener('webglcontextlost',this.lost);
 }
 private lost=(ev:Event)=>{ev.preventDefault();if(this.dead)return;this.cv.removeEventListener('webglcontextlost',this.lost);this.backend.dispose();const n=document.createElement('canvas');n.className=this.cv.className;n.style.cssText=this.cv.style.cssText;n.setAttribute('aria-label','3D Prism County open world');this.cv.replaceWith(n);this.cv=n;this.backend=new Software(n);n.dataset.renderer=this.backend.kind;this.backend.stage(this.stateStage,COUNTY_TRACK,this.settings)};
 private vehicle(ps:Part[],decals:Decal[],stock:Rig,co:number,car:CarState,fw:Vec3,q:Quat,boat:number,dirt:number){
  const pos=car.pos;
  for(const v of stock.parts){let copy=v;const wheel=v.tag==='wheel'||v.tag==='hub'||(Math.abs(v.p.x)>1.07&&v.p.y<.8);
   if(wheel){const radius=1+dirt*.13-boat*.83;copy={...v,p:V(v.p.x*(1+dirt*.08-boat*.16),v.p.y*(1+dirt*.10)+boat*.29,v.p.z),size:scale(v.size,radius)}}
   const out=basis(copy,pos,q);if(!out.tag||out.tag==='chassis'||out.tag==='custom')out.tag='vehicle:body';ps.push(out)
  }
  for(const d of stock.decals)decals.push({...d,p:add(pos,turn(q,d.p)),q:mul(q,d.q)});
  if(boat>EPS){const b=new Builder(pos,q),o=boat,light=0xffeeb1;
   for(const s of [-1,1]){b.sphere(s*(.78+.58*o),.29,-.08,.68*o,.65*o,4.65*o,co);
    b.box(s*(.78+.58*o),.42,-.15,.69*o,.14*o,3.66*o,light);b.box(s*.94,.37,-.62,1.16*o,.18,.34,0x152d56);
    b.shape('wedge',s*.62,.35,1.86,.98*o,.61*o,1.05*o,co,ay(Math.PI));}
   b.cyl(0,.66,-2.08,.47*o,.62*o,.47*o,0x23455c);b.box(0,.17,-2.18,.17,.62*o,.28,0x374456);b.box(0,.10,-2.37,.91*o,.14,.2,0xffac29,az(car.time*car.speed*.77));
   ps.push(...b.parts);
  }
  if(dirt>EPS){const b=new Builder(pos,q);for(const s of [-1,1])for(const z of [-1.22,1.18])b.box(s*1.04,.91,z,.70*dirt,.12*dirt,1.29*dirt,0x304051);b.tubeBetween(V(-.8,.84,1.94),V(.8,.84,1.94),.22*dirt,0xe79427);b.box(0,1.64,-1.41,1.59*dirt,.19*dirt,.45,0x28475c);ps.push(...b.parts);}
 }
 render(s:DriveState,dt:number,shared?:readonly string[],remote:readonly RaceVisualCar[]=[],nav?:Point|null){
 if(this.dead||!this.host.clientWidth||!this.host.clientHeight)return;
 const car=asCar(s),ps:Part[]=[],decals:Decal[]=[],jets:Jet[]=[],low=this.settings.quality==='low'||(this.settings.quality==='auto'&&this.adaptive>20),motion=this.settings.reducedMotion?0:1;
 const forward=car.forward,right=car.right,boat=formBlend(s,'boat'),dirt=formBlend(s,'offroad');
 const rise=s.grounded?clamp((surface(s.x+forward.x*.63,s.z+forward.z*.63).y-s.y)/.63,-.22,.25):clamp(s.vy*.026,-.24,.24);
 const roll=motion*(s.form==='boat'?Math.sin(s.time*3.1)*.024:0)+clamp(car.sideSpeed*.012,-.095,.095);
 const pos=V(s.x,s.y+boat*(.15+.055*motion*Math.sin(s.time*3.3))+.08*dirt,s.z);
 const q=mul(ay(s.yaw),mul(ax(-rise),az(roll))),renderCar={...car,pos};
 const hood=this.settings.camera==='hood',far=this.settings.camera==='far',boom=far?12:6.5;
 const look=add(V(s.x,s.y+(hood?1.15:1.55),s.z),scale(forward,hood?19:8));
 const eye=hood?add(V(s.x,s.y+1.81,s.z),scale(forward,1.08)):sub(V(s.x,s.y+(far?6.1:3.45),s.z),scale(forward,boom));
 eye.y=Math.max(eye.y,ground(eye.x,eye.z)+.8);
 const dest:CameraPose={eye,look,up:V(0,1),fov:(hood?72:65)+(s.boosting?4:0)*motion};const snap=!this.lastCamera||dist(eye,this.lastCamera.eye)>23||hood;
 const z=1-Math.exp(-Math.max(.001,dt)*16);const camera=snap?dest:{eye:mix(this.lastCamera!.eye,eye,z),look:mix(this.lastCamera!.look,look,z),up:V(0,1),fov:this.lastCamera!.fov+(dest.fov-this.lastCamera!.fov)*z};this.lastCamera=camera;
 const body:Part[]=[];this.vehicle(body,decals,this.model,this.co,renderCar,forward,q,boat,dirt);
 ps.push(...(hood?body.filter(v=>dot(sub(v.p,pos),forward)>.67&&v.p.y<pos.y+1.3):body));
 if(s.boosting&&!hood)jets.push({p:pos,q,power:.96,ground:s.grounded,seed:.4});
 const rivalShadows:NonNullable<SceneFrame['rivalShadows']>=[];
 for(const r of remote.slice(0,7)){if(!r.car||dist(s,r.car.pos)>96)continue;const k=r.body+':'+r.color;if(!this.peers.has(k)){if(this.peers.size>14)this.peers.clear();this.peers.set(k,rig(r.body,paint(r.color),null))}
  const form=surface(r.car.pos.x,r.car.pos.z).form,rot=orient(r.car.forward,r.car.up);this.vehicle(ps,decals,this.peers.get(k)!,paint(r.color),r.car,r.car.forward,rot,form==='boat'?1:0,form==='offroad'?1:0);
  rivalShadows.push({p:r.car.pos,q:rot,r:1,a:.77});}
 const range=low?56:82,near=(v:Point,rad=range)=>dist(s,v)<rad;
 for(const [i,v] of PRISMS.entries())if(!(shared===undefined?s.progress.collectedIds:shared).includes(v.id)&&near(v)){
  const b=new Builder(V(v.x,surface(v.x,v.z).y+1.62+Math.sin(s.time*2.2+i)*.22*motion,v.z),ay(motion*s.time*1.8+i));
  b.shape('cone',0,.33,0,1.36,.81,1.36,0xffdf35);b.shape('cone',0,-.38,0,1.36,.67,1.36,0xff9b11,ax(Math.PI));b.shape('ring',0,-.02,0,1.41,.15,1.41,0xfff4a4);
  ps.push(...b.parts)}
 const ck=s.session,task=ck?ACTIVITIES[ck.index]:null;
 for(const [idx,a] of ACTIVITIES.entries())if((!ck||idx===ck.index)&&near(a.start,62)){const d=DISTRICTS[a.district],v=a.start,y=surface(v.x,v.z).y;
  const b=new Builder(V(v.x,y+.12,v.z));for(let i=0;i<6;i++){const t=i*Math.PI/3+s.time*.15*motion;b.box(Math.sin(t)*3.55,.06,Math.cos(t)*3.55,1.60,.12,.35,d.ink,ay(t))}
  if(!ck){const pill=1+Math.sin(s.time*2.8)*.09*motion;b.shape('ring',0,3.4,0,2.2*pill,.38,2.2*pill,d.ink,ax(Math.PI/2));b.cyl(0,3.4,0,.31,1.3,.31,0xfff9d0)}ps.push(...b.parts)}
 if(ck&&task){for(const [i,v] of task.targets.entries()){
  if(!near(v,96)||task.kind==='smash'&&ck.crates.includes(i)||(task.kind==='gates'||task.kind==='slalom')&&i<ck.count)continue;
  const y=surface(v.x,v.z).y,rot=angle(i?task.targets[i-1]:task.start,v),b=new Builder(V(v.x,y,v.z),ay(rot));
  const co=i===ck.count?0x00e5d1:0xff9e27;
  if(task.kind==='gates'){for(const k of [-1,1]){b.box(k*4.15,1.98,0,.42,3.96,.45,co);b.block(k*4.16,.26,0,1.06,.52,1.22,0x23354c,1,1)}b.box(0,4.09,0,8.83,.32,.48,co);b.box(0,4.50,0,1.6,.57,.32,0xffd51e)}
  else if(task.kind==='slalom'){for(const k of [-1,1]){b.cyl(k*4.12,.47,0,1.19,1.01,1.19,k<0?0xff4136:0x17b671);b.cyl(k*4.12,.70,0,1.2,.21,1.2,0xfff7d4);b.shape('cone',k*4.12,1.44,0,.83,.95,.83,co)}}
  else if(task.kind==='smash'){showBrick(b,0,1.1,0,2.91,2.2,2.44,0xff9335,3,2);for(const k of [-1,1]){b.box(k*.78,1.10,0,.23,2.29,2.54,0x67467a);b.box(0,1.46,k*1.24,2.91,.20,.07,0xffd442)}}
  else if(i===2){for(const k of [-1,1]){b.cyl(k*5.5,1.26,0,.19,2.52,.19,ink);b.box(k*5.5+.53,2.43,0,1.22,.73,.12,0xf137b5)}}ps.push(...b.parts)
 }}
 // Wake and water glints use the current heading and speed, not a fixed billboard or audio.
 if(boat>.03&&Math.abs(s.speed)>1){const b=new Builder(pos,ay(s.yaw));for(let j=0;j<(low?5:9);j++)for(const side of [-1,1]){const u=(j/9+s.time*.6*motion)%1;b.box(side*(1.3+u*1.9*s.speed/24),-.22,-2.15-u*5.5,.28+u*.45,.042,.9+.6*u,0xafefe5,ay(side*.4))}ps.push(...b.parts)}
 if(nav&&near(nav,85)&&dist(nav,s)>7){const b=new Builder(V(nav.x,surface(nav.x,nav.z).y+5+Math.sin(s.time*2.4)*.32*motion,nav.z));b.shape('cone',0,0,0,1.8,1.75,1.8,0xffd324,ax(Math.PI));ps.push(...b.parts)}
 if(s.tick!==this.eventsTick){this.eventsTick=s.tick;for(const e of s.events)if(e.type==='smash'||e.type==='collect'){const v=e.type==='smash'&&task?task.targets[e.value||0]:s;for(let i=0;i<9;i++){const a=i*2.4;this.fragments.push({p:V(v.x,s.y+1,v.z),v:V(Math.sin(a)*(2+i%4),3+i%3,Math.cos(a)*4),co:i%2?0xffbd22:0xff6632,ttl:.7})}}}
 this.fragments=this.fragments.filter(v=>v.ttl>0);if(this.fragments.length>80)this.fragments.splice(0,this.fragments.length-80);
 for(const v of this.fragments){v.ttl-=dt;v.v.y-=11*dt;v.p=add(v.p,scale(v.v,dt));const b=new Builder(v.p,ay(v.ttl*6),Math.min(1,v.ttl*4));b.box(0,0,0,.31,.24,.46,v.co);ps.push(...b.parts)}
 const y=surface(s.x,s.z).y,shadow={p:V(s.x,y+.045,s.z),q:ay(s.yaw),r:1,a:clamp(1-(s.y-y)*.08,.32,.95)};
 const frame:SceneFrame={camera,studio:false,parts:ps,ghosts:[],decals,jets,shadow,rivalShadows,clock:s.time,boost:s.boosting?.8:0,shake:0,zoom:0,low};const start=performance.now();this.backend.frame(frame,this.settings);const ms=performance.now()-start;
 if(this.settings.quality==='auto')this.adaptive=clamp(this.adaptive+(ms>31?1.2:ms<21?-.20:0),0,80);
 }
 diagnostics(){return {...this.backend.stats(),world:'Prism County',districts:4,prisms:24,activities:4,customParts:this.model.parts.length,chunks:this.stateStage.chunks.length}}
 dispose(){if(this.dead)return;this.dead=true;this.cv.removeEventListener('webglcontextlost',this.lost);this.backend.dispose();this.cv.remove();this.fragments=[];this.peers.clear()}
}
const ink=0x23344b;
