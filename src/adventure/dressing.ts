/** Original harbour and skyline assemblies; all are built out of the game's own dimensional bricks. */
import {Builder,I,V,ax,ay,az,shade,rand,lerpColor,type Part} from '../render/geometry';
import {showBrick} from '../render/kit';
import {BUILDINGS,DISTRICTS,SEA,SIZE,ground,lake,p} from './world';
const navy=0x183450,cream=0xfff1c8,red=0xe94141,yellow=0xffbe18,teal=0x0aabaf;
export function lighthouse(b:Builder){
 showBrick(b,0,.45,0,9.3,.9,8.9,0x2b738b,5,4);showBrick(b,0,1.12,0,7.9,.55,7.8,cream,4,4,false);
 for(let i=0;i<9;i++){const d=5.7-i*.26,y=2.21+i*1.68,co=i<3||i>=6?cream:red;b.cyl(0,y,0,d,1.71,d,co);
  if(i%2===1){b.box(0,y,d*.495,.83,.93,.23,navy);b.box(-.11,y+.06,d*.495+.13,.43,.55,.05,0x86dded)}}
 b.cyl(0,17.11,0,5.48,.54,5.48,navy);for(let i=0;i<8;i++){const a=i*Math.PI/4;
  b.cyl(Math.sin(a)*2.19,18.32,Math.cos(a)*2.19,.20,2.03,.20,cream);b.box(Math.sin(a)*2.2,17.76,Math.cos(a)*2.2,1.63,.14,.12,navy,ay(a))}
 b.cyl(0,18.35,0,2.86,1.6,2.86,0xffe17a,I,'lamp');b.cyl(0,19.46,0,5.14,.37,5.14,navy);b.shape('cone',0,20.98,0,5.47,2.82,5.47,red);b.cyl(0,22.75,0,.22,1.21,.22,cream);b.sphere(0,23.32,0,.53,.53,.53,yellow);
 // Life ring on the seaside entrance and sun shade over a working quay hatch.
 b.box(0,2.66,2.82,1.74,2.77,.28,teal);b.box(0,4.18,3.2,2.6,.23,1.39,navy);b.shape('ring',1.46,3.44,2.50,1.52,.29,1.52,red,ax(Math.PI/2));
}
export function tug(b:Builder,n:number){
 const hue=n%2?0x0f82c7:0xd93a48,light=n%2?0x62cbda:0xffc05a;
 b.sphere(0,.56,0,4.3,1.58,8.72,hue);b.sphere(0,.76,0,4.37,.73,8.8,cream);b.sphere(0,1.11,0,4.1,.66,8.22,hue);
 b.box(0,1.29,-.24,3.51,.39,6.34,0xd5aa64);showBrick(b,0,2.23,-.18,2.83,1.73,2.82,cream,3,3,false);
 for(const k of [-1,0,1]){b.box(k*.78,2.6,1.25,.64,.61,.10,teal);b.box(k*.78-.10,2.68,1.31,.15,.28,.04,0xb6f8ee)}
 for(const k of [-1,1]){for(const z of [-.66,.37])b.box(k*1.45,2.58,z,.1,.60,.72,0x216782);for(const z of [-2.17,2.03])b.shape('ring',k*1.95,.91,z,.82,.24,.82,navy,az(Math.PI*.5))}
 showBrick(b,0,3.19,-.16,3.12,.31,3.17,hue,4,3);b.cyl(0,3.86,-1.07,.66,1.13,.66,navy);b.cyl(0,4.41,-1.07,.74,.18,.74,light);b.cyl(-1.19,3.05,1.12,.12,3.56,.12,cream);b.box(-.77,4.61,1.12,.79,.42,.085,light);
 b.block(0,1.55,-2.35,1.71,.50,1.21,light,2,1);
}
export function openSeaDetails(add:(v:Part[])=>void){
 // Light strokes are waterline ripples broken into detached pieces instead of identical graphic arrows.
 for(let i=0;i<135;i++){const x=116+(rand(3*i+811)-.5)*131,z=101+(rand(3*i+812)-.5)*109;
  if(lake(x,z)>.94||ground(x,z)>SEA-.27)continue;const b=new Builder(V(x,SEA+.019,z),ay(.15+rand(i+65)*.42));const a=rand(i+30);
  b.box(0,0,0,.58+a*1.4,.015,.075+a*.055,a>.58?0x8eede2:0x3dc7c3);if(a>.65)b.box(.76+a,0,-.16,.36,.015,.05,0x81d8cb);
  add(b.parts);
 }
 // Trestles and floating mooring fingers terminate at the actual shoreline; the inner slalom stays open.
 const quay=new Builder(V(173,SEA+0.12,98));for(let i=0;i<10;i++){const z=(i-4)*2.1;
  showBrick(quay,0,.40,z,3.2,.46,2.01,i%2?0xb57942:0xd59451,2,1,false);
  if(i%2===0)for(const k of [-1,1]){quay.cyl(k*1.39,-.55,z,.31,2.68,.31,navy);quay.cyl(k*1.39,.94,z,.38,.23,.38,cream)}}
 for(let i=0;i<3;i++){const x=-2.8-i*2.0;showBrick(quay,x,.40,-5,1.96,.41,2.02,0xe2a55e,1,1,false)}add(quay.parts);
}
/** Rolling back-country silhouettes, split into irregular ridges with lighter sunward slopes.
 * Unlike a ring of repeated cones the northern, western, southern and eastern horizons differ. */
export function ridgeGeometry(tri:(a:{x:number;y:number;z:number},b:{x:number;y:number;z:number},c:{x:number;y:number;z:number},color:number)=>void){
 const n=96;
 const ring=(i:number,k:number)=>{i=(i+n)%n;const t=i*Math.PI*2/n,tt=t+Math.sin(t*5+.79)*(.014*k),xrad=223+k*24,zrad=202+k*24,wet=Math.sin(t*2+.4),v=Math.sin(t*7+.35)*.36+Math.sin(t*13+1.6)*.23+Math.sin(t*23)*.16;
  const peak=15+(1+wet)*8+(v+.6)*17;const y=k===0?-1:k===1?4+v*4:k===2?peak*.65+(i%6===0?3:0):k===3?peak:peak*.49;
  return V(Math.cos(tt)*xrad+Math.sin(t*8)*4,y,Math.sin(tt)*zrad+Math.sin(t*6)*4)};
 for(let j=0;j<4;j++)for(let i=0;i<n;i++){const a=ring(i,j),b=ring(i+1,j),c=ring(i+1,j+1),d=ring(i,j+1),t=i*Math.PI*2/n;
  const low=t<Math.PI*.78?0x348c80:t<Math.PI*1.1?0x477f70:t<Math.PI*1.55?0x377d61:0xbc8765;
  const col=lerpColor(low,0x6d91a8,j*.205),f=.94+.066*Math.sin(i*.81+j*.5);
  // a->b->c is upward winding for clockwise parameter in x,z around the county
  tri(a,b,c,shade(col,f));tri(a,c,d,shade(col,f+.029*Math.sin(i*1.62)));}}
