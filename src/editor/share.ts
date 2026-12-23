import {CATALOGUE,WORLDS,MAX_BLOCKS,idOf,cleanName,type Draft,type Quarter} from './model';
import type {BlockCode} from '../core/contracts';
/** Local offline share format. Time is a creator-reported benchmark, not an authenticated leaderboard entry.
 * LM1. + unpadded base64url: magic, version, flags, block count, BE milliseconds, bounded UTF8 title,
 * followed by (run length minus one in 3 bits | 5-bit block dictionary id) and 4-byte copy checksum. */
const prefix='LM1.';
function check(bytes:Uint8Array){let a=2166136261;for(const x of bytes)a=Math.imul(a^x,16777619)>>>0;return a}
function fromB64(b64:string){const raw=atob(b64.replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(raw,ch=>ch.charCodeAt(0))}
function toB64(bytes:Uint8Array){return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/g,'')}
function validTitle(s:string){return [...s].length<=40 && s===cleanName(s) && !/[\u0000-\u001f\u007f]/.test(s)}
function shape(d:Draft){
  if(d.blocks.length<2||d.blocks.length>MAX_BLOCKS)throw new Error('Track length is outside the supported limits.');
  if(d.blocks[0]!=='ST'||d.blocks.at(-1)!=='FN'||d.blocks.filter(b=>b==='ST').length!==1||d.blocks.filter(b=>b==='FN').length!==1)throw new Error('Share tracks need one start gate first and one finish gate last.');
  if(!validTitle(d.name)||!WORLDS.includes(d.world)||![0,1,2,3].includes(d.rotation))throw new Error('The course title, world or orientation is not valid.');
}
export function encodeShare(d:Draft,authorTime:number):string{
  shape(d);if(!Number.isFinite(authorTime)||authorTime<=0||authorTime>86400)throw new Error('Finish a full run from the start to set an author time.');
  const name=new TextEncoder().encode(d.name);const ms=Math.max(1,Math.round(authorTime*1000));const a=[76,1,(d.rotation<<2)|WORLDS.indexOf(d.world),d.blocks.length,ms>>>24,(ms>>>16)&255,(ms>>>8)&255,ms&255,name.length,...name];
  for(let i=0;i<d.blocks.length;){const id=idOf(d.blocks[i]);if(id<0)throw new Error('Unknown block in course.');let n=1;while(n<8&&i+n<d.blocks.length&&d.blocks[i+n]===d.blocks[i])n++;a.push(((n-1)<<5)|id);i+=n}
  const sum=check(Uint8Array.from(a));a.push(sum>>>24,(sum>>>16)&255,(sum>>>8)&255,sum&255);return prefix+toB64(Uint8Array.from(a));
}
export function decodeShare(raw:string):{draft:Draft;authorTime:number}{
  const s=raw.trim();if(!s.startsWith(prefix))throw new Error(/^LM\d+\./.test(s)?'This share code uses an unsupported version.':'A Legomania share code starts with LM1.');
  if(s.length>680)throw new Error('The share code is too long.');const payload=s.slice(prefix.length);
  if(!/^[A-Za-z0-9_-]+$/.test(payload)||payload.length%4===1)throw new Error('The share code contains invalid characters.');
  let bytes:Uint8Array;try{bytes=fromB64(payload)}catch{throw new Error('The share code could not be decoded.')}
  if(toB64(bytes)!==payload||bytes.length<16)throw new Error('The share code is incomplete or malformed.');
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);const end=bytes.length-4;
  if(check(bytes.subarray(0,end))!==view.getUint32(end))throw new Error('The share code was cut off or changed. Copy the whole code.');
  if(bytes[0]!==76||bytes[1]!==1)throw new Error('Unsupported Legomania share format.');
  const flags=bytes[2],count=bytes[3],nameLen=bytes[8],authorTime=view.getUint32(4)/1000;
  if(flags>15||count<2||count>MAX_BLOCKS||authorTime<=0||authorTime>86400||nameLen<1||9+nameLen>=end)throw new Error('The track header is invalid.');
  let name='';try{name=new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(9,9+nameLen))}catch{throw new Error('Invalid course name.')}
  const blocks:BlockCode[]=[];
  for(let i=9+nameLen;i<end;i++){const id=bytes[i]&31,n=(bytes[i]>>>5)+1;if(id>=CATALOGUE.length||blocks.length+n>count)throw new Error('The compressed track includes invalid blocks.');for(let j=0;j<n;j++)blocks.push(CATALOGUE[id][0]);}
  if(blocks.length!==count)throw new Error('The track is missing blocks.');
  const draft:Draft={name,world:WORLDS[flags&3],rotation:(flags>>>2) as Quarter,blocks};shape(draft);return {draft,authorTime};
}
