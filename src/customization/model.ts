import {BRICK_SHAPES, STICKERS, BUILD_LIMIT, type CustomBrick, type CustomBuild, type BuildTarget, type BrickShape} from '../core/customization';
const key='legomania.customBuild.v1';
const hex=/^#[0-9a-f]{6}$/i;
let fallback:CustomBuild|null=null;
export const copy=(x:CustomBuild):CustomBuild=>({car:x.car.map(p=>({...p})),driver:x.driver.map(p=>({...p}))});
export const bounds={car:{x:1.2,z:2.15,y:1.65},driver:{x:.55,z:.5,y:1.05}};
export const palette=['#ef4b45','#faca45','#26a3d4','#31cca2','#7a5ce0','#f7f1d9','#1d2c47','#ff8b42','#ed73b9','#8ea8c2','#ffffff','#1c9b60'];
const b=(id:string,shape:BrickShape,x:number,y:number,z:number,w:number,h:number,d:number,color:string,sticker:CustomBrick['sticker']='none'):CustomBrick=>({id,shape,x,y,z,w,h,d,color,rotation:0,sticker});
export const CAR_TEMPLATES=['Sprint','Baja Buggy','Rocket GT','Delivery Brick','Minimal frame'] as const;
export const DRIVER_TEMPLATES=['Ace Racer','Space Ranger','Dino Tamer','Pool Pirate','Minimal figure'] as const;
export function template(target:BuildTarget,index:number):CustomBrick[]{
  if(target==='car'){
    const c=palette[[0,1,2,3,6][index]??0], accent=palette[[5,6,9,1,7][index]??5];
    const a=[b('c1','plate',0,.28,0,2,.23,3.5,c),b('c2','brick',0,.55,-1.2,1.8,.32,.9,c,'number7'),b('c3','slope',0,.55,1.4,1.9,.32,.9,c,'bolt'),b('c4','plate',0,.78,-.95,1.8,.12,.55,accent),b('c5','plate',0,.78,.95,1.8,.12,.55,accent),b('c6','brick',-.88,.62,0,.32,.45,1.6,c,'checkered'),b('c7','brick',.88,.62,0,.32,.45,1.6,c,'checkered'),b('c8','tile',0,.66,.25,.78,.12,.75,'#263e51')];
    if(index===4)return a.slice(0,1);
    if(index===0)a.push(b('c9','slope',0,.98,.65,1.2,.35,.65,'#537b9c'),b('c10','plate',0,.92,-1.68,2.05,.14,.46,accent,'star'));
    if(index===1)a.push(b('c9','round',-.75,.87,-1.2,.46,.45,.46,'#263e51'),b('c10','round',.75,.87,-1.2,.46,.45,.46,'#263e51'),b('c11','brick',0,.92,-1.55,1.65,.25,.42,accent));
    if(index===2)a.push(b('c9','wedge',0,.92,1.25,1.8,.36,.8,accent,'flame'),b('c10','plate',0,1.2,-1.5,2.05,.1,.42,c,'number7'),b('c11','brick',0,.95,-1.5,.34,.45,.3,c));
    if(index===3)a.push(b('c9','brick',0,.98,-1.05,1.65,.65,1.05,accent,'rocket'),b('c10','plate',0,1.39,-1.05,1.73,.12,1.15,c),b('c11','tile',0,.8,1.1,1,.12,.85,accent,'star'));
    return a;
  }
  const c=palette[[0,2,3,4,6][index]??0],head='#f6bf6e';
  const a=[b('d1','brick',0,.08,.03,.48,.18,.38,'#283551'),b('d2','brick',0,.32,0,.52,.34,.4,c,index===1?'rocket':index===2?'flame':index===3?'skull':'bolt'),b('d3','round',0,.65,0,.45,.4,.43,head),b('d4','round',0,.88,0,.51,.14,.48,c),b('d5','round',-.39,.34,.1,.2,.34,.2,c),b('d6','round',.39,.34,.1,.2,.34,.2,c),b('d7','stud',-.097,.67,.218,.065,.065,.027,'#172943'),b('d8','stud',.097,.67,.218,.065,.065,.027,'#172943'),b('d9','tile',0,.57,.222,.15,.038,.022,'#713e39')];
  if(index===4)return a.slice(0,3);
  if(index===1)a.push(b('d10','tile',0,.75,.22,.35,.1,.09,'#497f98','star'));
  if(index===2)a.push(b('d10','slope',0,.98,-.06,.12,.15,.25,'#266b42'));
  if(index===3)a.push(b('d10','tile',0,.78,.23,.18,.1,.06,'#202e47','skull'));
  return a;
}
export function clampBrick(p:CustomBrick,target:BuildTarget):CustomBrick{
  const l=bounds[target],cl=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v));
  const q={...p};
  q.w=cl(q.w,.025,target==='car'?2.1:1);q.h=cl(q.h,.025,target==='car'?1:.75);q.d=cl(q.d,.025,target==='car'?3.8:1);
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
