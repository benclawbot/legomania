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
    const groups=course.scenes[i]!.split('/').map(s=>s.trim().split(/\s+/).filter(Boolean)).filter(g=>g.length);
    if(i===0)pieces.push('ST');
    // Keep the entire grid straight and the final sector unambiguous, not
    // merely crossing identical coordinates on a different orientation.
    const head=i===0?7:1,tail=last?7:1;
    const tiles=groups.flat().reduce((n,p)=>n+span(p),0);
    const drift=groups.flat().reduce((n,p)=>n+lateral(p),0);
    if(last&&drift)throw Error(id+' final straight has lateral offset');
    const space=run-tiles-head-tail-(i===0?1:0)-(last?1:0);
    if(space<0)throw Error(id+' line '+i+' needs '+(-space)+' additional tiles');
    straights(head);
    // Equal runway BEFORE and AFTER groups. Groups bundle a deliberate trick
    // sequence (e.g. a bank exit, boost then six-tile gap) into one gesture.
    for(let j=0;j<=groups.length;j++){
      straights(Math.floor((j+1)*space/(groups.length+1))-Math.floor(j*space/(groups.length+1)));
      for(const p of groups[j]??[]){pieces.push(p);if(p==='RU')elevation++;if(p==='RD')elevation--;}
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
 * Each circuit starts on a long straight and uses its own non-crossing footprint. */
const venues:Course[]=[
 {id:'K1',name:'Syrup Speedway',world:'kitchen',scale:1.33,
  tag:'The opening parade: a wide grid, an amber syrup loop, a toaster straight and the blue grandstand fly-by.',
  corners:[[0,42],[25,42],[25,58],[75,58],[75,30],[92,30],[92,-24],[45,-24],[45,-41],[0,-41]],
  turns:'b7 b4 f3 b6 b4 b6 b7 b4 f4 b7',
  scenes:['CK / BOOST LOOP:2','BRK','CK','RU RU / BOOST WALL','J1','CK','RD RD / TOAST S7','CK / BOOST','BRK','CK / CORK:-1','BOOST / CK']},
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
export const campaign:TrackMeta[]=venues.map(compile);
