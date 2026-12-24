import type {Track,Vec3} from '../core/contracts';
import {Builder,I,V,add,ax,ay,az,clamp as bound,cross,lerpColor,rand,scale,shade,sub,unit,type Part,type Tri} from '../render/geometry';
import type {Label} from '../render/props';
import type {Chunk,Stage} from '../render/stage';
import {plastic,showBrick,pitKit,shopKit,festivalTower,festivalWheel,festivalDinosaur,festivalRobot,grandstandKit,streetTree,festivalTree} from '../render/kit';
import {ACTIVITIES,BUILDINGS,DISTRICTS,PORTALS,PRISMS,RAMP,ROADS,SEA,SIZE,TILE,angle,deck,districtAt,dist,ground,lake,nodeHeight,p,roadAt,surface,type Point} from './world';
import {lighthouse,tug,openSeaDetails,ridgeGeometry} from './dressing';
const up=V(0,1,0),ink=plastic.coal,white=0xfff4ca;
export const COUNTY_TRACK:Track={meta:{id:'PRISM-COUNTY',name:'Prism County',world:'yard',layout:'',description:'The four connected Brick League districts.'},blocks:[],samples:[],length:0,checkpoints:[],width:12,errors:[]};
function material(x:number,z:number){const d=districtAt(p(x,z)),h=ground(x,z),n=.5+.5*Math.sin(x*.032+Math.sin(z*.056))*.65+.16*Math.sin(z*.043);
 if(h<SEA+.68&&x>28&&z>20)return lerpColor(0xb69655,0xffda88,n);
 const a=[0x61ba30,0xcd662d,0x2bb794,0x59a944][DISTRICTS.indexOf(d)],b=[0x91d942,0xff9a39,0x4cc889,0x43baa1][DISTRICTS.indexOf(d)];return lerpColor(a,b,n);
}
export function countyScene():Stage{
 const cells=new Map<string,Chunk>(),labels:Label[]=[];
 const cell=(x:number,z:number)=>{const a=Math.floor(x/30),b=Math.floor(z/30),k=a+':'+b;let v=cells.get(k);if(!v){v={parts:[],tris:[],center:V(a*30+15,7,b*30+15),radius:25};cells.set(k,v)}return v};
 const addParts=(list:Part[])=>{for(const v of list){const c=cell(v.p.x,v.p.z);c.parts.push(v);c.radius=Math.max(c.radius,Math.hypot(v.p.x-c.center.x,v.p.y-7,v.p.z-c.center.z)+Math.hypot(v.size.x,v.size.y,v.size.z)*.51)}};
 const tri=(a:Vec3,b:Vec3,c:Vec3,color:number,gloss=false,normal?:Vec3)=>{const chunk=cell((a.x+b.x+c.x)/3,(a.z+b.z+c.z)/3),n=normal||unit(cross(sub(b,a),sub(c,a)));chunk.tris.push({a,b,c,color,gloss,na:n,nb:n,nc:n});for(const r of [a,b,c])chunk.radius=Math.max(chunk.radius,Math.hypot(r.x-chunk.center.x,r.y-7,r.z-chunk.center.z)+1)};
 const quad=(a:Vec3,b:Vec3,c:Vec3,d:Vec3,color:number,gloss=false)=>{tri(a,b,c,color,gloss);tri(a,c,d,color,gloss)};
 // Intersect each analytic ground triangle with the lake level. No floating rectangular pond or abrupt beach seam.
 function water(a:Vec3,b:Vec3,c:Vec3,col:number){if(Math.min(a.y,b.y,c.y)>=SEA)return;const out:Vec3[]=[],vs=[a,b,c];for(let j=0;j<3;j++){const s=vs[j],e=vs[(j+1)%3],f=s.y<SEA,t=e.y<SEA;if(f)out.push(V(s.x,SEA,s.z));if(f!==t){const q=(SEA-s.y)/(e.y-s.y);out.push(V(s.x+(e.x-s.x)*q,SEA,s.z+(e.z-s.z)*q))}}for(let j=1;j<out.length-1;j++)tri(out[0],out[j],out[j+1],col,true,up)}
 for(let x=-SIZE.x;x<SIZE.x;x+=TILE)for(let z=-SIZE.z;z<SIZE.z;z+=TILE){
  const a=V(x,nodeHeight(x,z),z),b=V(x,nodeHeight(x,z+TILE),z+TILE),c=V(x+TILE,nodeHeight(x+TILE,z+TILE),z+TILE),d=V(x+TILE,nodeHeight(x+TILE,z),z);
  const col=material(x+4,z+4),wet=lerpColor(0x007797,0x02d4d2,Math.max(0,Math.min(1,(lake(x+4,z+4)-.26)*1.28)));quad(a,b,c,d,col);water(a,b,c,wet);water(a,c,d,wet);
 }
 const place=(pt:Point,y:number,build:(b:Builder)=>void,rot=0,k=1)=>{const b=new Builder(V(pt.x,y,pt.z),ay(rot),k);build(b);addParts(b.parts)};
 const label=(x:number,y:number,z:number,text:string,paper:number,rot=0,w=9,h=1.8,subtext?:string)=>{labels.push({p:V(x,y,z),q:ay(rot),text,w,h,paper,ink:white,sub:subtext})};
 const makeSign=(loc:Point,text:string,subtext:string,c:number,rot:number,w=9)=>{place(loc,surface(loc.x,loc.z).y,b=>{
  for(const x of [-w*.27,w*.27]){b.box(x,2.10,0,.38,4.2,.38,ink);b.cyl(x,.34,0,1.24,.65,1.24,c)}
  b.box(0,4.2,0,w+.48,3.25,.4,ink);b.box(0,5.94,0,w+.7,.22,.53,c);const q=b.at(0,4.2,.216);label(q.x,q.y,q.z,text,ink,rot,w,2.95,subtext);
 },rot)};
 // Asphalt ribbon, molded cream kerbs, median dashes and track-width expansion at each intersection.
 for(const [idx,r] of ROADS.entries()){
  const side=p(r.dir.z,-r.dir.x),M=Math.ceil(r.len/4),point=(s:number,x:number,lift=0)=>{const X=r.a.x+r.dir.x*s+side.x*x,Z=r.a.z+r.dir.z*s+side.z*x;return V(X,deck(X,Z)+lift,Z)};
  const stripe=(a:number,b:number,i:number,j:number,h:number,c:number,gloss=false)=>quad(point(a,i,h),point(b,i,h),point(b,j,h),point(a,j,h),c,gloss);
  for(let j=0;j<M;j++){const a=j*r.len/M,b=(j+1)*r.len/M,hw=r.w*.5,f=point((a+b)/2,0),ac=districtAt(f).ink;
   stripe(a,b,-hw,hw,0,0x28394c,true);stripe(a,b,-hw,-hw+.25,.028,j%2?white:ac);stripe(a,b,hw-.25,hw,.028,j%2?white:ac);
   if(j%3===1&&j>1&&j<M-2)stripe(a,b,-.095,.095,.037,0xffe9a1);
   if(ground(f.x,f.z)<SEA-0.1&&j%4===0)place(f,0,bld=>{for(const s of [-1,1]){bld.box(s*(hw-.65),.6,0,.78,2.6,.92,0x285879);bld.box(s*(hw+.3),2.5,0,.22,1,.35,white)}},angle(r.a,r.b));
  }
  if(idx%3===0){const t=.43,loc=p(r.a.x+(r.b.x-r.a.x)*t+side.x*(r.w/2+1.4),r.a.z+(r.b.z-r.a.z)*t+side.z*(r.w/2+1.4));place(loc,ground(loc.x,loc.z),b=>{b.cyl(0,2.6,0,.23,5.2,.23,ink);b.box(0,5.23,0,1.4,.31,.59,white,I,0,'fixture');b.box(0,5.05,0,1,.12,.42,0xffe7aa,I,0,'lamp')})}
 }
 // Launch is a real tilted deck; exact same footprint, angle and takeoff edge as the solver.
 const rampY=(x:number,z:number)=>deck(x,z)+(z-RAMP.z)/RAMP.len*RAMP.rise;
 for(let j=0;j<11;j++){const z=RAMP.z+RAMP.len*j/11,z1=z+RAMP.len/11,X=RAMP.x,R=RAMP.w*.5;
  const strip=(lo:number,hi:number,offset:number,col:number)=>quad(V(X+lo,rampY(X+lo,z)+offset,z),V(X+lo,rampY(X+lo,z1)+offset,z1),V(X+hi,rampY(X+hi,z1)+offset,z1),V(X+hi,rampY(X+hi,z)+offset,z),col,true);
  strip(-R,R,0,j%2?0x6133b5:0x542da4);strip(-R,-R+.54,.04,j%2?white:0xff347f);strip(R-.54,R,.04,j%2?white:0xff347f);if(j%3===1)strip(-2.6,2.6,.05,0xffce21);
  if(j%3===2)place(p(X,(z+z1)*.5),deck(X,z),b=>{const h=(j+.5)*RAMP.rise/11;for(const s of [-1,1])b.box(s*(R-.6),h/2,0,.72,h,1.05,0xc2266c);b.box(0,h*.65,0,R*2-.7,.28,.95,0xf3a826)});
 }
 // Landmarks are constructed from the SAME miniature, geometrical festival kits as the racing courses.
 for(const o of BUILDINGS){const D=districtAt(o),basis=surface(o.x,o.z).y;const near=roadAt(o.x,o.z);const dot=(o.x-near.road.a.x)*near.road.dir.x+(o.z-near.road.a.z)*near.road.dir.z;
  const q=p(near.road.a.x+near.road.dir.x*Math.max(0,Math.min(near.road.len,dot)),near.road.a.z+near.road.dir.z*Math.max(0,Math.min(near.road.len,dot)));const rot=angle(o,q);
  place(o,basis,b=>{const ds=o.kind===0?pitKit(D.world,b,o.i):o.kind===1?shopKit(b,D.world,o.i):null;if(ds)labels.push(...ds);else if(o.kind===2)grandstandKit(b,D.world,o.i);else if(o.kind===4)festivalDinosaur(b);else if(o.kind===5&&D.id==='harbour')lighthouse(b);else if(o.kind===5)festivalWheel(b,D.world);else if(o.kind===8)tug(b,o.i);else festivalRobot(b,D.world)},rot,.88);
 }
 // A portal is an approachable arch rather than a scene-loading wall.
 for(const [i,q] of PORTALS.entries()){const co=DISTRICTS[i].ink;place(q,surface(q.x,q.z).y,b=>{for(const s of [-1,1]){showBrick(b,s*5.1,.32,0,2.15,.64,2.6,ink,2,2);for(let j=0;j<4;j++)showBrick(b,s*5.1,1.3+j*1.2,0,1.25,1.14,1.62,j%2?co:white,1,1,false)}
   b.box(0,6.11,0,11.8,.62,1.71,co);b.box(0,6.89,0,8.32,1.51,.42,ink);const at=b.at(0,6.89,-.224);label(at.x,at.y,at.z,'RACE / '+q.track,ink,Math.PI,7.8,1.18);
  });}
 for(const [i,a] of ACTIVITIES.entries()){
  const c=DISTRICTS[a.district].ink,near=p(a.start.x-7,a.start.z+6);if(i!==2)makeSign(near,a.name.toUpperCase(),['CHECKPOINT RUSH','CARGO DEMOLITION','GATE SLALOM','DISTANCE STUNT'][i],c,Math.PI);
  else place(near,SEA,b=>{b.cyl(0,.35,0,2,.75,2,white);b.cyl(0,1.8,0,.25,2.8,.25,ink);b.box(.85,3.05,0,1.9,1.2,.15,c)});
 }
 // Boundary masonry and a layered horizon give the county edges geographical context.
 for(let x=-208;x<=208;x+=16)for(const z of [-190,190])place(p(x,z),Math.min(ground(x,z),deck(x,z)),b=>{b.box(0,.8,0,15.65,1.6,1.05,0x84b3a4);b.box(0,1.7,0,15.85,.24,1.28,0xffde80)});
 for(let z=-176;z<184;z+=16)for(const x of [-214,214])place(p(x,z),ground(x,z),b=>{b.box(0,.8,0,1.05,1.6,15.75,0x76a79d);b.box(0,1.7,0,1.28,.24,15.88,0xffdf93)});
 openSeaDetails(addParts);ridgeGeometry((a,b,c,co)=>tri(a,b,c,co,false));
 let trees=0;
 for(let i=0;i<320;i++){const x=(rand(i*4+5)-.5)*413,z=(rand(i*4+1)-.5)*358,r=p(x,z),d=districtAt(r);
  if(surface(x,z).form==='boat'||roadAt(x,z).distance<11||BUILDINGS.some(o=>Math.abs(o.x-x)<o.hw+3&&Math.abs(o.z-z)<o.hd+3)||[...PRISMS,...ACTIVITIES.flatMap(a=>[a.start,...a.targets]),...PORTALS].some(t=>dist(t,r)<8))continue;
  if(trees++>112)break; if(d.id==='quarry')place(r,ground(x,z),b=>{b.box(0,.54,0,2.5,1.08,1.8,0xae5634,ay(i*.53));b.box(.67,1.55,-.21,1.54,.95,1.32,0xe68642,ay(i*.23));b.shape('stud',.67,2.12,-.21,.78,.28,.78,0xffbf62)},0,.74+rand(i+20)*.5);
  else place(r,ground(x,z),b=>i%4===1?festivalTree(b,d.world,i):streetTree(b,d.world,i),i*.89,.61+rand(i+17)*.41);
 }
 // Open-road floating festival dirigible is visible at a distance, above actual road geometry.
 place(p(-56,-20),30,b=>{b.sphere(0,0,0,17,5.5,6.3,0xffcc21);b.sphere(0,-.25,0,16.8,2.25,6.45,0xe93a6d);b.box(0,-3.4,0,3.7,1.45,2,ink);b.box(-6.55,1.2,0,2.6,2.8,.28,0x117ec5)});
 return {chunks:[...cells.values()],labels,actors:[],floor:-4.5,extent:{minX:-216,maxX:216,minZ:-192,maxZ:192}};
}
