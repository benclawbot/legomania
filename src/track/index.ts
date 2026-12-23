import type {BlockCode,TrackMeta,Track,TrackBlock,TrackSample,Vec3} from '../core/contracts';
import {campaign} from '../data/tracks';
import {ribbonIntersections} from './ribbon';
export {campaign};
export const BLOCK_CODES:BlockCode[]=['ST','FN','S','L','R','BL','BR','RU','RD','J1','J2','J3','CK','BOOST','SPRING','LOOP','CORK','WALL','CAN','FAN','SOAP','JAM','LOG','HAMMER','CHOMP','DUCK','TOAST','BRK'];
const CODE_SET=new Set<string>(BLOCK_CODES), PI=Math.PI, TWO_PI=2*PI, TILE=16;
export const TRACK_GRID=TILE, TRACK_LEVEL=6, ROAD_WIDTH=16, MAX_BLOCKS=640;
export const BLOCK_LABELS:Record<BlockCode,string>={ST:'Start',FN:'Finish',S:'Straight',L:'Left curve',R:'Right curve',BL:'Bank left',BR:'Bank right',RU:'Climb',RD:'Descend',J1:'Short jump',J2:'Double jump',J3:'Triple jump',CK:'Checkpoint',BOOST:'Boost',SPRING:'Spring',LOOP:'Vertical loop',CORK:'Corkscrew',WALL:'Wall ride',CAN:'Cannon',FAN:'Crosswind fan',SOAP:'Soap',JAM:'Sticky jam',LOG:'Rolling log',HAMMER:'Swing hammer',CHOMP:'Dino bite',DUCK:'Rubber duck',TOAST:'Toaster',BRK:'Breakaway wall'};
export interface ExpandedLayout{codes:BlockCode[]; variants:number[]; rotation:number; errors:string[]}
export function expandLayout(layout:string,limit=MAX_BLOCKS):ExpandedLayout{
  const codes:BlockCode[]=[],variants:number[]=[],errors:string[]=[];
  let rotation=0;
  if(typeof layout!=='string'||layout.length>8192)return{codes,variants,rotation,errors:['Layout must be a text string of at most 8,192 characters.']};
  const tokens=layout.toUpperCase().trim().split(/[\s,;]+/).filter(Boolean);
  let begin=0;
  if(tokens[0]?.startsWith('@')){
    if(!/^@(0|90|180|270)$/.test(tokens[0]))errors.push('Block 1: start rotation must be @0, @90, @180 or @270.');
    else rotation=Number(tokens[0].slice(1));
    begin++;
  }
  for(let i=begin;i<tokens.length;i++){
    const token=tokens[i],repeat=/^S(\d+)$/.exec(token);
    let code:BlockCode,n=1,variant=0;
    const custom=/^(BL|BR|R|L|LOOP|CORK):(-?\d+)$/.exec(token);
    if(repeat){
      n=Number(repeat[1]);code='S';
      if(!Number.isSafeInteger(n)||n<1||n>limit){errors.push('Block '+(codes.length+1)+': straight repeat count must be 1–'+limit+'.');continue;}
    }else if(custom){
      code=custom[1] as BlockCode;variant=Number(custom[2]);
      if(!(code==='LOOP'?[2,-2,3,-3].includes(variant):code==='CORK'?[-1,1].includes(variant):variant>=2&&variant<=9)){
        errors.push('Block '+(codes.length+1)+': invalid turn radius or stunt handedness.');continue;
      }
    }else if(CODE_SET.has(token))code=token as BlockCode;
    else{errors.push('Block '+(codes.length+1)+': unknown piece “'+token.slice(0,30)+'”.');continue;}
    if(codes.length+n>limit){errors.push('Block '+(limit+1)+': a course may contain at most '+limit+' blocks.');break;}
    for(let j=0;j<n;j++){codes.push(code);variants.push(variant);}
  }
  return{codes,variants,rotation,errors};
}
const v=(x:number,y:number,z:number):Vec3=>({x,y,z});
const sub=(a:Vec3,b:Vec3)=>v(a.x-b.x,a.y-b.y,a.z-b.z);
const dot=(a:Vec3,b:Vec3)=>a.x*b.x+a.y*b.y+a.z*b.z;
const cross=(a:Vec3,b:Vec3)=>v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
const mul=(a:Vec3,n:number)=>v(a.x*n,a.y*n,a.z*n);
const unit=(a:Vec3)=>mul(a,1/(Math.hypot(a.x,a.y,a.z)||1));
const lerp=(a:Vec3,b:Vec3,t:number)=>v(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);
const trim=(n:number)=>Math.abs(n)<1e-10?0:n;
const tidy=(a:Vec3)=>v(trim(a.x),trim(a.y),trim(a.z));
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(n,b));
const sstep=(t:number)=>t*t*(3-2*t);
const ease=(t:number)=>t*t*t*(10+t*(-15+6*t));
const yaw=(a:Vec3,h:number)=>{const c=trim(Math.cos(h)),s=trim(Math.sin(h));return v(a.x*c+a.z*s,a.y,a.z*c-a.x*s);};
const tWorld=(a:Vec3,o:Vec3,h:number)=>{const p=yaw(a,h);return v(p.x+o.x,p.y+o.y,p.z+o.z);};
const flat=(code:BlockCode)=>code==='L'||code==='R'||code==='BL'||code==='BR';
const banked=(code:BlockCode)=>code==='BL'||code==='BR';
const jumping=(code:BlockCode)=>code==='J1'||code==='J2'||code==='J3';
const mag=(code:BlockCode)=>code==='LOOP'||code==='WALL'||code==='CORK';
const turn=(code:BlockCode)=>code==='L'||code==='BL'?-1:code==='R'||code==='BR'?1:0;
const intervals=(c:BlockCode,k:number,fast:boolean)=>flat(c)?Math.max(64,Math.ceil((k||2)*TILE*PI/2/.93)):c==='CAN'?144:c==='LOOP'?192:c==='CORK'||c==='WALL'?128:jumping(c)?(Number(c[1])+2)*TILE:fast?20:32;
const RAMP_SLOPE=Math.tan(PI/12);
const lift=(d:number)=>RAMP_SLOPE*(d<2?d*d/4:d-1);
function point(c:BlockCode,t:number,k=0):Vec3{
  if(flat(c)){const a=t*PI/2,r=(k||2)*TILE;return v(turn(c)*r*(1-Math.cos(a)),0,r*Math.sin(a));}
  if(c==='RU'||c==='RD')return v(0,(c==='RU'?6:-6)*sstep(t),TILE*t);
  if(jumping(c)){
    const span=(Number(c[1])+2)*TILE,z=span*t;
    return v(0,lift(Math.min(z,TILE,span-z)),z);
  }
  if(c==='CAN')return v(0,0,144*t);
  if(c==='LOOP'){
    if(t<.125)return v(0,0,128*t);
    if(t>.875)return v(TILE*(k||1),0,32+(t-.875)*128);
    const q=(t-.125)/.75,a=TWO_PI*q,w=ease(q);
    return v(TILE*(k||1)*w,15*(1-Math.cos(a)),16+TILE*w+15*Math.sin(a));
  }
  if(c==='CORK'){
    const a=TWO_PI*ease(t);return v((k||1)*3.4*Math.sin(a),4.4*(1-Math.cos(a)),64*t);
  }
  if(c==='WALL'){
    const d=Math.sin(PI*t)**2;return v(3.2*d,4.4*d,64*t);
  }
  return v(0,0,TILE*t);
}
function bankAt(c:BlockCode,t:number,k=0):number{
  if(banked(c))return turn(c)*.48*Math.sin(PI*t)**2;
  if(c==='CORK')return (k||1)*TWO_PI*ease(t);
  if(c==='WALL'){
    const k=Math.min(t/.32,(1-t)/.32,1);return PI*.5*ease(k);
  }
  return 0;
}
function isGround(c:BlockCode,t:number):boolean{
  const gap=jumping(c)?Number(c[1]):c==='CAN'?7:0;
  if(!gap)return true;
  const d=t*(gap+2);
  return d<1-1e-8||d>=gap+1-1e-8;
}
function local(c:BlockCode,t:number,k=0):{p:Vec3;f:Vec3;r:Vec3;u:Vec3;bank:number}{
  const p=point(c,t,k);
  // Finite tangent with a one-sided derivative at the two sharp jump lips.
  let a=Math.max(t-.00001,0),b=Math.min(t+.00001,1);
  if(jumping(c)){const tiles=Number(c[1])+2;if(Math.abs(t*tiles-Math.round(t*tiles))<1e-7&&t<1)a=t;}
  const f=unit(sub(point(c,b,k),point(c,a,k)));
  // Loop frame is built from the side rail, not global up: it never flips near a vertical tangent.
  const r=c==='LOOP'?unit(sub(v(1,0,0),mul(f,f.x))):unit(cross(v(0,1,0),f));
  const u=unit(cross(f,r)),bank=bankAt(c,t,k),cb=Math.cos(bank),sb=Math.sin(bank);
  return{p,f,r:v(r.x*cb-u.x*sb,r.y*cb-u.y*sb,r.z*cb-u.z*sb),u:v(u.x*cb+r.x*sb,u.y*cb+r.y*sb,u.z*cb+r.z*sb),bank};
}
function validatePath(track:Track):void{
  const {blocks,samples,errors}=track;
  if(!blocks.length||blocks[0].code!=='ST')errors.push('Block 1: a course must start with ST.');
  if(!blocks.length||blocks[blocks.length-1].code!=='FN')errors.push('Open end after block '+blocks.length+': add FN to close the course.');
  let speed=0;
  for(let i=0;i<blocks.length;i++){
    const b=blocks[i],c=b.code;
    if(i>0&&c==='ST')errors.push('Block '+(i+1)+': only the first block may be ST.');
    if(i<blocks.length-1&&c==='FN')errors.push('Block '+(i+1)+': there are pieces after the finish.');
    if(jumping(c)){
      const required=[0,31,44,54][Number(c[1])];
      if(speed+.05<required)errors.push('Block '+(i+1)+': '+c+' needs a longer run-up ('+required+' m/s) or a boost before the ramp.');
    }
    // Upper bound from dv/dt = a(1-v²/V²), integrated in distance; not a replacement for bot certification.
    // No invented clearance when coming out of a 35 m/s jam or a tight, unbanked turn.
    const f=Math.exp(-36*(b.end-b.start)/(70*70));
    speed=Math.sqrt(Math.max(0,70*70-(70*70-speed*speed)*f));
    if(c==='JAM')speed=Math.min(speed,35);
    if(c==='L'||c==='R')speed=Math.min(speed,38);
    if(c==='BOOST')speed=Math.min(100,speed+25);
  }
  // Neighbouring pieces share a seam. Non-neighbours use 3D road envelopes, so
  // elevated crossings are legal and the loop's own return lane is not mistaken for a junction.
  const cells=new Map<string,TrackSample[]>(),seen=new Set<string>();
  let last=-100;
  for(const at of samples){
    if(at.s-last<3.5&&at.s<track.length)continue;
    last=at.s;
    const x=Math.floor(at.pos.x/TILE),z=Math.floor(at.pos.z/TILE);
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)for(const old of cells.get((x+dx)+','+(z+dz))??[]){
      const ds=at.s-old.s;
      if(at.block-old.block<2||ds<23||(track.closed&&(track.length-ds<23||blocks.length-(at.block-old.block)<2))||Math.abs(old.pos.y-at.pos.y)>=5.2)continue;
      const px=at.pos.x-old.pos.x,pz=at.pos.z-old.pos.z;
      // Full 16m lanes may meet edge to edge; keep <~14m to avoid tolerant seam contacts.
      if(px*px+pz*pz>=14*14)continue;
      const key=old.block+','+at.block;
      if(!seen.has(key)){
        seen.add(key);
        if(seen.size<=20)errors.push('Block '+(at.block+1)+': overlaps block '+(old.block+1)+' at the same height.');
      }
    }
    const key=x+','+z;const list=cells.get(key);if(list)list.push(at);else cells.set(key,[at]);
  }
}
/** Compiles even incomplete editor paths. Invalid paths must not be offered as races. */
export function parseTrack(meta:TrackMeta):Track{
  const exp=expandLayout(meta.layout,meta.circuit?MAX_BLOCKS:256);
  const blocks:TrackBlock[]=[],samples:TrackSample[]=[],checkpoints:number[]=[];
  let heading=exp.rotation*PI/180,o=v(0,0,0),s=0,prev:Vec3|undefined;
  for(let i=0;i<exp.codes.length;i++){
    const c=exp.codes[i],k=exp.variants[i],n=intervals(c,k,!!meta.circuit),start=s;
    // One outgoing-surface sample at each seam (the next piece owns its entrance).
    if(i)samples.pop();
    for(let j=0;j<=n;j++){
      const t=j/n,d=local(c,t,k),pos=tWorld(d.p,o,heading);
      if(prev)s+=Math.hypot(pos.x-prev.x,pos.y-prev.y,pos.z-prev.z);
      samples.push({s,pos,forward:tidy(yaw(d.f,heading)),up:tidy(yaw(d.u,heading)),right:tidy(yaw(d.r,heading)),block:i,code:c,ground:isGround(c,t),bank:d.bank,magnet:mag(c)});
      prev=pos;
    }
    const exit=tWorld(point(c,1,k),o,heading);
    blocks.push({index:i,code:c,start,end:s,origin:o,exit,heading,level:Math.round(o.y/6)});
    if(c==='CK')checkpoints.push((start+s)/2);
    o=exit;heading+=turn(c)*PI/2;
  }
  const a=samples[0],b=samples[samples.length-1],near=(u:Vec3,v:Vec3)=>Math.hypot(u.x-v.x,u.y-v.y,u.z-v.z)<=1e-6;
  const welded=!!(a&&b&&a.ground&&b.ground&&a.code==='ST'&&b.code==='FN'&&near(a.pos,b.pos)&&near(a.forward,b.forward)&&near(a.up,b.up)&&near(a.right,b.right));
  const closed=Boolean(meta.circuit&&welded);
  if(meta.circuit){
    if(!welded)exp.errors.push('Circuit does not close: return the finish to the start at the same position, direction and height.');
    if(!checkpoints.length)exp.errors.push('Circuit requires an ordered checkpoint before the finish.');
  }
  if(closed){
    // Snap ONLY sub-micrometre floating-point residue, never a missing road segment.
    b.pos={...a.pos};b.forward={...a.forward};b.up={...a.up};b.right={...a.right};blocks[blocks.length-1].exit={...a.pos};
  }
  const track:Track={meta:{...meta},samples,blocks,length:s,checkpoints,width:ROAD_WIDTH,errors:exp.errors,closed};
  validatePath(track);
  if(closed&&!track.errors.length)for(const [first,second] of ribbonIntersections(track)){
    track.errors.push('Block '+(second+1)+': the banked road surface intersects block '+(first+1)+'. Change height or reroute.');
  }
  return track;
}
const VOID:TrackSample={s:0,pos:v(0,0,0),forward:v(0,0,1),up:v(0,1,0),right:v(1,0,0),block:0,code:'S',ground:false,magnet:false,bank:0};
/** Arc-length binary lookup; right and up are re-orthogonalized after interpolation. */
export function sampleTrack(track:Track,distance:number):TrackSample{
  const a=track.samples,n=a.length;if(!n)return {...VOID};
  const d=Number.isFinite(distance)?distance:0;
  const s=track.closed&&track.length>0&&(d<0||d>track.length)?((d%track.length)+track.length)%track.length:clamp(d,0,track.length);
  if(s<=0)return a[0];if(s>=track.length)return a[n-1];
  let lo=0,hi=n-1;
  while(lo+1<hi){const m=(hi+lo)>>>1;if(a[m].s<=s)lo=m;else hi=m;}
  const left=a[lo],right=a[hi],t=(s-left.s)/Math.max(right.s-left.s,1e-12);
  if(t<1e-9)return left;
  // A launch lip is an actual edge, not a smoothing transition to the virtual gap path.
  // Keep the final 15° ramp tangent up to (but not including) the instant of takeoff.
  const poseT=left.ground!==right.ground?0:t;
  const f=unit(lerp(left.forward,right.forward,poseT)),ri0=lerp(left.right,right.right,poseT),ri=unit(sub(ri0,mul(f,dot(ri0,f)))),u=unit(cross(f,ri));
  let db=right.bank-left.bank;
  if(db>PI)db-=TWO_PI;if(db< -PI)db+=TWO_PI;
  return{s,pos:lerp(left.pos,right.pos,t),forward:f,right:ri,up:u,block:left.block,code:left.code,ground:left.ground,magnet:left.magnet,bank:left.bank+db*t};
}
function randomFrom(key:string):()=>number{
  let x=0x811c9dc5;for(let i=0;i<key.length;i++)x=Math.imul(x^key.charCodeAt(i),16777619);
  return()=>{x=(x+0x6d2b79f5)|0;let v=Math.imul(x^(x>>>15),1|x);v^=v+Math.imul(v^(v>>>7),61|v);return((v^(v>>>14))>>>0)/4294967296;};
}
/** UTC daily: a seeded festival circuit with a rotated start orientation, new
 * lane obstacles and handed roll, not a random sprint accidentally stamped as closed. */
export function dailyTrack(date:string):TrackMeta{
  const key=date.slice(0,32),r=randomFrom('LEGOMANIA-FESTIVAL-2:'+key);
  const base=campaign[Math.floor(r()*campaign.length)]!;
  const pieces=base.layout.split(' ').filter(x=>!x.startsWith('@'));
  const zone=base.world==='yard'?['LOG','CHOMP','BRK','BOOST']:
    base.world==='kitchen'?['HAMMER','BRK','JAM','BOOST']:
    base.world==='attic'?['FAN','BRK','BOOST']:['DUCK','SOAP','BRK','BOOST'];
  const changed=pieces.map(p=>{
    if(['LOG','CHOMP','JAM','SOAP','DUCK','HAMMER','FAN','BRK'].includes(p))return zone[Math.floor(r()*zone.length)]!;
    if(p.startsWith('CORK'))return r()<.5?'CORK:-1':'CORK';
    return p;
  });
  return {...base,id:'D-'+key,name:'Daily Festival',description:base.name+' remixed for '+key+'.',layout:'@'+(Math.floor(r()*4)*90)+' '+changed.join(' ')};
}
