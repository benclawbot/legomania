/** Static, first-bounce diffuse GI. A compact three-dimensional field for one circuit at a time.
 * Stamp the real painted pieces and the actual road triangles into a coarse occupancy volume,
 * trace a deterministic spherical quadrature, and bring back the first sunlit surface's
 * reflected radiance. This deliberately excludes dynamic blockers, multiple bounces, and sky
 * from the trace (the separate sky light handles the last one). Nothing traces during a frame.
 */
import type {Vec3} from '../core/contracts';
import {V,turn,unit,type Part} from './geometry';
import type {Stage} from './stage';

export const GI_SUN=unit(V(.69,.85,-.58));
const clip=(a:number,n:number)=>Math.min(n-1,Math.max(0,a)),PI=Math.PI;
const linear=Array.from({length:256},(_,i)=>{const s=i/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4});
const src=(c:number,k:number)=>linear[(c>>(16-8*k))&255];
export interface Volume { min:Vec3; pitch:Vec3; nx:number;ny:number;nz:number; pixels:Uint8Array; stats:{probes:number;rays:number;hits:number;voxels:number;bytes:number;bakeMs:number}}
/** Atlas packs six lobes as a 3×2 mosaic of native trilinear volumes, fitting WebGL2's minimum texture dimensions. */
function atlas(x:number,y:number,z:number,k:number,nx:number,ny:number){return 4*(x+(k%3)*nx+(nx*3)*(y+Math.floor(k/3)*ny+2*ny*z))}
export function bakeFestivalLight(stage:Stage,groundColor:number,key=4.4):Volume{
 const t=performance.now(),floor=stage.floor,e=stage.extent;let maxY=floor+20;for(const c of stage.chunks)for(const tri of c.tris)maxY=Math.max(maxY,tri.a.y,tri.b.y,tri.c.y);
 const min=V(e.minX-26,floor+.7,e.minZ-26),spanX=Math.max(28,e.maxX-min.x+26),spanZ=Math.max(28,e.maxZ-min.z+26),spanY=Math.max(16,Math.min(90,maxY-floor+14));
 const horizontal=Math.max(8.5,spanX/70,spanZ/70,Math.sqrt(spanX*spanZ/1700));
 const nx=Math.ceil(spanX/horizontal)+1,nz=Math.ceil(spanZ/horizontal)+1,ny=Math.min(9,Math.ceil(spanY/6)+1),pitch=V(spanX/(nx-1),spanY/(ny-1),spanZ/(nz-1));
 // Independent voxel resolution: bounding memory also bounds work on unusual player-made layouts.
 const vs=Math.max(2.7,spanX/225,spanZ/225),vx=Math.ceil((spanX+36)/vs),vz=Math.ceil((spanZ+36)/vs),vy=Math.max(3,Math.ceil((spanY+18)/vs)),nn=vx*vy*vz,ox=min.x-18,oy=floor-.5*vs,oz=min.z-18;
 const weight=new Float32Array(nn),red=new Float32Array(nn),green=new Float32Array(nn),blue=new Float32Array(nn);
 const ix=(x:number)=>Math.floor((x-ox)/vs),iy=(y:number)=>Math.floor((y-oy)/vs),iz=(z:number)=>Math.floor((z-oz)/vs);
 let occupied=0;
 function stamp(x:number,y:number,z:number,c:number,w:number){if(x<0||x>=vx||y<0||y>=vy||z<0||z>=vz)return;const k=x+vx*(y+vy*z);if(weight[k]===0)occupied++;weight[k]+=w;red[k]+=src(c,0)*w;green[k]+=src(c,1)*w;blue[k]+=src(c,2)*w}
 function partBox(g:Part){const {x:w,y:h,z:d}=g.size,area=Math.max(w*h,h*d,w*d);if(g.detail||area<2.2||w*h*d<.56||g.tag==='lamp'||g.tag==='fixture')return;
  const a=turn(g.q,V(w*.5,0,0)),b=turn(g.q,V(0,h*.5,0)),c=turn(g.q,V(0,0,d*.5)),p=g.p,xx=Math.abs(a.x)+Math.abs(b.x)+Math.abs(c.x),yy=Math.abs(a.y)+Math.abs(b.y)+Math.abs(c.y),zz=Math.abs(a.z)+Math.abs(b.z)+Math.abs(c.z);
  const x0=clip(ix(p.x-xx),vx),x1=clip(ix(p.x+xx),vx),y0=clip(iy(p.y-yy),vy),y1=clip(iy(p.y+yy),vy),z0=clip(iz(p.z-zz),vz),z1=clip(iz(p.z+zz),vz);
  for(let z=z0;z<=z1;z++)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const qx=ox+x*vs,qy=oy+y*vs,qz=oz+z*vs;
   const cov=Math.max(0,Math.min(qx+vs,p.x+xx)-Math.max(qx,p.x-xx))*Math.max(0,Math.min(qy+vs,p.y+yy)-Math.max(qy,p.y-yy))*Math.max(0,Math.min(qz+vs,p.z+zz)-Math.max(qz,p.z-zz))/(vs**3);
   if(cov>.036)stamp(x,y,z,g.color,Math.min(1,cov));
  }}
 for(const ch of stage.chunks){for(const p of ch.parts)partBox(p);
  for(const f of ch.tris){const {a,b,c}=f,abx=b.x-a.x,aby=b.y-a.y,abz=b.z-a.z,acx=c.x-a.x,acy=c.y-a.y,acz=c.z-a.z,area=Math.hypot(aby*acz-abz*acy,abz*acx-abx*acz,abx*acy-aby*acx);if(area<5.5)continue;
   // Sample inside the triangle instead of a solid AABB: loops remain hollow and tunnels cast directional shade.
   const n=Math.max(1,Math.min(9,Math.ceil(Math.max(Math.hypot(abx,aby,abz),Math.hypot(acx,acy,acz))/vs)));
   for(let j=0;j<n;j++)for(let i=0;i<n-j;i++){const u=(i+.26)/n,v=(j+.26)/n;stamp(ix(a.x+abx*u+acx*v),iy(a.y+aby*u+acy*v),iz(a.z+abz*u+acz*v),f.color,.45)}
  }
 }
 for(let k=0;k<nn;k++){const w=weight[k];if(w){red[k]/=w;green[k]/=w;blue[k]/=w}}
 // Amanatides–Woo walk through filled cells. A positive return is 1 + key*6 + entry face.
 // -1 denotes the analytical baseplate, 0 the sky. No per-ray object/vector allocations.
 function trace(x:number,y:number,z:number,dx:number,dy:number,dz:number,range:number,skip:number,withFloor:boolean){
  let X=ix(x),Y=iy(y),Z=iz(z);const ax=dx>=0?1:-1,ay=dy>=0?1:-1,az=dz>=0?1:-1;
  const sx=Math.abs(vs/(dx||1e-12)),sy=Math.abs(vs/(dy||1e-12)),sz=Math.abs(vs/(dz||1e-12));
  let tx=(ox+(X+(ax>0?1:0))*vs-x)/(dx||1e-12),ty=(oy+(Y+(ay>0?1:0))*vs-y)/(dy||1e-12),tz=(oz+(Z+(az>0?1:0))*vs-z)/(dz||1e-12),dist=0,face=2;
  const floorT=withFloor&&dy<0?Math.max(0,(floor-y)/dy):1e20;
  while(dist<range){if(floorT<=dist)return -1;if(X>=0&&X<vx&&Y>=0&&Y<vy&&Z>=0&&Z<vz){const k=X+vx*(Y+vy*Z);if(k!==skip&&weight[k]>0)return k*6+face+1}
   if(tx<=ty&&tx<=tz){dist=tx;tx+=sx;X+=ax;face=ax>0?1:0}else if(ty<=tz){dist=ty;ty+=sy;Y+=ay;face=ay>0?3:2}else{dist=tz;tz+=sz;Z+=az;face=az>0?5:4}}
  return floorT<range?-1:0
 }
 const dirs:{x:number;y:number;z:number;w:number[]}[]=[],N=26,den=[0,0,0,0,0,0];for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*PI*(3-Math.sqrt(5)),x=r*Math.cos(a),z=r*Math.sin(a),w=[x,-x,y,-y,z,-z].map(v=>Math.max(0,v));for(let f=0;f<6;f++)den[f]+=w[f];dirs.push({x,y,z,w})}
 const F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],S=GI_SUN,cos=[S.x,-S.x,S.y,-S.y,S.z,-S.z].map(a=>Math.max(0,a));
 const cache=new Uint8Array(nn),dark=new Uint8Array(nn),floorVis=new Int8Array(vx*vz),rgbFloor=[src(groundColor,0),src(groundColor,1),src(groundColor,2)],pixels=new Uint8Array(nx*ny*nz*24),sum=new Float32Array(18);let hits=0;
 for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
  let px=min.x+x*pitch.x,py=min.y+y*pitch.y,pz=min.z+z*pitch.z,skip=ix(px)+vx*(iy(py)+vy*iz(pz));sum.fill(0);
  if(weight[skip])for(const f of [2,0,1,4,5,3]){const n=F[f],X=px+n[0]*vs*1.3,Y=py+n[1]*vs*1.3,Z=pz+n[2]*vs*1.3,k=ix(X)+vx*(iy(Y)+vy*iz(Z));if(Y>floor+.35&&!weight[k]){px=X;py=Y;pz=Z;skip=k;break}}
  for(const d of dirs){const hit=trace(px,py,pz,d.x,d.y,d.z,34,skip,true);if(!hit)continue;hits++;
   let r=0,g=0,b=0,kp=0;
   if(hit===-1){const t=(floor-py)/d.y,hx=px+d.x*t,hz=pz+d.z*t,k=clip(ix(hx),vx)+vx*clip(iz(hz),vz);
    if(!floorVis[k])floorVis[k]=trace(hx,floor+vs*.28,hz,S.x,S.y,S.z,35,-1,false)?-1:1;kp=floorVis[k]>0?cos[2]*key/PI:0;[r,g,b]=rgbFloor}
   else{const k=Math.floor((hit-1)/6),f=(hit-1)%6,bit=1<<f;
    if(cos[f]&&!(cache[k]&bit)){const X=k%vx,Y=Math.floor(k/vx)%vy,Z=Math.floor(k/(vx*vy)),n=F[f],hx=ox+(X+.5+n[0]*.54)*vs,hy=oy+(Y+.5+n[1]*.54)*vs,hz=oz+(Z+.5+n[2]*.54)*vs;
     cache[k]|=bit;if(trace(hx,hy,hz,S.x,S.y,S.z,40,k,false))dark[k]|=bit}
    kp=dark[k]&bit?0:cos[f]*key/PI;r=red[k];g=green[k];b=blue[k]}
   r*=kp+.05;g*=.86*kp+.054;b*=.68*kp+.061;
   for(let f=0;f<6;f++){const w=d.w[f];sum[3*f]+=w*r;sum[3*f+1]+=w*g;sum[3*f+2]+=w*b}
  }
  for(let f=0;f<6;f++){const i=atlas(x,y,z,f,nx,ny);for(let c=0;c<3;c++)pixels[i+c]=Math.min(255,Math.round(sum[3*f+c]*PI/den[f]*255/4));pixels[i+3]=255}
 }
 return{min,pitch,nx,ny,nz,pixels,stats:{probes:nx*ny*nz,rays:nx*ny*nz*N,hits,voxels:occupied,bytes:pixels.byteLength,bakeMs:Math.round(performance.now()-t)}}
}
/** CPU fallback uses the closest cell's directional coefficients, not a guessed tint. */
export function indirectAt(v:Volume,p:Vec3,n:Vec3,into:Vec3=V()):Vec3{
 const x=clip(Math.round((p.x-v.min.x)/v.pitch.x),v.nx),y=clip(Math.round((p.y-v.min.y)/v.pitch.y),v.ny),z=clip(Math.round((p.z-v.min.z)/v.pitch.z),v.nz);
 const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z),a=atlas(x,y,z,n.x>=0?0:1,v.nx,v.ny),b=atlas(x,y,z,n.y>=0?2:3,v.nx,v.ny),c=atlas(x,y,z,n.z>=0?4:5,v.nx,v.ny),m=4/(255*Math.max(.001,ax+ay+az)),D=v.pixels;
 into.x=(D[a]*ax+D[b]*ay+D[c]*az)*m;into.y=(D[a+1]*ax+D[b+1]*ay+D[c+1]*az)*m;into.z=(D[a+2]*ax+D[b+2]*ay+D[c+2]*az)*m;return into
}
