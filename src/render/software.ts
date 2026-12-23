/** Perspective toy renderer for browsers that do not expose WebGL2. Shares the actual stage and car, including custom bricks, decals and hazards. */
import type {Vec3,Settings,Track} from '../core/contracts';
import {V,add,sub,scale,unit,cross,dot,turn,len,clamp,shade,lerpColor,hexc,palette,type Part,type Shape,type Quat} from './geometry';
import type {Stage} from './stage';
import {labelCanvas,type Backend,type SceneFrame,type Report,type CameraPose} from './backend';
import {SoftDepth} from './soft-depth';
import {drawSticker,type StickerId} from '../core/customization';
type Pt={x:number;y:number;z:number};
type Draw={d:number;pts:Pt[];co:number;alpha?:number;img?:HTMLCanvasElement;edge?:number};
type Face={v:Vec3[];n:Vec3};
const sun=unit(V(-.45,.88,-.3));
const faces=new Map<Shape,Face[]>();function make(shape:Shape){if(faces.has(shape))return faces.get(shape)!;const out:Face[]=[];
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
  const N=shape==='stud'?9:14;const top=[],btm=[];for(let i=0;i<N;i++){const a=i/N*Math.PI*2;top.push(V(Math.cos(a)*(shape==='cone'?.015:.5),.5,Math.sin(a)*(shape==='cone'?.015:.5)));btm.push(V(Math.cos(a)*.5,-.5,Math.sin(a)*.5))}face(top);face(btm);for(let i=0;i<N;i++)face([btm[i],btm[(i+1)%N],top[(i+1)%N],top[i]])
 }
 faces.set(shape,out);return out
}
export class Software implements Backend{
 kind='Canvas perspective';private ctx:CanvasRenderingContext2D;private world:Stage|null=null;private track:Track|null=null;private W=0;private H=0;private f=500;private eye=V();private rt=V(1);private up=V(0,1);private fw=V(0,0,1);private sorted:Draw[]=[];private fog=0xffffff;private low=false;private calls=0;private tris=0;private instances=0;private labels:HTMLCanvasElement[]=[];private stickers=new Map<StickerId,HTMLCanvasElement>();private projectionRatio=1;private depth=new SoftDepth();
 constructor(private canvas:HTMLCanvasElement){const g=canvas.getContext('2d',{alpha:false});if(!g)throw Error('A 2D canvas is required');this.ctx=g}
 stage(s:Stage,t:Track,_settings:Settings){this.world=s;this.track=t;this.labels=s.labels.map(labelCanvas);this.fog=palette[t.meta.world].fog}
 private camera(c:CameraPose){this.eye=c.eye;this.fw=unit(sub(c.look,c.eye));this.rt=unit(cross(c.up,this.fw));this.up=unit(cross(this.fw,this.rt));this.f=this.H/(2*Math.tan(c.fov*Math.PI/360))}
 private view(p:Vec3):Vec3{const x=p.x-this.eye.x,y=p.y-this.eye.y,z=p.z-this.eye.z;return V(x*this.rt.x+y*this.rt.y+z*this.rt.z,x*this.up.x+y*this.up.y+z*this.up.z,x*this.fw.x+y*this.fw.y+z*this.fw.z)}
 private proj(a:Vec3):Pt{return{x:this.W*.5+a.x*this.f/a.z,y:this.H*.5-a.y*this.f/a.z,z:a.z}}
 private polygon(pts:Vec3[],co:number,alpha=1,img?:HTMLCanvasElement,edge?:number){let vp=pts.map(p=>this.view(p));if(vp.every(v=>v.z<=.13)||vp.every(v=>v.z>225))return;
  if(vp.some(v=>v.z<=.13)){if(img)return;const out:Vec3[]=[];for(let i=0;i<vp.length;i++){const a=vp[i],b=vp[(i+1)%vp.length],av=a.z>.13,bv=b.z>.13;if(av)out.push(a);if(av!==bv)out.push(add(a,scale(sub(b,a),(.14-a.z)/(b.z-a.z))))}vp=out;if(vp.length<3)return}
  const p=vp.map(v=>this.proj(v));if(p.every(v=>v.x<-.5)||p.every(v=>v.x>this.W+.5)||p.every(v=>v.y<-.5)||p.every(v=>v.y>this.H+.5))return;const depth=vp.reduce((a,b)=>a+b.z,0)/vp.length;
  this.sorted.push({d:depth,pts:p,co:lerpColor(co,this.fog,.60*clamp((depth-45)/160,0,1)),alpha,img,edge})
 }
 private parts(ps:Part[],ghost=false){let shown=0;for(const p of ps){const v=this.view(p.p),rad=Math.max(...[p.size.x,p.size.y,p.size.z])*.76;if(v.z+rad<.3||v.z-rad>(this.low?113:165)||Math.abs(v.x)-rad>(v.z+rad)*this.W/(2*this.f)||Math.abs(v.y)-rad>(v.z+rad)*this.H/(2*this.f))continue;
   let pix=rad*this.f/Math.max(.15,v.z);if(pix<(p.detail?1.6:.65)||p.detail>=1&&v.z>(this.low?38:64))continue;shown++;
   if(pix<2.5){const v2=this.proj(v);this.sorted.push({d:v.z,pts:[{x:v2.x-pix*.4,y:v2.y-pix*.45,z:v.z},{x:v2.x+pix*.5,y:v2.y-pix*.45,z:v.z},{x:v2.x+pix*.5,y:v2.y+pix*.5,z:v.z},{x:v2.x-pix*.4,y:v2.y+pix*.5,z:v.z}],co:lerpColor(p.color,this.fog,.27),alpha:ghost?.35:1});continue}
   const view=unit(sub(this.eye,p.p)),far=v.z>(this.low?30:60)||pix<11,fs=make(far&&(p.shape==='stud'||p.shape==='brick')?'tile':p.shape);
   for(const fc of fs){const n=unit(turn(p.q,V(fc.n.x/(p.size.x||1),fc.n.y/(p.size.y||1),fc.n.z/(p.size.z||1))));if(dot(n,view)<-.015)continue;const diff=dot(n,sun),h=unit(add(view,sun)),spe=Math.pow(Math.max(0,dot(n,h)),24)*.47,side=1-Math.abs(dot(n,view));const co=lerpColor(shade(p.color,.67+.33*Math.max(0,diff)+.13*Math.max(0,n.y)),0xfff3d2,Math.min(.58,spe+.08*side**3));
    this.polygon(fc.v.map(a=>add(p.p,turn(p.q,V(a.x*p.size.x,a.y*p.size.y,a.z*p.size.z)))),co,ghost?.36:1,undefined,p.shape==='brick'&&pix>10?1:0)
   }
  }this.instances+=shown}
 private plate(p:Vec3,q:Quat,w:number,h:number,canvas:HTMLCanvasElement){this.polygon([V(w/2,h/2,0),V(-w/2,h/2,0),V(-w/2,-h/2,0),V(w/2,-h/2,0)].map(v=>add(p,turn(q,v))),0xffffff,1,canvas)}
 frame(frame:SceneFrame,settings:Settings){if(!this.world||!this.track)return;this.low=frame.low||settings.quality==='low';const cap=frame.studio?820000:this.low?430000:620000,d=Math.min(Math.sqrt(cap/Math.max(1,this.canvas.clientWidth*this.canvas.clientHeight)),this.low?.90:1.2,devicePixelRatio||1),w=Math.max(1,Math.round(this.canvas.clientWidth*d)),h=Math.max(1,Math.round(this.canvas.clientHeight*d));this.projectionRatio=d;
  if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}this.W=w;this.H=h;this.camera(frame.camera);this.sorted=[];this.instances=0;const ctx=this.ctx,P=palette[this.track.meta.world];
  // Backdrop changes with camera elevation; horizon follows the road and rolls naturally during loops.
  ctx.globalAlpha=1;const horizon=clamp(h*.5+this.f*this.fw.y/Math.max(.2,Math.hypot(this.fw.x,this.fw.z)),0,h),bg=ctx.createLinearGradient(0,0,0,Math.max(horizon,1));bg.addColorStop(0,frame.studio?'#263b54':hexc(P.top));bg.addColorStop(1,frame.studio?'#74899b':hexc(P.sky));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  if(!frame.studio){
  const sunPt=this.proj(this.view(add(this.eye,scale(unit(V(-.5,.39,.74)),170))));if(sunPt.z>1){const g=ctx.createRadialGradient(sunPt.x,sunPt.y,0,sunPt.x,sunPt.y,Math.max(1,h*.22));g.addColorStop(0,'#fff3c6');g.addColorStop(.16,'#ffe9af');g.addColorStop(.19,'rgba(255,220,144,.55)');g.addColorStop(1,'rgba(255,220,144,0)');ctx.fillStyle=g;ctx.fillRect(sunPt.x-h*.22,sunPt.y-h*.22,h*.44,h*.44)}
  // Draw a ground plane with a world grid, not a horizon-baked screenshot.
  const floor=this.world.floor,R=this.low?120:176,cell=16,ox=Math.floor(this.eye.x/cell),oz=Math.floor(this.eye.z/cell);
  // Solid far ground first; use a clipped near-camera plane in the same camera basis.
  this.polygon([V(this.eye.x-2000,floor-.31,this.eye.z-2000),V(this.eye.x-2000,floor-.31,this.eye.z+2000),V(this.eye.x+2000,floor-.31,this.eye.z+2000),V(this.eye.x+2000,floor-.31,this.eye.z-2000)],P.floor);
  if(this.sorted.length){const a=this.sorted.pop()!;ctx.fillStyle=hexc(P.floor);ctx.beginPath();a.pts.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();ctx.fill()}
  const rad=Math.ceil(R/cell);for(let x=-rad;x<=rad;x++)for(let z=-rad;z<=rad;z++){const X=(ox+x)*cell,Z=(oz+z)*cell,vc=this.view(V(X+8,floor,Z+8));if(vc.z< -12||vc.z>R||Math.abs(vc.x)>(vc.z+20)*w/(this.f*2))continue;this.polygon([V(X,floor,Z),V(X,floor,Z+15.91),V(X+15.91,floor,Z+15.91),V(X+15.91,floor,Z)],shade(P.floor,(ox+x+oz+z)%2===0?.96:1.015))}
  for(const ch of this.world.chunks){const v=this.view(ch.center),r=ch.radius;if(v.z+r<0||v.z-r>(this.low?120:175)||Math.abs(v.x)-r>(v.z+r)*w/(2*this.f))continue;
   for(let j=0;j<ch.tris.length;j++){const f=ch.tris[j],next=ch.tris[j+1],n=unit(cross(sub(f.b,f.a),sub(f.c,f.a))),co=shade(f.color,.84+.2*Math.abs(dot(n,sun)));if(next&&f.a===next.a&&f.c===next.b&&f.color===next.color){this.polygon([f.a,f.b,f.c,next.c],co);j++}else this.polygon([f.a,f.b,f.c],co)}this.parts(ch.parts)
  }
  this.world.labels.forEach((l,i)=>{if(len(sub(l.p,this.eye))<145)this.plate(l.p,l.q,l.w,l.h,this.labels[i])});
  }else{const vignette=ctx.createRadialGradient(w*.56,h*.45,h*.04,w*.56,h*.45,h*.79);vignette.addColorStop(0,'rgba(202,216,222,.36)');vignette.addColorStop(.63,'rgba(24,44,65,.12)');vignette.addColorStop(1,'rgba(10,20,37,.62)');ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h)}
  if(frame.shadow){const p=frame.shadow;this.polygon(Array.from({length:12},(_,i)=>add(p.p,turn(p.q,V(Math.cos(i*Math.PI/6)*1.65*p.r,.012,Math.sin(i*Math.PI/6)*2.55*p.r)))),0x132c37,p.a*.4)}
  this.parts(frame.parts);this.parts(frame.ghosts,true);
  for(const l of frame.decals){let c=this.stickers.get(l.id);if(!c){c=document.createElement('canvas');c.width=c.height=96;drawSticker(c.getContext('2d')!,l.id,96);this.stickers.set(l.id,c)}this.plate(l.p,l.q,l.w,l.h,c)}
  this.calls=this.sorted.length;this.tris=this.depth.draw(ctx,w,h,this.sorted);

 }
 stats():Report{return{kind:this.kind,drawCalls:this.calls,triangles:this.tris,instances:this.instances,pixelRatio:this.projectionRatio}}
 dispose(){this.depth.dispose();this.world=null;this.labels=[];this.sorted=[];this.stickers.clear()}
}
