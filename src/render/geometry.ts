/** CPU-side procedural scene. All geometry, palettes, labels and motion are original. */
import type {Vec3,TrackSample,WorldId} from '../core/contracts';

export type Shape='brick'|'tile'|'stud'|'tube'|'ball'|'cone'|'ring'|'wedge';
export type Part={shape:Shape;p:Vec3;size:Vec3;color:number;q:Quat;detail:number;tag?:string};
export type Tri={a:Vec3;b:Vec3;c:Vec3;color:number};
export type Quat={x:number;y:number;z:number;w:number};
export const V=(x=0,y=0,z=0):Vec3=>({x,y,z});
export const I:Quat={x:0,y:0,z:0,w:1};
export const add=(a:Vec3,b:Vec3):Vec3=>V(a.x+b.x,a.y+b.y,a.z+b.z);
export const sub=(a:Vec3,b:Vec3):Vec3=>V(a.x-b.x,a.y-b.y,a.z-b.z);
export const scale=(a:Vec3,v:number):Vec3=>V(a.x*v,a.y*v,a.z*v);
export const dot=(a:Vec3,b:Vec3)=>a.x*b.x+a.y*b.y+a.z*b.z;
export const len=(a:Vec3)=>Math.hypot(a.x,a.y,a.z);
export const unit=(a:Vec3):Vec3=>scale(a,1/(len(a)||1));
export const cross=(a:Vec3,b:Vec3):Vec3=>V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
export const mix=(a:Vec3,b:Vec3,t:number):Vec3=>add(a,scale(sub(b,a),t));
export const clamp=(x:number,a:number,b:number)=>Math.min(b,Math.max(x,a));
export function axis(a:Vec3,t:number):Quat {const s=Math.sin(t/2);return {x:a.x*s,y:a.y*s,z:a.z*s,w:Math.cos(t/2)}}
export const ax=(v:number)=>axis(V(1),v),ay=(v:number)=>axis(V(0,1),v),az=(v:number)=>axis(V(0,0,1),v);
export function mul(a:Quat,b:Quat):Quat{return {x:a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,y:a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x,z:a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w,w:a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z}}
export function turn(q:Quat,v:Vec3):Vec3{const x=2*(q.y*v.z-q.z*v.y),y=2*(q.z*v.x-q.x*v.z),z=2*(q.x*v.y-q.y*v.x);return V(v.x+q.w*x+q.y*z-q.z*y,v.y+q.w*y+q.z*x-q.x*z,v.z+q.w*z+q.x*y-q.y*x)}
export function orient(f:Vec3,u:Vec3):Quat{const z=unit(f),x=unit(cross(u,z)),y=cross(z,x);const tr=x.x+y.y+z.z; let s,q:Quat;
 if(tr>0){s=Math.sqrt(tr+1)*2;q={w:.25*s,x:(y.z-z.y)/s,y:(z.x-x.z)/s,z:(x.y-y.x)/s}}else if(x.x>y.y&&x.x>z.z){s=Math.sqrt(1+x.x-y.y-z.z)*2;q={w:(y.z-z.y)/s,x:s*.25,y:(y.x+x.y)/s,z:(z.x+x.z)/s}}else if(y.y>z.z){s=Math.sqrt(1+y.y-x.x-z.z)*2;q={w:(z.x-x.z)/s,x:(y.x+x.y)/s,y:s*.25,z:(z.y+y.z)/s}}else{s=Math.sqrt(1+z.z-x.x-y.y)*2;q={w:(x.y-y.x)/s,x:(z.x+x.z)/s,y:(z.y+y.z)/s,z:s*.25}}return q}
export function basis(a:TrackSample,x:number,y:number,z=0):Vec3 {return {x:a.pos.x+a.right.x*x+a.up.x*y+a.forward.x*z,y:a.pos.y+a.right.y*x+a.up.y*y+a.forward.y*z,z:a.pos.z+a.right.z*x+a.up.z*y+a.forward.z*z}}
export const part=(shape:Shape,p:Vec3,size:Vec3,color:number,q:Quat=I,detail=0,tag?:string):Part=>({shape,p,size,color,q,detail,tag});
export function lerpColor(c:number,d:number,t:number){return (Math.round(((c>>16)&255)*(1-t)+((d>>16)&255)*t)<<16)|(Math.round(((c>>8)&255)*(1-t)+((d>>8)&255)*t)<<8)|Math.round((c&255)*(1-t)+(d&255)*t)}
export function shade(c:number,n:number){return (clamp(Math.round((c>>16)*n),0,255)<<16)|(clamp(Math.round(((c>>8)&255)*n),0,255)<<8)|clamp(Math.round((c&255)*n),0,255)}
export const hexc=(c:number)=>'#'+c.toString(16).padStart(6,'0');
export const rand=(n:number)=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
export const palette={
 kitchen:{sky:0xffdeb3,top:0x8ed6d2,fog:0xf9dcc3,floor:0x71c3ad,accent:0xed513b,secondary:0xffcd4c,back:0xe7a26d,road:0x365566,edge:0xff6450,base:0x9c5149,lines:0xffe6ae},
 yard:{sky:0xbce9d0,top:0x559fc8,fog:0xc6dcc1,floor:0x69ae5c,accent:0xfd7b2c,secondary:0x3ea6ce,back:0x8dbe77,road:0x3c5964,edge:0xff963c,base:0x90704d,lines:0xffdc83},
 attic:{sky:0x4d528c,top:0x151738,fog:0x5a587d,floor:0x50476e,accent:0xf855a7,secondary:0x49e4e2,back:0x796c97,road:0x394059,edge:0xb05cff,base:0x4b345d,lines:0x85edee},
 bath:{sky:0xd3f5ef,top:0x73bed7,fog:0xd0eee7,floor:0x5bc0c9,accent:0xffd351,secondary:0xfa8577,back:0xaad9d5,road:0x416775,edge:0x5cdbd2,base:0x368798,lines:0xffeab6}
} satisfies Record<WorldId,Record<string,number>>;
export type Palette=typeof palette[WorldId];
export class Builder {
 parts:Part[]=[]; constructor(public p:Vec3=V(),public q:Quat=I,public k=1){}
 at(x:number,y:number,z:number):Vec3{return add(this.p,turn(this.q,V(x*this.k,y*this.k,z*this.k)))}
 shape(shape:Shape,x:number,y:number,z:number,w:number,h:number,d:number,c:number,q:Quat=I,detail=0,tag?:string){this.parts.push(part(shape,this.at(x,y,z),V(w*this.k,h*this.k,d*this.k),c,mul(this.q,q),detail,tag))}
 box(x:number,y:number,z:number,w:number,h:number,d:number,c:number,q:Quat=I,det=0,tag?:string){this.shape('brick',x,y,z,w,h,d,c,q,det,tag)}
 sphere(x:number,y:number,z:number,w:number,h:number,d:number,c:number,tag?:string){this.shape('ball',x,y,z,w,h,d,c,I,0,tag)}
 cyl(x:number,y:number,z:number,w:number,h:number,d:number,c:number,q:Quat=I,tag?:string){this.shape('tube',x,y,z,w,h,d,c,q,0,tag)}
 stud(x:number,y:number,z:number,r:number,c:number,detail=1){this.shape('stud',x,y,z,r,r*.3,r,c,I,detail)}
 block(x:number,y:number,z:number,w:number,h:number,d:number,c:number,nx=2,nz=2){this.box(x,y,z,w,h,d,c);const r=Math.min(w/nx,d/nz)*.64;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)this.stud(x+((i+.5)/nx-.5)*w,y+h/2+r*.14,z+((j+.5)/nz-.5)*d,r,c)}
 tubeBetween(a:Vec3,b:Vec3,r:number,c:number){const d=sub(b,a),u=unit(d);const q=Math.abs(u.y+1)<.00001?ax(Math.PI): {x:u.z,y:0,z:-u.x,w:1+u.y};const k=Math.sqrt(q.x*q.x+q.z*q.z+q.w*q.w)||1;this.cyl((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,len(d),r,c,{x:q.x/k,y:0,z:q.z/k,w:q.w/k})}
}
