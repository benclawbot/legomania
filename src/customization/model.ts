import {BRICK_SHAPES, STICKERS, BUILD_LIMIT, type CustomBrick, type CustomBuild, type BuildTarget, type BrickShape} from '../core/customization';
const key='legomania.customBuild.v1';
const hex=/^#[0-9a-f]{6}$/i;
let fallback:CustomBuild|null=null;
export const copy=(x:CustomBuild):CustomBuild=>({car:x.car.map(p=>({...p})),driver:x.driver.map(p=>({...p}))});
export const bounds={car:{x:1.2,z:2.15,y:1.65},driver:{x:.55,z:.5,y:1.05}};
export const palette=['#ef4b45','#faca45','#26a3d4','#31cca2','#7a5ce0','#f7f1d9','#1d2c47','#ff8b42','#ed73b9','#8ea8c2','#ffffff','#1c9b60'];
const b=(id:string,shape:BrickShape,x:number,y:number,z:number,w:number,h:number,d:number,color:string,sticker:CustomBrick['sticker']='none'):CustomBrick=>({id,shape,x,y,z,w,h,d,color,rotation:0,sticker});
export const CAR_TEMPLATES=['Sprint','Baja Buggy','Rocket GT','Delivery Brick','Minimal frame','Jet Dragster','Mountain Rally','Crown Racer'] as const;
export const DRIVER_TEMPLATES=['Ace Racer','Space Ranger','Dino Tamer','Pool Pirate','Minimal figure','Moon Explorer','Pit Engineer','Champion'] as const;
export function template(target:BuildTarget,index:number):CustomBrick[]{
  if(target==='car'){
    const c=palette[[0,1,2,3,6,4,7,1][index]??0], accent=palette[[5,6,9,1,7,2,3,0][index]??5];
    const a=[b('c1','plate',0,.28,0,2,.23,3.5,c),b('c2','brick',0,.55,-1.2,1.8,.32,.9,c,'number7'),b('c3','slope',0,.55,1.4,1.9,.32,.9,c,'bolt'),b('c4','plate',0,.78,-.95,1.8,.12,.55,accent),b('c5','plate',0,.78,.95,1.8,.12,.55,accent),b('c6','brick',-.88,.62,0,.32,.45,1.6,c,'checkered'),b('c7','brick',.88,.62,0,.32,.45,1.6,c,'checkered'),b('c8','tile',0,.66,.25,.78,.12,.75,'#263e51')];
    if(index===4)return a.slice(0,1);
    if(index===0)a.push(b('c9','slope',0,.98,.65,1.2,.35,.65,'#537b9c'),b('c10','plate',0,.92,-1.68,2.05,.14,.46,accent,'star'));
    if(index===1)a.push(b('c9','round',-.75,.87,-1.2,.46,.45,.46,'#263e51'),b('c10','round',.75,.87,-1.2,.46,.45,.46,'#263e51'),b('c11','brick',0,.92,-1.55,1.65,.25,.42,accent));
    if(index===2)a.push(b('c9','wedge',0,.92,1.25,1.8,.36,.8,accent,'flame'),b('c10','plate',0,1.2,-1.5,2.05,.1,.42,c,'number7'),b('c11','brick',0,.95,-1.5,.34,.45,.3,c));
    if(index===3)a.push(b('c9','brick',0,.98,-1.05,1.65,.65,1.05,accent,'rocket'),b('c10','plate',0,1.39,-1.05,1.73,.12,1.15,c),b('c11','tile',0,.8,1.1,1,.12,.85,accent,'star'));
    if(index===5)a.push(b('c9','wedge',0,.98,1.24,1.65,.44,1.0,accent,'comet'),b('c10','plate',0,1.18,-1.7,2.05,.16,.45,c,'stripe'),b('c11','round',-.78,.95,-1.24,.38,.44,.38,'#263e51'),b('c12','round',.78,.95,-1.24,.38,.44,.38,'#263e51'));
    if(index===6)a.push(b('c9','brick',0,1.12,-.45,1.65,.5,1.2,accent,'mountain'),b('c10','plate',0,1.44,-.45,1.98,.13,1.4,c,'shield'),b('c11','round',-.72,1.12,.65,.22,.18,.22,'#fff4e1'),b('c12','round',.72,1.12,.65,.22,.18,.22,'#fff4e1'));
    if(index===7)a.push(b('c9','wedge',0,.92,1.05,1.7,.35,.9,accent,'crown'),b('c10','slope',-.72,1.06,-1.44,.52,.62,.55,c,'stripe'),b('c11','slope',.72,1.06,-1.44,.52,.62,.55,c,'stripe'),b('c12','plate',0,1.37,-1.44,1.96,.17,.6,accent,'crown'));
    return a;
  }
  const c=palette[[0,2,3,4,6,5,7,1][index]??0],head='#f6bf6e';
  const a=[b('d1','brick',0,.08,.03,.48,.18,.38,'#283551'),b('d2','brick',0,.32,0,.52,.34,.4,c,index===1?'rocket':index===2?'flame':index===3?'skull':'bolt'),b('d3','round',0,.65,0,.45,.4,.43,head),b('d4','round',0,.88,0,.51,.14,.48,c),b('d5','round',-.39,.34,.1,.2,.34,.2,c),b('d6','round',.39,.34,.1,.2,.34,.2,c),b('d7','stud',-.097,.67,.218,.065,.065,.027,'#172943'),b('d8','stud',.097,.67,.218,.065,.065,.027,'#172943'),b('d9','tile',0,.57,.222,.15,.038,.022,'#713e39')];
  if(index===4)return a.slice(0,3);
  if(index===1)a.push(b('d10','tile',0,.75,.22,.35,.1,.09,'#497f98','star'));
  if(index===2)a.push(b('d10','slope',0,.98,-.06,.12,.15,.25,'#266b42'));
  if(index===3)a.push(b('d10','tile',0,.78,.23,.18,.1,.06,'#202e47','skull'));
  if(index===5)a.push(b('d10','tile',0,.74,.23,.39,.16,.10,'#233a65','comet'),b('d11','brick',0,.42,-.29,.38,.42,.2,'#acddff','rocket'));
  if(index===6)a.push(b('d10','plate',0,.91,.06,.69,.08,.57,'#ffd338','stripe'),b('d11','tile',0,.28,.225,.34,.18,.09,'#e8f9f3','shield'));
  if(index===7)a.push(b('d10','plate',0,.936,.03,.57,.09,.48,'#ffda3e','crown'),b('d11','tile',0,.36,.23,.32,.19,.06,'#ff563d','star'));
  return a;
}
export function clampBrick(p:CustomBrick,target:BuildTarget):CustomBrick{
  const l=bounds[target],cl=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v));
  const q={...p};
  q.w=cl(q.w,.025,target==='car'?2.1:1);q.h=cl(q.h,.025,target==='car'?1:.75);q.d=cl(q.d,.025,target==='car'?3.8:1);
  // Limit the rotated footprint before clamping its centre. Otherwise a
  // sideways long plate can protrude through both sides of the car.
  if(q.rotation%180){q.d=Math.min(q.d,2*l.x);q.w=Math.min(q.w,2*l.z);}
  else {q.w=Math.min(q.w,2*l.x);q.d=Math.min(q.d,2*l.z);}
  const halfX=(q.rotation%180?q.d:q.w)/2,halfZ=(q.rotation%180?q.w:q.d)/2;
  q.x=cl(q.x,-l.x+Math.min(halfX,l.x),l.x-Math.min(halfX,l.x));
  q.z=cl(q.z,-l.z+Math.min(halfZ,l.z),l.z-Math.min(halfZ,l.z));
  q.y=cl(q.y,q.h/2,l.y-q.h/2);
  return q;
}
export function validateBuild(x:unknown):CustomBuild|null{
  if(!x||typeof x!=='object')return null;
  const o=x as Record<string,unknown>;const res:CustomBuild={car:[],driver:[]};
  for(const target of ['car','driver'] as const){
    if(!Array.isArray(o[target])||(o[target] as unknown[]).length>BUILD_LIMIT)return null;
    const ids=new Set<string>();
    for(const u of o[target] as unknown[]){
      if(!u||typeof u!=='object')return null;const p=u as CustomBrick;
      if(typeof p.id!=='string'||p.id.length>50||ids.has(p.id)||!BRICK_SHAPES.includes(p.shape)||!hex.test(p.color)||![0,90,180,270].includes(p.rotation)||!['x','y','z','w','h','d'].every(k=>typeof p[k as keyof CustomBrick]==='number'&&Number.isFinite(p[k as keyof CustomBrick]))||p.w<=0||p.h<=0||p.d<=0||(p.sticker!==undefined&&!STICKERS.includes(p.sticker)))return null;
      ids.add(p.id);const q=clampBrick({id:p.id,shape:p.shape,x:p.x,y:p.y,z:p.z,w:p.w,h:p.h,d:p.d,color:p.color,rotation:p.rotation,sticker:p.sticker??'none'},target);
      res[target].push(q);
    }
  }
  return res;
}
export function getCustomBuild():CustomBuild|null{
  try{const raw=localStorage.getItem(key);if(raw){const x=validateBuild(JSON.parse(raw));if(x)return copy(x)}}catch{/* storage unavailable */}
  return fallback?copy(fallback):null;
}
export function setCustomBuild(build:CustomBuild|null):boolean{
  fallback=build?copy(build):null;
  try{if(build)localStorage.setItem(key,JSON.stringify(build));else localStorage.removeItem(key);return true}catch{return false}
}
export class BuildHistory{
  private past:CustomBuild[]=[];private future:CustomBuild[]=[];
  constructor(public state:CustomBuild){}
  change(fn:(x:CustomBuild)=>void){this.past.push(copy(this.state));if(this.past.length>100)this.past.shift();this.future=[];const next=copy(this.state);fn(next);this.state=next;}
  undo(){const prev=this.past.pop();if(prev){this.future.push(copy(this.state));this.state=prev}}
  redo(){const next=this.future.pop();if(next){this.past.push(copy(this.state));this.state=next}}
  get canUndo(){return this.past.length>0}get canRedo(){return this.future.length>0}
}

export function nudgeBrick(p:CustomBrick,target:BuildTarget,axis:'x'|'y'|'z',direction:-1|1):CustomBrick{
  const step=target==='car'?.25:.05;
  return clampBrick({...p,[axis]:Number((p[axis]+step*direction).toFixed(4))},target);
}
export function mirrorBrick(p:CustomBrick,target:BuildTarget,id:string):CustomBrick{
  return clampBrick({...p,id,x:-p.x,rotation:((360-p.rotation)%360) as CustomBrick['rotation']},target);
}
/** A named build collection is distinct from the equipped V3 car/driver.
 * As long as storage is available we keep original keys untouched. */
export interface SavedBuild {id:string;name:string;build:CustomBuild}
export const NAMED_BUILD_LIMIT=12;
export function validBuildName(raw:string):string{ return raw.trim().replace(/\s+/g,' ').slice(0,32); }
function workshopStorage():Storage|null{try{return globalThis.localStorage??null}catch{return null}}
const tryBuildId=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);
const workshopKey='legomania.workshop.v1';
export class BuildLibrary {
  private builds:SavedBuild[]=[];
  private _persistent=false;
  constructor(private readonly storage:Storage|null=workshopStorage(),private readonly key=workshopKey){
    try{
      const raw=JSON.parse(storage?.getItem(key)??'[]');
      this._persistent=!!storage;
      if(!Array.isArray(raw))return;
      const ids=new Set<string>();
      for(const v of raw.slice(0,NAMED_BUILD_LIMIT)){
        if(!v||typeof v.id!=='string'||!v.id||v.id.length>80||ids.has(v.id)||typeof v.name!=='string'||!validBuildName(v.name))continue;
        const build=validateBuild(v.build);
        if(!build)continue;
        ids.add(v.id);this.builds.push({id:v.id,name:validBuildName(v.name),build});
      }
    }catch{/* invalid or unavailable storage */}
  }
  get persistent(){return this._persistent}
  list():SavedBuild[]{return this.builds.map(b=>({...b,build:copy(b.build)}))}
  load(id:string):SavedBuild|null{const found=this.builds.find(s=>s.id===id);return found?{...found,build:copy(found.build)}:null}
  upsert(raw:string,build:CustomBuild):{ok:true;id:string}|{ok:false;reason:string}{
    const name=validBuildName(raw),snapshot=validateBuild(build);
    if(!name)return {ok:false,reason:'Give your build a name first.'};
    if(!snapshot)return {ok:false,reason:'Some bricks are invalid.'};
    const existing=this.builds.find(b=>b.name.toLocaleLowerCase()===name.toLocaleLowerCase());
    if(!existing&&this.builds.length>=NAMED_BUILD_LIMIT)return {ok:false,reason:'Your 12 build slots are full. Delete a build to create another.'};
    const id=existing?.id??tryBuildId();
    if(existing)Object.assign(existing,{name,build:snapshot});
    else this.builds.unshift({id,name,build:snapshot});
    this.save();return {ok:true,id};
  }
  remove(id:string){const i=this.builds.findIndex(v=>v.id===id);if(i<0)return false;this.builds.splice(i,1);this.save();return true}
  private save(){try{if(!this.storage)throw Error('No storage');this.storage.setItem(this.key,JSON.stringify(this.builds));this._persistent=true}catch{this._persistent=false}}
}
export const savedBuilds=new BuildLibrary();
