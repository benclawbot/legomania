/** Perspective toy renderer for browsers that do not expose WebGL2. Shares the actual stage and car, including custom bricks, decals and hazards. */
import type {Vec3,Settings,Track} from '../core/contracts';
import {V,add,sub,scale,unit,cross,dot,turn,len,clamp,shade,lerpColor,hexc,palette,rand,type Part,type Shape,type Quat} from './geometry';
import type {Stage} from './stage';
import {labelCanvas,type Backend,type SceneFrame,type Report,type CameraPose} from './backend';
import {SoftDepth,type MirrorMap} from './soft-depth';
import {baseplateTexture} from './plastic';
import {bakeFestivalLight,indirectAt,GI_SUN,type Volume} from './indirect';
import type {Jet} from './backend';
import {drawSticker,type StickerId} from '../core/customization';
type Pt={x:number;y:number;z:number};
type Draw={d:number;pts:Pt[];co:number;alpha?:number;img?:HTMLCanvasElement;edge?:number;gloss?:number;roadOnly?:boolean};
type Face={v:Vec3[];n:Vec3};
const sun=GI_SUN;
type MirrorPlane={p:Vec3;n:Vec3};
const height=(p:Vec3,plane:MirrorPlane)=>dot(sub(p,plane.p),plane.n);
const reflected=(p:Vec3,plane:MirrorPlane)=>add(p,scale(plane.n,-2*height(p,plane)));
const clipAbove=(poly:Vec3[],plane:MirrorPlane)=>{const v:Vec3[]=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ha=height(a,plane)-.022,hb=height(b,plane)-.022;if(ha>=0)v.push(a);if((ha>=0)!==(hb>=0))v.push(add(a,scale(sub(b,a),ha/(ha-hb))))}return v};
function pigment(c:number,k:number,gi:Vec3){const r=((c>>16)&255)*(k+.32*gi.x),g=((c>>8)&255)*(k+.32*gi.y),b=(c&255)*(k+.32*gi.z),m=Math.max(r,g,b),compress=m>235?(235+20*(1-Math.exp(-(m-235)/66)))/m:1;return(Math.max(0,r*compress)<<16)|(Math.max(0,g*compress)<<8)|Math.max(0,b*compress)}

const faces=new Map<string,Face[]>();function make(shape:Shape|'farStud'|'tyre'){if(faces.has(shape))return faces.get(shape)!;const out:Face[]=[];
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
 }else if(shape==='tyre'||shape==='stud'){
  const N=shape==='tyre'?20:12,path=shape==='tyre'?[[0,-.48],[.33,-.5],[.411,-.475],[.477,-.37],[.5,-.235],[.5,.235],[.474,.372],[.418,.473],[.32,.5],[0,.48]]:[[0,-.47],[.47,-.47],[.49,-.3],[.49,.28],[.44,.5],[0,.5]];
  for(let i=0;i<N;i++){const A=i/N*Math.PI*2,B=(i+1)/N*Math.PI*2;const p=(a:number,r:number,y:number)=>V(Math.cos(a)*r,y,Math.sin(a)*r);
   for(let j=0;j+1<path.length;j++){const [r,y]=path[j],[rr,yy]=path[j+1];if(r===0)face([p(A,0,y),p(B,rr,yy),p(A,rr,yy)]);else if(rr===0)face([p(A,r,y),p(B,r,y),p(A,0,yy)]);else face([p(A,r,y),p(B,r,y),p(B,rr,yy),p(A,rr,yy)])}
  }
 }else if(shape==='ring'){
  const N=12;for(let i=0;i<N;i++){const A=i/N*Math.PI*2,B=(i+1)/N*Math.PI*2;for(const [r,s,y,z] of [[.5,.5,-.35,.35],[.5,.32,.35,.35],[.32,.32,.35,-.35],[.32,.5,-.35,-.35]]){const F=(a:number,rr:number,h:number)=>V(Math.cos(a)*rr,h,Math.sin(a)*rr);face([F(A,r,y),F(B,r,y),F(B,s,z),F(A,s,z)])}}
 }else{
  const N=shape==='farStud'?6:14;const top=[],btm=[];for(let i=0;i<N;i++){const a=i/N*Math.PI*2;top.push(V(Math.cos(a)*(shape==='cone'?.015:.5),.5,Math.sin(a)*(shape==='cone'?.015:.5)));btm.push(V(Math.cos(a)*.5,-.5,Math.sin(a)*.5))}face(top);face(btm);for(let i=0;i<N;i++)face([btm[i],btm[(i+1)%N],top[(i+1)%N],top[i]])
 }
 faces.set(shape,out);return out
}
export class Software implements Backend{
 kind='Canvas perspective';private ctx:CanvasRenderingContext2D;private world:Stage|null=null;private track:Track|null=null;private W=0;private H=0;private f=500;private eye=V();private rt=V(1);private up=V(0,1);private fw=V(0,0,1);private sorted:Draw[]=[];private fog=0xffffff;private low=false;private calls=0;private tris=0;private instances=0;private labels:HTMLCanvasElement[]=[];private grounds:HTMLCanvasElement[]=[];private stickers=new Map<StickerId,HTMLCanvasElement>();private projectionRatio=1;private volume:Volume|null=null;private jets:Jet[]=[];private lit=V();private active=0;private jetLights:{p:Vec3;axis:Vec3;power:number}[]=[];private depth=new SoftDepth();private reflectionDepth=new SoftDepth();private mirrorPlane:MirrorPlane|null=null;private mirroring=false;private mirrorDraws=0;private reflectionEnabled=true;private plumeSoft:HTMLCanvasElement;private plumeCore:HTMLCanvasElement;
 constructor(private canvas:HTMLCanvasElement){const g=canvas.getContext('2d',{alpha:false});if(!g)throw Error('A 2D canvas is required');this.ctx=g;this.plumeSoft=this.plumeTexture(false);this.plumeCore=this.plumeTexture(true)}
 private plumeTexture(core:boolean){const c=document.createElement('canvas');c.width=64;c.height=4;const g=c.getContext('2d')!,data=g.createImageData(c.width,c.height);
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const d=Math.abs(x/(c.width-1)*2-1),a=Math.max(0,Math.exp(-d*d*(core?3.9:3.2))-Math.exp(-(core?3.9:3.2))),i=(y*c.width+x)*4;
   data.data[i]=core?Math.round(225-115*d):Math.round(32+44*(1-d));data.data[i+1]=core?Math.round(252-34*d):Math.round(116+103*(1-d));data.data[i+2]=255;data.data[i+3]=Math.round(a*(core?255:215));
  }g.putImageData(data,0,0);return c
 }
 stage(s:Stage,t:Track,_settings:Settings){this.world=s;this.track=t;this.volume=bakeFestivalLight(s,palette[t.meta.world].floor,t.meta.world==='attic'?3.8:4.4);this.labels=s.labels.map(labelCanvas);this.grounds=[baseplateTexture(t.meta.world),baseplateTexture(t.meta.world,1)];this.fog=palette[t.meta.world].fog}
 private camera(c:CameraPose){this.eye=c.eye;this.fw=unit(sub(c.look,c.eye));this.rt=unit(cross(c.up,this.fw));this.up=unit(cross(this.fw,this.rt));this.f=this.H/(2*Math.tan(c.fov*Math.PI/360))}
 private view(p:Vec3):Vec3{if(this.mirroring&&this.mirrorPlane)p=reflected(p,this.mirrorPlane);const x=p.x-this.eye.x,y=p.y-this.eye.y,z=p.z-this.eye.z;return V(x*this.rt.x+y*this.rt.y+z*this.rt.z,x*this.up.x+y*this.up.y+z*this.up.z,x*this.fw.x+y*this.fw.y+z*this.fw.z)}
 private proj(a:Vec3):Pt{return{x:this.W*.5+a.x*this.f/a.z,y:this.H*.5-a.y*this.f/a.z,z:a.z}}
 private polygon(pts:Vec3[],co:number,alpha=1,img?:HTMLCanvasElement,edge?:number,gloss=0,roadOnly=false){
  if(this.mirroring&&this.mirrorPlane){const oldLength=pts.length;pts=clipAbove(pts,this.mirrorPlane);if(pts.length<3||img&&pts.length!==oldLength)return;}
  let vp=pts.map(p=>this.view(p));if(vp.every(v=>v.z<=.13)||vp.every(v=>v.z>225))return;
  if(vp.some(v=>v.z<=.13)){if(img)return;const out:Vec3[]=[];for(let i=0;i<vp.length;i++){const a=vp[i],b=vp[(i+1)%vp.length],av=a.z>.13,bv=b.z>.13;if(av)out.push(a);if(av!==bv)out.push(add(a,scale(sub(b,a),(.14-a.z)/(b.z-a.z))))}vp=out;if(vp.length<3)return}
  const p=vp.map(v=>this.proj(v));if(p.every(v=>v.x<-.5)||p.every(v=>v.x>this.W+.5)||p.every(v=>v.y<-.5)||p.every(v=>v.y>this.H+.5))return;const depth=vp.reduce((a,b)=>a+b.z,0)/vp.length;
  this.sorted.push({d:depth,pts:p,co:this.mirroring?co:lerpColor(co,this.fog,.21*clamp((depth-80)/145,0,1)),alpha,img,edge,gloss,roadOnly})
 }
 private parts(ps:Part[],ghost=false){let shown=0;for(const p of ps){
   if(this.mirroring&&(p.detail>0||(!p.tag?.startsWith('vehicle:')&&p.tag!=='lamp'&&p.tag!=='fixture'&&Math.max(p.size.x,p.size.y,p.size.z)<.65)))continue;const v=this.view(p.p),rad=Math.max(...[p.size.x,p.size.y,p.size.z])*.76;if(v.z+rad<.3||v.z-rad>(this.low?113:165)||Math.abs(v.x)-rad>(v.z+rad)*this.W/(2*this.f)||Math.abs(v.y)-rad>(v.z+rad)*this.H/(2*this.f))continue;
   let pix=rad*this.f/Math.max(.15,v.z);if(pix<(this.mirroring?1.2:p.detail?1.6:.65)||p.detail>=1&&v.z>(this.low?38:64))continue;shown++;
   if(pix<2.5){const v2=this.proj(v);this.sorted.push({d:v.z,pts:[{x:v2.x-pix*.4,y:v2.y-pix*.45,z:v.z},{x:v2.x+pix*.5,y:v2.y-pix*.45,z:v.z},{x:v2.x+pix*.5,y:v2.y+pix*.5,z:v.z},{x:v2.x-pix*.4,y:v2.y+pix*.5,z:v.z}],co:lerpColor(p.color,this.fog,.12),alpha:ghost?.35:1});continue}
   const lit=this.volume?indirectAt(this.volume,p.p,V(0,1),this.lit):this.lit,eye=this.mirroring&&this.mirrorPlane?reflected(this.eye,this.mirrorPlane):this.eye,view=unit(sub(eye,p.p)),far=this.mirroring||v.z>(this.low?38:66)||pix<10;
   const car=p.tag?.startsWith('vehicle:')||p.tag==='wheel'||p.tag==='hub'||p.tag==='exhaust'||p.tag==='exhaustOutlet',metal=p.tag==='hub'||p.tag==='exhaust'||p.tag==='gold',wheel=p.tag==='wheel',emitter=p.tag==='lamp'||p.tag==='fixture';
   const fs=make(wheel&&!far?'tyre':far&&p.shape==='stud'?'farStud':far&&p.shape==='brick'?'tile':p.shape),h=unit(add(view,sun)),key=unit(add(scale(view,.78),V(.12,.56,-.10))),kh=unit(add(key,view));
   for(const fc of fs){const n=unit(turn(p.q,V(fc.n.x/(p.size.x||1),fc.n.y/(p.size.y||1),fc.n.z/(p.size.z||1))));if(dot(n,view)<-.015)continue;
    const diff=Math.max(0,dot(n,sun)),front=Math.max(0,dot(n,key)),side=1-Math.abs(dot(n,view)),spe=Math.pow(Math.max(0,dot(n,h)),metal?15:42),rim=Math.pow(Math.max(0,dot(n,kh)),car?21:35);
    const kd=(wheel?.48:.46)+.64*diff+.13*Math.max(0,n.y)+(car?.19:.09)*front;
    let co=emitter?0xfff3cf:pigment(p.color,kd,wheel?V():lit);
    co=lerpColor(co,metal?0xd9f0ff:0xfff3d5,Math.min(metal?.81:.73,spe*(metal?.66:.64)+rim*(metal?.45:wheel?.10:car?.28:.19)+side**3*(metal?.22:wheel?.075:.16)));
    if(wheel)co=lerpColor(co,0x8aa0b4,.08*Math.max(0,n.y));
    this.polygon(fc.v.map(a=>add(p.p,turn(p.q,V(a.x*p.size.x,a.y*p.size.y,a.z*p.size.z)))),co,ghost?.36:1,undefined,p.shape==='brick'&&pix>10?1:0)
   }
  }this.instances+=shown}
 /** Local planar mirror, from actual nearby geometry and actual chase perspective.
  * Same screen projection after reflecting geometry; inverse-Z resolves occlusion in the reflected world.
  * A fresh small pass each frame avoids cached screen-space smear on bends or camera changes. */
 private mirror(frame:SceneFrame):MirrorMap|undefined{
  this.mirrorPlane=null;this.mirrorDraws=0;const sh=frame.shadow;
  if(frame.studio||frame.stunt||!sh||sh.a<.30)return;
  const n=turn(sh.q,V(0,1));if(n.y<.88)return;
  const p=add(sh.p,scale(n,-.04)),plane={n,p};if(height(this.eye,plane)<.18)return;
  this.mirrorPlane=plane;if(!this.reflectionEnabled)return;
  const W=this.W,H=this.H,F=this.f,old=this.sorted,instances=this.instances;
  const rw=Math.min(this.low?196:288,Math.max(100,Math.round(W*.32))),rh=Math.max(64,Math.round(rw*H/W));
  this.W=rw;this.H=rh;this.f=F*rh/H;this.mirroring=true;this.sorted=[];
  const visible: {p:Part;weight:number}[]=[];
  for(const ch of this.world!.chunks){if(len(sub(ch.center,this.eye))-ch.radius>77)continue;
   for(const p of ch.parts){if(p.detail>0||height(p.p,plane)<-.9||len(sub(p.p,this.eye))>90)continue;
    const v=this.view(p.p),r=Math.max(p.size.x,p.size.y,p.size.z)*.78;
    if(v.z+r<.14||v.z-r>85||Math.abs(v.x)-r>(v.z+r)*rw/(2*this.f)||Math.abs(v.y)-r>(v.z+r)*rh/(2*this.f))continue;
    const area=r*this.f/Math.max(.3,v.z);if(area<1.2)continue;
    visible.push({p,weight:area*(p.tag==='lamp'||p.tag==='fixture'?5:1)});
   }
  }
  visible.sort((a,b)=>b.weight-a.weight);this.parts(visible.slice(0,this.low?170:300).map(x=>x.p));
  this.parts(frame.parts.filter(p=>len(sub(p.p,this.eye))<77));
  this.jetsFX(frame.jets||[],frame.clock,false);
  this.mirrorDraws=this.sorted.length;const map=this.reflectionDepth.mirror(rw,rh,this.sorted);
  this.mirroring=false;this.W=W;this.H=H;this.f=F;this.sorted=old;this.instances=instances;
  return map;
 }
 private glossAt(pts:Vec3[],n:Vec3){const p=this.mirrorPlane;if(!p)return 1;const d=Math.max(...pts.map(v=>Math.abs(height(v,p))));if(d>.90||dot(n,p.n)<.87)return 1;return Math.max(1,Math.round(255*clamp((.94-d)/.74,0,1)*clamp((dot(n,p.n)-.87)/.11,0,1)))}
 /** A bounded set of actual scene casters cast directional contact shadows onto the local asphalt. */
 private roadShadows(){
  const plane=this.mirrorPlane;if(!plane)return;
  const den=dot(plane.n,sun);if(den<.3)return;
  const casters: {p:Part;score:number}[]=[];
  for(const ch of this.world!.chunks){if(len(sub(ch.center,this.eye))-ch.radius>61)continue;for(const p of ch.parts){
   if(p.detail||height(p.p,plane)<-.3||p.size.x*p.size.y*p.size.z<1.5)continue;const v=this.view(p.p),d=len(sub(p.p,this.eye));if(d>64||v.z<-5)continue;
   casters.push({p,score:Math.max(p.size.x,p.size.y,p.size.z)/(1+d*.13)})
  }}
  const eu=unit(cross(plane.n,this.fw)),ev=cross(eu,plane.n);
  casters.sort((a,b)=>b.score-a.score);
  for(const {p} of casters.slice(0,this.low?12:22)){
   const verts:Vec3[]=[];for(const x of [-.5,.5])for(const y of [-.5,.5])for(const z of [-.5,.5]){const a=add(p.p,turn(p.q,V(x*p.size.x,y*p.size.y,z*p.size.z))),h=height(a,plane);verts.push(add(add(a,scale(sun,-h/den)),scale(plane.n,.025)))}
   // Convex hull of the actual projected box. Only the road material receiver is eligible.
   const pt=verts.map(p=>({u:dot(p,eu),v:dot(p,ev),p})).sort((a,b)=>a.u-b.u||a.v-b.v),cross2=(a:typeof pt[0],b:typeof pt[0],c:typeof pt[0])=>(b.u-a.u)*(c.v-a.v)-(b.v-a.v)*(c.u-a.u),half=(q:typeof pt)=>{const h:typeof pt=[];for(const x of q){while(h.length>=2&&cross2(h[h.length-2],h[h.length-1],x)<=0)h.pop();h.push(x)}return h.slice(0,-1)};
   this.polygon([...half(pt),...half(pt.slice().reverse())].map(v=>v.p),0x101b2b,.16,undefined,undefined,0,true);
  }
 }
 private jetsFX(jets:Jet[],now:number,reduce:boolean){
  const t=now*(reduce?.34:1);
  for(const j of jets){const at=(x:number,y:number,z:number)=>add(j.p,turn(j.q,V(x,y,z)));
   for(const sign of [-1,1]){
    const ox=sign*.63,oy=.602,oz=-2.295,seed=j.seed+sign*1.71,L=(.65+.35*j.power)*4.88,st=this.low?10:14;
    for(let plane=0;plane<(this.low?2:3);plane++){const angle=plane*Math.PI/3,dx=Math.cos(angle),dy=Math.sin(angle);
     for(let k=0;k<st;k++){const u=k/st,u2=(k+1)/st,r=(u:number)=>(.26+.28*Math.sin(Math.PI*Math.min(1,u*2.1)))*(1-u*.94)**.56;
      const v=(u:number,scale:number)=>{const q=(1-u)*Math.min(1,u*8),rw=r(u)*scale;return at(ox+q*.08*Math.sin(u*17.-t*16.+seed)+dx*rw,oy+q*.07*Math.sin(u*14.-t*20.+seed)+dy*rw,oz-u*L)};
      const alpha=(1-u)**1.32*j.power*(.86+.14*Math.sin(t*26+u*17+seed));
      for(const sw of [1.20,.52])this.polygon([v(u,-sw),v(u,sw),v(u2,sw),v(u2,-sw)],0xffffff,alpha*(sw>1?.68:.91),sw>1?this.plumeSoft:this.plumeCore)
     }
    }
    for(let n=0;n<(this.low?4:9);n++){const age=(t*(.8+n*.015)+n*.618+seed+11)%1,k=n*2.4+sign,x=ox+Math.cos(k)*(.13+age**2*.63),y=oy+Math.sin(k)*(.14+age**2*.4),z=oz-.2-(3.6+n*.1)*age,ww=.023;
     this.polygon([at(x-ww,y,z),at(x+ww,y,z),at(x+.009,y-.02,z-.23)],0x9eefff,j.power*(.22+.65*Math.sin(age*Math.PI)))}
    for(let n=0;n<(this.low?3:6);n++){const age=(t*(1.31+n*.06)+n*.618+seed+11)%1,x=sign*(1.02+age*(.60+.12*n)),y=.24+age*(1-age)*.36,z=oz+.40-age*(2.2+.18*n),ww=.019;
     this.polygon([at(x-ww,y,z),at(x+ww,y,z),at(x+.005,y,z-.17)],0xffa62c,j.power*.80*Math.sin(age*Math.PI))}
   }
  }
 }
 private roadTint(c:number,p:Vec3,n:Vec3){const gi=this.volume?indirectAt(this.volume,p,n,this.lit):this.lit;
  const sunK=.73+.36*Math.abs(dot(n,sun));let r=((c>>16)&255)*(sunK+.13*gi.x),g=((c>>8)&255)*(sunK+.13*gi.y),b=(c&255)*(sunK+.13*gi.z);
  for(const j of this.jetLights){const rx=p.x-j.p.x,ry=p.y-j.p.y,rz=p.z-j.p.z,q=clamp(rx*j.axis.x+ry*j.axis.y+rz*j.axis.z,0,4.2),dx=rx-j.axis.x*q,dy=ry-j.axis.y*q,dz=rz-j.axis.z*q,d2=dx*dx+dy*dy+dz*dz;if(d2<8){const k=Math.exp(-d2*.65)*(1-q/4.2)*j.power;g+=112*k;b+=195*k}}
  return(Math.min(255,r)<<16)|(Math.min(255,g)<<8)|Math.min(255,b)
 }
 private plate(p:Vec3,q:Quat,w:number,h:number,canvas:HTMLCanvasElement){this.polygon([V(w/2,h/2,0),V(-w/2,h/2,0),V(-w/2,-h/2,0),V(w/2,-h/2,0)].map(v=>add(p,turn(q,v))),0xffffff,1,canvas)}
 frame(frame:SceneFrame,settings:Settings){if(!this.world||!this.track)return;this.low=frame.low||settings.quality==='low';const cap=frame.studio?900000:this.low?530000:900000,d=Math.min(Math.sqrt(cap/Math.max(1,this.canvas.clientWidth*this.canvas.clientHeight)),this.low?1:1.2,devicePixelRatio||1),w=Math.max(1,Math.round(this.canvas.clientWidth*d)),h=Math.max(1,Math.round(this.canvas.clientHeight*d));this.projectionRatio=d;
  if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}this.W=w;this.H=h;this.active=0;this.jets=frame.jets||[];this.jetLights=this.jets.slice(0,4).map(j=>({p:add(j.p,turn(j.q,V(0,.602,-2.295))),axis:turn(j.q,V(0,0,-1)),power:j.power}));this.camera(frame.camera);this.sorted=[];this.instances=0;const ctx=this.ctx,P=palette[this.track.meta.world],mirror=this.mirror(frame);
  // Backdrop changes with camera elevation; horizon follows the road and rolls naturally during loops.
  ctx.globalAlpha=1;const horizon=clamp(h*.5+this.f*this.fw.y/Math.max(.2,Math.hypot(this.fw.x,this.fw.z)),0,h),bg=ctx.createLinearGradient(0,0,0,Math.max(horizon,1));bg.addColorStop(0,frame.studio?'#263b54':hexc(P.top));bg.addColorStop(.68,frame.studio?'#465f79':hexc(lerpColor(P.top,P.sky,.36)));bg.addColorStop(1,frame.studio?'#74899b':hexc(lerpColor(P.top,P.sky,.80)));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  if(!frame.studio){
  const sunPt=this.proj(this.view(add(this.eye,scale(sun,170))));if(sunPt.z>1){const g=ctx.createRadialGradient(sunPt.x,sunPt.y,0,sunPt.x,sunPt.y,Math.max(1,h*.12));g.addColorStop(0,'#fff9df');g.addColorStop(.045,'#fff1c2');g.addColorStop(.075,'rgba(255,219,150,.24)');g.addColorStop(1,'rgba(255,220,144,0)');ctx.fillStyle=g;ctx.fillRect(sunPt.x-h*.12,sunPt.y-h*.12,h*.24,h*.24)}
  // Original cumulus puffs in world directions, projected into the same
  // camera as the scenery. No screen-locked clouds or panorama photographs.
  if(!frame.studio&&this.track.meta.world!=='attic'){
   for(let i=0;i<22;i++){
    const a=i*Math.PI*2/22+rand(i*13)*.12,e=.14+rand(i+41)*.31;
    const dir=V(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)),view=this.view(add(this.eye,scale(dir,220)));
    if(view.z<45)continue;const p=this.proj(view),unit=this.f*16/view.z;if(p.x<-5*unit||p.x>w+5*unit||p.y<-3*unit||p.y>h+3*unit)continue;
    const k=.68+rand(i*4+9)*.85;
    for(let j=0;j<7;j++){
     const cx=p.x+(j-3)*unit*.38*k,cy=p.y+(rand(i*37+j*9)-.5)*unit*.43*k-Math.sin(j*Math.PI/6)*unit*.38*k,rr=unit*(.63+rand(i+j*7)*.41)*k;
     const g=ctx.createRadialGradient(cx-rr*.14,cy-rr*.20,rr*.12,cx,cy,rr);g.addColorStop(0,'rgba(255,255,251,.97)');g.addColorStop(.44,'rgba(239,248,255,.97)');g.addColorStop(.78,'rgba(209,234,253,.80)');g.addColorStop(1,'rgba(200,228,255,0)');ctx.fillStyle=g;ctx.fillRect(cx-rr,cy-rr,rr*2,rr*2);
    }
   }
  }
  // Draw a ground plane with a world grid, not a horizon-baked screenshot.
  const floor=this.world.floor,R=this.low?120:176,cell=16,ox=Math.floor(this.eye.x/cell),oz=Math.floor(this.eye.z/cell);
  // Solid far ground first; use a clipped near-camera plane in the same camera basis.
  this.polygon([V(this.eye.x-2000,floor-.31,this.eye.z-2000),V(this.eye.x-2000,floor-.31,this.eye.z+2000),V(this.eye.x+2000,floor-.31,this.eye.z+2000),V(this.eye.x+2000,floor-.31,this.eye.z-2000)],P.floor);
  if(this.sorted.length){const a=this.sorted.pop()!;ctx.fillStyle=hexc(P.floor);ctx.beginPath();a.pts.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();ctx.fill()}
  const rad=Math.ceil(R/cell);for(let x=-rad;x<=rad;x++)for(let z=-rad;z<=rad;z++){const X=(ox+x)*cell,Z=(oz+z)*cell,vc=this.view(V(X+8,floor,Z+8));if(vc.z< -12||vc.z>R||Math.abs(vc.x)>(vc.z+20)*w/(this.f*2))continue;const flip=Math.abs((ox+x+oz+z)%2),pts=[V(X,floor,Z),V(X,floor,Z+16),V(X+16,floor,Z+16),V(X+16,floor,Z)];
   this.polygon(pts,shade(P.floor,flip?.97:1));if(vc.z<95&&vc.z>3)this.polygon(pts,P.floor,1,this.grounds[flip])}
  for(const ch of this.world.chunks){const v=this.view(ch.center),r=ch.radius;if(v.z+r<0||v.z-r>(this.low?140:192)||Math.abs(v.x)-r>(v.z+r)*w/(2*this.f))continue;
   this.active++;for(let j=0;j<ch.tris.length;j++){const f=ch.tris[j],next=ch.tris[j+1],n=f.na||unit(cross(sub(f.b,f.a),sub(f.c,f.a))),co=this.roadTint(f.color,f.a,n);if(next&&f.a===next.a&&f.c===next.b&&f.color===next.color){const pts=[f.a,f.b,f.c,next.c];this.polygon(pts,co,1,undefined,undefined,f.gloss?this.glossAt(pts,n):0);j++}else{const pts=[f.a,f.b,f.c];this.polygon(pts,co,1,undefined,undefined,f.gloss?this.glossAt(pts,n):0)}}this.parts(ch.parts)
  }
  this.roadShadows();this.world.labels.forEach((l,i)=>{if(len(sub(l.p,this.eye))<145)this.plate(l.p,l.q,l.w,l.h,this.labels[i])});
  }else{const vignette=ctx.createRadialGradient(w*.56,h*.45,h*.04,w*.56,h*.45,h*.79);vignette.addColorStop(0,'rgba(202,216,222,.36)');vignette.addColorStop(.63,'rgba(24,44,65,.12)');vignette.addColorStop(1,'rgba(10,20,37,.62)');ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h)}
  for(const p of (frame.shadow?[frame.shadow,...(frame.rivalShadows||[])]:frame.rivalShadows||[])){
   for(const [r,a] of [[1.32,.14],[1.12,.18],[.92,.20],[.72,.22]])
    this.polygon(Array.from({length:16},(_,i)=>add(p.p,turn(p.q,V(Math.cos(i*Math.PI/8)*1.5*p.r*r,.012,Math.sin(i*Math.PI/8)*2.35*p.r*r)))),0x0b1428,p.a*a*1.28)
  }
  for(const sh of (frame.shadow?[frame.shadow,...(frame.rivalShadows||[])]:frame.rivalShadows||[])){
   if(sh.a<.57||sh.r>1.18)continue;const up=turn(sh.q,V(0,1));
   for(const wheel of frame.parts){if(wheel.tag!=='wheel')continue;const off=sub(wheel.p,sh.p);if(dot(off,off)>7.4)continue;
    const ground=sub(wheel.p,scale(up,dot(off,up)-.018));
    for(const [r,a] of [[1.05,.25],[.76,.36],[.53,.48]])this.polygon(Array.from({length:12},(_,i)=>add(ground,turn(sh.q,V(Math.cos(i*Math.PI/6)*.43*r,0,Math.sin(i*Math.PI/6)*.54*r)))),0x080d1b,sh.a*a,undefined,undefined,0,true);
   }
  }
  this.parts(frame.parts);this.parts(frame.ghosts,true);this.jetsFX(this.jets,frame.clock,settings.reducedMotion);
  for(const l of frame.decals){let c=this.stickers.get(l.id);if(!c){c=document.createElement('canvas');c.width=c.height=96;drawSticker(c.getContext('2d')!,l.id,96);this.stickers.set(l.id,c)}this.plate(l.p,l.q,l.w,l.h,c)}
  this.calls=this.sorted.length;this.tris=this.depth.draw(ctx,w,h,this.sorted,mirror,{f:this.f,eye:this.eye,right:this.rt,up:this.up,forward:this.fw});

 }
 stats():Report{return{kind:this.kind,drawCalls:this.calls,triangles:this.tris,instances:this.instances,pixelRatio:this.projectionRatio,giProbes:this.volume?.stats.probes,giRays:this.volume?.stats.rays,giBytes:this.volume?.stats.bytes,giBakeMs:this.volume?.stats.bakeMs,activeChunks:this.active,jetPairs:this.jets.length,roadReflection:this.mirrorDraws>0,reflectionDraws:this.mirrorDraws}}
 dispose(){this.depth.dispose();this.reflectionDepth.dispose();this.world=null;this.volume=null;this.labels=[];this.grounds=[];this.sorted=[];this.stickers.clear()}
}
