import {describe,it,expect} from 'vitest';
import type {Track,CarState} from '../src/core/contracts';
import {campaign,parseTrack,sampleTrack} from '../src/track';
import {arcadeBoost,arcadeHop,botInput,createCar,createGridCar,driftTier,FIXED_DT,refreshArcadePose,stepCar} from '../src/sim';
import {ArcadeRace,type ArcadeObject} from '../src/game/arcade';
import {RivalRace} from '../src/game/rivals';
import {distanceOf} from '../src/game/progress';

const wide=()=>parseTrack({id:'QA',name:'Arcade test',world:'kitchen',description:'',layout:'ST S100 FN'});
const gas={steer:0,throttle:1,brake:0,pitch:0,roll:0,arcade:true};
function at(t:Track,c:CarState,s:number,lateral:number,speed=27){
 c.s=s;c.lateral=lateral;c.speed=speed;c.sideSpeed=0;c.heading=0;c.airborne=false;c.crashed=false;c.finished=false;c.block=sampleTrack(t,s).block;refreshArcadePose(t,c);
}
function find(a:ArcadeRace,kind:ArcadeObject['kind'],item?:ArcadeObject['item']){return a.visible().find(o=>o.active&&o.kind===kind&&(!item||o.item===item))!;}
function pickup(t:Track,a:ArcadeRace,c:CarState,id:number,item:NonNullable<ArcadeObject['item']>){
 const p=find(a,'pickup',item);expect(p).toBeDefined();at(t,c,p.s,p.lateral);a.step([{id,car:c}]);expect(a.status(id).held).toBe(item);
}
describe('independent arcade mechanics',()=>{
 it('lays physical items and crates only on visible, ordinary roadway across every circuit',()=>{
  for(const m of campaign){
   const t=parseTrack(m),a=new ArcadeRace(t),items=a.visible();
   expect(items.filter(x=>x.kind==='pickup').length,m.id).toBeGreaterThan(8);
   expect(items.filter(x=>x.kind==='crate').length,m.id).toBeGreaterThan(2);
   for(const x of items){const q=sampleTrack(t,x.s);expect(q.ground&&!q.magnet).toBe(true);expect(Math.abs(x.lateral)).toBeLessThan(t.width/2);}
  }
 });
 it('shares pickups, applies a physical turbo feed, and does not award the same held item twice',()=>{
  const t=wide(),a=new ArcadeRace(t),player=createCar(t),rival=createCar(t);
  pickup(t,a,player,0,'turbo');const target=find(a,'pickup','turbo');expect(target).toBeDefined();
  const p=a.visible().find(o=>o.kind==='pickup'&&!o.active)!;at(t,rival,p.s,p.lateral);
  a.step([{id:1,car:rival}]);expect(a.status(1).held).toBeNull();
  const initial=player.speed;const control=structuredClone(player);a.step([{id:0,car:player,use:true}]);
  expect(a.status().uses).toBe(1);expect(a.status().held).toBeNull();expect(player.speed).toBe(initial);
  for(let i=0;i<100;i++){stepCar(t,player,gas);stepCar(t,control,gas);}
  expect(player.speed-control.speed).toBeGreaterThan(6);expect(player.speed).toBeLessThanOrEqual(100);
 });
 it('a real brick trap affects an opponent once; a shield protects while active',()=>{
  const t=wide(),a=new ArcadeRace(t),player=createCar(t),rival=createCar(t),protectedCar=createCar(t);
  pickup(t,a,player,0,'trap');
  at(t,player,120,0);a.step([{id:0,car:player,use:true}]);const trap=find(a,'trap');expect(trap.s).toBeCloseTo(115.2);
  at(t,player,trap.s,trap.lateral);a.step([{id:0,car:player}]);expect(find(a,'trap')).toBeDefined();
  at(t,rival,trap.s,trap.lateral,30);a.step([{id:1,car:rival}]);expect(rival.speed).toBeLessThan(25);expect(a.status(1).contacts).toBe(1);
  a.step([{id:1,car:rival}]);expect(a.status(1).contacts).toBe(1);
  pickup(t,a,protectedCar,2,'shield');a.step([{id:2,car:protectedCar,use:true}]);expect(a.status(2).shield).toBeGreaterThan(4);
  for(let i=0;i<125;i++)a.step([]);pickup(t,a,player,0,'trap');at(t,player,220,0);a.step([{id:0,car:player,use:true}]);const next=find(a,'trap');
  at(t,protectedCar,next.s,next.lateral,30);a.step([{id:2,car:protectedCar}]);expect(protectedCar.speed).toBe(30);expect(a.status(2).contacts).toBe(0);
 });
 it('transfers forward momentum in a rear bump, separates flank contact and permits hop overtaking',()=>{
  const t=wide(),a=new ArcadeRace(t),player=createCar(t),rival=createCar(t);
  at(t,player,79,0,39);at(t,rival,82,0,25);
  a.step([{id:0,car:player},{id:1,car:rival}]);
  expect(player.speed).toBeLessThan(39);expect(rival.speed).toBeGreaterThan(25);expect(player.speed+rival.speed).toBeLessThanOrEqual(64);
  expect(player.s).toBe(79);expect(rival.s).toBe(82);expect(a.status().contacts).toBeGreaterThan(0);
  at(t,player,150,.15,28);at(t,rival,150.1,.35,27);for(let i=0;i<60;i++)a.step([{id:0,car:player},{id:1,car:rival}]);
  expect(Math.abs(player.lateral-rival.lateral)).toBeGreaterThan(2.1);
  expect(Math.abs(player.lateral)).toBeLessThan(t.width/2-1);
  at(t,player,200,0,20);at(t,rival,200.1,0,22);const count=a.status().contacts;
  a.step([{id:0,car:player,hop:true},{id:1,car:rival}]);expect(player.airborne).toBe(true);expect(a.status().contacts).toBe(count);
  let peak=player.pos.y;for(let i=0;i<100;i++){stepCar(t,player,gas);peak=Math.max(peak,player.pos.y);}
  expect(peak).toBeGreaterThan(.8);expect(player.airborne).toBe(false);expect(player.crashed).toBe(false);
 });
 it('crates yield bricks and a real third-smash charge, with no ranked side effect',()=>{
  const t=wide(),a=new ArcadeRace(t),c=createCar(t);
  for(let i=1;i<=3;i++){let crate=find(a,'crate');expect(crate).toBeDefined();at(t,c,crate.s,crate.lateral,30);a.step([{id:0,car:c}]);expect(a.status().bricks).toBe(i);}
  expect(c.events.some(e=>e.type==='boost'&&e.detail==='brick-combo')).toBe(true);
  expect(new RivalRace(t,'easy',3).arcadeObjects()).toHaveLength(0);
 });
 it('charges arcade drifts earlier and preserves the previous ranked physics branch',()=>{
  const t=wide();t.width=900;const old=createCar(t),arc=createCar(t);old.speed=arc.speed=35;
  for(let i=0;i<75;i++){stepCar(t,old,{...gas,arcade:false,assist:true,steer:.46,brake:.30});stepCar(t,arc,{...gas,assist:true,steer:.46,brake:.30});}
  expect(arc.speed).toBeGreaterThan(old.speed);expect(arc.drift).toBeGreaterThan(old.drift);expect(driftTier(arc.drift)).toBeGreaterThanOrEqual(1);
  stepCar(t,arc,gas);expect(arc.events.some(e=>e.type==='boost'&&e.detail==='drift')).toBe(true);
 });
});
describe('complete live contact races',()=>{
 for(const m of campaign)it(m.id+' real four- and six-car contact-enabled finishes',()=>{
  const t=parseTrack(m);
  for(const count of [3,5] as const){
   const f=new RivalRace(t,'sport',count,1,true),p=f.playerStart;
   for(let i=0;i<f.maxTicks&&(!f.settled||!p.finished);i++){
    if(!p.finished){stepCar(t,p,{...botInput(t,p),arcade:true});}
    if(!f.settled)f.step(p,!!(f.arcadeStatus()?.held==='turbo'&&i%120===0),false);
   }
   const ranks=f.standings(p);expect(ranks.length).toBe(count+1);
   expect(p.finished,m.id+' player '+distanceOf(p)+' of '+f.length).toBe(true);
   expect(ranks.every(r=>!r.dnf&&r.time!==null),m.id+' '+JSON.stringify(ranks)).toBe(true);
   expect(f.rivals.every(r=>distanceOf(r.car)===f.length)).toBe(true);
  }
 },90000);
});

it('retains real standings and clean session reset across representative three-lap worlds',()=>{
 for(const m of campaign.filter(x=>x.id.endsWith('1'))){
  const t=parseTrack(m),f=new RivalRace(t,'sport',5,3,true),p=f.playerStart;
  for(let i=0;i<f.maxTicks&&(!f.settled||!p.finished);i++){
   if(!p.finished)stepCar(t,p,{...botInput(t,p),arcade:true});
   f.step(p,!!(f.arcadeStatus()?.held==='turbo'&&i%120===0));
  }
  expect(f.standings(p).every(r=>!r.dnf&&r.time!==null),m.id).toBe(true);
  expect(p.completedLaps).toBe(3);
  expect(f.rivals.every(r=>r.car.completedLaps===3&&r.car.checkpoint===t.checkpoints.length*3)).toBe(true);
  expect(f.standings(p).map(r=>r.rank)).toEqual([1,2,3,4,5,6]);
  expect(new RivalRace(t,'sport',5,3,true).arcadeStatus()?.bricks).toBe(0);
 }
},90000);
