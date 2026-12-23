import type {Track,TrackSample,Vec3} from '../core/contracts';
import {sampleTrack} from '../track';
import {V,I,Builder,part,orient,basis,add,sub,scale,unit,cross,turn,ay,az,ax,mul,clamp,shade,lerpColor,rand,palette,type Part,type Tri} from './geometry';
import {model,spectator,duck,type Label,type Actor} from './props';
export interface Chunk {parts:Part[];tris:Tri[];center:Vec3;radius:number}
export interface Stage {chunks:Chunk[];labels:Label[];actors:Actor[];floor:number;extent:{minX:number;maxX:number;minZ:number;maxZ:number}}
export function makeStage(track:Track):Stage{
 const w=track.meta.world,P=palette[w],hw=track.width/2, chunks:Chunk[]=[],labels:Label[]=[],actors:Actor[]=[];
 let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity,mY=Infinity;
 for(const v of track.samples){const s=v.pos;minX=Math.min(minX,s.x);maxX=Math.max(maxX,s.x);minZ=Math.min(minZ,s.z);maxZ=Math.max(maxZ,s.z);mY=Math.min(mY,s.y)}
 const floor=mY-4.4, extent={minX,maxX,minZ,maxZ}, cells=new Map<string,Chunk>();
 function cell(p:Vec3){const gx=Math.floor(p.x/60),gz=Math.floor(p.z/60),gy=Math.floor(p.y/60),key=gx+':'+gy+':'+gz;let c=cells.get(key);if(!c){c={center:V(gx*60+30,gy*60+30,gz*60+30),radius:58,parts:[],tris:[]};cells.set(key,c);chunks.push(c)}return c}
 function addParts(ps:Part[]){for(const p of ps){const c=cell(p.p);c.parts.push(p);c.radius=Math.max(c.radius,Math.hypot(c.center.x-p.p.x,c.center.y-p.p.y,c.center.z-p.p.z)+Math.max(p.size.x,p.size.y,p.size.z)*.72)}}
 function quad(c:Chunk,a:Vec3,b:Vec3,d:Vec3,e:Vec3,color:number){c.tris.push({a,b:b,c:d,color},{a,b:d,c:e,color})}
 // Same exact sampler as the solver: the whole ribbon deforms with banking, hill height and inversions.
 function strip(a:TrackSample,b:TrackSample,x0:number,x1:number,y0:number,y1:number,co:number){quad(cell(a.pos),basis(a,x0,y0),basis(b,x0,y0),basis(b,x1,y1),basis(a,x1,y1),co)}
 // A tangible launch apron supports the rear axle with the start gate exactly on s=0.
 const entry=sampleTrack(track,0),apron=(z:number):TrackSample=>({...entry,pos:basis(entry,0,0,z)});
 for(let i=-12;i<0;i+=2){const a=apron(i),b=apron(i+2);strip(a,b,-hw,hw,0,0,P.road);for(const j of [-1,1])strip(a,b,j*(hw-.72),j*hw,.14,.14,i%4?P.edge:0xffedcf)}
 let idx=0;
 for(const block of track.blocks){
  const {code,start,end}=block,n=Math.max(1,Math.ceil((end-start)/(block.code==='LOOP'?1.1:2.6)));
  for(let j=0;j<n;j++){
   const a=sampleTrack(track,start+(end-start)*j/n),b=sampleTrack(track,start+(end-start)*(j+1)/n),m=sampleTrack(track,(a.s+b.s)/2); if(!m.ground)continue;
   const rc=code==='SOAP'?0x6da9b1:code==='JAM'?0x9c4955:code==='BOOST'?0x2e6b69:code==='SPRING'?0x497774:code==='CORK'||code==='LOOP'||code==='WALL'?lerpColor(P.road,0x606594,.28):P.road;
   strip(a,b,-hw,hw,0,0,shade(rc,block.index%2?.97:1));strip(a,b,-hw-1,-hw,-.58,-.02,shade(P.base,.82));strip(a,b,hw,hw+1,-.02,-.58,P.base);
   for(const s of [-1,1]){
    const x=hw*s;let edge=((Math.floor((a.s+b.s)/8)%2)===0?P.edge:0xffedcf);
    if(code==='LOOP'||code==='CORK')edge=Math.floor((a.s+b.s)/7)%2?P.edge:P.secondary;
    strip(a,b,x-s*.73,x+s*.03,.15,.15,edge);strip(a,b,x-s*.73,x-s*.73,0,.15,shade(edge,.73));
    strip(a,b,s*(hw-1.18),s*(hw-1.045),.016,.016,0xe9e8ce);
   }
   if(code==='ST'||code==='FN'){
    const grid=code==='ST'?start+.6:end-3.6;
    if(a.s>=grid-2&&a.s<grid+2){const A=sampleTrack(track,Math.max(0,grid)),B=sampleTrack(track,Math.min(track.length,grid+1)),C=sampleTrack(track,Math.min(track.length,grid+2));for(let k=0;k<14;k++){let x=-hw+(k/14)*track.width,X=x+track.width/14;strip(A,B,x,X,.031,.031,k%2?0xf8f0cf:0x243144);strip(B,C,x,X,.031,.031,k%2?0x243144:0xf8f0cf)}}
   } else if(idx%4===0&&['S','L','R','BL','BR','RU','RD'].includes(code)){strip(a,b,-.095,.095,.013,.013,shade(P.lines,.92))}
   idx++;
  }
  const mid=sampleTrack(track,(start+end)/2),q=orient(mid.forward,mid.up),b=new Builder(mid.pos,q),side=(block.index%2?1:-1);
  // Toy anchors, expansion seams & exposed studs on the shoulder. Keep driving surface smooth.
  for(let k=start+1;k<end;k+=3.15){const v=sampleTrack(track,k);if(!v.ground)continue;for(const s of [-1,1]){const dx=s*(hw-.33),co=(Math.floor(k/4)%2)?0xffe8b6: P.edge;cell(v.pos).parts.push(part('stud',basis(v,dx,.24),V(.55,.19,.55),co,orient(v.forward,v.up),1))}}
  if(mid.ground){const m=sampleTrack(track,start+.16);strip(m,sampleTrack(track,Math.min(end,start+.22)),-hw+.8,hw-.8,.016,.016,shade(P.road,.83));}
  if(mid.pos.y-floor>2&&mid.ground&&!mid.magnet&&block.index%2===0){for(const s of [-1,1]){const pos=basis(mid,s*(hw-1.3),-.85);const h=pos.y-floor;if(h>1)b.parts.push(part('brick',V(pos.x,floor+h/2,pos.z),V(1.6,h,1.8),P.base))}}
  if(['ST','CK','FN'].includes(code)){
    const at=code==='FN'?sampleTrack(track,end):code==='ST'?sampleTrack(track,start):mid;const g=new Builder(at.pos,orient(at.forward,at.up));const col=code==='CK'?0x46c3a6:P.accent,h=7.6;
    for(const s of [-1,1]){
     g.block(s*(hw+.08),.71,0,1.9,1.42,2.5,col,2,3);
     for(let j=0;j<4;j++)g.box(s*(hw+.06),2.34+j*1.35,0,1.03,1.31,1.5,j%2?col:P.secondary);
     g.cyl(s*(hw+.06),h+.9,0,.14,3.5,.14,0x374450);g.box(s*(hw+.06)+.8,h+2.0,0,1.62,.89,.08,P.secondary);
    }
    g.box(0,h,0,track.width+2.8,1.65,2.25,col);g.box(0,h,-1.21,track.width+1.8,1.05,.19,0x233549);
    for(let j=-4;j<=4;j++)g.stud(j*1.75,h+1,0,.9,col);
    labels.push({p:g.at(0,h,-1.319),q:mul(g.q,ay(Math.PI)),w:11.2,h:1.12,text:code==='ST'?'START':code==='FN'?'FINISH':'CHECKPOINT',paper:0x233549,ink:code==='CK'?0xa4ffce:0xffedb3});
    addParts(g.parts);
    if(code==='FN'||code==='ST'){for(const s of [-1,1]){g.parts=[];for(let j=0;j<6;j++){const z=(j-2.5)*2.2;g.box(s*(hw+4.3),.33,z,4.2,.66,2.25,P.secondary);spectator(g,s*(hw+4.3+(j%2)*.6),.7,z,[P.accent,P.secondary,0x458ad1,0x69b89e][(j+(s>0?0:1))%4])}addParts(g.parts)}}
  }
  if(code==='BOOST'){for(let j=0;j<3;j++)for(const s of [-1,1]){const a=b.at(s*2.15,.047,-5+j*4);b.parts.push(part('tile',a,V(4.8,.052,.9),j===1?0x84ffe0:0xffe495,mul(q,ay(s*.46))))}}
  if(code==='BR'||code==='BL'||code==='L'||code==='R'){const s=code.endsWith('L')?1:-1;for(let n=0;n<3;n++){const at=sampleTrack(track,start+(end-start)*(.2+n*.3));const pg=new Builder(basis(at,s*(hw+1.5),0),orient(at.forward,at.up));pg.cyl(0,1.6,0,.27,3.2,.27,0x556261);pg.box(0,3.43,0,3.45,1.88,.33,P.secondary);for(const z of [-1,1])pg.box(s*.18,3.43+z*.26,-.18,1.14,.26,.08,0x1e3544,az(-s*z*.52));addParts(pg.parts)}}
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
 // Independent free-space scenery: reject placements on neighbouring bends, including return lanes.
 const check=track.samples.filter((_,i)=>i%7===0);
 let number=0;
 for(let s=0;s<track.length;s+=25.5){
  const a=sampleTrack(track,Math.min(track.length-.2,s)),f=unit(V(a.forward.x,0,a.forward.z));if(Math.abs(a.up.y)<.85||a.magnet)continue;
  const right=unit(cross(V(0,1),f));for(const side of [-1,1]){
   const v=number++,k=.75+rand(v+8)*.7;let center:Vec3|undefined;
   for(const d of [25+rand(v+99)*8,40,56]){const v=add(a.pos,scale(right,side*d));if(check.every(u=>(u.pos.x-v.x)**2+(u.pos.z-v.z)**2>(hw+10*k)**2)){center=V(v.x,floor,v.z);break}}
   if(!center)continue;
   const facing=unit(sub(V(a.pos.x,floor,a.pos.z),center)),q=mul(orient(facing,V(0,1)),ay((rand(v+11)-.5)*.5));const m=model(w,v,center,q,k);addParts(m.parts);labels.push(...m.labels);actors.push(...m.actors)
  }
 }
 // Each world gets a real large-scale backdrop, not a flat sky colour.
 const zScale=Math.max(250,maxZ-minZ+190),xScale=Math.max(240,maxX-minX+180);
 const edgeZ=minZ-64,farZ=maxZ+100;
 for(let x=minX-100,i=0;x<=maxX+100;x+=29,i++){
  for(const [z,sign] of [[edgeZ,1],[farZ,-1]]){
   const p=V(x,floor,z),b=new Builder(p,sign<0?ay(Math.PI):I);
   if(w==='kitchen'){b.box(0,12,0,28.9,24,17,lerpColor(0xbd8261,0xf0b57d,rand(i)));b.box(0,24.7,0,29,1.25,18,0xe4d2b4);b.box(0,14,8.8,25.5,12,.53,0xc99574);b.box(0,17,9.15,6.4,.55,.53,0xe5e3ca);b.box(0,3.8,8.8,25.5,6.2,.53,0xc99574)}
   else if(w==='yard'){for(let j=0;j<4;j++)b.box(-10+j*6.7,7.1,0,5.8,14,1.7,lerpColor(0xb69a77,0xc5bd87,rand(i)));b.box(0,4.2,0,30,2.3,2.8,0xa1976b);b.shape('ball',0,16,-12,32,32,29,0x5eae78)}
   else if(w==='attic'){b.box(0,13,-4,29,26,3.8,lerpColor(0x865e59,0xa5846d,rand(i)));b.box(-11,13,-1.9,2,30,2,0x674c54);b.box(1,28,-3,32,2.7,3.5,0x75535b,az(.22))}
   else {for(let row=0;row<4;row++)for(let j=0;j<3;j++)b.box(-9.7+j*9.7,4.2+row*8.6,0,9.55,8.4,1.9,lerpColor(0xb6dfdc,0xebf2de,rand(j+row+i)));b.box(0,18.4,1.13,29,2.1,.72,0x92c8ca)}
   addParts(b.parts)
  }
 }
 void zScale;void xScale;
 return {chunks,labels,actors,floor,extent}
}
const milk=0xffefcf;
