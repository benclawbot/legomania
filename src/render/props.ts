import {Builder,V,I,ay,ax,az,mul,palette,rand,shade,turn,add,type Part,type Quat} from './geometry';
import type {WorldId,Vec3} from '../core/contracts';

export interface Label{p:Vec3;q:Quat;w:number;h:number;text:string;sub?:string;ink:number;paper:number}
export interface Actor {parts:Part[];p:Vec3;q:Quat;mode:string;phase:number;block?:number}
export interface Model {parts:Part[];labels:Label[];actors:Actor[]}
const milk=0xfff0d1,navy=0x1c3048,orange=0xff9346,tomato=0xe95e42,mint=0x47bfac,pink=0xff8eaf,yellow=0xffcf4f,black=0x1b2437;
function face(d:Builder,x:number,y:number,z:number,w:number){for(const dx of [-1,1]){d.sphere(x+dx*w*.23,y,z,w*.09,w*.13,w*.06,black);d.sphere(x+dx*w*.23+w*.01,y+w*.019,z+w*.024,w*.025,w*.023,w*.02,milk)}d.box(x,y-w*.14,z+w*.012,w*.19,w*.034,w*.025,black);for(const dx of [-1,1])d.box(x+dx*w*.105,y-w*.105,z+w*.014,w*.045,w*.08,w*.02,black,az(-dx*.35))}
function cereal(b:Builder,labels:Label[],n:number){const flavor=(n>>1)%3,co=[0xefba42,tomato,0x57b9a7][flavor],W=15,H=25,D=7;b.box(0,H/2,0,W,H,D,co);b.box(0,H*.83,0,W+.17,2.2,D+.18,milk);b.box(0,H*.18,0,W+.17,4.8,D+.18,navy);b.box(0,H+.23,0,W-.18,.45,D-.25,shade(co,1.15));b.box(-W*.47,H*.5,0,.22,H-.4,D+.25,shade(co,.72));
 labels.push({p:b.at(0,17,3.65),q:b.q,w:13.4*b.k,h:7.5*b.k,text:['POP!','OAT','LOOP'][flavor],sub:['MORNING CLUB','ROCKET RINGS','HONEY CIRCUIT'][flavor],ink:navy,paper:milk});
 for(let i=0;i<11;i++){const x=(rand(n*45+i)-.5)*11,y=6+rand(n+i*4)*6;b.shape('ring',x,y,3.69,1.6,1.6,.42,i%2?milk:yellow,ax(Math.PI/2),1)}
}
function mug(b:Builder,n:number){const co=[tomato,mint,yellow,pink][n%4];b.cyl(0,5,0,13,10,13,co);b.shape('ring',0,10,0,13.2,1,13.2,co);b.cyl(0,10.11,0,11.2,.19,11.2,0x683c36);b.shape('ring',7.6,6,0,6.4,2.1,7.4,co,ax(Math.PI/2));b.cyl(0,.21,0,15,.42,15,milk);for(let j=0;j<5;j++)b.sphere(Math.cos(j*1.4)*4,10.25,Math.sin(j*1.4)*4,1.6,.12,.8,0xedca91)}
function jar(b:Builder){b.cyl(0,4.6,0,10,8.8,10,0xbd3f57);b.cyl(0,9.5,0,10.4,1.5,10.4,milk);b.cyl(0,5.2,0,10.12,3.3,10.12,0xf0c5a1);for(let i=0;i<10;i++){let ang=i*Math.PI/5;b.box(Math.cos(ang)*4.7,10,Math.sin(ang)*4.7,1.5,.35,1.2,tomato,ay(-ang))}}
function refrigerator(b:Builder){b.box(0,15.1,0,18,30,13,mint);b.box(0,20,6.7,17.3,11.7,1.3,0x9ee3c2);b.box(0,7.2,6.7,17.3,13.2,1.4,0x8ed4b7);b.box(0,28,6.6,17.3,3,1.3,0x9ee3c2);b.box(-6,22,7.7,.75,4.5,.75,milk);b.box(-6,11.4,7.7,.75,3.7,.75,milk);for(let i=0;i<6;i++)b.box((rand(i)*2-1)*5,16+rand(i+44)*8,7.48,1.7,2.7,.22,[pink,milk,yellow][i%3],az((rand(i+21)-.5)*.5),1)}
function whisk(b:Builder){b.cyl(0,6.4,0,1.8,13,1.8,tomato);for(let a=0;a<5;a++)b.shape('ring',0,15.5,0,6.4,.6,11,0x9cbbb5,mul(ay(a*Math.PI/5),ax(Math.PI/2)));b.cyl(0,12.1,0,2,.7,2,navy)}
function tree(b:Builder){b.cyl(0,4,0,2,8,2,0x986447);b.block(0,7.6,0,7,3.7,7,0x307b68,3,3);b.block(.3,10.3,-.3,5.9,2.8,5.8,0x4eae75,2,2);b.block(0,12.5,0,3.6,2.4,3.7,0x78ce7d,2,2)}
function flower(b:Builder){b.cyl(0,4.7,0,.75,9,.8,0x459966);for(let i=0;i<7;i++){const t=i*Math.PI*2/7;b.sphere(Math.sin(t)*2.3,9+Math.cos(t)*2.3,0,2.9,3.2,1.35,[yellow,pink,tomato][i%3])}b.cyl(0,9,.5,2,1,2,orange,ax(Math.PI/2))}
function dino(b:Builder){const gr=0x5cba69,lt=0x9bdd78;b.block(0,7.7,0,7.3,6,10.8,gr,3,4);b.block(0,11,3.2,5,5,4.7,gr,2,2);b.block(0,13.1,6.5,6,4.2,7.4,lt,2,3);b.box(0,11.3,8,5.8,.6,4.9,milk);for(const d of [-1,1]){b.box(d*2.45,3.5,-1.9,2.5,6.5,3.5,gr);b.box(d*2.45,.8,-.9,2.8,1.45,5,lt);b.sphere(d*2.87,13.7,5.3,.75,1.18,1.2,milk);b.sphere(d*3.2,13.7,5.45,.33,.68,.65,black);b.box(d*3.8,8,3.5,1.2,2.15,2.9,lt)}for(let i=0;i<5;i++){b.block(0,7.1+i*.28,-6-i*1.8,5-i*.72,3.6-i*.52,3.2,gr,1,1);b.shape('cone',0,11-i*.54,-3-i*2.4,2,2.8,2,orange)}}
function swing(b:Builder){const co=0x3471a4;for(const x of [-8,8]){b.tubeBetween(V(x,0,-5),V(x,15,0),1.2,co);b.tubeBetween(V(x,0,5),V(x,15,0),1.2,co)}b.tubeBetween(V(-9,15,0),V(9,15,0),1.3,yellow);for(const x of [-3,3])b.cyl(x,10,0,.28,10.4,.28,milk);b.block(0,4.7,0,7,.85,3.2,tomato,4,2)}
function sand(b:Builder){b.block(0,1,0,17,1.3,15,0xdebd7d,6,5);for(let i=0;i<4;i++)b.box(i<2?(i?8.7:-8.7):0,1.5,i>=2?(i===2?-7.6:7.6):0,i<2?.95:18,2.3,i<2?16:.95,[mint,tomato,yellow,orange][i]);for(let i=0;i<5;i++){const x=(i%3-1)*4.2,z=(Math.floor(i/3)-.4)*6.5;b.cyl(x,3.7,z,3,4.4,3,0xe8c884);b.shape('cone',x,6.7,z,3.6,3,3.6,0xffda90);b.stud(x,8.2,z,.7,tomato)}}
function rocket(b:Builder){b.cyl(0,9,0,6.3,12,6.3,milk);b.shape('cone',0,17.2,0,6.3,5,6.3,tomato);b.cyl(0,6.1,0,6.5,2,6.5,tomato);b.cyl(0,11,3.1,3.1,.65,3.1,navy,ax(Math.PI/2));b.cyl(0,11,3.45,2.15,.2,2.15,0x6ed5ea,ax(Math.PI/2));for(let i=0;i<3;i++){const a=i*Math.PI*2/3;b.box(Math.sin(a)*3.4,3,Math.cos(a)*3.4,1.25,5,3,tomato,ay(a))}b.cyl(0,2.5,0,4.2,2,4.2,navy)}
function planet(b:Builder,n:number){const x=4+rand(n)*3;b.tubeBetween(V(0,0,0),V(0,24,0),.28,0xd5a16e);b.sphere(0,19,0,2*x,2*x,2*x,[yellow,0xee8882,0x9b8bd9,0x6dc9c4][n%4]);b.shape('ring',0,19,0,3.2*x,1.1,3.2*x,0xf4be90,az(-.29));b.sphere(x*.5,20,x*.72,x*.44,.5,x*.48,0xe4a96d)}
function cartons(b:Builder,n:number){for(let i=0;i<3;i++){const w=14-i*2;b.box(i*.7,4.5+i*7.4,0,w,8,w*.84,[0xb67e53,0xdca76a,0xb9916c][i],ay(i*.09));b.box(i*.7,8.55+i*7.4,0,1.5,.12,w*.84,0xe5c397,ay(i*.09));b.box(i*.7,5+i*7.4,w*.42+.12,4.2,2.3,.2,milk);b.box((i*.7)-3,5+i*7.4,w*.42+.18,.66,2.3,.17,navy)}}
function moon(b:Builder){b.cyl(0,.7,0,12,1.4,12,0xc89765);b.tubeBetween(V(0,0,0),V(-2,10,0),1.15,0xeeb966);b.tubeBetween(V(-2,10,0),V(2,19,0),1.05,0xeeb966);b.sphere(2,21,0,11,11,11,0xffe6a2);for(let i=0;i<6;i++){const t=i*.95;b.sphere(2+4.6*Math.sin(t),21+1.7*Math.cos(t),3.2*Math.cos(t),2.3,1.3,2,0xdec489)}}
export function duck(b:Builder){b.sphere(0,2.4,0,8.4,4.7,9.8,yellow);b.sphere(0,5.8,2.8,5.1,5.2,5.05,yellow);b.box(0,5.38,5.48,3.25,.76,2.35,orange);b.box(0,5.04,5.4,2.95,.49,2.16,tomato);for(const d of [-1,1]){b.sphere(d*1.95,6.3,4.2,.57,.65,.56,black);b.sphere(d*3.7,2.6,-.35,1.2,2.4,5.2,0xf2ac34)}b.shape('wedge',0,3.4,-4.2,2.8,2.4,2.4,yellow,ay(Math.PI))}
function tap(b:Builder){b.cyl(0,6,0,3,12,3,0xbadad3);b.tubeBetween(V(0,11,0),V(0,15,4),2.8,0xd8e4cc);b.tubeBetween(V(0,15,4),V(0,15,8),2.8,0xd8e4cc);b.cyl(0,13.7,8,2.8,2.6,2.8,0xc1d6c8);for(const d of [-1,1]){b.cyl(d*5,2.6,0,2.5,5.2,2.5,milk);b.box(d*5,5.5,0,5.5,1,1.3,d>0?tomato:0x448eca);b.box(d*5,5.5,0,1.3,1,5.5,d>0?tomato:0x448eca)}}
function boat(b:Builder){b.box(0,1.8,0,7.8,2.8,12.6,tomato);b.box(0,3.2,0,7.4,.8,12.2,milk);b.block(0,4.5,0,5,2.3,5.6,0x4494bd,2,2);b.cyl(0,8,0,.45,8,.45,navy);b.shape('wedge',2,8,0,3.7,5.8,.4,yellow);for(let i=0;i<3;i++)b.box((i-1)*1.45,4.6,2.9,.83,.85,.28,navy)}
function bottle(b:Builder,n:number){let co=[pink,0x50bbc1,0x84a1dc,0xf6b173][n%4];b.box(0,6,0,7,11.8,4.8,co);b.cyl(0,12.6,0,2,1.5,2,milk);b.box(.9,13.6,0,4,.8,1.7,navy);b.box(0,6.6,2.5,5.5,3.6,.15,milk);b.sphere(-.2,6.7,2.75,1.5,2.2,.25,co)}
export function model(world:WorldId,variant:number,p:Vec3,q:Quat,k:number):Model{
 const b=new Builder(p,q,k),w=palette[world], labels:Label[]=[], actors:Actor[]=[];const n=Math.abs(variant); let what='';
 if(world==='kitchen'){what=['cereal','mug','fridge','jar','whisk','mug','cereal','cat'][n%8];if(what==='cereal')cereal(b,labels,n);else if(what==='fridge')refrigerator(b);else if(what==='jar')jar(b);else if(what==='whisk')whisk(b);else if(what==='mug')mug(b,n);else{b.box(0,7,0,10,14,10,orange);b.sphere(0,15,0,12,5,10,orange);for(let i=0;i<3;i++)b.sphere((i-1)*3.3,13.6,4.6,3.4,3,3.4,pink)}}
 if(world==='yard'){what=['dino','tree','swing','sand','flower','hose','tree','flower'][n%8];if(what==='dino')dino(b);else if(what==='swing')swing(b);else if(what==='sand')sand(b);else if(what==='flower')flower(b);else if(what==='hose'){for(let i=0;i<5;i++)b.shape('ring',0,.8+i*.66,0,12-i*.4,1.4,12-i*.4,0x4aa785);b.tubeBetween(V(4,1,0),V(8,1,4),1.4,0x4aa785);b.tubeBetween(V(8,1,4),V(10,2,2),1.6,orange)}else tree(b)}
 if(world==='attic'){what=['rocket','planet','cartons','moon','planet','cartons'][n%6];if(what==='rocket')rocket(b);else if(what==='planet')planet(b,n);else if(what==='moon')moon(b);else cartons(b,n)}
 if(world==='bath'){what=['duck','tap','boat','bottle','foam','bottle','boat'][n%7];if(what==='duck')duck(b);else if(what==='tap')tap(b);else if(what==='boat')boat(b);else if(what==='bottle')bottle(b,n);else for(let i=0;i<12;i++)b.sphere(rand(i+n)*9-4,rand(i+n*13)*2+1,rand(i+56)*6-3,3.7,3,4.2,[milk,0xd3faf4,0xb2e9e8][i%3])}
 // Small independent animated silhouette, repeated within sight-distance only.
 const a=new Builder(V(),I,k);
 if(what==='mug'){for(let j=0;j<3;j++)a.sphere(j*.98,2+j*1.6,0,1.3-j*.12,1.3,1.2,0xffe7cc);actors.push({p:b.at(-1.4,10.3,0),q,parts:a.parts,mode:'steam',phase:n})}
 if(what==='flower'||what==='tree'){for(let j=0;j<2;j++)a.sphere(j?-.55:.55,0,0,1.12,.2,1.42,j?pink:yellow);a.sphere(0,0,0,.22,.38,1.16,navy);actors.push({p:b.at(3.5,8.4,3),q,parts:a.parts,mode:'butterfly',phase:n})}
 if(what==='rocket'){a.sphere(0,0,0,.82,.82,.89,0xff854c);actors.push({p:b.at(0,18.8,0),q,parts:a.parts,mode:'blink',phase:n})}
 if(what==='foam'||what==='tap'){for(let j=0;j<3;j++){a.sphere(j*1.15,j*1.3,0,1.45+j*.27,1.45+j*.27,1.45+j*.27,0xaeedec);a.sphere(j*1.15-.4,j*1.3+.3,.4,.3,.24,.2,milk)}actors.push({p:b.at(0,4,4),q,parts:a.parts,mode:'bubble',phase:n})}
 // Enormous rear scenery may animate as a single rigid body.
 if(['boat','dino','cat'].includes(what)){const local=b.parts.map(v=>({...v,p:turn({x:-q.x,y:-q.y,z:-q.z,w:q.w},{x:v.p.x-p.x,y:v.p.y-p.y,z:v.p.z-p.z}),q:mul({x:-q.x,y:-q.y,z:-q.z,w:q.w},v.q)}));actors.push({parts:local,p,q,mode:what,phase:n});return {parts:[],labels,actors}}
 void w;return{parts:b.parts,labels,actors}
}
export function spectator(b:Builder,x:number,y:number,z:number,c:number){b.box(x,y+.38,z,1.0,.75,.64,navy);b.box(x,y+1.38,z,1.35,1.35,.75,c);b.cyl(x,y+2.52,z,1.06,.95,1.06,0xffbf75);b.shape('stud',x,y+3.03,z,.65,.24,.65,c);b.sphere(x-.2,y+2.52,z+.5,.15,.16,.1,navy);b.sphere(x+.2,y+2.52,z+.5,.15,.16,.1,navy);b.box(x+.81,y+1.85,z,.4,1.12,.43,c,az(-.46));b.box(x-.82,y+1.6,z,.41,.93,.41,c,az(.31))}
export function carModel(body:number,paint:number):Part[]{
 const d=new Builder(),w=body%6,bodyCo=paint,accent=[0xffdb60,0xe8f3ea,0x55e2db,0xf4bbf1,0xffba72,0xd9e474][w],carbon=0x28354a,wheel=0x1e2834;
 // Tire scale is a physical design dimension, not the input scale of the track.
 const wide=[1.04,1.13,1.03,.98,1.06,1.11][w], high=[0,.09,.16,.03,.11,.07][w];
 d.box(0,.54,0,1.85,.35,3.86,carbon);d.box(0,.76,-.05,1.72,.33,3.75,bodyCo);
 for(const side of [-1,1]){
 d.block(side*.94,.78,-.2,.36,.46,2.0,bodyCo,1,4);
 for(const z of [-1.3,1.22]){
   d.cyl(side*wide,.46,z,.92,.46,.92,wheel,az(Math.PI/2),'wheel');d.cyl(side*(wide+.235),.46,z,.62,.03,.62,0x556273,az(Math.PI/2),'hub');
   d.cyl(side*(wide+.259),.46,z,.38,.04,.38,accent,az(Math.PI/2),'hub');d.cyl(side*(wide+.293),.46,z,.15,.025,.15,carbon,az(Math.PI/2));
   for(let j=0;j<5;j++){const a=j*2*Math.PI/5;d.box(side*(wide+.253),.46+Math.cos(a)*.22,z+Math.sin(a)*.22,.029,.14,.07,0xa9bbbe,ax(-a),2)}
   d.box(side*.87,.99,z,.48,.22,.9,bodyCo);
 }
 d.box(side*.84,.65,1.67,.36,.25,.45,accent);d.box(side*.76,.83,1.84,.56,.19,.095,0xffebac);
 d.box(side*.79,.78,-1.88,.56,.22,.12,0xef4a3e);d.box(side*.79,.79,-1.95,.32,.103,.032,0xffb075);
 d.box(side*.51,.6,-1.87,.33,.12,.16,0x9ea9a8);d.cyl(side*.54,.54,-1.99,.19,.24,.19,carbon,ax(Math.PI/2));
 d.box(side*.62,1.09,-1.38,.16,.66,.27,carbon,ax(-.16));
 d.box(side*.59,1.09,.31,.15,.41,.67,carbon);d.box(side*.67,.92,.64,.36,.2,.82,bodyCo)
 }
 d.box(0,.72,1.92,2.07,.16,.32,carbon);d.box(0,.98,1.29,1.57,.18,.98,bodyCo);
 d.shape('wedge',0,1.09,1.27,1.4,.28,1.12,bodyCo,ay(Math.PI));
 d.box(0,1.14,1.35,.24,.12,.91,accent);d.box(0,1.0,-1.13,1.58,.24,.96,bodyCo);
 for(let x=-1;x<=1;x++)for(let z=0;z<2;z++)d.stud(x*.42,1.19,-1.03-z*.36,.27,bodyCo);
 // Six silhouettes: split wing, big rally roof, buggy cage, hot rod stacks, endurance fins, bubble canopy.
 d.box(0,1.45+high,-1.48,w===3?1.23:2.15,.16,.45,w===2?accent:bodyCo);
 for(const s of [-1,1])d.box(s*(w===3?.57:.99),1.56+high,-1.47,.11,.34,.49,accent);
 d.box(0,1.01,-.15,1.15,.19,1.17,carbon);d.box(0,1.23,-.49,.75,.47,.25,carbon);
 d.box(0,1.29,.53,1.14,.15,.21,0x72c8d6,ax(-.24));
 if(w===1||w===2){for(const s of [-1,1]){d.tubeBetween(V(s*.55,1,-.67),V(s*.54,1.81,-.44),.12,carbon);d.tubeBetween(V(s*.54,1.81,-.44),V(s*.52,1.05,.5),.12,carbon)}d.box(0,1.83,-.4,1.3,.12,.4,accent)}
 if(w===3)for(const s of [-1,1])for(let j=0;j<3;j++)d.cyl(s*.66,1.28,1.43-j*.27,.16,.61,.16,0xc8c6b9,az(s*.16));
 if(w===4)for(const s of [-1,1])d.shape('wedge',s*.73,1.25,-.99,.19,.65,.9,accent);
 if(w===5){d.shape('ball',0,1.16,.45,1.21,.53,.64,0x79c5d1);d.box(0,1.5,-.83,.38,.59,.65,accent)}
 // Original driver: bean-shaped head, visor strap, overalls, cap, face and two articulated arms.
 d.box(0,1.26,-.16,.59,.56,.45,0xf1bd52,I,0,'driver');d.cyl(0,1.79,-.15,.56,.48,.56,0xffbb78,I,'head');
 d.shape('ball',0,2,-.17,.66,.35,.67,accent,I,0,'head');d.box(0,1.97,.08,.48,.085,.29,accent,I,0,'head');d.box(0,1.87,.105,.44,.112,.06,carbon,I,0,'head');
 for(const s of [-1,1]){d.sphere(s*.105,1.865,.146,.075,.057,.028,0xc4fbff,'head');d.box(s*.36,1.37,.045,.17,.44,.21,bodyCo,ax(.52),0,s>0?'armR':'armL');d.sphere(s*.36,1.32,.236,.17,.18,.17,0xffbb78,s>0?'armR':'armL')}
 d.box(0,1.69,.134,.13,.039,.027,carbon,I,0,'head');d.box(-.13,2.04,-.34,.2,.13,.41,0x6b422f,ax(-.24),0,'hair');
 return d.parts
}
