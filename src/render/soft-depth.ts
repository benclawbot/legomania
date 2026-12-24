/** Perspective-correct inverse-Z scan converter. A crossing plane can't paint over a nearer car or road. */
export interface Vertex{x:number;y:number;z:number}
export interface Surface{d:number;pts:Vertex[];co:number;alpha?:number;img?:HTMLCanvasElement;gloss?:number;roadOnly?:boolean}
/** Screen-space samples of actual mirrored 3D geometry. Alpha is coverage, not a synthetic shine. */
export type RoadFinish={f:number;eye:{x:number;y:number;z:number};right:{x:number;y:number;z:number};up:{x:number;y:number;z:number};forward:{x:number;y:number;z:number}};
export type MirrorMap={w:number;h:number;rgba:Uint32Array};
type Sampler={w:number;h:number;rgba:Uint32Array};
type Vary={x:number;y:number;z:number;uz:number;vz:number};
const rgba=(rgb:number)=>0xff000000|(rgb&255)<<16|(rgb&0xff00)|(rgb>>>16);
/** Source-over on little-endian RGBA packed pixels, including transparent sky. */
function over(s:number,t:number,a:number){
 if(a>=.997)return (0xff000000|(s&0xffffff))>>>0;
 const ta=(t>>>24)/255,alpha=a+ta*(1-a);if(alpha<=0)return 0;const A=a/alpha,B=ta*(1-a)/alpha;
 return ((255*alpha+.5)<<24)|((((s>>>16)&255)*A+((t>>>16)&255)*B)<<16)|((((s>>>8)&255)*A+((t>>>8)&255)*B)<<8)|((s&255)*A+(t&255)*B);
}
export class SoftDepth{
 private z=new Float32Array(0);private road=new Uint8Array(0);private color=new Uint32Array(0);private image:ImageData|null=null;private surface:HTMLCanvasElement;private g:CanvasRenderingContext2D;private textures=new WeakMap<HTMLCanvasElement,Sampler>();private W=0;private H=0;
 constructor(){this.surface=document.createElement('canvas');this.g=this.surface.getContext('2d')!}
 private fit(w:number,h:number){if(w!==this.W||h!==this.H||!this.image){this.W=this.surface.width=w;this.H=this.surface.height=h;this.image=this.g.createImageData(w,h);this.color=new Uint32Array(this.image.data.buffer);this.z=new Float32Array(w*h);this.road=new Uint8Array(w*h)}else{this.color.fill(0);this.z.fill(0);this.road.fill(0)}}
 private sample(el:HTMLCanvasElement){let s=this.textures.get(el);if(s)return s;const p=el.getContext('2d')!.getImageData(0,0,el.width,el.height);s={w:el.width,h:el.height,rgba:new Uint32Array(p.data.buffer)};this.textures.set(el,s);return s}
 /** Pixel centres, consistent half-open scanline coverage, inverse-W interior interpolation. */
 private tri(a:Vary,b:Vary,c:Vary,col:number,alpha:number,tex?:Sampler,gloss=0,roadOnly=false){
  if(b.y<a.y){const d=b;b=a;a=d}if(c.y<b.y){const d=b;b=c;c=d}if(b.y<a.y){const d=b;b=a;a=d}
  const ac=c.y-a.y,ab=b.y-a.y,bc=c.y-b.y;if(ac<1e-6)return;
  const det=(b.x-a.x)*ac-(c.x-a.x)*ab;if(Math.abs(det)<.002)return;
  const inv=1/det,xx=(u:number,v:number)=>(u*ac-v*ab)*inv,yy=(u:number,v:number)=>((b.x-a.x)*v-(c.x-a.x)*u)*inv;
  const dzx=xx(b.z-a.z,c.z-a.z),dzy=yy(b.z-a.z,c.z-a.z),ux=tex?xx(b.uz-a.uz,c.uz-a.uz):0,uy=tex?yy(b.uz-a.uz,c.uz-a.uz):0,vx=tex?xx(b.vz-a.vz,c.vz-a.vz):0,vy=tex?yy(b.vz-a.vz,c.vz-a.vz):0;
  const j0=Math.max(0,Math.ceil(a.y-.5)),j1=Math.min(this.H,Math.ceil(c.y-.5)),W=this.W,z=this.z,p=this.color,road=this.road,as=(c.x-a.x)/ac,bs=(b.x-a.x)/(ab||1),cs=(c.x-b.x)/(bc||1);
  for(let y=j0;y<j1;y++){const dy=y+.5-a.y,m=a.x+as*dy,n=y+.5<b.y?a.x+bs*dy:b.x+cs*(y+.5-b.y);
   const i=Math.max(0,Math.ceil(Math.min(m,n)-.5)),end=Math.min(W,Math.ceil(Math.max(m,n)-.5));if(i>=end)continue;
   let x=y*W+i,stop=y*W+end,iz=a.z+dzx*(i+.5-a.x)+dzy*dy;
   if(!tex){if(alpha>.997){for(;x<stop;x++,iz+=dzx)if(iz>=z[x]){z[x]=iz;p[x]=col;road[x]=gloss}}else{for(;x<stop;x++,iz+=dzx)if(iz>=z[x]&&(!roadOnly||road[x]>0))p[x]=over(col,p[x],alpha)}}
   else {let u=a.uz+ux*(i+.5-a.x)+uy*dy,v=a.vz+vx*(i+.5-a.x)+vy*dy;const {w,h,rgba:read}=tex;
    for(;x<stop;x++,iz+=dzx,u+=ux,v+=vx){if(iz<z[x]||iz<=0)continue;const ix=Math.min(w-1,Math.max(0,Math.floor(u*w/iz))),iy=Math.min(h-1,Math.max(0,Math.floor(v*h/iz))),fg=read[iy*w+ix],al=(fg>>>24)/255*alpha;if(al>.008){p[x]=over(fg,p[x],al);if(al>.96){z[x]=iz;road[x]=0}}}
   }
  }
 }
 /** Rasterize low resolution reflected geometry and expose the transparent packed pixels without GPU readback. */
 mirror(w:number,h:number,surfaces:Surface[]):MirrorMap{this.fit(w,h);this.raster(surfaces);return{w,h,rgba:this.color}}
 private compositeMirror(m:MirrorMap){
  const {w,h,rgba}=m,W=this.W,H=this.H,p=this.color,road=this.road,z=this.z;
  // Rough clearcoat scatters the reflection vertically; filter once at the small buffer size.
  const blur=new Uint32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let r=0,g=0,b=0,a=0;
   for(let dy=-2;dy<=2;dy++)for(let dx=-1;dx<=1;dx++){
    const c=rgba[Math.max(0,Math.min(h-1,y+dy))*w+Math.max(0,Math.min(w-1,x+dx))],k=(3-Math.abs(dy))*(2-Math.abs(dx))*(c>>>24)/255;
    r+=(c&255)*k;g+=((c>>>8)&255)*k;b+=((c>>>16)&255)*k;a+=k;
   }
   if(a>.01)blur[y*w+x]=(Math.min(255,a/36*255)<<24)|((b/a)<<16)|((g/a)<<8)|(r/a);
  }
  const xx=Int32Array.from({length:W},(_,x)=>Math.max(0,Math.min(w-2,Math.floor((x+.5)*w/W-.5))));
  const fx=Float32Array.from({length:W},(_,x)=>Math.max(0,Math.min(1,(x+.5)*w/W-.5-xx[x])));
  const sample=(x:number,row:number,row2:number,fy:number)=>{let rr=0,gg=0,bb=0,aa=0;
   const c0=blur[row+xx[x]],c1=blur[row+xx[x]+1],c2=blur[row2+xx[x]],c3=blur[row2+xx[x]+1];
   if(!((c0|c1|c2|c3)>>>24))return 0;
   const u=fx[x],k0=(1-u)*(1-fy)*(c0>>>24),k1=u*(1-fy)*(c1>>>24),k2=(1-u)*fy*(c2>>>24),k3=u*fy*(c3>>>24);
   aa=k0+k1+k2+k3;if(aa<2)return 0;
   rr=(c0&255)*k0+(c1&255)*k1+(c2&255)*k2+(c3&255)*k3;gg=((c0>>>8)&255)*k0+((c1>>>8)&255)*k1+((c2>>>8)&255)*k2+((c3>>>8)&255)*k3;bb=((c0>>>16)&255)*k0+((c1>>>16)&255)*k1+((c2>>>16)&255)*k2+((c3>>>16)&255)*k3;
   return(aa<<24)|((bb/aa)<<16)|((gg/aa)<<8)|(rr/aa)
  };
  for(let y=0;y<H;y++){const sy=(y+.5)*h/H-.5,yy=Math.max(0,Math.min(h-2,Math.floor(sy))),fy=Math.max(0,Math.min(1,sy-yy)),row=yy*w,row2=row+w;for(let x=0,i=y*W;x<W;x++,i++){
   if(road[i]<2)continue;const c=sample(x,row,row2,fy),a=(c>>>24)/255;
   if(a<.012)continue;const r=c&255,g=(c>>>8)&255,b=(c>>>16)&255,lit=Math.max(r,g,b)/255;
   const k=a*(road[i]/255)*(.43+.37*lit)*(.63+.37*Math.min(1,z[i]*15));p[i]=over(c,p[i],Math.min(.68,k));
  }}
 }
 /** Small world-anchored moulded polymer grain, anti-aliased as texels become sub-pixel. */
 private roadFinish(f:RoadFinish){
  const W=this.W,H=this.H,z=this.z,road=this.road,p=this.color,invF=1/f.f;
  for(let y=0;y<H;y++){const sy=(H*.5-y-.5)*invF,wx=f.forward.x+sy*f.up.x,wz=f.forward.z+sy*f.up.z;for(let x=0,i=y*W;x<W;x++,i++){
   if(!road[i]||z[i]<=0)continue;const sc=z[i]*f.f;if(sc<5)continue;
   const sx=(x+.5-W*.5)*invF,dist=1/z[i],gx=Math.floor((f.eye.x+(wx+sx*f.right.x)*dist)*13),gz=Math.floor((f.eye.z+(wz+sx*f.right.z)*dist)*13);
   const h=Math.imul(gx,1597334677)^Math.imul(gz,3812015801),noise=(((h^(h>>>19))&255)/127.5-1)*Math.min(1,(sc-5)/20)*.065;
   const c=p[i],k=1+noise;p[i]=0xff000000|Math.min(255,((c>>>16)&255)*k)<<16|Math.min(255,((c>>>8)&255)*k)<<8|Math.min(255,(c&255)*k)
  }}
 }
 private raster(surfaces:Surface[],mirror?:MirrorMap,finish?:RoadFinish){
  let tris=0;
  const face=(s:Surface)=>{const col=rgba(s.co),tex=s.img?this.sample(s.img):undefined,alpha=s.alpha??1;
   // pts = top-left, top-right, bottom-right, bottom-left on a texture plane.
   const vert=s.pts.map((p,i)=>{const z=1/p.z;return{x:p.x,y:p.y,z,uz:tex&&(i===1||i===2)?z:0,vz:tex&&i>=2?z:0}});
   for(let i=2;i<vert.length;i++){this.tri(vert[0],vert[i-1],vert[i],col,alpha,tex,s.gloss??0,s.roadOnly);tris++}
  };
  const translucent:Surface[]=[];for(const s of surfaces)if((s.alpha??1)<.997||s.img)translucent.push(s);else face(s);if(mirror)this.compositeMirror(mirror);if(finish)this.roadFinish(finish);translucent.sort((a,b)=>b.d-a.d);for(const s of translucent)face(s);
  return tris;
 }
 draw(ctx:CanvasRenderingContext2D,w:number,h:number,surfaces:Surface[],mirror?:MirrorMap,finish?:RoadFinish){
  this.fit(w,h);const tris=this.raster(surfaces,mirror,finish);this.g.putImageData(this.image!,0,0);ctx.globalAlpha=1;ctx.drawImage(this.surface,0,0);return tris;
 }
 dispose(){this.z=new Float32Array(0);this.road=new Uint8Array(0);this.color=new Uint32Array(0);this.image=null;this.surface.width=this.surface.height=1;this.textures=new WeakMap()}
}
