import type {TrackMeta,WorldId} from '../core/contracts';

/** Anchor points are in 16 m workshop tiles, not screenshots or disconnected
 * map diagrams. Each intersection of two construction lines is filleted at
 * its own radius. A helix displaces the straight sideways; that much length
 * is repaid on the next leg, never through a teleport or warped finish. */
type P=readonly [number,number];
interface Course {
  id:string;name:string;world:WorldId;tag:string;scale:number;rotation?:number;
  corners:readonly P[]; turns:string; scenes:readonly string[];
}
const origin:P=[0,0],dot=(a:P,b:P)=>a[0]*b[0]+a[1]*b[1];
const plus=(a:P,b:P,k:number):P=>[a[0]+b[0]*k,a[1]+b[1]*k];
const minus=(a:P,b:P):P=>[a[0]-b[0],a[1]-b[1]];
const direction=(a:P,b:P):P=>[Math.sign(b[0]-a[0]),Math.sign(b[1]-a[1])];
const right=(d:P):P=>[d[1],-d[0]];
const span=(p:string)=>p.startsWith('LOOP')?3:p.startsWith('CORK')||p==='WALL'?4:p==='CAN'?9:/^J[123]$/.test(p)?Number(p[1])+2:/^S\d+$/.test(p)?Number(p.slice(1)):1;
const lateral=(p:string)=>p.startsWith('LOOP')?Number(p.split(':')[1]??1):0;

/** A linked sweeper is built from ordinary workshop pieces rather than a
 * single opaque spline. Its asymmetrical radii give a fast entrance / late
 * apex or the reverse. Four banked quarters cancel the lateral offset and
 * turn angle. A mid straight lets the driver settle before changing sides. */
function sectorParts(token:string):string[]{
  const m=/^WEAVE:([LR]):([2-9]):([2-9]):([0-6]):([0-6])$/.exec(token);
  if(!m)return [token];
  const a=m[1]!,b=a==='L'?'R':'L',r1=m[2],r2=m[3],side=+m[4]!,crown=+m[5]!;
  return ['B'+a+':'+r1,side?'S'+side:'','B'+b+':'+r2,crown?'S'+crown:'','B'+b+':'+r2,side?'S'+side:'','B'+a+':'+r1].filter(Boolean);
}
const forwardSpan=(token:string)=>/^(?:B?[LR])(?::[2-9])?$/.test(token)?Number(token.split(':')[1]??2):span(token);
function cueGroup(group:string):{tokens:string[],forward:number,drift:number}{
 const tokens:string[]=[];let x=0,z=0,h=0;
 for(const raw of group.trim().split(/\s+/).filter(Boolean))for(const p of sectorParts(raw)){
   tokens.push(p);
   const dirs:readonly P[]=[[0,1],[1,0],[0,-1],[-1,0]],d=dirs[h]!,r=right(d);
   if(/^B?[LR](?::[2-9])?$/.test(p)){
     const sign=p.includes('R')?1:-1,n=forwardSpan(p);x+=n*(d[0]+sign*r[0]);z+=n*(d[1]+sign*r[1]);h=(h+sign+4)%4;
   }else{const n=span(p),l=lateral(p);x+=d[0]*n+r[0]*l;z+=d[1]*n+r[1]*l;}
 }
 if(h!==0)throw Error('Sector must return to the original heading: '+group);
 return{tokens,forward:z,drift:x};
}

function compile(course:Course):TrackMeta{
  const {id,name,world,tag,scale}=course,points=course.corners.map(([x,z])=>[Math.round(x*scale),Math.round(z*scale)] as P);
  const bends=course.turns.split(' '),pieces:string[]=[];
  if(bends.length!==points.length||course.scenes.length!==points.length+1)throw Error(id+' invalid score');
  if(course.rotation)pieces.push('@'+course.rotation);
  let here=origin,d:P=[0,1],elevation=0;
  const straights=(n:number)=>{if(n>0)pieces.push(n===1?'S':'S'+n);};
  for(let i=0;i<=points.length;i++){
    const last=i===points.length,corner=points[i]??origin,next=points[i+1]??origin;
    const nextD=last?d:direction(corner,next),r=last?0:Number(bends[i]!.slice(1));
    if(!last&&(dot(d,nextD)!==0||Math.abs(dot(nextD,nextD)-1)>1e-6))throw Error(id+' non-orthogonal bend '+i);
    if(dot(minus(corner,here),right(d))!==0)throw Error(id+' construction missed heading at '+i);
    const run=dot(minus(corner,here),d)-r;
    const groups=course.scenes[i]!.split('/').map(cueGroup).filter(g=>g.tokens.length);
    if(i===0)pieces.push('ST');
    // Keep the entire grid straight and the final sector unambiguous, not
    // merely crossing identical coordinates on a different orientation.
    const head=i===0?7:1,tail=last?7:1;
    const tiles=groups.reduce((n,g)=>n+g.forward,0);
    const drift=groups.reduce((n,g)=>n+g.drift,0);
    if(last&&drift)throw Error(id+' final straight has lateral offset');
    const space=run-tiles-head-tail-(i===0?1:0)-(last?1:0);
    if(space<0)throw Error(id+' line '+i+' needs '+(-space)+' additional tiles');
    straights(head);
    // Equal runway BEFORE and AFTER groups. Groups bundle a deliberate trick
    // sequence (e.g. a bank exit, boost then six-tile gap) into one gesture.
    for(let j=0;j<=groups.length;j++){
      straights(Math.floor((j+1)*space/(groups.length+1))-Math.floor(j*space/(groups.length+1)));
      for(const p of groups[j]?.tokens??[]){pieces.push(p);if(p==='RU')elevation++;if(p==='RD')elevation--;}
    }
    straights(tail);
    here=plus(plus(here,d,run),right(d),drift);
    if(last){pieces.push('FN');break;}
    const signed=dot(right(d),nextD),name=(bends[i]![0]==='b'?'B':'')+(signed>0?'R':'L');
    pieces.push(r===2?name:name+':'+r);
    here=plus(plus(here,d,r),nextD,r);d=nextD;
  }
  if(here[0]||here[1]||d[0]||d[1]!==1||elevation)throw Error(id+' failed authored closure');
  return{id,name,world,circuit:true,layout:pieces.join(' '),description:tag};
}

/** Authored festival venues; part size, checkpoint location, signed stunt
 * direction, inside/outside lines and easy/hard sectors are real geometry.
 * Each circuit starts on a long straight. Grade crossings use real elevated ribbon. */
const venues:Course[]=[
 {id:'K1',name:'Syrup Speedway',world:'kitchen',scale:1.30,
  tag:'The Syrup Eight: pass under the four-storey syrup viaduct, climb onto the same crossing, and dive around the toaster terrace.',
  corners:[[0,50],[50,50],[50,20],[-50,20],[-50,-45],[0,-45]],
  turns:'b7 b6 b5 b6 b7 b6',
  scenes:['CK / BOOST','BOOST LOOP:2 / RU RU RU RU / CK','CK','BOOST / CK / BRK','RD RD RD RD / WEAVE:R:4:3:1:2 / CK','TOAST S8 / CORK:-1 / CK','BOOST / CK']},
 {id:'K2',name:'Jam Jar Junction',world:'kitchen',scale:1.25,
  tag:'Cut around the conserve jars, climb the double-deck confectioner’s walk, and cross the checkerboard after a reverse roll.',
  corners:[[0,54],[49,54],[49,36],[30,36],[30,15],[78,15],[78,-48],[50,-48],[50,-21],[0,-21]],
  turns:'f4 b6 f3 f3 b3 b5 f5 b5 f3 b5',
  scenes:['CK / BOOST J2','JAM / BRK','CK','','BOOST CORK','RU RU / CK','HAMMER / CORK:-1','RD RD / BOOST','CK / JAM','BOOST WALL / CK','CK']},
 {id:'K3',name:'Toaster Rocket GP',world:'kitchen',scale:1.075,
  tag:'The toaster launch, elevated gantry and paired opposite-hand loops form the rocket around the festival kitchens.',
  corners:[[0,63],[34,63],[34,40],[66,40],[66,60],[96,60],[96,-38],[55,-38],[55,-14],[23,-14],[23,-39],[0,-39]],
  turns:'b6 f4 b4 b3 f4 b6 b7 f3 b4 f3 b5 f4',
  scenes:['CK / TOAST S8','BOOST LOOP:2','CK','RU RU / BRK','CK','BOOST WALL','HAMMER / BOOST J3 / CK','RD RD / BOOST LOOP:-2','CK','JAM / BOOST','CK','CORK:-1','CK / BOOST']},
 {id:'Y1',name:'Sandcastle Ribbon',world:'yard',scale:1.23,
  tag:'The sandcastle moat bends around the garden terraces, climbs the green bridge and launches off the long spring runway.',
  corners:[[0,40],[-34,40],[-34,68],[-91,68],[-91,26],[-70,26],[-70,-22],[-41,-22],[-41,-46],[0,-46]],
  turns:'b6 b4 f4 b6 b4 f4 b6 b3 f3 b6',
  scenes:['CK / BOOST','J1 / CK','RU RU','BOOST CORK:-1 / LOG','CK / BOOST','RD RD','SPRING S11 / CK','BRK','CK','BOOST WALL / CHOMP','BOOST / CK']},
 {id:'Y2',name:'Timberline Bowl',world:'yard',scale:1.29,
  tag:'Enter the sawmill bowl, thread the log yard, then clear an elevated double helix and the long fence wall.',
  corners:[[0,66],[67,66],[67,42],[87,42],[87,-24],[66,-24],[66,-40],[28,-40],[28,-17],[0,-17]],
  turns:'b8 b5 f4 b5 b6 f4 f3 b5 f3 b4',
  scenes:['CK / BOOST LOOP:2','LOG / RU RU / CK','WALL','CK','BOOST LOOP:-2 / BRK / LOG','CK','RD RD','BOOST J2 / CK','CHOMP','CORK','CK']},
 {id:'Y3',name:'Dinosaur Quarry',world:'yard',scale:1.24,
  tag:'A winding quarry climb, a cannon over the fossil pit and a right-handed roll past the dinosaur paddock.',
  corners:[[0,37],[-23,37],[-23,60],[-60,60],[-60,35],[-85,35],[-85,-40],[-30,-40],[-30,-25],[-13,-25],[-13,-48],[0,-48]],
  turns:'f3 b4 b4 f3 b5 b5 b6 b4 f2 b3 f3 b3',
  scenes:['CK / BOOST J1','RU RU','RU / CK','WALL / LOG','CK','CORK','CAN S4 / CHOMP / CK','RD RD / BOOST LOOP:-2','RD','CK','BRK','CK','BOOST / CK']},
 {id:'A1',name:'Moonfan Observatory',world:'attic',scale:1.3,rotation:90,
  tag:'A sweep past the telescope, double fan runway and a full midnight roll through the hanging planets.',
  corners:[[0,50],[63,50],[63,28],[42,28],[42,5],[79,5],[79,-43],[38,-43],[38,-22],[0,-22]],
  turns:'b7 b6 f3 b4 b4 f4 b7 b4 f4 b5',
  scenes:['CK / BOOST CORK','FAN / BOOST J2 / CK','RU RU','CK','BOOST WALL','FAN / CK','RD RD / BRK','BOOST CORK:-1 / CK','','FAN / CK','CK']},
 {id:'A2',name:'Cannonball Constellation',world:'attic',scale:1.21,rotation:90,
  tag:'Climb to the brass orrery, invert around two moons, and use the cannon to cross the dark attic void.',
  corners:[[0,64],[-39,64],[-39,41],[-85,41],[-85,-34],[-64,-34],[-64,-17],[-44,-17],[-44,-45],[0,-45]],
  turns:'b7 b5 f4 b6 b6 f3 b3 f3 b5 b6',
  scenes:['CK / BOOST LOOP:-2','FAN / CK','RU RU','BOOST J3 / CK','CAN S4 / BOOST LOOP:2','BRK','CK','RD RD','CORK:-1','CK / FAN','BOOST / CK']},
 {id:'A3',name:'Orbital Switchyard',world:'attic',scale:1.28,rotation:270,
  tag:'Triple-tier orbital transfer: the satellite wall, a barrel roll, the relay cannon and an inverted comet loop.',
  corners:[[0,54],[29,54],[29,72],[62,72],[62,46],[89,46],[89,10],[69,10],[69,-42],[35,-42],[35,-23],[0,-23]],
  turns:'b4 f3 b4 f4 b4 f4 b5 f3 b6 b5 f3 b4',
  scenes:['CK / BOOST WALL','RU RU','CK','BOOST CORK:-1','FAN','CK','CAN S3','CK','BOOST LOOP:2 / FAN','RD RD / BRK','CK','BOOST J2 / CORK','CK']},
 {id:'B1',name:'Bubble Boardwalk',world:'bath',scale:1.46,rotation:180,
  tag:'Surf the turquoise promenade, keep a steady line over the soap slalom and spiral back between the taps.',
  corners:[[0,46],[-54,46],[-54,30],[-75,30],[-75,-33],[-49,-33],[-49,-49],[-22,-49],[-22,-24],[0,-24]],
  turns:'b7 b4 f3 b4 b7 b3 f3 b4 f3 b5',
  scenes:['CK / BOOST J2','SOAP / BOOST CORK / CK','','RU RU','DUCK / CK / BOOST WALL','RD RD','CK','BRK','SOAP / CK','BOOST','CK']},
 {id:'B2',name:'Rubber Duck Regatta',world:'bath',scale:1.37,rotation:180,
  tag:'Race around two marinas, clear the yellow-duck narrows and cross the splash channel by cannon.',
  corners:[[0,57],[40,57],[40,37],[66,37],[66,21],[88,21],[88,-45],[48,-45],[48,-24],[0,-24]],
  turns:'f5 b5 b4 f4 b3 b5 b6 b4 f3 b5',
  scenes:['CK / BOOST LOOP:2','SOAP / CK','RU RU','BOOST WALL','CK','DUCK','CAN S3 / CK / CORK:-1','RD RD / DUCK','CK','BOOST J2 / CK','CK']},
 {id:'B3',name:'The Big Drain',world:'bath',scale:1.21,rotation:180,
  tag:'A two-loop whirlpool: high rim wallride, interlocking spillway turns, corkscrew and the final drain cannon.',
  corners:[[0,64],[-48,64],[-48,43],[-79,43],[-79,8],[-59,8],[-59,-12],[-84,-12],[-84,-46],[-42,-46],[-42,-26],[0,-26]],
  turns:'b6 f4 b4 f4 b5 f3 b4 b3 f4 b5 f3 b5',
  scenes:['CK / BOOST LOOP:2','SOAP / RU RU / CK','BOOST WALL','CK','BOOST J3 / BRK','DUCK','CK','CORK:-1','RD RD / BOOST','CAN S3 / CK','SOAP','BOOST LOOP:-2','CK']}
];
/** V7 changes the *driven* route, not just the course names or scenery:
 * each venue has its own bend sequence, height profile, and stunt rhythm.
 * Sectors are keyed by construction leg (0 is the grid); every compiled
 * block remains independently editable and shareable in the workshop. */
const changes:Record<string,{scale?:number,tag:string,legs:Record<number,string>}>={
 K2:{tag:'Cut the jar chicane, traverse the high preserve deck, and sweep left past the marmalade press before the violet helix.',legs:{4:'BOOST CORK',5:'RU RU RU / CK',6:'WEAVE:L:3:4:2:1 / BOOST LOOP:-2 / HAMMER',7:'RD RD RD / BOOST'}},
 K3:{scale:1.072,tag:'Two opposite ignition loops, the sunken mallet bowl and a sweeping exit from the long rocket runway.',legs:{5:'BOOST WALL',6:'RD RD / HAMMER / WEAVE:L:4:3:1:3 / BOOST J3 / CK',7:'BOOST LOOP:-2'}},
 Y1:{tag:'Take the outside bank around the turreted moat, invert over the dune loop, then launch past the spring garden.',legs:{2:'RU RU RU',3:'WEAVE:R:3:3:2:4 / BOOST LOOP:-2 / LOG',5:'RD RD RD / CORK:-1'}},
 Y2:{scale:1.33,tag:'Two opposed timber helices bookend a high sawmill catwalk. The asymmetric log-yard esses open late.',legs:{1:'WEAVE:L:3:5:1:0 / LOG / RU RU RU RU / CK',6:'RD RD',7:'BOOST J2 / CK / RD RD'}},
 Y3:{tag:'Descend from the fossil shelf through a wide outside quarry bowl; the cannon crosses the pit before the long rock spiral.',legs:{3:'RU RU / WALL / LOG',6:'CAN S4 / CHOMP / WEAVE:R:5:3:0:1 / CK',7:'RD RD RD RD / BOOST LOOP:-2'}},
 A1:{tag:'Roll inside the moonfan, climb past the telescope dome, and invert around the high-lit orbital transfer loop.',legs:{1:'WEAVE:L:4:3:2:2 / FAN / BOOST J2 / CK',2:'RU RU RU',6:'RD RD RD / BRK',7:'BOOST LOOP:-2 / CK'}},
 A2:{scale:1.24,tag:'Twin moons flank a brass cannon, with a right-hand orbital dogleg as the orrery rotates into view.',legs:{2:'RU RU RU',4:'CAN S4 / WEAVE:R:3:4:1:4 / BOOST LOOP:2',7:'RD RD RD'}},
 A3:{scale:1.30,tag:'A three-tier satellite yard descends through the comet loop, then zigzags along the relay gantry.',legs:{1:'RU RU RU RU',7:'CK / RD RD',8:'WEAVE:L:4:4:0:2 / BOOST LOOP:2 / FAN',9:'RD RD / BRK'}},
 B1:{tag:'A full blue-water inversion above the promenade, a shallow soap bend and a broad outside pier sweep.',legs:{1:'SOAP / BOOST LOOP:2 / CK',3:'RU RU RU',4:'DUCK / WEAVE:R:3:4:0:1 / CK / BOOST WALL',5:'RD RD RD',9:'BOOST CORK:-1'}},
 B2:{tag:'A raised duck marina drops into a real channel jump. A late-apex switch past the buoy arena opens the return.',legs:{2:'RU RU RU',6:'CAN S3 / WEAVE:L:3:5:1:1 / CK / CORK:-1',7:'RD RD RD / DUCK'}},
 B3:{scale:1.21,tag:'A counter-rotating whirlpool, a double-apex pump gallery and an exposed final drain-cannon sprint.',legs:{1:'WEAVE:R:4:3:2:0 / SOAP / RU RU RU / CK',7:'CORK:-1 / RD',8:'RD RD / BOOST'}}
};
export const campaign:TrackMeta[]=venues.map(v=>{const m=changes[v.id];return compile(m?{...v,scale:m.scale??v.scale,tag:m.tag,scenes:v.scenes.map((a,i)=>m.legs[i]??a)}:v);});
