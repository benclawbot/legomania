import type {Track,TrackSample,Vec3} from '../core/contracts';
import {sampleTrack} from '../track';
import {routeLandmarks} from '../data/route-art';
import {V,I,Builder,part,orient,basis,add,sub,scale,unit,cross,turn,ay,az,ax,mul,clamp,shade,lerpColor,rand,palette,type Part,type Tri} from './geometry';
import {plastic,pitKit,decorateRunway,festivalPlanter,flagBlock,shopKit,grandstandKit,streetTree,blimpKit,showBrick,festivalTree,championTrophy,festivalTower,festivalDinosaur,festivalRobot,festivalWheel,raceBridge,festivalPlaza} from './kit';
import {model,spectator,duck,type Label,type Actor} from './props';
export interface Chunk {parts:Part[];tris:Tri[];center:Vec3;radius:number}
export interface Stage {chunks:Chunk[];labels:Label[];actors:Actor[];floor:number;extent:{minX:number;maxX:number;minZ:number;maxZ:number}}
export function makeStage(track:Track):Stage{
 const w=track.meta.world,P=palette[w],hw=track.width/2, chunks:Chunk[]=[],labels:Label[]=[],actors:Actor[]=[];
 let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity,mY=Infinity,minRibbonY=Infinity;
 for(const v of track.samples){const s=v.pos;minX=Math.min(minX,s.x);maxX=Math.max(maxX,s.x);minZ=Math.min(minZ,s.z);maxZ=Math.max(maxZ,s.z);mY=Math.min(mY,s.y);if(v.ground)minRibbonY=Math.min(minRibbonY,s.y-Math.abs(v.right.y)*(hw+1.50)-Math.max(.40,Math.abs(v.up.y)*2.45))}
 const floor=Math.min(mY-4.4,minRibbonY-1.0), extent={minX,maxX,minZ,maxZ}, cells=new Map<string,Chunk>();
 function cell(p:Vec3){const gx=Math.floor(p.x/60),gz=Math.floor(p.z/60),gy=Math.floor(p.y/60),key=gx+':'+gy+':'+gz;let c=cells.get(key);if(!c){c={center:V(gx*60+30,gy*60+30,gz*60+30),radius:58,parts:[],tris:[]};cells.set(key,c);chunks.push(c)}return c}
 function addParts(ps:Part[]){for(const p of ps){const c=cell(p.p);c.parts.push(p);c.radius=Math.max(c.radius,Math.hypot(c.center.x-p.p.x,c.center.y-p.p.y,c.center.z-p.p.z)+Math.max(p.size.x,p.size.y,p.size.z)*.72)}}
 function quad(c:Chunk,a:Vec3,b:Vec3,d:Vec3,e:Vec3,color:number,startNormal?:Vec3,endNormal?:Vec3,gloss=false){c.tris.push({a,b:b,c:d,color,na:startNormal,nb:endNormal,nc:endNormal,gloss},{a,b:d,c:e,color,na:startNormal,nb:endNormal,nc:startNormal,gloss});for(const p of [a,b,d,e])c.radius=Math.max(c.radius,Math.hypot(p.x-c.center.x,p.y-c.center.y,p.z-c.center.z))}
 // Track-wide 2D spatial hash. Local queries stay bounded on long closed circuits;
 // every sample is indexed, including inversions and elevated returns. Decorations are
 // rejected against all nearby lanes, not just their nominal originating block.
 const bucket=32,route=new Map<string,TrackSample[]>(),placements=new Map<string,{x:number;z:number;r:number}[]>();
 const key=(x:number,z:number)=>Math.floor(x/bucket)+':'+Math.floor(z/bucket);
 for(const a of track.samples){const k=key(a.pos.x,a.pos.z),v=route.get(k);if(v)v.push(a);else route.set(k,[a]);}
 function eachNear<T>(map:Map<string,T[]>,x:number,z:number,r:number,visit:(v:T)=>boolean){
  for(let i=Math.floor((x-r)/bucket);i<=Math.floor((x+r)/bucket);i++)for(let j=Math.floor((z-r)/bucket);j<=Math.floor((z+r)/bucket);j++){const list=map.get(i+':'+j);if(list?.some(visit))return true;}return false;
 }
 function sGap(a:number,b:number){const d=Math.abs(a-b);return track.closed?Math.min(d,Math.abs(track.length-d)):d}
 function routeBlock(x:number,z:number,r:number,filter:(a:TrackSample)=>boolean=()=>true){const R=hw+r;return eachNear(route,x,z,R,a=>(a.pos.x-x)**2+(a.pos.z-z)**2<R*R&&filter(a));}
 function clearShoulder(p:Vec3,s0:number,r:number,h:number){return !routeBlock(p.x,p.z,r,a=>sGap(a.s,s0)>11&&Math.abs(a.pos.y-p.y)<h+2.4);}
 function free(x:number,z:number,r:number){return !routeBlock(x,z,r+1.05)&&!eachNear(placements,x,z,r+31,p=>(p.x-x)**2+(p.z-z)**2<(p.r+r+.70)**2);}
 function reserve(x:number,z:number,r:number){const k=key(x,z),list=placements.get(k);if(list)list.push({x,z,r});else placements.set(k,[{x,z,r}]);}
 // Same exact sampler as the solver: the whole ribbon deforms with banking, hill height and inversions.
 function strip(a:TrackSample,b:TrackSample,x0:number,x1:number,y0:number,y1:number,co:number,gloss=false){const dx=x1-x0,dy=y1-y0,face=(v:TrackSample)=>dy===0?(dx>0?v.up:scale(v.up,-1)):dx===0?(dy<0?v.right:scale(v.right,-1)):unit(add(scale(v.up,dx),scale(v.right,-dy)));quad(cell(a.pos),basis(a,x0,y0),basis(b,x0,y0),basis(b,x1,y1),basis(a,x1,y1),co,face(a),face(b),gloss)}
 // A tangible launch apron supports the rear axle with the start gate exactly on s=0.
 const entry=sampleTrack(track,0),apron=(z:number):TrackSample=>({...entry,pos:basis(entry,0,0,z)});
 if(!track.closed)for(let i=-12;i<0;i+=2){const a=apron(i),b=apron(i+2);strip(a,b,-hw,hw,0,0,P.road,true);for(const j of [-1,1])strip(a,b,j*(hw-.72),j*hw,.14,.14,i%4?P.edge:0xffedcf)}
 let idx=0;
 for(const block of track.blocks){
  const {code,start,end}=block,stunt=['LOOP','CORK','WALL'].includes(code),n=Math.max(1,Math.ceil((end-start)/(stunt?.95:2.35)));
  for(let j=0;j<n;j++){
   const a=sampleTrack(track,start+(end-start)*j/n),b=sampleTrack(track,start+(end-start)*(j+1)/n),m=sampleTrack(track,(a.s+b.s)/2); if(!m.ground)continue;
   const rc=code==='SOAP'?0x6da9b1:code==='JAM'?0x9c4955:code==='BOOST'?0x2e6b69:code==='SPRING'?0x497774:stunt?lerpColor(P.road,0x263343,.10):P.road;
   const mould=Math.floor((a.s+b.s)/16)%2;
   strip(a,b,-hw,hw,0,0,shade(rc,mould?.98:1.035),true);
   // Slim longitudinal mould channels and two safety shoulders leave a calm, high-contrast racing line.
   if(!['SOAP','JAM','BOOST','SPRING'].includes(code))for(const side of [-1,1]){
    strip(a,b,side*(hw-1.95),side*(hw-1.34),.007,.007,shade(rc,1.15),true);
    strip(a,b,side*(hw-3.4),side*(hw-3.32),.009,.009,shade(rc,.78),true);
   }
   // Actual sampled road edges: thick, brightly molded side faces and continuous underside.
   // No raised geometry within driving width except the original peripheral curb.
   const shell=stunt?1.15:.68,depth=stunt?2.30:.74;
   const stuntCol=code==='CORK'?0xff7808:code==='WALL'?P.accent:0xe51c24;
   strip(a,b,hw,-hw,-depth,-depth,shade(stunt?0x39415b:P.base,.76));
   for(const s of [-1,1]){
    const x=hw*s,web=x+s*shell,sideCol=code==='LOOP'&&s>0?0xffc300:stuntCol,edge=stunt?(Math.floor((a.s+b.s)/4)%6===0?0xfff1d9:sideCol):Math.floor((a.s+b.s)/5.0)%2?0xfffcf1:0xef2025;
    strip(a,b,x-s*.66,x+s*.02,.10,.12,edge);strip(a,b,x-s*.66,x-s*.66,0,.10,shade(edge,.78));
    strip(a,b,x+s*.03,web,.12,.02,stunt?sideCol:P.base);
    strip(a,b,web,web,.02,-depth,stunt?sideCol:P.base);
    if(stunt){strip(a,b,web-s*.055,web-s*.055,-.36,-.46,shade(sideCol,.77));strip(a,b,web-s*.055,web-s*.055,-depth+.24,-depth+.36,shade(sideCol,.73));}
    strip(a,b,web,x,-depth,-depth,shade(stunt?sideCol:P.base,.71));
    strip(a,b,s*(hw-1.24),s*(hw-1.08),.016,.016,0xfff8ed);
   }
   if(!['ST','FN','SOAP','JAM','SPRING','BOOST'].includes(code)&&Math.floor((a.s+b.s)/8)%2===0){
    strip(a,b,-.15,.15,.020,.020,P.lines);
   }
   idx++;
  }
  if(code==='ST'||(code==='FN'&&!track.closed)){
   const grid=code==='ST'?start+.6:end-3.6,A=sampleTrack(track,Math.max(0,grid)),B=sampleTrack(track,Math.min(track.length,grid+1.0)),C=sampleTrack(track,Math.min(track.length,grid+2.0));
   for(let k=0;k<14;k++){const x=-hw+(k/14)*track.width,X=x+track.width/14;strip(A,B,x,X,.032,.032,k%2?0xfff4de:0x263346);strip(B,C,x,X,.032,.032,k%2?0x263346:0xfff4de);}
  }
  const mid=sampleTrack(track,(start+end)/2),q=orient(mid.forward,mid.up),b=new Builder(mid.pos,q),side=(block.index%2?1:-1);
  // Toy anchors, expansion seams & exposed studs on the shoulder. Keep driving surface smooth.
  const studStep=stunt?1.8:2.8;
  for(let k=start+studStep*.55;k<end;k+=studStep){const v=sampleTrack(track,k);if(!v.ground)continue;const q=orient(v.forward,v.up),sc=stunt?(code==='CORK'?0xff7808:code==='WALL'?P.accent:0xe51c24):0;
   for(const s of [-1,1]){
    const col=Math.floor(k/4)%4===0?0xfff3dc:(stunt?(code==='LOOP'&&s>0?0xffc300:sc):0xf13223),p=basis(v,s*(hw-.29),.205);
    addParts([part('stud',p,V(.53,.17,.53),col,q,1,'road-stud')]);
    if(stunt){const outQ=mul(q,az(-s*Math.PI/2));for(const yy of [-.53,-1.54]){const p=basis(v,s*(hw+1.25),yy);addParts([part('stud',p,V(.73,.21,.73),col,outQ,1,'stunt-stud')]);}}
   }
  }
  if(mid.ground&&!mid.magnet&&['S','L','R','BL','BR','CK','ST','FN','BOOST','RU','RD'].includes(code)){
   // Short breakaway roadside pieces placed outside the driveable ribbon, instead of rail-shaped print.
   const count=Math.max(1,Math.round((end-start)/18));
   for(let i=0;i<count;i++){const pos=start+(i+.5)*(end-start)/count,v=sampleTrack(track,pos);if(!v.ground)continue;
    for(const side of [-1,1]){const p=basis(v,side*(hw+2.06),-.18);if(!clearShoulder(p,v.s,2.8,2.0))continue;const b=new Builder(p,orient(v.forward,v.up));decorateRunway(b,w);addParts(b.parts)}
   }
  }
  if(mid.ground&&!mid.magnet&&['S','L','R','BL','BR'].includes(code)){
   for(let k=start+4.15;k<end-.3;k+=14.8){const a=sampleTrack(track,k),b=sampleTrack(track,k+.085),d=sampleTrack(track,k+.18);
    if(!a.ground||!b.ground)continue;
    strip(a,b,-hw+.78,hw-.78,.024,.024,shade(P.road,.71));strip(b,d,-hw+.82,hw-.82,.025,.025,shade(P.road,1.14));
    for(const side of [-1,1]){for(const off of [0,.39,.78]){const p=sampleTrack(track,k+.29+off),q=sampleTrack(track,k+.44+off);strip(p,q,side*(hw-2.65),side*(hw-2.14),.025,.025,shade(P.road,1.32));}}
   }
  }
  if(mid.ground){const m=sampleTrack(track,start+.16);strip(m,sampleTrack(track,Math.min(end,start+.22)),-hw+.8,hw-.8,.016,.016,shade(P.road,.83));}
  if(mid.pos.y-floor>3&&mid.ground&&!mid.magnet&&block.index%2===0){for(const s of [-1,1]){
   const pos=basis(mid,s*(hw-1.3),-.83),h=pos.y-floor;
   if(h<1||routeBlock(pos.x,pos.z,1.65,a=>sGap(a.s,mid.s)>13&&a.pos.y>floor-.2&&a.pos.y<pos.y+1.5))continue;
   const base=V(pos.x,floor+.36,pos.z);b.parts.push(part('brick',base,V(3.15,.72,3.04),P.accent));
   const n=Math.min(5,Math.ceil(h/9));for(let j=0;j<n;j++){const H=h/n;b.parts.push(part('brick',V(pos.x,floor+(j+.5)*H,pos.z),V(1.9,H-.06,2.0),j%3===0?P.base:shade(P.base,.91)))}
   b.parts.push(part('brick',V(pos.x,pos.y-.35,pos.z),V(2.7,.71,2.62),P.secondary));
  }}
  if(['ST','CK','FN'].includes(code)&&!(track.closed&&code==='FN')){
    const at=code==='FN'?sampleTrack(track,end):code==='ST'?sampleTrack(track,start):mid;const g=new Builder(at.pos,orient(at.forward,at.up));const col=code==='CK'?0x46c3a6:P.accent,h=7.6;
    for(const s of [-1,1]){
     g.block(s*(hw+.08),.71,0,1.9,1.42,2.5,col,2,3);
     for(let j=0;j<4;j++)g.box(s*(hw+.06),2.34+j*1.35,0,1.03,1.31,1.5,j%2?col:P.secondary);
     g.cyl(s*(hw+.06),h+.9,0,.14,3.5,.14,0x374450);g.box(s*(hw+.06)+.8,h+2.0,0,1.62,.89,.08,P.secondary);
    }
    g.box(0,h,0,track.width+2.8,1.65,2.25,col);
    // Studded cap and front checker blocks at each side frame the flag, leaving the start line unobstructed.
    for(const side of [-1,1]){for(let k=0;k<4;k++){g.box(side*(hw-2.02+k*.92),h,-1.18,.92,1.17,.30,k%2?plastic.coal:plastic.white)}
     showBrick(g,side*hw,h+1.21,0,2.53,.52,2.14,P.secondary,2,2,true)
    }g.box(0,h,-1.21,track.width+1.8,1.05,.19,0x233549);for(const x of [-hw*.55,hw*.55]){g.box(x,h-.88,0,1.80,.18,.71,0xfff0c4,I,0,'lamp');}
    for(let j=-4;j<=4;j++)g.stud(j*1.75,h+1,0,.9,col);
    labels.push({p:g.at(0,h,-1.319),q:mul(g.q,ay(Math.PI)),w:11.2,h:1.12,text:code==='ST'?(track.closed?'START / FINISH':'START'):code==='FN'?'FINISH':'CHECKPOINT',paper:0x233549,ink:code==='CK'?0xa4ffce:0xffedb3});
    addParts(g.parts);
    if(code==='FN'||code==='ST'){for(const s of [-1,1]){g.parts=[];for(let j=0;j<6;j++){const z=(j-2.5)*2.2;if(!clearShoulder(g.at(s*(hw+4.3),.3,z),at.s,2.4,4.0))continue;g.box(s*(hw+4.3),.33,z,4.2,.66,2.25,P.secondary);spectator(g,s*(hw+4.3+(j%2)*.6),.7,z,[P.accent,P.secondary,0x458ad1,0x69b89e][(j+(s>0?0:1))%4])}addParts(g.parts)}}
  }
  if(code==='BOOST'){for(let j=0;j<3;j++)for(const side of [-1,1]){const rot=mul(q,ay(side*.46));
   b.parts.push(part('tile',b.at(side*2.15,.033,-5+j*4),V(5.3,.05,1.47),0x12808b,rot));
   b.parts.push(part('tile',b.at(side*2.15,.083,-5+j*4),V(4.82,.045,.95),j===1?0xa0ffff:0xd9ff8e,rot));
   b.parts.push(part('tile',b.at(side*2.15,.125,-5+j*4),V(4.48,.032,.30),0xf2ffff,rot));}}
  if(code==='BR'||code==='BL'||code==='L'||code==='R'){const s=code.endsWith('L')?1:-1;for(let n=0;n<3;n++){const at=sampleTrack(track,start+(end-start)*(.2+n*.3));const propPos=basis(at,s*(hw+2.0),0);if(!clearShoulder(propPos,at.s,2.1,4.2))continue;const pg=new Builder(propPos,orient(at.forward,at.up));pg.cyl(0,1.6,0,.27,3.2,.27,0x556261);pg.box(0,3.43,0,3.45,1.88,.33,P.secondary);for(const z of [-1,1])pg.box(s*.18,3.43+z*.26,-.18,1.14,.26,.08,0x1e3544,az(s*z*.52));addParts(pg.parts)}}
  if(code==='J1'||code==='J2'||code==='J3'){for(let j=0;j<4;j++){const a=sampleTrack(track,start+(end-start)*(.32+.12*j));const h=2.9+Math.sin((j+1)*Math.PI/5)*3.9;b.parts.push(part('stud',basis(a,0,h),V(1.2,.5,1.2),P.secondary,ax(Math.PI/2),0))}}
  if(code==='CAN'){const a=sampleTrack(track,start+13),can=new Builder(a.pos,orient(a.forward,a.up));for(const s of [-1,1]){can.box(s*4.1,1.6,0,1.8,3.1,6.2,P.accent);can.cyl(s*4.08,2,-1,3.8,.7,3.8,0x253a4a,az(Math.PI/2))}can.shape('ring',0,2,1.8,9.4,1.9,9.4,P.secondary,ax(1.24));can.shape('ring',0,2.9,5,9.4,1.6,9.4,P.accent,ax(1.24));for(const s of [-1,1])can.cyl(s*5.5,3.5,2.5,.35,6.8,.35,0x495469);addParts(can.parts);const net=new Builder(sampleTrack(track,end-14).pos,q);for(const s of [-1,1])net.cyl(s*(hw+.4),3,0,.3,6,.3,P.accent);for(let j=0;j<8;j++)net.box(-hw+j*2.22,-.25,0,.13,.1,7,0xd4f3eb);for(let j=0;j<5;j++)net.box(0,-.18,j*1.65-3,track.width,.1,.12,0xd4f3eb);addParts(net.parts)}
  if(['LOG','HAMMER','CHOMP','DUCK','BRK','SPRING','TOAST','FAN'].includes(code)){
   const a=new Builder();let mode:string=code;
   if(code==='LOG'){a.cyl(0,.82,0,2,9.5,2,0xb17e50,az(Math.PI/2));for(let i=0;i<3;i++)a.cyl((i-1)*3,.82,0,2.16,.32,2.16,0x845d43,az(Math.PI/2))}
   if(code==='HAMMER'){b.cyl(hw+1,4.3,0,1,8.6,1,P.accent);b.box(hw-1.3,8.38,0,5.4,.8,.8,P.secondary);a.box(0,4.9,0,.65,6.3,.72,0xa77754);a.block(0,1.22,0,4.2,2.1,2.1,P.accent,3,2)}
   if(code==='CHOMP'){a.block(0,2.2,0,4.5,2.5,4,0x5ba765,3,2);a.box(0,2.4,-2.3,4.6,.59,2.7,0xb4dc75);for(let j=0;j<5;j++)a.shape('cone',(j-2)*.72,1.97,-3.35,.5,.7,.52,0xfff1cb,ax(Math.PI));for(const s of [-1,1]){a.sphere(s*1.6,3.55,-.8,.9,.85,.85,milk);a.sphere(s*1.6,3.56,-1.17,.48,.45,.28,0x1c3048)}}
   if(code==='DUCK'){const d=new Builder(V(),ay(Math.PI/2),.59);duck(d);a.parts=d.parts}
   if(code==='BRK'){for(let j=0;j<4;j++)for(let i=0;i<6;i++){const x=(i-2.5)*2.24+(j%2?.4:0);a.block(x,.5+j*.98,0,2.19,.94,1.4,[0xea6b47,0xecad41,0xe65b45][(j+i)%3],2,1)}}
   if(code==='SPRING'){for(let j=0;j<4;j++)a.shape('ring',0,.17+j*.25,0,6.7,.29,6.7,0x53c9b0);a.box(0,1.07,0,7.4,.34,6.6,P.secondary)}
   if(code==='TOAST'){b.box(0,.38,0,9,.79,4.6,0x8bc2b1);b.box(0,.81,0,7.6,.15,2.45,0x493a3d);a.shape('wedge',0,1.25,0,7.2,2.4,4,0xdb984f);a.box(0,1.74,-.84,6.3,.1,2.6,0xf1ce84,ax(.45))}
   if(code==='FAN'){const f=new Builder();b.cyl(side*(hw+2.7),2.2,0,.66,4.4,.66,0x364f66);for(let j=0;j<5;j++){const ang=j*2*Math.PI/5;f.box(0,Math.cos(ang)*1.7,Math.sin(ang)*1.7,.36,3.15,.95,P.secondary,ax(ang))}f.cyl(0,0,0,1.1,.7,1.1,P.accent,az(Math.PI/2));f.shape('ring',0,0,0,7.4,.38,7.4,0x467389,az(Math.PI/2));actors.push({parts:f.parts,p:b.at(side*(hw+2.7),4.35,0),q,mode:'FAN',phase:block.index,block:block.index});mode=''}
   if(mode)actors.push({parts:a.parts,p:mid.pos,q,mode,phase:block.index,block:block.index});
  }
  if(code==='JAM'||code==='SOAP'){for(let n=0;n<14;n++){const x=(rand(n+block.index)-.5)*track.width*.88,z=(rand(n*4+block.index)-.5)*13; b.shape(code==='SOAP'?'ball':'stud',x,.052,z,code==='SOAP'?.65:2.6,code==='SOAP'?.24:.09,code==='SOAP'?.65:1.52,code==='SOAP'?0xc7f6e8:0xd74959,I,1)}}
  addParts(b.parts)
 }
 // Authored visual districts: dense festival start + alternating thematic streets, garden
 // lanes, landmark islands and sparse transition corridors. Controlled by longitudinal distance,
 // not block count (so long closed circuits do not become exponentially more expensive).
 const suffix=Math.max(0,(parseInt(track.meta.id.slice(-1),10)||1)-1),theme=(suffix+['kitchen','yard','attic','bath'].indexOf(w)*3);
 function placeAt(s0:number,side:number,r:number,distances:number[],builder:(b:Builder)=>Label[]|void,advance=0){
  const a=sampleTrack(track,Math.max(0,Math.min(track.length-.2,s0)));if(!a.ground||a.magnet||Math.abs(a.up.y)<.82)return false;
  const fw=unit(V(a.forward.x,0,a.forward.z)),rt=unit(cross(V(0,1),fw));for(const d of distances){
   const p=add(add(a.pos,scale(rt,side*d)),scale(fw,advance));if(!free(p.x,p.z,r))continue;
   const y=floor+clamp(a.pos.y-floor-.90,0,35),face=unit(add(scale(rt,-side),scale(fw,-.45))),b=new Builder(V(p.x,y,p.z),orient(face,V(0,1)));
   if(y-floor>1.2){const height=y-floor;for(let j=0,N=Math.min(5,Math.ceil(height/4.4));j<N;j++){const h=height/N,rr=r*(1.0-j/N*.38);b.box(0,-height+(j+.5)*h,0,rr*1.22,h-.055,rr*1.16,[P.base,P.floor,P.back][j%3],I,0,'landform');}}
   const l=builder(b);if(l)labels.push(...l);
   b.shape('tile',.17,-.025,-.12,r*1.35,.06,r*1.2,shade(P.floor,.85),I,0,'contact');addParts(b.parts);reserve(p.x,p.z,r);return true;
  }return false;
 }
 const balanced=track.length>2000;
 // Selected elevated gantries are true open truss bridges, with supports outside the curb.
 // Place only on a straight, upright, level road with no intersecting higher route.
 let bridges=0;
 function bridgeAt(s0:number){
  const v=sampleTrack(track,s0),R=hw+3.05,h=9.7;
  if(v.magnet||v.up.y<.97||Math.abs(v.forward.y)>.09||!v.ground)return false;
  const supports=[basis(v,R,0),basis(v,-R,0)];
  if(supports.some(p=>!clearShoulder(p,s0,2.1,h+2)||!free(p.x,p.z,1.35)))return false;
  if(routeBlock(v.pos.x,v.pos.z,hw+6,a=>sGap(a.s,s0)>16&&a.pos.y>v.pos.y+5.0&&a.pos.y<v.pos.y+15.2))return false;
  const b=new Builder(v.pos,orient(v.forward,v.up));labels.push(...raceBridge(b,w,track.width,bridges));addParts(b.parts);
  for(const p of supports)reserve(p.x,p.z,2.4);bridges++;return true;
 }
 const firstStunt=track.blocks.find(b=>['LOOP','CORK','WALL'].includes(b.code));
 if(firstStunt)for(const offset of [18,28,36,48])if(firstStunt.start-offset>20&&bridgeAt(firstStunt.start-offset))break;
 for(const block of track.blocks){if(bridges>=3)break;if(block.code!=='S'||block.start<35||block.end-block.start<15.8)continue;
  const s0=(block.start+block.end)*.5;if(bridges&&s0<track.length*(bridges-1)*.33)continue;
  bridgeAt(s0)
 }
 // Every authored circuit also receives its own named landmarks at real
 // road stations, rather than sharing an identical festival district.
 for(const lm of routeLandmarks(track)){
  const r=lm.kind==='wheel'?15.3:lm.kind==='tower'?6.5:lm.kind==='sculpture'?13:lm.kind==='grandstand'?10:7.0;
  for(const offset of [0,18,-18,37,-37,55,-55,81,-81]){
   const placed=placeAt(lm.s+offset,lm.side,r,[hw+r+6,hw+r+14,hw+r+25,hw+r+39,hw+r+57],b=>{
    if(lm.kind==='wheel')festivalWheel(b,w);
    else if(lm.kind==='tower'||lm.kind==='bridge')festivalTower(b,w,theme+Math.round(lm.s/100));
    else if(lm.kind==='grandstand')grandstandKit(b,w,theme+Math.round(lm.s/100),actors);
    else if(lm.kind==='sculpture'){if(lm.name==='Golden Duck')duck(b);else if(w==='yard')festivalDinosaur(b);else festivalRobot(b,w);}
    else festivalPlaza(b,w,theme+Math.round(lm.s/100));
    // A readable enamel route plaque sits in front of this distinctive piece.
    const z=r*.79; b.box(0,.30,z,6.75,.60,.75,lm.color);b.box(-2.7,1.3,z,.28,2.3,.28,P.base);b.box(2.7,1.3,z,.28,2.3,.28,P.base);
    b.box(0,2.50,z,6.3,1.34,.48,lm.color);return [{p:b.at(0,2.50,z+.25),q:b.q,w:5.92,h:1.07,text:lm.name.toUpperCase(),ink:0xfffcf2,paper:0x182b49}];
   });if(placed)break;
  }
 }
 // A packed signature festival sequence at the first true physical stunt. Place large
 // silhouettes first, then foreground plazas at shorter intervals. Objects on the other
 // side of a winding stunt are never forced into the ribbon; room can be skipped.
 const hero=track.blocks.find(b=>['LOOP','CORK','WALL'].includes(b.code));
 if(hero){
  for(const side of [-1,1]){
   placeAt(hero.start-27,side,9.6,[hw+13.3,hw+21,hw+31],b=>grandstandKit(b,w,theme+side+1,actors));
   placeAt(hero.start-13,side,10.3,[hw+13.6,hw+25,hw+38],b=>side<0?pitKit(w,b,theme):shopKit(b,w,theme));
   placeAt(hero.start-6,side,16.1,[hw+22,hw+35,hw+48,hw+66],b=>{
    const giant=new Builder(b.p,b.q,1.27);if(side<0)festivalDinosaur(giant);else festivalRobot(giant,w);b.parts.push(...giant.parts);
   },42);
   for(let j=0;j<4;j++)placeAt(hero.start-79+j*20,side,7.9,[hw+9.5,hw+16,hw+24.5],b=>festivalPlaza(b,w,theme+j+(side>0?2:0)));
   for(let j=0;j<3;j++)placeAt(hero.start-68+j*24,side,3.75,[hw+5.2,hw+9.1,hw+17.8],b=>festivalTree(b,w,theme+j));
  }
  placeAt(hero.start-30,1,6.5,[hw+26,hw+37,hw+49],b=>championTrophy(b,w));
  // Outboard secondary towers read beyond the loop, not across the road.
  placeAt(hero.start-4,-1,5.6,[hw+34,hw+48],b=>festivalTower(b,w,theme),25);
  placeAt(hero.start-8,1,15.2,[hw+30,hw+47,hw+65],b=>festivalWheel(b,w),67);
 }
 // Pit/grandstands first, aligned with the opening view but always safely outside the entire route.
 for(const side of [-1,1]){
  placeAt(25,side,9.6,[21.5,30,42,55],b=>grandstandKit(b,w,theme,actors));
  placeAt(54,side,10.8,[23,31,44,58],b=>pitKit(w,b,theme+side));
 }
 // Hero trophy and signature giant sculpture on the approach; positions selected by route clearance.
 placeAt(83,1,6.5,[21,29,42,55],b=>championTrophy(b,w));
 placeAt(110,-1,12.5,[32,43,59,70],b=>w==='yard'?festivalDinosaur(b):festivalRobot(b,w));
 placeAt(146,1,15.0,[35,46,65],b=>festivalWheel(b,w));
 // Bright planted brick islands bring the foreground to life even between
 // the large preauthored landmarks. Placement uses every ribbon section:
 // flowers, studs and trees never get forced into a crossing or stunt.
 for(let at=16,n=0;at<track.length-18;at+=(balanced?25:19),n++){
  for(const side of [-1,1]){
   if((n+side+theme)%3===0)placeAt(at,side,3.4,[hw+5.2,hw+9.3,hw+14],b=>festivalTree(b,w,n+theme));
   placeAt(at+7,side,2.35,[hw+3.9,hw+6.5,hw+11.5],b=>festivalPlanter(b,w,n*3+theme+(side>0?2:0)));
  }
 }
 // Independent airship: avoid all driving primitives (including higher elevated return roads).
 {const a=sampleTrack(track,0),f=unit(V(a.forward.x,0,a.forward.z)),rt=unit(cross(V(0,1),f));for(const offset of [35,47,59]){
   const p=add(add(a.pos,scale(f,84)),scale(rt,offset));if(!free(p.x,p.z,14.8))continue;
   const b=new Builder(V(p.x,a.pos.y+24,p.z),orient(scale(f,-1),V(0,1)));labels.push(...blimpKit(b,w));addParts(b.parts);reserve(p.x,p.z,14.8);break;}}
 for(let s0=155,n=0;s0<track.length-(track.closed?14:0);s0+=balanced?34.0:27.2,n++){
  const district=Math.floor(s0/(balanced?264:180)),active=([0,1,3].includes((district+theme)%5)),side=(n+theme)%2?1:-1,variant=n+theme*9+district*4;
  let selector=(n+theme)%12;
  if(!active)selector=selector%3?2:11;
  const r=selector===2?3.65:selector===5?5.5:selector===8?8.8:selector===11?4.2:selector===9?10.8:8.3;
  placeAt(s0,side,r,[hw+r+3.7,hw+r+10,hw+r+20,hw+r+34],b=>{
   if(selector===2||selector===11){festivalTree(b,w,variant);}
   else if(selector===5){festivalTower(b,w,variant);}
   else if(selector===8){grandstandKit(b,w,variant,actors);}
   else if(selector===9){return pitKit(w,b,variant);}
   else{return shopKit(b,w,variant);}
  });
  // Low near-route flower/stud/flag clusters are deliberately sparse between the main props.
  if(n%2===0)placeAt(s0+8,-side,4.6,[hw+6.8,hw+11,hw+18],b=>flagBlock(b,w,variant));
 }
 // Distinct landscape props preserve the original household zones and add a varied macro silhouette.
 let number=0;
 for(let s0=190;s0<track.length-16;s0+=balanced?71:53){
  const side=(number+theme)%2?1:-1,id=number++,k=.74+rand(id+theme*5)*.48;
  placeAt(s0,side,17*k,[hw+19*k+8,hw+27*k+8,hw+39*k+8],b=>{
   const m=model(w,id+suffix*3,b.p,b.q,k);addParts(m.parts);labels.push(...m.labels);actors.push(...m.actors);
  });
  if(id%5===2)placeAt(s0+24,-side,12.5,[32,43,58],b=>{
   if(w==='yard'||id%2===0)festivalDinosaur(b);else festivalRobot(b,w);
  });
 }
 // Each world gets a real large-scale backdrop, not a flat sky colour.
 const zScale=Math.max(250,maxZ-minZ+190),xScale=Math.max(240,maxX-minX+180);
 const edgeZ=minZ-64,farZ=maxZ+100;
 for(let x=minX-100,i=0;x<=maxX+100;x+=balanced?40:29,i++){
  for(const [z,sign] of [[edgeZ,1],[farZ,-1]]){
   const p=V(x,floor,z),b=new Builder(p,sign<0?ay(Math.PI):I);
   if(w==='kitchen'){b.box(0,12,0,28.9,24,17,lerpColor(0xbd8261,0xf0b57d,rand(i)));b.box(0,24.7,0,29,1.25,18,0xe4d2b4);b.box(0,14,8.8,25.5,12,.53,0xc99574);b.box(0,17,9.15,6.4,.55,.53,0xe5e3ca);b.box(0,3.8,8.8,25.5,6.2,.53,0xc99574)}
   else if(w==='yard'){for(let j=0;j<4;j++)b.box(-10+j*6.7,7.1,0,5.8,14,1.7,lerpColor(0xb69a77,0xc5bd87,rand(i)));b.box(0,4.2,0,30,2.3,2.8,0xa1976b);b.shape('ball',0,16,-12,32,32,29,0x5eae78)}
   else if(w==='attic'){b.box(0,13,-4,29,26,3.8,lerpColor(0x865e59,0xa5846d,rand(i)));b.box(-11,13,-1.9,2,30,2,0x674c54);b.box(1,28,-3,32,2.7,3.5,0x75535b,az(.22))}
   else {for(let row=0;row<4;row++)for(let j=0;j<3;j++)b.box(-9.7+j*9.7,4.2+row*8.6,0,9.55,8.4,1.9,lerpColor(0xb6dfdc,0xebf2de,rand(j+row+i)));b.box(0,18.4,1.13,29,2.1,.72,0x92c8ca)}
   addParts(b.parts)
  }
 }
 // Original toy skyline accents, actually built on the world rather than scrolling with the camera.
 for(let x=minX-42,i=0;x<maxX+48;x+=balanced?56:36,i++){
  for(const z of [minZ-74,maxZ+87]){const b=new Builder(V(x,floor,z));if(w==='attic'){
    for(let j=0;j<3;j++){const xx=(rand(i*31+j)-.5)*27,yy=32+rand(i*9+j)*27;b.box(xx,yy,0,.85,2.5,.55,0xffdb8e);b.box(xx,yy,0,2.25,.65,.60,0xffe8a8)}
   }else if(i%3===1){const co=w==='kitchen'?0xfff4d4:0xe5faff;
    b.box(0,32+i%2*7,0,19.8,3.7,8.0,co);b.box(-2,34.5+i%2*7,0,10.2,3.3,6.6,co)}
   addParts(b.parts)
  }
 }
 void zScale;void xScale;
 return {chunks,labels,actors,floor,extent}
}
const milk=0xffefcf;
