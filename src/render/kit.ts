/** An original, physically assembled toy-brick race set. Faces and studs carry their own depth on both rendering paths. */
import type {WorldId} from '../core/contracts';
import {Builder,I,V,ax,ay,az,mul,shade} from './geometry';
import type {Label,Actor} from './props';
export const plastic={red:0xf52d26,blue:0x0754d2,yellow:0xffca05,white:0xfff6dc,coal:0x202c43,green:0x0ea23e,cyan:0x08b8bb,orange:0xff7804,pink:0xf52d85};
const {red,blue,yellow,white,coal,green,cyan,orange,pink}=plastic;
export const setInk:Record<WorldId,readonly number[]>={
 kitchen:[red,yellow,cyan,blue,white],yard:[green,yellow,red,blue,white],attic:[0x5432c2,0xffa912,cyan,0xdd368c,white],bath:[0x0075d8,yellow,0xff5b42,cyan,white]
};
/** Scale-independent stud grid. Exposed round caps get a darker contact collar and a soft lighter crown. */
export function showBrick(b:Builder,x:number,y:number,z:number,w:number,h:number,d:number,c:number,nx:number,nz:number,studs=true,tag='kit-brick'){
 b.box(x,y,z,w,h,d,c,I,0,tag);if(!studs)return;
 const pitch=Math.min(w/nx,d/nz),r=pitch*.62,sh=pitch*.205;
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const xx=x+((i+.5)/nx-.5)*w,zz=z+((j+.5)/nz-.5)*d;
  b.shape('stud',xx,y+h/2+sh*.48,zz,r,sh,r,c,I,pitch>1.65?0:1,'kit-stud');
 }
}
/** Build a genuine overlapping brick bond. Front and side joints are geometric gaps, not printed lines. */
function bond(b:Builder,y:number,tier:number,w:number,h:number,d:number,p:number[],n:number){
 const rows=tier%2?[.20,.39,.41]:[.41,.39,.20];let left=-w/2;
 for(let k=0;k<rows.length;k++){const span=w*rows[k];showBrick(b,left+span*.5,y,0,span-.10,h-.075,d-.04,p[((n+k*2)%p.length+p.length)%p.length],2,2,false);left+=span;}
}
function pane(b:Builder,x:number,y:number,z:number,w:number,h:number,c:number){
 b.box(x,y,z,w+.23,h+.23,.34,white);
 b.box(x,y,z+.20,w,h,.27,0x123954);
 b.box(x,y+h*.06,z+.345,w-.16,h*.70,.045,c);
 b.box(x-w*.20,y+h*.10,z+.376,w*.11,h*.46,.035,0xc9fcfb,az(-.34));
 b.box(x,y-h*.52,z+.30,w+.56,.22,.83,white);
}
function sign(b:Builder,l:Label[],x:number,y:number,z:number,w:number,h:number,t:string,paper:number,ink:number){
 b.box(x,y,z,w+.48,h+.42,.46,coal);l.push({p:b.at(x,y,z+.244),q:b.q,w:w*b.k,h:h*b.k,text:t,paper,ink});
}
function pennant(b:Builder,x:number,y:number,z:number,c:number){
 b.cyl(x,y+1.8,z,.22,3.65,.22,coal);b.sphere(x,y+3.7,z,.40,.40,.40,yellow);
 b.box(x+1.1,y+3.12,z,2.15,.97,.13,c);b.box(x+1.79,y+2.65,z,1.1,.33,.12,c);
}
export function pitKit(w:WorldId,b:Builder,variant:number):Label[]{
 const labels:Label[]=[],p=setInk[w],f=4.15;
 // A 6x4 base and setback 2-stud courses ensure a visible, unmistakable construction grid.
 showBrick(b,0,.43,0,17,.86,10.9,p[3],6,4,false);
 showBrick(b,0,1.00,0,15.9,.44,10.1,p[0],6,4,false);
 for(let side of [-1,1])showBrick(b,side*6.56,1.44,.1,2.35,.55,6.35,p[1],1,3,true);
 const wall=w==='kitchen'?[0xfef1ce,0xffe6a6,0xfff7d2]:w==='yard'?[0xffbd28,0xffd54c,0xf3ab26]:w==='attic'?[0x5855ad,0x463398,0x7372c6]:[0xd2fffa,0x97edeb,0xddfff5];
 for(let j=0;j<4;j++)bond(b,1.85+j*1.47,j,11.2,1.48,7.18,wall,variant+j);
 showBrick(b,0,7.59,-.10,12.05,.80,7.95,p[3],5,3,false);
 // The top grid, awning fingers and contrasting seams show even at chase-camera height.
 showBrick(b,0,8.14,-.12,12.36,.42,8.18,p[0],5,3,true);
 const awning=w==='kitchen'?red:w==='yard'?blue:w==='attic'?0x7156ef:cyan;
 for(let i=0;i<6;i++){const x=(i-2.5)*1.86,co=i%2?white:awning;b.box(x,6.35,4.13,1.82,.38,2.78,co,ax(.13));b.box(x,5.98,5.46,1.79,.58,.35,co);if(i%2===0)b.box(x,6.02,4.38,1.15,.13,.74,0xffe7b6,I,0,'lamp');}
 for(const x of [-2.76,.11])pane(b,x,4.27,3.65,2.55,2.43,w==='attic'?0x3db1e5:0x3ec9dd);
 b.box(3.25,3.27,3.66,2.34,4.34,.44,p[3]);b.box(3.25,3.93,3.90,1.39,1.45,.1,0x58d8e4);b.sphere(3.98,3.05,3.96,.20,.21,.17,yellow);
 b.box(-1.56,2.83,4.10,6.76,.43,1.19,p[0]);
 const label=w==='kitchen'?'PIT DINER':w==='yard'?'TYRE WORKS':w==='attic'?'MOON LAB':'POOL CLUB';
 sign(b,labels,0,7.33,f,7.75,1.35,label,w==='attic'?0x251d75:coal,white);
 // Unique skyline icons make the worlds identifiable before the lettering is readable.
 if(w==='kitchen'){ // A brick-built sunny-side-up egg above the diner.
  b.box(0,9.53,0,.76,2.55,.65,coal);b.cyl(0,12,0,5.35,.72,5.35,red,ax(Math.PI/2));b.cyl(0,12,.43,4.73,.28,4.73,white,ax(Math.PI/2));
  b.shape('stud',.15,12,.69,2.5,.44,2.5,yellow,ax(Math.PI/2));
 }else if(w==='yard'){ // Tyre with a real open centre, held on a studded fork.
  showBrick(b,0,9.11,0,4.04,1.70,2.32,red,2,1);
  b.shape('ring',0,12,0,5.10,1.27,5.10,coal,ax(Math.PI/2));
  b.shape('ring',0,12,.37,3.47,.58,3.47,0x7da8b3,ax(Math.PI/2));pennant(b,4.24,8.52,-1.5,red);
 }else if(w==='attic'){ // Tracking dish with a receiver; no downloaded meshes.
  b.cyl(0,9.19,0,2.4,1.88,2.4,white);b.shape('ring',0,10.76,.2,6.65,1.72,6.65,cyan,ax(.48));
  b.shape('cone',0,10.85,.33,5.08,1.75,5.08,0xc9e7ff,ax(.48));b.tubeBetween(V(0,10,.3),V(0,13.29,1.49),.24,coal);b.sphere(0,13.34,1.5,.75,.75,.75,pink);
 }else{ // Buoy with bright white binding bars.
  b.box(0,9.20,0,.69,2.20,.72,coal);b.shape('ring',0,11.66,.22,5.55,1.33,5.55,red,ax(Math.PI/2));
  for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;b.box(2.22*Math.cos(a),11.66+2.22*Math.sin(a),.35,1.23,.78,1.14,white,az(a));}
  pennant(b,-4.2,8.47,-1.6,p[1]);
 }return labels;
}
/** Short brick stacks, six or eight visible studs, alternating joints, waffle-foot contact shadows. */
export function flagBlock(b:Builder,w:WorldId,n:number){
 const c=setInk[w],a=c[n%3],large=n%2===0;
 showBrick(b,0,.38,0,7.3,.76,4.12,c[3],3,2,false);
 const k=large?3:2;
 for(let j=0;j<k;j++){let h=j===0?.8:1.32;const y=j===0?1.16:1.57+(j-.5)*1.32;
  showBrick(b,j%2?1.2:-.6,y,0,j%2?4.25:5.61,h,3.45,j===k-1?a:c[(n+j+1)%4],j%2?2:3,2,j===k-1);
 }
 if(n%3===0)pennant(b,1.1,4.15,-.3,c[1]);
}
export function decorateRunway(b:Builder,w:WorldId){
 const col=setInk[w];
 // Two rows of interlocking 2x1 blocks, with exposed top studs instead of flat roadside bars.
 showBrick(b,0,.30,0,2.34,.60,7.4,col[3],1,3,false,'kerb-foot');
 for(let i=0;i<2;i++)showBrick(b,0,.88,(i-.5)*3.62,1.93,.66,3.54,i?col[0]:white,1,2,true,'kerb-cap');
}

/** Readable original street silhouettes: stepped masonry, projecting cornices, street-facing windows and asymmetric roofs. */
export function shopKit(b:Builder,w:WorldId,n:number):Label[]{
 const p=setInk[w],k=n%4,labels:Label[]=[],face=[[0xffe9cd,0xffd5a1],[0x51b8de,0x2597cb],[0xf46d61,0xe44847],[0xd6cbf0,0xb0a5d3]][(n+(['kitchen','yard','attic','bath'].indexOf(w)))%4],bw=10.8,bd=7.0,top=9+(k%3)*1.65,stem=top/3;
 b.box(0,.22,0,12.1,.44,8.35,shade(p[3],.63));b.box(0,.63,0,11.85,.51,8.15,white);
 for(let j=0;j<3;j++){
  const frac=j%2?.60:.38,L=bw*frac,R=bw-L,y=1.06+(j+.5)*stem;
  b.box(-bw/2+L/2,y,0,L-.08,stem-.075,bd,face[(j+1)%2]);b.box(bw/2-R/2,y,0,R-.08,stem-.075,bd,face[j%2]);
 }
 const cap=top+1.12;
 for(const col of [-1,1]){b.box(col*4.93,cap*.52,3.65,.72,cap-.55,.54,white);b.box(col*4.93,cap*.66,3.75,.94,.28,.69,p[3]);}
 const frame=[0x0963b5,0x128b78,0x733d84,0x344b83][k],wcol=w==='attic'?0x44c8ef:0x56d3e9;
 for(let fl=0;fl<2;fl++)for(let wi=0;wi<3;wi++){
  const x=(wi-1)*2.8,y=cap*(fl?.77:.46),h=fl?1.75:2.07;
  b.box(x,y,3.63,2.32,h+.27,.28,frame);b.box(x,y,3.815,1.93,h-.04,.19,wcol);
  b.box(x-.37,y+.04,3.93,.10,h-.12,.03,0xe1fff3);b.box(x,y-h*.54,3.79,2.55,.23,.59,white);
 }
 // Side eaves also have real apertures/frames when approached from the back of a bend.
 for(const side of [-1,1])for(const z of [-1.7,1.4]){
  b.box(side*5.42,cap*.72,z,.28,1.83,1.8,frame);b.box(side*5.60,cap*.72,z,.10,1.53,1.46,wcol);
 }
 b.box(0,2.09,3.66,1.66,2.49,.37,frame);b.box(0,2.30,3.88,1.15,1.49,.12,0x75dce8);
 const cn=p[(n+1)%4];b.box(0,cap,0,11.78,.67,8.05,white);b.box(0,cap+.47,0,11.91,.31,8.15,cn);
 for(let i=0;i<4;i++)b.box((i-1.5)*2.60,3.31,4.15,2.53,.39,1.5,i%2?white:cn,ax(.15));
 const words={kitchen:['PANTRY','ZEST','RIVET','PIT CREW'],yard:['GEAR CO.','SPRING','TYRES','RIVET'],attic:['ORBIT','BYTE','LUNAR','COMMS'],bath:['AQUA','PIER','BUOY','POOL']}[w];
 sign(b,labels,0,cap-.53,3.95,6.18,.94,words[k],frame,white);
 if(k===0||k===3){
  const roof=k===0?red:blue;
  for(let s=0;s<3;s++)b.box(0,cap+.97+s*.74,-.1,10.88-s*2,1.09,6.9-s*1.6,roof);
  for(let i=0;i<3;i++)b.stud((i-1)*2.4,cap+3.19,-.1,1.37,roof,0);
  b.box(3.3,cap+2.40,-1.46,1.20,3.15,1.46,frame);
 }else{
  showBrick(b,-.76,cap+1.33,-.25,6.65,1.49,4.17,cn,3,2,true);
  if(k===1){b.box(-1.5,cap+3.1,-.4,2.3,1.95,2.1,white);b.shape('cone',-1.5,cap+4.7,-.4,2.9,1.6,2.9,p[0]);}
  else pennant(b,2.05,cap+1.2,-1.1,p[1]);
 }
 return labels;
}
export function grandstandKit(b:Builder,w:WorldId,n:number,actors?:Actor[]){
 const p=setInk[w];for(let row=0;row<3;row++){
  const z=2.7-row*2.10,h=1.7+row*1.45;b.box(0,h*.5,z,13.0,h,2.15,p[3]);b.box(0,h+.12,z,13.35,.25,2.18,p[row%2]);
  for(let i=0;i<5;i++){
   const x=(i-2)*2.18+((row%2)*.34-.17),c=[red,blue,green,yellow,pink,cyan][(row*7+i*3+n+((i+row)%3))%6],y=h+.26;
   b.box(x-.22,y+.31,z,.42,.62,.62,coal);b.box(x+.22,y+.31,z,.42,.62,.62,coal);
   b.box(x,y+1.12,z,1.08,.96,.72,c);b.box(x,y+1.06,z+.373,.50,.36,.033,shade(c,1.34));
   const skin=(i+row+n)%7===0?0xf2b477:yellow;
   b.cyl(x,y+2.02,z,.80,.73,.80,skin);b.stud(x,y+2.45,z,.48,skin,0);
   for(const s of [-1,1]){b.sphere(x+s*.155,y+2.095,z+.397,.103,.129,.071,coal);b.sphere(x+s*.64,y+1.25,z,.26,.28,.27,skin);}
   b.box(x,y+1.90,z+.405,.24,.045,.025,coal);for(const s of [-1,1])b.box(x+s*.12,y+1.936,z+.407,.038,.08,.020,coal,az(-s*.4));
   b.box(x-.60,y+1.48,z,.30,.66,.34,c,az(.35));
   if(actors){const wave=new Builder(V(),I,b.k);
    wave.box(.02,.36,0,.31,.68,.33,c,az(-.05));wave.sphere(.04,.77,.012,.32,.30,.31,skin);
    actors.push({parts:wave.parts,p:b.at(x+.54,y+1.55,z),q:b.q,mode:'cheer',phase:(row*7+i*3+n)*.73});
   }else b.box(x+.58,y+1.77,z,.32,1.04,.35,c,az(-.43));
  }
 }
 for(const x of [-6.25,0,6.25])b.cyl(x,5.1,-1.9,.42,10.2,.42,p[3]);
 for(let j=0;j<7;j++)showBrick(b,(j-3)*2.05,10.2,-.85,2.02,.47,5.7,j%3===0?yellow:p[0],1,3,j%2===0);
 b.box(0,9.88,2.04,14.45,.38,.21,white);
 for(const x of [-4.4,0,4.4]){b.box(x,9.81,.27,1.58,.25,.72,coal);b.box(x,9.64,.27,1.32,.12,.57,0xffe5ab,I,0,'lamp');}
 for(let i=0;i<6;i++){const x=(i-2.5)*2.12;b.box(x,.65,3.91,2.0,1.22,.43,i%2?yellow:p[0]);b.box(x,1.26,4.13,2.06,.20,.21,white);}
 for(const side of [-1,1])pennant(b,side*5.4,10.5,-.65,p[side>0?0:1]);
}
export function festivalPlanter(b:Builder,w:WorldId,n:number){
 const c=setInk[w],stem=w==='attic'?0x19a978:0x16b342,base=w==='yard'?0x35bf46:0x08c5bc;
 showBrick(b,0,.20,0,3.7,.40,3.6,base,4,4,true,'flower-platform');
 const smallStart=b.parts.length;for(let i=0;i<4;i++){
  const x=(i%2-.5)*1.51,z=(Math.floor(i/2)-.5)*1.48,h=.56+(i+n)%3*.18,petal=[0xffeeed,yellow,pink,orange,white][(n+i)%5];
  b.cyl(x,.40+h*.50,z,.24,h,.24,stem);b.box(x-.20,.40+h*.41,z,.53,.18,.25,stem,az(.40));
  b.box(x,.47+h,z,.75,.22,.31,petal);b.box(x,.47+h,z,.31,.22,.75,petal);b.stud(x,.60+h,z,.34,yellow,0);
 }
 b.box(1.66,.62,1.60,.20,.83,.20,c[3]);b.box(1.66,1.05,1.60,.58,.30,.20,c[(n+1)%3]);
 for(let i=smallStart;i<b.parts.length;i++)b.parts[i].detail=1;
}
export function streetTree(b:Builder,w:WorldId,n:number){
 const leaf=w==='bath'?[0x009f71,0x28c65b]:w==='attic'?[0x173884,0x006875]:[0x147d3b,0x32b94f];
 showBrick(b,0,.34,0,3.5,.68,3.5,0xdbaa55,2,2,false);b.box(0,2.14,0,1.15,3.04,1.15,0x95512b);
 const offset=n%2?.48:-.48;for(let i=0;i<3;i++){const wid=5.29-i*1.34;showBrick(b,i%2?offset:0,4.10+i*1.38,0,wid,1.53,wid,leaf[i===2?1:i%2],2,2,i===2);}
}
export function blimpKit(b:Builder,w:WorldId):Label[]{
 const p=setInk[w],labels:Label[]=[];
 b.sphere(0,0,0,27.2,7.85,8.15,white);b.sphere(-.35,-.45,0,26.75,5.65,8.33,p[1]);b.sphere(-.5,.13,0,25.55,4.05,8.50,p[0]);
 // Small offset enamel plates sit on either side of the airship; no advertising or third-party likeness.
 for(const side of [-1,1]){b.box(-.65,.22,4.08*side,12.4,2.33,.54,coal);labels.push({p:b.at(-.65,.22,4.36*side),q:side>0?b.q:mul(b.q,ay(Math.PI)),w:11.7*b.k,h:1.93*b.k,text:'BRICK LEAGUE',paper:coal,ink:white});}
 b.box(-9.67,3.29,0,4.30,4.4,.62,p[3],az(-.3));b.box(-9.83,-1.32,0,5.31,.53,10.54,p[3]);b.box(-8.61,-1.31,0,1.16,.57,10.63,white);
 b.box(.1,-4.72,0,6.86,1.74,3.14,p[3]);for(let j=0;j<3;j++)b.box(-2.14+j*1.66,-4.62,1.61,1.11,.67,.07,0x9edff9);
 return labels;
}

/** Real molded miniature pink/green tree; a staggered crown and studs read at chase-camera height. */
export function festivalTree(b:Builder,w:WorldId,n:number){
 const c=w==='yard'&&n%3===0?0x25af49:w==='attic'?0xa837e6:0xf52eaa,hi=w==='yard'&&n%3===0?0x72d451:w==='attic'?0xd25ff2:0xff62bd;
 showBrick(b,0,.32,0,3.5,.64,3.5,0x24b54c,2,2,false);b.box(0,2.45,0,1.12,4.1,1.0,0x94502f);
 for(let y=0;y<3;y++){const width=4.6-y*.90;for(let i=0;i<4;i++){const x=(i%2-.5)*width*.48,z=(Math.floor(i/2)-.5)*width*.48;showBrick(b,x,4.33+y*.89,z,width*.49,.87,width*.49,(i+y)%3?c:hi,2,2,y===2);}}
}
export function championTrophy(b:Builder,w:WorldId){
 const p=setInk[w],gold=0xffbb06,light=0xffda48;showBrick(b,0,.42,0,8.2,.84,6.8,p[3],4,4);showBrick(b,0,1.08,0,7.5,.5,6.1,p[0],4,3);showBrick(b,0,1.8,0,5.7,.94,4.9,p[1],3,3,false);
 b.cyl(0,2.55,0,3.7,.57,3.7,light,I,'gold');b.cyl(0,3.5,0,1.65,1.75,1.65,gold,I,'gold');b.cyl(0,4.48,0,2.65,.50,2.65,gold,I,'gold');
 // Layered cup: rings have actual aperture; the stepped gold skirt reads as molded pieces.
 b.cyl(0,5.11,0,3.15,.91,3.15,gold,I,'gold');b.cyl(0,6.21,0,4.05,1.42,4.05,gold,I,'gold');b.cyl(0,7.75,0,5.00,1.88,5.00,gold,I,'gold');
 b.shape('ring',0,8.73,0,5.45,.66,5.45,light,I,0,'gold');b.cyl(0,8.58,0,4.18,.08,4.18,0x9f6208,I,'gold');
 for(const side of [-1,1]){b.shape('ring',side*3.08,7.45,0,3.55,1.03,4.55,gold,ax(Math.PI/2),0,'gold');b.box(side*2.3,6.0,0,1.11,.73,1.57,gold,I,0,'gold');}
}
export function festivalTower(b:Builder,w:WorldId,n:number){
 const p=setInk[w],co=p[n%4];showBrick(b,0,.45,0,6.2,.90,5.5,co,3,3,false);
 for(let j=0;j<5;j++){const y=1.67+j*1.64,bk=j%3?white:co;showBrick(b,0,y,0,4.7,1.56,4.65,bk,3,3,false);for(const s of [-1,1])pane(b,s*1.25,y,2.34,1.22,1.1,0x55d7e9);}
 showBrick(b,0,9.6,0,5.42,.66,5.4,p[1],3,3,false);showBrick(b,0,10.08,0,5.39,.34,5.35,co,4,4);
 pennant(b,-1.45,10.2,-.7,p[0]);pennant(b,1.25,10.2,-.7,p[1]);
}
export function festivalDinosaur(b:Builder){
 const aqua=0x02b8b9,dark=0x008f91,mag=0xe82f96;
 showBrick(b,0,.48,0,11.3,.95,10.1,blue,5,4);showBrick(b,0,1.21,0,10.6,.49,9.5,yellow,4,4,false);
 for(const side of [-1,1]){showBrick(b,side*2.45,3.05,-.85,2.7,3.61,3.6,dark,2,2,false);showBrick(b,side*2.45,1.82, .15,3.2,1.05,4.1,aqua,2,3);}
 showBrick(b,0,6.37,0,8.3,3.7,7.5,aqua,4,4);showBrick(b,0,9.1,.45,6.8,2.47,5.7,aqua,3,3);showBrick(b,.15,11.4,1.6,5.45,4.2,5.2,dark,3,2,false);
 showBrick(b,0,15.3,3.6,7.0,3.32,6.2,aqua,4,3);showBrick(b,0,14.9,7.1,6.4,2.15,3.3,aqua,4,2);showBrick(b,0,11.98,6.4,6.2,1.12,4.65,0xffedba,4,2);
 for(let i=0;i<5;i++)for(const s of [-1,1]){b.box((i-2)*1.12,13.31+s*.58,8.05,.68,.69,.48,white,I,0);}
 for(const s of [-1,1]){b.sphere(s*3.16,15.9,4.62,1.72,1.95,.8,white);b.sphere(s*3.34,15.85,4.84,.89,1.13,.42,coal);b.sphere(s*3.41,16.11,4.98,.31,.35,.17,white);b.cyl(s*3.31,14.0,2.55,1.8,.36,1.8,orange,az(Math.PI/2));}
 for(let j=0;j<4;j++){b.block(0,7.1-j*.34,-5.8-j*1.55,5.5-j*.7,3.2-j*.47,2.93,aqua,2,1);b.shape('cone',0,10.5-j*.38,-4.1-j*1.65,1.95,2.6,1.95,mag);}
 for(let j=0;j<3;j++)b.shape('cone',(j-1)*1.9,17.8,1.9,2.5,3.1,2.18,mag,az((j-1)*.21));
 for(const s of [-1,1]){b.box(s*4.16,8.3,2.05,1.55,2.4,2.3,dark);b.box(s*4.6,7.8,3.4,1.2,1.06,1.8,aqua);b.box(s*4.68,7.5,4.3,.58,.74,.76,white);}
}
export function festivalRobot(b:Builder,w:WorldId){
 const p=setInk[w];showBrick(b,0,.5,0,10.2,1,6.3,p[3],5,3);showBrick(b,0,1.12,0,9.6,.28,5.8,yellow,4,3,false);
 for(const s of [-1,1]){showBrick(b,s*2.26,1.9,.48,3.82,1.2,4.8,yellow,2,3);showBrick(b,s*2.26,3.4,0,2.78,1.85,3.4,p[0],2,2);}
 showBrick(b,0,6.95,0,7.25,4.85,4.0,cyan,4,3);b.box(0,7.1,2.18,5.69,2.49,.42,magenta(w));
 b.box(0,7.36,2.43,5.2,1.65,.28,coal);for(let j=0;j<4;j++)b.sphere((j-1.5)*1.1,7.4,2.63,.7,.7,.25,[red,yellow,cyan,white][j]);
 b.cyl(0,9.6,0,3.6,.73,3.6,yellow);b.cyl(0,12.0,0,5.74,4.25,5.74,yellow);b.cyl(0,14.42,0,3.6,.66,3.6,yellow);
 b.box(0,12.26,2.74,4.69,2.09,.38,blue);b.box(0,12.32,2.96,4.21,1.75,.18,coal);for(const side of [-1,1])b.sphere(side*.99,12.4,3.12,.86,.86,.22,0xc8ffff,'lamp');
 b.box(0,10.9,2.72,2.53,.35,.24,coal);b.cyl(0,15.22,0,.26,1.7,.26,coal);b.sphere(0,16.12,0,.90,.90,.90,red);
 for(const side of [-1,1]){const m=magenta(w);b.sphere(side*4.08,8.43,0,2.4,2.4,2.4,m);b.tubeBetween(V(side*4.45,8.6,0),V(side*6.01,side>0?11.05:6.3,.10),1.72,p[3]);b.sphere(side*6.02,side>0?11.0:6.3,.11,1.97,1.97,1.97,m);b.tubeBetween(V(side*6.0,side>0?11.0:6.3,.1),V(side*6.52,side>0?13.75:4.65,.39),1.53,m);for(const dx of [-1,1])b.box(side*6.52+dx*.56,side>0?14.1:4.2,.46,.6,1.02,.80,yellow);}
}
function magenta(w:WorldId){return w==='attic'?0xd02fe1:0xec2994}
export function festivalWheel(b:Builder,w:WorldId){
 const p=setInk[w],r=9.4,y=11.6;showBrick(b,0,.55,0,15.7,1.10,6.8,p[3],6,3,false);
 for(const s of [-1,1])b.tubeBetween(V(s*4.7,1.11,0),V(0,y,0),.68,p[3]);
 for(const z of [-.95,.95]){b.shape('ring',0,y,z,r*2.60,.74,r*2.60,p[3],ax(Math.PI/2));b.shape('ring',0,y,z,r*2.43,.35,r*2.43,yellow,ax(Math.PI/2));}
 b.cyl(0,y,0,2.35,2.35,2.35,yellow,ax(Math.PI/2));
 for(let i=0;i<10;i++){const a=i*Math.PI*2/10,x=r*Math.cos(a),yy=y+r*Math.sin(a);
  for(const z of [-.95,.95])b.tubeBetween(V(0,y,z),V(x,yy,z),.29,i%2?yellow:p[3]);
  showBrick(b,x,yy-.32,0,2.14,.64,2.14,p[i%4],2,2,false);b.box(x,yy+.63,0,2.05,.48,2.11,yellow);
 }
}

/** Open over-course race gantry. Clearance beneath every beam is >=8.45m. */
export function raceBridge(b:Builder,w:WorldId,width:number,n:number):Label[]{
 const p=setInk[w],h=9.7,R=width/2+3.05,L:Label[]=[];
 for(const s of [-1,1]){
  showBrick(b,s*R,.38,0,3.35,.76,4.4,p[3],2,3,false);
  for(let j=0;j<6;j++){const y=1.46+j*1.4;showBrick(b,s*R,y,0,2.16,1.34,3.4,j%3===0?yellow:p[0],2,2,false);}
  showBrick(b,s*R,9.18,0,2.6,.68,4.10,white,2,2,false);
 }
 const N=Math.ceil((R*2+1)/2.8),pw=(R*2+1)/N;
 for(const z of [-1.60,1.60]){
  b.box(0,h-.78,z,R*2+2,.69,.68,p[0]);b.box(0,h+1.38,z,R*2+2,.69,.68,yellow);
  for(let j=0;j<N;j++){const x=(j-(N-1)/2)*pw;showBrick(b,x,h+1.77,z,pw-.06,.26,.83,yellow,2,1,true);b.tubeBetween(V(x-pw/2,h-.49,z),V(x+pw/2,h+1.24,z),.44,j%2?white:p[3]);}
 }
 for(let j=0;j<N;j++){const x=(j-(N-1)/2)*pw;b.box(x,h+1.18,0,pw-.065,.35,3.5,p[3]);}
 b.box(0,h+.16,-1.98,Math.min(10.85,width*.8),1.67,.22,coal);
 L.push({p:b.at(0,h+.16,-2.10),q:mul(b.q,ay(Math.PI)),w:Math.min(10.4,width*.77),h:1.39,text:['BRICK GP','LAP CLUB','STUNT LEAGUE'][n%3],paper:coal,ink:yellow});
 for(const s of [-1,1]){b.box(s*width*.27,h-.86,.12,2.5,.29,.95,coal);b.box(s*width*.27,h-1.05,.12,2.18,.13,.70,0xffdd90,I,0,'lamp');pennant(b,s*R,h+2.13,.68,p[s<0?0:1]);}
 return L;
}

/** Foreground build plates at the signature stunt avenue: exact open shoulders and visible molded stud rows. */
export function festivalPlaza(b:Builder,w:WorldId,n:number){
 const p=setInk[w],tile=n%2?0x12b99f:0xa8d91e;
 showBrick(b,0,.28,0,8.9,.56,12.2,p[3],4,5,false);showBrick(b,0,.73,0,8.65,.33,11.96,tile,4,6,true);
 for(let j=0;j<4;j++){const z=-4.4+j*2.9;showBrick(b,-3.6,1.09,z,1.35,.49,2.80,j%2?yellow:p[0],1,2,true);}
 // Race-side barricade and little crowd. Keep faces toward the course.
 for(let j=0;j<3;j++){const z=-3.7+j*3.65;showBrick(b,1.9,1.01,z,2.82,.42,2.04,j%2?p[1]:white,2,2,false);
  const x=1.92+(j%2?.34:-.25),c=[red,blue,green,pink,yellow][(n+j)%5];b.box(x,1.65,z,.78,.79,.70,coal);b.box(x,2.56,z,1.16,.95,.83,c);b.cyl(x,3.38,z,.81,.76,.81,j%3===0?0xeab371:yellow);b.box(x+.52,2.9,z,.29,1.04,.35,c,az(-.21));b.box(x-.50,2.95,z,.30,.92,.33,c,az(.34));b.box(x,3.84,z,.87,.24,.85,coal);
 }
 if(n%3===0){const co=p[0];for(let j=0;j<2;j++){const z=-2.5+j*5.3;showBrick(b,-.92,1.32,z,1.55,1.2,1.55,p[3],1,1);b.cyl(-.92,4.4,z,.28,5.0,.28,coal);b.box(-.92,6.72,z,1.45,.36,.42,white);b.box(-.92,6.47,z,1.12,.15,.32,0xffe8b5,I,0,'lamp');b.box(-.05,5.62,z,1.62,.95,.14,co);}}
 else if(n%3===1){for(let j=0;j<3;j++){const z=(j-1)*3.8;showBrick(b,-.75,1.62,z,2.58,1.42,2.25,[pink,red,blue,yellow][(j+n)%4],2,2);}}
 else {for(let j=0;j<3;j++){const z=(j-1)*3.7;showBrick(b,-.76,1.39,z,2.45,.94,2.43,p[1],2,2);b.cyl(-.76,2.55,z,.72,1.55,.72,coal);b.box(-.76,3.66,z,2.55,1.27,.18,j%2?yellow:p[0]);b.box(-.76,3.65,z+.12,1.14,.23,.11,white);}}
}
