/** Perspective-correct inverse-Z scan converter. A crossing plane can't paint over a nearer car or road. */
export interface Vertex{x:number;y:number;z:number}
export interface Surface{d:number;pts:Vertex[];co:number;alpha?:number;img?:HTMLCanvasElement}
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
 private z=new Float32Array(0);private color=new Uint32Array(0);private image:ImageData|null=null;private surface:HTMLCanvasElement;private g:CanvasRenderingContext2D;private textures=new WeakMap<HTMLCanvasElement,Sampler>();private W=0;private H=0;
 constructor(){this.surface=document.createElement('canvas');this.g=this.surface.getContext('2d')!}
 private fit(w:number,h:number){if(w!==this.W||h!==this.H||!this.image){this.W=this.surface.width=w;this.H=this.surface.height=h;this.image=this.g.createImageData(w,h);this.color=new Uint32Array(this.image.data.buffer);this.z=new Float32Array(w*h)}else{this.color.fill(0);this.z.fill(0)}}
 private sample(el:HTMLCanvasElement){let s=this.textures.get(el);if(s)return s;const p=el.getContext('2d')!.getImageData(0,0,el.width,el.height);s={w:el.width,h:el.height,rgba:new Uint32Array(p.data.buffer)};this.textures.set(el,s);return s}
 /** Pixel centres, consistent half-open scanline coverage, inverse-W interior interpolation. */
 private tri(a:Vary,b:Vary,c:Vary,col:number,alpha:number,tex?:Sampler){
  if(b.y<a.y){const d=b;b=a;a=d}if(c.y<b.y){const d=b;b=c;c=d}if(b.y<a.y){const d=b;b=a;a=d}
  const ac=c.y-a.y,ab=b.y-a.y,bc=c.y-b.y;if(ac<1e-6)return;
  const det=(b.x-a.x)*ac-(c.x-a.x)*ab;if(Math.abs(det)<.002)return;
  const inv=1/det,xx=(u:number,v:number)=>(u*ac-v*ab)*inv,yy=(u:number,v:number)=>((b.x-a.x)*v-(c.x-a.x)*u)*inv;
  const dzx=xx(b.z-a.z,c.z-a.z),dzy=yy(b.z-a.z,c.z-a.z),ux=tex?xx(b.uz-a.uz,c.uz-a.uz):0,uy=tex?yy(b.uz-a.uz,c.uz-a.uz):0,vx=tex?xx(b.vz-a.vz,c.vz-a.vz):0,vy=tex?yy(b.vz-a.vz,c.vz-a.vz):0;
  const j0=Math.max(0,Math.ceil(a.y-.5)),j1=Math.min(this.H,Math.ceil(c.y-.5)),W=this.W,z=this.z,p=this.color,as=(c.x-a.x)/ac,bs=(b.x-a.x)/(ab||1),cs=(c.x-b.x)/(bc||1);
  for(let y=j0;y<j1;y++){const dy=y+.5-a.y,m=a.x+as*dy,n=y+.5<b.y?a.x+bs*dy:b.x+cs*(y+.5-b.y);
   const i=Math.max(0,Math.ceil(Math.min(m,n)-.5)),end=Math.min(W,Math.ceil(Math.max(m,n)-.5));if(i>=end)continue;
   let x=y*W+i,stop=y*W+end,iz=a.z+dzx*(i+.5-a.x)+dzy*dy;
   if(!tex){if(alpha>.997){for(;x<stop;x++,iz+=dzx)if(iz>=z[x]){z[x]=iz;p[x]=col}}else{for(;x<stop;x++,iz+=dzx)if(iz>=z[x])p[x]=over(col,p[x],alpha)}}
   else {let u=a.uz+ux*(i+.5-a.x)+uy*dy,v=a.vz+vx*(i+.5-a.x)+vy*dy;const {w,h,rgba:read}=tex;
    for(;x<stop;x++,iz+=dzx,u+=ux,v+=vx){if(iz<z[x]||iz<=0)continue;const ix=Math.min(w-1,Math.max(0,Math.floor(u*w/iz))),iy=Math.min(h-1,Math.max(0,Math.floor(v*h/iz))),fg=read[iy*w+ix],al=(fg>>>24)/255*alpha;if(al>.008){p[x]=over(fg,p[x],al);if(al>.96)z[x]=iz}}
   }
  }
 }
 draw(ctx:CanvasRenderingContext2D,w:number,h:number,surfaces:Surface[]){
  this.fit(w,h);let tris=0;
  const face=(s:Surface)=>{const col=rgba(s.co),tex=s.img?this.sample(s.img):undefined,alpha=s.alpha??1;
   // pts = top-left, top-right, bottom-right, bottom-left on a texture plane.
   const vert=s.pts.map((p,i)=>{const z=1/p.z;return{x:p.x,y:p.y,z,uz:tex&&(i===1||i===2)?z:0,vz:tex&&i>=2?z:0}});
   for(let i=2;i<vert.length;i++){this.tri(vert[0],vert[i-1],vert[i],col,alpha,tex);tris++}
  };
  const translucent:Surface[]=[];for(const s of surfaces)if((s.alpha??1)<.997||s.img)translucent.push(s);else face(s);translucent.sort((a,b)=>b.d-a.d);for(const s of translucent)face(s);
  this.g.putImageData(this.image!,0,0);ctx.globalAlpha=1;ctx.drawImage(this.surface,0,0);return tris;
 }
 dispose(){this.z=new Float32Array(0);this.color=new Uint32Array(0);this.image=null;this.surface.width=this.surface.height=1;this.textures=new WeakMap()}
}
