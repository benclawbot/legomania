import {describe,it,expect} from 'vitest';
import {campaign,dailyTrack,expandLayout,parseTrack,sampleTrack} from '../src/track';
import {ribbonIntersections} from '../src/track/ribbon';
import type {TrackMeta,TrackSample,Vec3} from '../src/core/contracts';
const dot=(a:Vec3,b:Vec3)=>a.x*b.x+a.y*b.y+a.z*b.z;
const ds=(a:Vec3,b:Vec3)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const v=(x:number,y:number,z:number):Vec3=>({x,y,z});
const make=(layout:string,circuit=true):TrackMeta=>({id:'geometry-test',name:'Geometry test',description:'',world:'attic',layout,circuit});
const square='ST S4 CK S2 R S8 R S9 R S8 R FN';

describe('festival street-circuit geometry',()=>{
 it('physically welds every seam and looks through it from both directions',()=>{
   for(const meta of campaign){
     const t=parseTrack(meta);expect(t.errors).toEqual([]);expect(t.closed).toBe(true);
     const a=sampleTrack(t,0),b=sampleTrack(t,t.length);
     for(const k of ['pos','forward','up','right'] as const){expect(b[k]).toEqual(a[k]);}
     expect(b.s).toBe(t.length);expect(b.code).toBe('FN');expect(a.code).toBe('ST');
     expect(sampleTrack(t,-2.25).pos).toEqual(sampleTrack(t,t.length-2.25).pos);
     expect(ds(sampleTrack(t,.8).pos,sampleTrack(t,t.length+.8).pos)).toBeLessThan(1e-8);
     expect(sampleTrack(t,t.length+2).s).toBeCloseTo(2,7);
     expect(t.checkpoints.length).toBeGreaterThanOrEqual(6);expect(t.checkpoints).toEqual(t.checkpoints.slice().sort((a,b)=>a-b));
     expect(t.checkpoints[0]!).toBeGreaterThan(100);expect(t.checkpoints.at(-1)!).toBeLessThan(t.length-80);
     expect(t.blocks.find(b=>['R','BR','L','BL'].includes(b.code))!.start).toBeGreaterThan(240);
   }
 });
 it('does not promote a legacy sprint, horizontal coincidence alone, or an invalid course',()=>{
   expect(parseTrack(make('ST CK S4 FN',false)).closed).toBe(false);
   expect(parseTrack(make(square,false)).closed).toBe(false);
   const valid=parseTrack(make(square));expect(valid.closed).toBe(true);expect(valid.errors).toEqual([]);
   expect(parseTrack(make('ST CK S4 FN')).errors.join(' ')).toContain('does not close');
   expect(parseTrack(make(square.replace('CK','RU'))).errors.join(' ')).toContain('does not close');
   expect(parseTrack(make(square.replace('CK','S'))).errors.join(' ')).toContain('checkpoint');
   // Same position, not same orientation: no hidden snapping.
   const missing=parseTrack(make('ST CK L L FN'));expect(missing.closed).toBe(false);
   for(const token of ['R:0','BR:99','CORK:2','LOOP:1','L:-8'])expect(expandLayout('ST '+token+' FN').errors.length).toBeGreaterThan(0);
 });
 it('renders traversable inverted signed-width road on every course, not a ring beside the driving surface',()=>{
   const paths=new Set<string>(),radii=new Set<number>();
   for(const m of campaign){
     const t=parseTrack(m);const mag=t.blocks.filter(b=>b.code==='LOOP'||b.code==='CORK');
     expect(mag.length,m.id).toBeGreaterThan(0);
     const plan=t.blocks.filter(b=>['R','L','BL','BR'].includes(b.code)).map(b=>{
       const radius=Math.hypot(b.exit.x-b.origin.x,b.exit.z-b.origin.z)/Math.sqrt(2);radii.add(Math.round(radius));
       return b.code+':'+Math.round(b.origin.x)+':'+Math.round(b.origin.z);
     }).join('/');expect(paths.has(plan)).toBe(false);paths.add(plan);
     for(const b of mag){
       const qs=t.samples.filter(q=>q.block===b.index);expect(qs.every(q=>q.ground&&q.magnet)).toBe(true);
       expect(Math.min(...qs.map(q=>q.up.y))).toBeLessThan(-.95);
       expect(qs[0]!.up.y).toBeCloseTo(1,5);expect(qs.at(-1)!.up.y).toBeGreaterThan(.99);
       for(let i=1;i<qs.length;i++){expect(dot(qs[i-1].up,qs[i].up)).toBeGreaterThan(.992);expect(dot(qs[i-1].forward,qs[i].forward)).toBeGreaterThan(.99);}
       if(b.code==='LOOP'){expect(Math.max(...qs.map(q=>q.pos.y))-b.origin.y).toBeGreaterThan(29);
         // Wide arena helix offsets the exit by two track widths, not a second lane over the entry.
         const dx=b.exit.x-b.origin.x,dz=b.exit.z-b.origin.z;expect(Math.abs(dx*Math.cos(b.heading)-dz*Math.sin(b.heading))).toBeCloseTo(2*t.width,5);}
     }
     expect(ribbonIntersections(t),m.id).toEqual([]);
   }
   expect(radii.size).toBeGreaterThan(4);
 });
 it('detects full-width coplanar and banked collisions while admitting a grade-separated crossing',()=>{
   // A 16 m long x 16 m wide section northbound crossed by another eastbound
   // surface, separated in station (the middle samples are air, not road).
   const a=(s:number,p:Vec3,r:Vec3,block:number,ground=true):TrackSample=>({s,pos:p,right:r,block,ground,forward:block?v(1,0,0):v(0,0,1),up:v(0,1,0),code:'S',magnet:false,bank:0});
   function fixture(height:number,tilt:number){
     const r=v(1,0,0),s=v(0,Math.sin(tilt),-Math.cos(tilt));
     return{length:120,width:16,closed:false,samples:[
       a(0,v(0,0,-8),r,0),a(16,v(0,0,8),r,0),
       a(24,v(0,0,18),r,1,false),a(90,v(-18,height,0),s,4,false),
       a(96,v(-8,height,0),s,5),a(112,v(8,height,0),s,5),
     ]};
   }
   expect(ribbonIntersections(fixture(0,0))).toEqual([[0,5]]);
   expect(ribbonIntersections(fixture(6,0))).toEqual([]);
   // The second centreline is 6 m high but its tilted edge dips across the first deck.
   expect(ribbonIntersections(fixture(6,Math.PI*.29))).toEqual([[0,5]]);
 });
 it('seeded daily races remain genuinely closed with welded endpoints and a full inversion',()=>{
   for(const date of ['2027-01-01','2027-02-14','2027-07-14','2027-12-24']){
     const m=dailyTrack(date),t=parseTrack(m);expect(m.circuit).toBe(true);expect(t.closed).toBe(true);expect(t.errors).toEqual([]);
     expect(t.samples.some(p=>p.ground&&p.up.y<-.95)).toBe(true);
   }
 });
});
