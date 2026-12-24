/** Prism County uses metres, X east / Z north. All landmarks, challenge targets and the map
 * share these coordinates. Simulation and mesh sample the very same ground triangles. */
export interface Point { x:number; z:number }
export const p=(x:number,z:number):Point=>({x,z});
export const SIZE={x:216,z:192}, TILE=8, SEA=.6;
export const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
export const angle=(a:Point,b:Point)=>Math.atan2(b.x-a.x,b.z-a.z);
export const smooth=(a:number,b:number,v:number)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const normAngle=(h:number)=>Math.atan2(Math.sin(h),Math.cos(h));
export const DISTRICTS=[
 {id:'commons',name:'Sunspark Commons',short:'Commons',tag:'FESTIVAL GRID',color:'#ffd800',ink:0xffd800,world:'kitchen',center:p(-108,-92),race:'K1'},
 {id:'quarry',name:'Cinder Quarry',short:'Quarry',tag:'BRICK BREAKERS',color:'#ff6434',ink:0xff6434,world:'yard',center:p(104,-110),race:'Y1'},
 {id:'harbour',name:'Blueglass Harbour',short:'Harbour',tag:'HYDRO CLUB',color:'#19e2f6',ink:0x19e2f6,world:'bath',center:p(111,97),race:'B1'},
 {id:'heights',name:'Neon Heights',short:'Heights',tag:'SKYLINE CREW',color:'#fb46a9',ink:0xfb46a9,world:'attic',center:p(-111,104),race:'A1'}
] as const;
export type District=typeof DISTRICTS[number];
export const districtAt=(v:Point)=>DISTRICTS[v.x<0?(v.z<0?0:3):(v.z<0?1:2)];
export const lake=(x:number,z:number)=>Math.hypot((x-116)/67,(z-101)/57);
export function nodeHeight(x:number,z:number){
 const shore=smooth(.79,1.15,lake(x,z));const high=smooth(24,142,z)*(1-smooth(-160,-45,x));
 const h=2.8+1.35*Math.sin((x+56)/59)*Math.cos(z/48)+.58*Math.sin((z-x)/35)+high*7;
 return -2.7+(h+2.7)*shore;
}
export function ground(x:number,z:number){
 const X=Math.floor(x/TILE)*TILE,Z=Math.floor(z/TILE)*TILE,fx=(x-X)/TILE,fz=(z-Z)/TILE;
 const a=nodeHeight(X,Z),b=nodeHeight(X,Z+TILE),c=nodeHeight(X+TILE,Z+TILE),d=nodeHeight(X+TILE,Z);
 return fz>=fx?a+(b-a)*fz+(c-b)*fx:a+(d-a)*fx+(c-d)*fz;
}
export type Form='street'|'offroad'|'boat';
type Road={a:Point;b:Point;w:number;len:number;dir:Point};
export const ROADS:Road[]=[];
const path=(w:number, ...points:number[][])=>{for(let i=1;i<points.length;i++){const a=p(points[i-1][0],points[i-1][1]),b=p(points[i][0],points[i][1]),len=dist(a,b);ROADS.push({a,b,w,len,dir:p((b.x-a.x)/len,(b.z-a.z)/len)})}};
path(12,[-108,-148],[-108,-64],[-108,12],[-108,145],[-147,145],[-169,117],[-169,12],[-169,-105],[-142,-148],[-108,-148],[127,-148],[164,-104],[164,12],[164,140],[124,158],[-68,158],[-108,145]);
path(12,[-169,-104],[-108,-104],[65,-104],[164,-104]);
path(11,[-169,12],[-108,12],[0,12],[104,12],[164,12]);path(10,[-108,-64],[-42,-64],[0,-38],[0,12],[0,140],[-68,158]);
path(10,[-108,58],[-65,58],[-23,88],[0,110]);path(10,[0,46],[49,46],[84,37],[144,37],[164,48]);path(9,[65,-104],[86,-69],[135,-36],[164,-21]);
path(9,[0,140],[43,140],[75,151],[124,158]);path(9,[-169,83],[-108,83]);
export function roadAt(x:number,z:number){let k=-1,nearest=Infinity;for(let i=0;i<ROADS.length;i++){const r=ROADS[i];const dx=x-r.a.x,dz=z-r.a.z;const t=clamp(dx*r.dir.x+dz*r.dir.z,0,r.len);const d=Math.hypot(dx-r.dir.x*t,dz-r.dir.z*t);if(d<nearest){nearest=d;k=i}}return {road:ROADS[k],index:k,distance:nearest}}
export const deck=(x:number,z:number)=>Math.max(ground(x,z)+.18,SEA+1.3);
export const RAMP={x:-89,z:65,w:13,len:22,rise:4.75};
export const onRamp=(x:number,z:number)=>Math.abs(x-RAMP.x)<=RAMP.w/2&&z>=RAMP.z&&z<=RAMP.z+RAMP.len;
export function surface(x:number,z:number):{form:Form;y:number;onRamp:boolean}{
 const tr=roadAt(x,z),g=ground(x,z),r=onRamp(x,z);
 if(r)return {form:'street',y:deck(x,z)+(z-RAMP.z)/RAMP.len*RAMP.rise,onRamp:true};
 if(tr.distance<=tr.road.w*.5)return {form:'street',y:deck(x,z),onRamp:false};
 if(g<SEA)return {form:'boat',y:SEA+.09,onRamp:false};
 return {form:'offroad',y:g,onRamp:false};
}
export const SPAWN={...p(-108,-141),yaw:0};
export const ACTIVITIES=[
 {id:'dash',name:'Beacon Dash',kind:'gates',district:0,start:p(-108,-140),yaw:0,limit:38,targets:[p(-108,-117),p(-108,-90),p(-108,-65),p(-82,-64),p(-47,-64)],guide:'Thread the five numbered gates in order.',reward:150},
 {id:'smash',name:'Quarry Breakout',kind:'smash',district:1,start:p(65,-104),yaw:1.25,limit:50,targets:[p(79,-104),p(94,-93),p(111,-82),p(125,-68),p(139,-54)],guide:'Hit five banded cargo crates, in any order.',reward:175},
 {id:'slalom',name:'Harbour Sweep',kind:'slalom',district:2,start:p(76,76),yaw:.9,limit:48,targets:[p(85,86),p(101,94),p(94,108),p(112,116),p(127,126)],guide:'Sail between five pairs of buoys in order.',reward:175},
 {id:'jump',name:'Skyline Send',kind:'jump',district:3,start:p(-89,38),yaw:0,limit:30,targets:[p(-89,65),p(-89,87),p(-89,109)],guide:'Launch off the pink ramp and land a jump of 18 metres.',reward:200}
] as const;
export type Activity=typeof ACTIVITIES[number];export type ActivityId=Activity['id'];
export const PORTALS=[p(-138,-104),p(144,-104),p(43,46),p(-137,145)].map((v,i)=>({...v,district:i,track:DISTRICTS[i].race}));
export {PRISMS,PRISM_IDS,COLLECT_RADIUS} from './prisms';
// Real solid footprints. Trees and small trim are dressing; these named kit assemblies are not.
export const BUILDINGS=[
 [-133,-124,8,6,0],[-87,-123,9,6,1],[-129,-82,8,6,1],[-87,-82,8,6,1],[-133,-42,9,7,2],[-77,-43,8,7,5],
 [81,-122,9,7,0],[104,-124,9,7,4],[146,-126,8,8,6],[125,-92,8,6,1],[113,-44,7,6,1],
 [57,26,8,6,0],[97,19,8,5,1],[146,21,7,5,1],[182,102,7,7,5],[147,145,6,5,2],
 [-129,43,7,7,0],[-65,35,7,7,1],[-127,100,8,7,4],[-63,108,8,7,6],[-133,125,8,7,5],
 [-41,126,8,7,2],[-30,49,6,6,1],[-19,-122,8,7,6],
 [149,80,2.6,4.7,8],[70,114,2.6,4.7,8]
].map(([x,z,hw,hd,kind],i)=>({x,z,hw,hd,kind,i}));
export function rayTouches(a:Point,b:Point,target:Point,r:number){const dx=b.x-a.x,dz=b.z-a.z;const t=clamp(((target.x-a.x)*dx+(target.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(a.x+t*dx-target.x,a.z+t*dz-target.z)<=r}
