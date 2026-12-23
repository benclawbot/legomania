/** Perspective toy renderer for browsers that do not expose WebGL2. Shares the actual stage and car, including custom bricks, decals and hazards. */
import type {Vec3,Settings,Track} from '../core/contracts';
import {V,add,sub,scale,unit,cross,dot,turn,len,clamp,shade,lerpColor,hexc,palette,type Part,type Shape,type Quat} from './geometry';
import type {Stage} from './stage';
import {labelCanvas,type Backend,type SceneFrame,type Report,type CameraPose} from './backend';
import {SoftDepth} from './soft-depth';
import {baseplateTexture} from './plastic';
import {bakeFestivalLight,indirectAt,GI_SUN,type Volume} from './indirect';
import type {Jet} from './backend';
import {drawSticker,type StickerId} from '../core/customization';
type Pt={x:number;y:number;z:number};
type Draw={d:number;pts:Pt[];co:number;alpha?:number;img?:HTMLCanvasElement;edge?:number};
type Face={v:Vec3[];n:Vec3};
const sun=GI_SUN;
const faces=new Map<string,Face[]>();function make(shape:Shape|'farStud'){if(faces.has(shape))return faces.get(shape)!;const out:Face[]=[];
 function face(vertices:Vec3[]){const n=unit(cross(sub(vertices[1],vertices[0]),sub(vertices[2],vertices[0]))),cen=scale(vertices.reduce(add,V()),1/vertices.length);if(dot(n,cen)<0)out.push({v:vertices.slice().reverse(),n:scale(n,-1)});else out.push({v:vertices,n})}
 const C=(x:number,y:number,z:number)=>V(x/2,y/2,z/2);
 if(shape==='brick'){
  const half=.5,edge=.45,sign=[-1,1];
  const v=(a:number,s:number,b:number,t:number,d:number,u:number)=>{const p=[0,0,0];p[a]=s;p[b]=t;p[d]=u;return V(p[0],p[1],p[2])};
  for(let a=0;a<3;a++){const b=(a+1)%3,d=(a+2)%3;for(const s of sign)face([v(a,s*half,b,-edge,d,-edge),v(a,s*half,b,edge,d,-edge),v(a,s*half,b,edge,d,edge),v(a,s*half,b,-edge,d,edge)]);for(const s of sign)for(const t of sign)face([v(a,-edge,b,s*half,d,t*edge),v(a,edge,b,s*half,d,t*edge),v(a,edge,b,s*edge,d,t*half),v(a,-edge,b,s*edge,d,t*half)])}
  for(const x of sign)for(const y of sign)for(const z of sign)face([V(x*half,y*edge,z*edge),V(x*edge,y*half,z*edge),V(x*edge,y*edge,z*half)]);
 }else if(shape==='tile'||shape==='wedge'){
  const p=[C(-1,-1,-1),C(1,-1,-1),C(-1,-1,1),C(1,-1,1),C(-1,1,-1),C(1,1,-1),C(-1,1,1),C(1,1,1)];
  for(const ids of (shape==='wedge'?[[0,1,3,2],[0,1,7,6],[0,2,6],[1,3,7],[2,3,7,6]]:[[0,1,3,2],[4,5,7,6],[0,2,6,4],[1,3,7,5],[0,1,5,4],[2,3,7,6]]))face(ids.map(i=>p[i]));
 }else if(shape==='ball'){
  const R=5,N=12;for(let j=0;j<R;j++)for(let i=0;i<N;i++){const vs:Vec3[]=[];for(const [di,dj] of [[0,0],[1,0],[1,1],[0,1]]){const a=(i+di)/N*Math.PI*2,b=((j+dj)/R-.5)*Math.PI;vs.push(V(Math.cos(a)*Math.cos(b)*.5,Math.sin(b)*.5,Math.sin(a)*Math.cos(b)*.5))}if(j===0)vs.shift();if(j===R-1)vs.pop();face(vs)}
 }else if(shape==='ring'){
  const N=12;for(let i=0;i<N;i++){const A=i/N*Math.PI*2,B=(i+1)/N*Math.PI*2;for(const [r,s,y,z] of [[.5,.5,-.35,.35],[.5,.32,.35,.35],[.32,.32,.35,-.35],[.32,.5,-.35,-.35]]){const F=(a:number,rr:number,h:number)=>V(Math.cos(a)*rr,h,Math.sin(a)*rr);face([F(A,r,y),F(B,r,y),F(B,s,z),F(A,s,z)])}}
 }else{
  const N=shape==='farStud'?6:shape==='stud'?10:14;const top=[],btm=[];for(let i=0;i<N;i++){const a=i/N*Math.PI*2;top.push(V(Math.cos(a)*(shape==='cone'?.015:.5),.5,Math.sin(a)*(shape==='cone'?.015:.5)));btm.push(V(Math.cos(a)*.5,-.5,Math.sin(a)*.5))}face(top);face(btm);for(let i=0;i<N;i++)face([btm[i],btm[(i+1)%N],top[(i+1)%N],top[i]])
 }
 faces.set(shape,out);return out
}
export class Software implements Backend{
 kind='Canvas perspective';private ctx:CanvasRenderingContext2D;private world:Stage|null=null;private track:Track|null=null;private W=0;private H=0;private f=500;private eye=V();private rt=V(1);private up=V(0,1);private fw=V(0,0,1);private sorted:Draw[]=[];private fog=0xffffff;private low=false;private calls=0;private tris=0;private instances=0;private labels:HTMLCanvasElement[]=[];private grounds:HTMLCanvasElement[]=[];private stickers=new Map<StickerId,HTMLCanvasElement>();private projectionRatio=1;private volume:Volume|null=null;private jets:Jet[]=[];private lit=V();private active=0;private jetLights:{p:Vec3;axis:Vec3;power:number}[]=[];private depth=new SoftDepth();
 constructor(private canvas:HTMLCanvasElement){const g=canvas.getContext('2d',{alpha:false});if(!g)throw Error('A 2D canvas is required');this.ctx=g}
 stage(s:Stage,t:Track,_settings:Settings){this.world=s;this.track=t;this.volume=bakeFestivalLight(s,palette[t.meta.world].floor,t.meta.world==='attic'?3.8:4.4);this.labels=s.labels.map(labelCanvas);this.grounds=[baseplateTexture(t.meta.world),baseplateTexture(t.meta.world,1)];this.fog=palette[t.meta.world].fog}
 private camera(c:CameraPose){this.eye=c.eye;this.fw=unit(sub(c.look,c.eye));this.rt=unit(cross(c.up,this.fw));this.up=unit(cross(this.fw,this.rt));this.f=this.H/(2*Math.tan(c.fov*Math.PI/360))}
 private view(p:Vec3):Vec3{const x=p.x-this.eye.x,y=p.y-this.eye.y,z=p.z-this.eye.z;return V(x*this.rt.x+y*this.rt.y+z*this.rt.z,x*this.up.x+y*this.up.y+z*this.up.z,x*this.fw.x+y*this.fw.y+z*this.fw.z)}
 private proj(a:Vec3):Pt{return{x:this.W*.5+a.x*this.f/a.z,y:this.H*.5-a.y*this.f/a.z,z:a.z}}
 private polygon(pts:Vec3[],co:number,alpha=1,img?:HTMLCanvasElement,edge?:number){let vp=pts.map(p=>this.view(p));if(vp.every(v=>v.z<=.13)||vp.every(v=>v.z>225))return;
  if(vp.some(v=>v.z<=.13)){if(img)return;const out:Vec3[]=[];for(let i=0;i<vp.length;i++){const a=vp[i],b=vp[(i+1)%vp.length],av=a.z>.13,bv=b.z>.13;if(av)out.push(a);if(av!==bv)out.push(add(a,scale(sub(b,a),(.14-a.z)/(b.z-a.z))))}vp=out;if(vp.length<3)return}
  const p=vp.map(v=>this.proj(v));if(p.every(v=>v.x<-.5)||p.every(v=>v.x>this.W+.5)||p.every(v=>v.y<-.5)||p.every(v=>v.y>this.H+.5))return;const depth=vp.reduce((a,b)=>a+b.z,0)/vp.length;
  this.sorted.push({d:depth,pts:p,co:lerpColor(co,this.fog,.31*clamp((depth-56)/163,0,1)),alpha,img,edge})
 }
 private parts(ps:Part[],ghost=false){let shown=0;for(const p of ps){const v=this.view(p.p),rad=Math.max(...[p.size.x,p.size.y,p.size.z])*.76;if(v.z+rad<.3||v.z-rad>(this.low?113:165)||Math.abs(v.x)-rad>(v.z+rad)*this.W/(2*this.f)||Math.abs(v.y)-rad>(v.z+rad)*this.H/(2*this.f))continue;
   let pix=rad*this.f/Math.max(.15,v.z);if(pix<(p.detail?1.6:.65)||p.detail>=1&&v.z>(this.low?38:64))continue;shown++;
   if(pix<2.5){const v2=this.proj(v);this.sorted.push({d:v.z,pts:[{x:v2.x-pix*.4,y:v2.y-pix*.45,z:v.z},{x:v2.x+pix*.5,y:v2.y-pix*.45,z:v.z},{x:v2.x+pix*.5,y:v2.y+pix*.5,z:v.z},{x:v2.x-pix*.4,y:v2.y+pix*.5,z:v.z}],co:lerpColor(p.color,this.fog,.27),alpha:ghost?.35:1});continue}
   const lit=this.volume?indirectAt(this.volume,p.p,V(0,1),this.lit):this.lit,view=unit(sub(this.eye,p.p)),far=v.z>(this.low?30:60)||pix<11,fs=make(far&&p.shape==='stud'?'farStud':far&&p.shape==='brick'?'tile':p.shape);
   for(const fc of fs){const n=unit(turn(p.q,V(fc.n.x/(p.size.x||1),fc.n.y/(p.size.y||1),fc.n.z/(p.size.z||1))));if(dot(n,view)<-.015)continue;const diff=dot(n,sun),h=unit(add(view,sun)),spe=Math.pow(Math.max(0,dot(n,h)),33)*.62,side=1-Math.abs(dot(n,view));const kd=.59+.55*Math.max(0,diff)+.12*Math.max(0,n.y),rr=Math.min(255,((p.color>>16)&255)*(kd+.14*lit.x)),gg=Math.min(255,((p.color>>8)&255)*(kd+.14*lit.y)),bb=Math.min(255,(p.color&255)*(kd+.14*lit.z));
    const co=lerpColor((rr<<16)|(gg<<8)|bb,0xfff6de,Math.min(.59,spe+.11*side**4));
    this.polygon(fc.v.map(a=>add(p.p,turn(p.q,V(a.x*p.size.x,a.y*p.size.y,a.z*p.size.z)))),co,ghost?.36:1,undefined,p.shape==='brick'&&pix>10?1:0)
   }
  }this.instances+=shown}
 private jetsFX(jets:Jet[],now:number,reduce:boolean){
  const t=now*(reduce?.34:1);
  for(const j of jets){const at=(x:number,y:number,z:number)=>add(j.p,turn(j.q,V(x,y,z)));
   for(const sign of [-1,1]){
    const ox=sign*.63,oy=.602,oz=-2.295,seed=j.seed+sign*1.71,L=(.65+.35*j.power)*4.88,st=this.low?7:11;
    for(let plane=0;plane<(this.low?2:3);plane++){const angle=plane*Math.PI/3,dx=Math.cos(angle),dy=Math.sin(angle);
     for(let k=0;k<st;k++){const u=k/st,u2=(k+1)/st,r=(u:number)=>(.26+.28*Math.sin(Math.PI*Math.min(1,u*2.1)))*(1-u*.94)**.56;
      const v=(u:number,scale:number)=>{const q=(1-u)*Math.min(1,u*8),rw=r(u)*scale;return at(ox+q*.08*Math.sin(u*17.-t*16.+seed)+dx*rw,oy+q*.07*Math.sin(u*14.-t*20.+seed)+dy*rw,oz-u*L)};
      const co=lerpColor(u<.12?0xe4fdff:0x11d3ff,0x215bff,u),alpha=(1-u)**1.4*j.power*(.87+.13*Math.sin(t*25+u*20+seed));
      for(const sw of [1,.42])this.polygon([v(u,-sw),v(u,sw),v(u2,sw),v(u2,-sw)],co,alpha*(sw===1?.24:.66))
     }
    }
    for(let n=0;n<(this.low?4:9);n++){const age=(t*(.8+n*.015)+n*.618+seed+11)%1,k=n*2.4+sign,x=ox+Math.cos(k)*(.13+age**2*.63),y=oy+Math.sin(k)*(.14+age**2*.4),z=oz-.2-(3.6+n*.1)*age,ww=.023;
     this.polygon([at(x-ww,y,z),at(x+ww,y,z),at(x+.009,y-.02,z-.23)],0x9eefff,j.power*(.22+.65*Math.sin(age*Math.PI)))}
   }
  }
 }
 private roadTint(c:number,p:Vec3,n:Vec3){const gi=this.volume?indirectAt(this.volume,p,n,this.lit):this.lit;
  const sunK=.76+.32*Math.abs(dot(n,sun));let r=((c>>16)&255)*(sunK+.13*gi.x),g=((c>>8)&255)*(sunK+.13*gi.y),b=(c&255)*(sunK+.13*gi.z);
  for(const j of this.jetLights){const rx=p.x-j.p.x,ry=p.y-j.p.y,rz=p.z-j.p.z,q=clamp(rx*j.axis.x+ry*j.axis.y+rz*j.axis.z,0,4.2),dx=rx-j.axis.x*q,dy=ry-j.axis.y*q,dz=rz-j.axis.z*q,d2=dx*dx+dy*dy+dz*dz;if(d2<8){const k=Math.exp(-d2*.65)*(1-q/4.2)*j.power;g+=112*k;b+=195*k}}
  return(Math.min(255,r)<<16)|(Math.min(255,g)<<8)|Math.min(255,b)
 }
 private plate(p:Vec3,q:Quat,w:number,h:number,canvas:HTMLCanvasElement){this.polygon([V(w/2,h/2,0),V(-w/2,h/2,0),V(-w/2,-h/2,0),V(w/2,-h/2,0)].map(v=>add(p,turn(q,v))),0xffffff,1,canvas)}
 frame(frame:SceneFrame,settings:Settings){if(!this.world||!this.track)return;this.low=frame.low||settings.quality==='low';const cap=frame.studio?820000:this.low?430000:620000,d=Math.min(Math.sqrt(cap/Math.max(1,this.canvas.clientWidth*this.canvas.clientHeight)),this.low?.90:1.2,devicePixelRatio||1),w=Math.max(1,Math.round(this.canvas.clientWidth*d)),h=Math.max(1,Math.round(this.canvas.clientHeight*d));this.projectionRatio=d;
  if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}this.W=w;this.H=h;this.active=0;this.jets=frame.jets||[];this.jetLights=this.jets.slice(0,4).map(j=>({p:add(j.p,turn(j.q,V(0,.602,-2.295))),axis:turn(j.q,V(0,0,-1)),power:j.power}));this.camera(frame.camera);this.sorted=[];this.instances=0;const ctx=this.ctx,P=palette[this.track.meta.world];
  // Backdrop changes with camera elevation; horizon follows the road and rolls naturally during loops.
  ctx.globalAlpha=1;const horizon=clamp(h*.5+this.f*this.fw.y/Math.max(.2,Math.hypot(this.fw.x,this.fw.z)),0,h),bg=ctx.createLinearGradient(0,0,0,Math.max(horizon,1));bg.addColorStop(0,frame.studio?'#263b54':hexc(P.top));bg.addColorStop(1,frame.studio?'#74899b':hexc(P.sky));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  if(!frame.studio){
  const sunPt=this.proj(this.view(add(this.eye,scale(unit(V(-.5,.39,.74)),170))));if(sunPt.z>1){const g=ctx.createRadialGradient(sunPt.x,sunPt.y,0,sunPt.x,sunPt.y,Math.max(1,h*.22));g.addColorStop(0,'#fff3c6');g.addColorStop(.16,'#ffe9af');g.addColorStop(.19,'rgba(255,220,144,.55)');g.addColorStop(1,'rgba(255,220,144,0)');ctx.fillStyle=g;ctx.fillRect(sunPt.x-h*.22,sunPt.y-h*.22,h*.44,h*.44)}
  // Draw a ground plane with a world grid, not a horizon-baked screenshot.
  const floor=this.world.floor,R=this.low?120:176,cell=16,ox=Math.floor(this.eye.x/cell),oz=Math.floor(this.eye.z/cell);
  // Solid far ground first; use a clipped near-camera plane in the same camera basis.
  this.polygon([V(this.eye.x-2000,floor-.31,this.eye.z-2000),V(this.eye.x-2000,floor-.31,this.eye.z+2000),V(this.eye.x+2000,floor-.31,this.eye.z+2000),V(this.eye.x+2000,floor-.31,this.eye.z-2000)],P.floor);
  if(this.sorted.length){const a=this.sorted.pop()!;ctx.fillStyle=hexc(P.floor);ctx.beginPath();a.pts.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();ctx.fill()}
  const rad=Math.ceil(R/cell);for(let x=-rad;x<=rad;x++)for(let z=-rad;z<=rad;z++){const X=(ox+x)*cell,Z=(oz+z)*cell,vc=this.view(V(X+8,floor,Z+8));if(vc.z< -12||vc.z>R||Math.abs(vc.x)>(vc.z+20)*w/(this.f*2))continue;const flip=Math.abs((ox+x+oz+z)%2),pts=[V(X,floor,Z),V(X,floor,Z+16),V(X+16,floor,Z+16),V(X+16,floor,Z)];
   this.polygon(pts,shade(P.floor,flip?.97:1));if(vc.z<95&&vc.z>3)this.polygon(pts,P.floor,1,this.grounds[flip])}
  for(const ch of this.world.chunks){const v=this.view(ch.center),r=ch.radius;if(v.z+r<0||v.z-r>(this.low?120:175)||Math.abs(v.x)-r>(v.z+r)*w/(2*this.f))continue;
   this.active++;for(let j=0;j<ch.tris.length;j++){const f=ch.tris[j],next=ch.tris[j+1],n=f.na||unit(cross(sub(f.b,f.a),sub(f.c,f.a))),co=this.roadTint(f.color,f.a,n);if(next&&f.a===next.a&&f.c===next.b&&f.color===next.color){this.polygon([f.a,f.b,f.c,next.c],co);j++}else this.polygon([f.a,f.b,f.c],co)}this.parts(ch.parts)
  }
  this.world.labels.forEach((l,i)=>{if(len(sub(l.p,this.eye))<145)this.plate(l.p,l.q,l.w,l.h,this.labels[i])});
  }else{const vignette=ctx.createRadialGradient(w*.56,h*.45,h*.04,w*.56,h*.45,h*.79);vignette.addColorStop(0,'rgba(202,216,222,.36)');vignette.addColorStop(.63,'rgba(24,44,65,.12)');vignette.addColorStop(1,'rgba(10,20,37,.62)');ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h)}
  for(const p of (frame.shadow?[frame.shadow,...(frame.rivalShadows||[])]:frame.rivalShadows||[])){this.polygon(Array.from({length:12},(_,i)=>add(p.p,turn(p.q,V(Math.cos(i*Math.PI/6)*1.65*p.r,.012,Math.sin(i*Math.PI/6)*2.55*p.r)))),0x132c37,p.a*.4)}
  this.parts(frame.parts);this.parts(frame.ghosts,true);this.jetsFX(this.jets,frame.clock,settings.reducedMotion);
  for(const l of frame.decals){let c=this.stickers.get(l.id);if(!c){c=document.createElement('canvas');c.width=c.height=96;drawSticker(c.getContext('2d')!,l.id,96);this.stickers.set(l.id,c)}this.plate(l.p,l.q,l.w,l.h,c)}
  this.calls=this.sorted.length;this.tris=this.depth.draw(ctx,w,h,this.sorted);

 }
 stats():Report{return{kind:this.kind,drawCalls:this.calls,triangles:this.tris,instances:this.instances,pixelRatio:this.projectionRatio,giProbes:this.volume?.stats.probes,giRays:this.volume?.stats.rays,giBytes:this.volume?.stats.bytes,giBakeMs:this.volume?.stats.bakeMs,activeChunks:this.active,jetPairs:this.jets.length}}
 dispose(){this.depth.dispose();this.world=null;this.volume=null;this.labels=[];this.grounds=[];this.sorted=[];this.stickers.clear()}
}
