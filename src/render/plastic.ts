import type {WorldId} from '../core/contracts';
import {hexc,palette,shade,lerpColor} from './geometry';
/** Seamless original 4x4 baseplate. Raster once per stage; no network, models or image files. Shared across backends. */
export function baseplateTexture(world:WorldId,variant=0){
 const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d')!,floor=palette[world].floor,base=shade(floor,variant?.97:1);
 g.fillStyle=hexc(base);g.fillRect(0,0,160,160);
 // Half-open seams: the neighbour supplies the other half of the joint.
 g.strokeStyle=hexc(shade(floor,.70));g.lineWidth=2.4;g.strokeRect(0,0,160,160);
 g.strokeStyle=hexc(lerpColor(base,0xfffae9,.24));g.lineWidth=1;g.strokeRect(2,2,156,156);
 const circle=(x:number,y:number,r:number,co:string)=>{g.fillStyle=co;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){
  const x=20+i*40,y=20+j*40;
  circle(x+1.1,y+2.6,10.7,hexc(shade(base,.67)));
  const r=g.createLinearGradient(x-7,y-8,x+7,y+9);r.addColorStop(0,hexc(lerpColor(base,0xedffed,.42)));r.addColorStop(.23,hexc(lerpColor(base,0xedffed,.15)));r.addColorStop(.69,hexc(base));r.addColorStop(1,hexc(shade(base,.76)));
  g.fillStyle=r;g.beginPath();g.arc(x,y,10.25,0,Math.PI*2);g.fill();
  g.strokeStyle=hexc(lerpColor(base,0xfff8de,.32));g.lineWidth=.9;g.beginPath();g.arc(x,y,8.7,3.6,5.34);g.stroke();
 }
 return c;
}
