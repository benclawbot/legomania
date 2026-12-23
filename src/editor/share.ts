import {CATALOGUE,WORLDS,blockLimit,idOf,cleanName,validVariant,validVariants,makeMeta,type Draft,type Quarter} from './model';
import type {BlockCode} from '../core/contracts';
import {parseTrack} from '../track';

/** LM1 (historical): one byte count, then BE milliseconds and UTF-8 name.
 * LM2 (physical circuits): two byte BE count; ordinary pieces keep LM1's run-
 * length code. Dictionary ID 31 introduces an explicit two-byte extension
 * (real ID, signed variant). Reserving escapes preserves every authored radius
 * and helix direction. Time is creator-reported, not an online leaderboard.
 * The trailing 32-bit copy checksum detects transcription errors only. */
const legacyPrefix='LM1.',circuitPrefix='LM2.';
function check(bytes:Uint8Array){let a=2166136261;for(const x of bytes)a=Math.imul(a^x,16777619)>>>0;return a}
function fromB64(b64:string){const raw=atob(b64.replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(raw,ch=>ch.charCodeAt(0))}
function toB64(bytes:Uint8Array){return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/g,'')}
function validTitle(s:string){return [...s].length<=40&&s===cleanName(s)&&!/[\u0000-\u001f\u007f]/.test(s)}
function shape(d:Draft){
 if(d.blocks.length<2||d.blocks.length>blockLimit(d))throw new Error('Track length is outside the supported limits.');
 if(d.blocks[0]!=='ST'||d.blocks.at(-1)!=='FN'||d.blocks.filter(b=>b==='ST').length!==1||d.blocks.filter(b=>b==='FN').length!==1)throw new Error('Share tracks need one start gate first and one finish gate last.');
 if(!validTitle(d.name)||!WORLDS.includes(d.world)||![0,1,2,3].includes(d.rotation))throw new Error('The course title, world or orientation is not valid.');
 if(!validVariants(d))throw new Error('Invalid piece geometry in this track.');
}
function geometry(d:Draft){
 if(!d.circuit)return;const t=parseTrack(makeMeta(d));
 if(t.errors.length||!t.closed)throw new Error(t.errors[0]??'A circuit must close at its start gate.');
}
export function encodeShare(d:Draft,authorTime:number):string{
 shape(d);if(!Number.isFinite(authorTime)||authorTime<=0||authorTime>86400)throw new Error('Finish a full run from the start to set an author time.');
 const name=new TextEncoder().encode(d.name),ms=Math.max(1,Math.round(authorTime*1000)),count=d.blocks.length;
 const a=[76,d.circuit?2:1,(d.rotation<<2)|WORLDS.indexOf(d.world),...(d.circuit?[count>>>8,count&255]:[count]),ms>>>24,(ms>>>16)&255,(ms>>>8)&255,ms&255,name.length,...name];
 for(let i=0;i<count;){
  const code=d.blocks[i],id=idOf(code);if(id<0)throw new Error('Unknown block in course.');
  const k=d.variants?.[i]??0;let n=1;while(n<8&&i+n<count&&d.blocks[i+n]===code&&(d.variants?.[i+n]??0)===k)n++;
  if(k)a.push(((n-1)<<5)|31,id,k&255);else a.push(((n-1)<<5)|id);i+=n;
 }
 geometry(d);
 const sum=check(Uint8Array.from(a));a.push(sum>>>24,(sum>>>16)&255,(sum>>>8)&255,sum&255);return (d.circuit?circuitPrefix:legacyPrefix)+toB64(Uint8Array.from(a));
}
export function decodeShare(raw:string):{draft:Draft;authorTime:number}{
 const s=raw.trim(),version=s.startsWith(circuitPrefix)?2:s.startsWith(legacyPrefix)?1:0;
 if(!version)throw new Error(/^LM\d+\./.test(s)?'This share code uses an unsupported version.':'A Legomania share code starts with LM1. or LM2.');
 if(s.length>(version===2?2820:680))throw new Error('The share code is too long.');const payload=s.slice(4);
 if(!/^[A-Za-z0-9_-]+$/.test(payload)||payload.length%4===1)throw new Error('The share code contains invalid characters.');
 let bytes:Uint8Array;try{bytes=fromB64(payload)}catch{throw new Error('The share code could not be decoded.')}
 if(toB64(bytes)!==payload||bytes.length<(version===2?17:16))throw new Error('The share code is incomplete or malformed.');
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),end=bytes.length-4;
 if(check(bytes.subarray(0,end))!==v.getUint32(end))throw new Error('The share code was cut off or changed. Copy the whole code.');
 if(bytes[0]!==76||bytes[1]!==version)throw new Error('Unsupported Legomania share format.');
 const flags=bytes[2],count=version===2?v.getUint16(3):bytes[3],timeAt=version===2?5:4,base=timeAt+5,nameLen=bytes[timeAt+4],authorTime=v.getUint32(timeAt)/1000;
 if(flags>15||count<2||count>blockLimit({circuit:version===2})||authorTime<=0||authorTime>86400||nameLen<1||base+nameLen>=end)throw new Error('The track header is invalid.');
 let name='';try{name=new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(base,base+nameLen))}catch{throw new Error('Invalid course name.')}
 const blocks:BlockCode[]=[],variants:number[]=[];
 for(let i=base+nameLen;i<end;){
  const run=bytes[i++],n=(run>>>5)+1;let id=run&31,k=0;
  if(id===31&&version===2){if(i+1>=end)throw new Error('An extended track piece is missing its geometry.');id=bytes[i++];k=v.getInt8(i++);if(!k)throw new Error('Empty geometry extension.');}
  if(id>=CATALOGUE.length||blocks.length+n>count||!validVariant(CATALOGUE[id][0],k))throw new Error('The compressed track includes invalid blocks or geometry.');
  for(let j=0;j<n;j++){blocks.push(CATALOGUE[id][0]);variants.push(k);}
 }
 if(blocks.length!==count)throw new Error('The track is missing blocks.');
 const draft:Draft={name,world:WORLDS[flags&3],rotation:(flags>>>2) as Quarter,blocks,...(version===2?{circuit:true}:{}),...(variants.some(Boolean)?{variants}:{})};
 shape(draft);geometry(draft);return {draft,authorTime};
}
