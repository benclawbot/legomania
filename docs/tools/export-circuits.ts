/** Rebuild with the repository's checked-in package lock and the same public game
 * simulation; see ../circuit-guide.md. stdout is the deterministic catalogue. */
import {campaign,parseTrack,sampleTrack} from '../../src/track';
import {createCar,stepCar,botInput} from '../../src/sim';
import {routeLandmarks} from '../../src/data/route-art';
import {routeHash} from '../../src/game/progress';
import type {TrackSample} from '../../src/core/contracts';
const n3=(n:number)=>+n.toFixed(3),n1=(n:number)=>+n.toFixed(1);
type P=[number,number];
function polyline(input:P[],tol=1.5):P[]{
 const keep=new Set<number>([0,input.length-1]),stack=[[0,input.length-1]];
 while(stack.length){
  const [a,b]=stack.pop()!,p=input[a]!,q=input[b]!,x=q[0]-p[0],z=q[1]-p[1],ll=x*x+z*z;
  let best=tol*tol,k=-1;
  for(let i=a+1;i<b;i++){const v=input[i]!,t=ll?Math.max(0,Math.min(1,((v[0]-p[0])*x+(v[1]-p[1])*z)/ll)):0;
    const dx=v[0]-p[0]-t*x,dz=v[1]-p[1]-t*z,d=dx*dx+dz*dz;if(d>best){best=d;k=i;}}
  if(k>=0){keep.add(k);stack.push([a,k],[k,b]);}
 }
 return [...keep].sort((a,b)=>a-b).map(i=>input[i]!);
}
const courses=[];
for(const m of campaign){
 const t=parseTrack(m);if(!t.closed||t.errors.length)throw Error(m.id+': '+t.errors);
 const c=createCar(t,3),types:Record<string,number>={};const perLapGates:number[]=[],timeLimit=450;
 while(!c.finished&&c.time<timeLimit){
   stepCar(t,c,botInput(t,c));
   for(const e of c.events){types[e.type]=(types[e.type]??0)+1;if(e.type==='checkpoint')perLapGates.push(e.time);}
 }
 if(!c.finished||types.crash||c.lapTimes?.length!==3)throw Error(m.id+': failed certification');
 const axes=(a:TrackSample)=>[a.pos.x,a.pos.y,a.pos.z].map(n3),p=(s:number)=>{const r=sampleTrack(t,s);return [n1(r.pos.x),n1(r.pos.z)] as P;};
 const groups=new Set(['CK','BOOST','J1','J2','J3','SPRING','TOAST','BRK','JAM','CAN','LOOP','CORK','WALL','FAN','DUCK','LOG','CHOMP','SOAP','HAMMER']);
 const plan=polyline(t.samples.map(q=>[q.pos.x,q.pos.z])).map(([x,z])=>[n1(x),n1(z)]);
 const trace=t.samples.reduce((b,q)=>[Math.min(b[0],q.pos.x),Math.max(b[1],q.pos.x),Math.min(b[2],q.pos.z),Math.max(b[3],q.pos.z)],[Infinity,-Infinity,Infinity,-Infinity]).map(n1);
 const landmarks=t.blocks.filter(b=>groups.has(b.code)).map(b=>{const s=(b.start+b.end)*.5;return{kind:b.code,metres:n1(s),xz:p(s)};});
 const scenicLandmarks=routeLandmarks(t).map(({s,...rest})=>({...rest,metres:n3(s),xz:p(s),height:n1(sampleTrack(t,s).pos.y)}));
 const heights=Array.from({length:161},(_,i)=>n1(sampleTrack(t,t.length*i/160).pos.y));
 const arrows=Array.from({length:6},(_,i)=>{const a=sampleTrack(t,t.length*(i+.6)/6);return{xz:[n1(a.pos.x),n1(a.pos.z)],dir:[n3(a.forward.x),n3(a.forward.z)]};});
 courses.push({id:m.id,name:m.name,routeHash:routeHash(m),pieceCount:t.blocks.length,scenicLandmarks,heights,arrows,world:m.world,description:m.description,lengthMetres:n3(t.length),courseWidthMetres:t.width,physicalSeamErrorMetres:Math.hypot(...axes(t.samples.at(-1)!)),checkpoints:t.checkpoints.map(n1),threeLapSeconds:n3(c.time),lapSeconds:c.lapTimes.map(n3),crashes:types.crash??0,jumps:types.jump??0,landings:types.landing??0,validCheckpointCrossings:perLapGates.length,stunts:t.blocks.filter(b=>['LOOP','CORK','WALL'].includes(b.code)).map(b=>({kind:b.code,start:n1(b.start),end:n1(b.end),middleRoadUpY:n3(sampleTrack(t,(b.start+b.end)*.5).up.y)})),planXZ:plan,boundsXZ:trace,landmarks});
}
console.log(JSON.stringify({edition:'Brick Festival Stunt Arena · V7 World Tour',units:'metres and seconds',pace:'Default deterministic author, no assists or restarts, 120 Hz. The first lap starts from rest. This is not a handset performance benchmark.',coordinates:'World X,Z in metres; each map is the actual track centreline projected to plan, simplified to 1.5 m. Different y heights can project onto each other. All physical seam frames coincide.',courses},null,1));
