import {campaign,expandLayout,parseTrack,MAX_BLOCKS as CIRCUIT_LIMIT} from '../track';
import type {BlockCode,TrackMeta,WorldId} from '../core/contracts';

export const CATALOGUE = [
  ['ST','Start gate','Road','Start of the lap'],['S','Straight','Road','16 m of open road'],
  ['L','Left turn','Road','Flat 90° left'],['R','Right turn','Road','Flat 90° right'],
  ['BL','Banked left','Road','Full-speed 90° left'],['BR','Banked right','Road','Full-speed 90° right'],
  ['RU','Rise','Road','Climb one 6 m level'],['RD','Descent','Road','Drop one 6 m level'],
  ['CK','Checkpoint','Road','Sets the respawn gate'],['FN','Finish gate','Road','Ends the timed lap'],
  ['BOOST','Boost pad','Stunts','Kicks the car up to speed'],['J1','Short jump','Stunts','Hop a one-tile gap'],
  ['J2','Double jump','Stunts','Clear a two-tile gap'],['J3','Triple jump','Stunts','Fly over three tiles'],
  ['SPRING','Springboard','Stunts','Launches the car upward'],['LOOP','Loop-the-loop','Stunts','Vertical magnet loop'],
  ['CORK','Corkscrew','Stunts','Full roll through a twist'],['WALL','Wall ride','Stunts','Ride a magnetic wall'],
  ['CAN','Cannon','Stunts','Shoot across a seven-tile gap'],['TOAST','Toaster','Stunts','A popping toast ramp'],
  ['FAN','Crosswind','Hazards','A fan pushes sideways'],['SOAP','Soap slick','Hazards','Drops tyre grip'],
  ['JAM','Jam splash','Hazards','Sticky syrup slows the car'],['LOG','Rolling log','Hazards','A sweeping timber obstacle'],
  ['HAMMER','Mallet','Hazards','A swinging hammer'],['CHOMP','Dino bite','Hazards','A timed jaw trap'],
  ['DUCK','Rubber duck','Hazards','A sliding bath toy'],['BRK','Breakwall','Hazards','Smash through at speed']
] as const satisfies ReadonlyArray<readonly [BlockCode,string,string,string]>;
export type Family=typeof CATALOGUE[number][2];
export const idOf=(code:BlockCode)=>CATALOGUE.findIndex(a=>a[0]===code);
export const labelOf=(code:BlockCode)=>CATALOGUE[idOf(code)]?.[1]??code;
export const familyOf=(code:BlockCode)=>CATALOGUE[idOf(code)]?.[2]??'Road';
export const WORLDS:WorldId[]=['kitchen','yard','attic','bath'];
/** LM1's byte-count and 192-piece cap remain unchanged. Closed circuits use
 * a wider versioned count, sufficient for every campaign blueprint. */
export const MAX_BLOCKS=192, CIRCUIT_MAX_BLOCKS=CIRCUIT_LIMIT, MAX_EDITS=100;
export const blockLimit=(d:{circuit?:boolean})=>d.circuit?CIRCUIT_MAX_BLOCKS:MAX_BLOCKS;
export const circuitTemplates=campaign.map(({id,name,world})=>({id,name,world}));
export type Quarter=0|1|2|3;
export interface Draft {name:string;world:WorldId;rotation:Quarter;blocks:BlockCode[];circuit?:boolean;variants?:number[]}
export interface Certificate{key:string;time:number}
export interface Blueprint {draft:Draft;selected:number}
export const demoDraft=():Draft=>({name:'Mint Switchback',world:'kitchen',rotation:0,blocks:['ST','S','S','S','S','CK','R','S','S','FN']});
export const closedDemoDraft=():Draft=>({name:'Festival Rookie Circuit',world:'yard',rotation:0,circuit:true,blocks:['ST','S','S','CK','S','BR','S','S','S','BR','S','S','S','S','S','CK','BR','S','S','S','BR','FN']});
export const blankDraft=(circuit=false):Draft=>({name:circuit?'Untitled circuit':'Untitled sprint',world:'kitchen',rotation:0,blocks:['ST'],...(circuit?{circuit:true}:{})});
export function validVariant(code:BlockCode,k:number):boolean{
 if(k===0)return true;if(!Number.isInteger(k))return false;
 if(['L','R','BL','BR'].includes(code))return k>=2&&k<=9;
 if(code==='LOOP')return [-3,-2,2,3].includes(k);
 if(code==='CORK')return k===-1||k===1;
 return false;
}
export function validVariants(d:Draft){
 if(d.variants===undefined)return true;
 return d.circuit===true&&Array.isArray(d.variants)&&d.variants.length===d.blocks.length&&d.variants.every((k,i)=>validVariant(d.blocks[i],k));
}
/** Drop-in modules have the same outgoing position, direction and height as
 * the straight tiles they replace. A paired left/right physical loop repays
 * its lateral offset, unlike arbitrarily inserting a single helix in a circuit. */
type InlayAtom=readonly [BlockCode,number?];
export const INLAYS=[
 {id:'roll',title:'Right-hand corkscrew',width:4,atoms:[['CORK']]},
 {id:'reverse-roll',title:'Left-hand corkscrew',width:4,atoms:[['CORK',-1]]},
 {id:'loops',title:'Twin vertical loops',width:10,atoms:[['BOOST'],['S'],['LOOP',2],['S'],['LOOP',-2],['S']]},
 {id:'jump',title:'Boosted jump',width:5,atoms:[['BOOST'],['J2']]},
 {id:'overlook',title:'Raised deck',width:8,atoms:[['RU'],['RU'],['S'],['S'],['S'],['S'],['RD'],['RD']]},
 {id:'esses',title:'Banked double apex',width:13,atoms:[['BR',3],['BL',3],['S'],['BL',3],['BR',3]]}
] as const satisfies readonly {id:string;title:string;width:number;atoms:readonly InlayAtom[]}[];
export function inlayStart(d:Draft,selected:number,n:number):number{
 if(!d.circuit||d.blocks[selected]!=='S')return -1;
 let first=selected,last=selected;
 while(first>0&&d.blocks[first-1]==='S')first--;while(last+1<d.blocks.length&&d.blocks[last+1]==='S')last++;
 if(last-first+1<n)return -1;
 // Keep the entry at the selected tile where possible; move it back only to
 // fit before the next occupied component. No checkpoint or grid is consumed.
 return Math.max(first,Math.min(selected,last-n+1));
}
function replaceBlocks(d:Draft,blocks:BlockCode[],variants?:number[]):Draft{
 const {variants:unused,...rest}=d;return {...rest,blocks,...variants?.some(n=>n!==0)?{variants}:{}};
}
const copyDraft=(d:Draft):Draft=>replaceBlocks(d,[...d.blocks],d.variants?[...d.variants]:undefined);
export function circuitTemplate(id:string):Draft{
 if(id==='rookie')return closedDemoDraft();
 const m=campaign.find(m=>m.id===id);if(!m)throw Error('Unknown circuit template.');
 const e=expandLayout(m.layout);if(e.errors.length)throw Error(e.errors[0]);
 return {name:m.name,world:m.world,rotation:(e.rotation/90) as Quarter,blocks:e.codes,variants:e.variants,circuit:true};
}
export function cleanName(s:string):string {return [...s.trim()].slice(0,40).join('')||'Untitled circuit'}
export function draftKey(d:Draft){return d.world+'|'+d.rotation+'|'+d.blocks.join(',')+(d.circuit?'|circuit-v1':'')+(d.variants?.some(Boolean)?'|v:'+d.variants.join(','):'')}
export function makeMeta(d:Draft,author?:number):TrackMeta&{authorTime?:number} {
  const codes:string[]=[];let i=0;
  while(i<d.blocks.length){const j=i++,b=d.blocks[j],variant=d.variants?.[j]??0;if(b==='S'){let n=1;while(i<d.blocks.length&&d.blocks[i]==='S'&&n<16){n++;i++}codes.push(n===1?'S':'S'+n)}else codes.push(variant?b+':'+variant:b)}
  let hash=2166136261; for(const ch of draftKey(d)){hash=Math.imul(hash^ch.charCodeAt(0),16777619)>>>0}
  return {id:'workshop-'+hash.toString(36),name:d.name,world:d.world,description:d.circuit?'A closed circuit from the Legomania Workshop.':'A legacy point-to-point sprint from the Legomania Workshop.',...(d.circuit?{circuit:true}:{}),layout:(d.rotation?'@'+d.rotation*90+' ':'')+codes.join(' '),...(author?{authorTime:author}:{})};
}
function clone(b:Blueprint):Blueprint{return {draft:copyDraft(b.draft),selected:b.selected}}
export class WorkshopModel{
  state:Blueprint; past:Blueprint[]=[];future:Blueprint[]=[];certificate:Certificate|null=null;imported:Certificate|null=null;
  constructor(d:Draft=closedDemoDraft()){this.state={draft:copyDraft(d),selected:Math.max(0,d.blocks.length-2)}}
  get d(){return this.state.draft} get selected(){return this.state.selected}
  get author(){return this.certificate?.key===draftKey(this.d)?this.certificate.time:null}
  get target(){return this.imported?.key===draftKey(this.d)?this.imported.time:null}
  select(n:number){this.state.selected=this.d.blocks.length?Math.max(0,Math.min(this.d.blocks.length-1,Math.floor(n))):-1}
  private replace(next:Blueprint){this.past.push(clone(this.state));if(this.past.length>MAX_EDITS)this.past.shift();this.future=[];this.state=clone(next);this.select(this.state.selected)}
  set(d:Draft,selected=0){this.replace({draft:d,selected})}
  undo(){const b=this.past.pop();if(!b)return false;this.future.push(clone(this.state));this.state=b;return true}
  redo(){const b=this.future.pop();if(!b)return false;this.past.push(clone(this.state));this.state=b;return true}
  insert(code:BlockCode){
    if(this.d.blocks.length>=blockLimit(this.d))return 'This '+(this.d.circuit?'circuit':'legacy sprint')+' can contain up to '+blockLimit(this.d)+' blocks.';
    if((code==='ST'||code==='FN')&&this.d.blocks.includes(code))return 'A circuit has only one '+labelOf(code).toLowerCase()+'.';
    const b=[...this.d.blocks]; const fin=b.indexOf('FN');
    const pos=code==='ST'?0:code==='FN'?b.length:Math.max(0,Math.min(this.selected+1,fin<0?b.length:fin));
    b.splice(pos,0,code);const v=this.d.variants?.slice();v?.splice(pos,0,0);this.set(replaceBlocks(this.d,b,v),pos);return '';
  }
  remove(){if(!this.d.blocks.length)return false;const b=[...this.d.blocks];b.splice(this.selected,1);const v=this.d.variants?.slice();v?.splice(this.selected,1);this.set(replaceBlocks(this.d,b,v),Math.min(this.selected,b.length-1));return true}
  quay(dir=1){this.set({...this.d,rotation:((this.d.rotation+dir+4)%4) as Quarter},this.selected)}
  bend(dir:-1|1){
    if(this.selected<0)return 'Snap in a piece first.';
    if(this.selected===0){this.quay(dir);return ''}
    if(this.d.blocks.length>=blockLimit(this.d))return 'No space for a connecting turn.';
    const b=[...this.d.blocks];b.splice(this.selected,0,dir<0?'L':'R');const v=this.d.variants?.slice();v?.splice(this.selected,0,0);this.set(replaceBlocks(this.d,b,v),this.selected+1);return '';
  }
  stampInlay(id:string){
    const spec=INLAYS.find(x=>x.id===id);
    if(!spec)return 'Select a stunt.';
    const start=inlayStart(this.d,this.selected,spec.width);
    if(start<0)return 'Select an uninterrupted stretch of at least '+spec.width+' straight tiles.';
    const b=[...this.d.blocks],v=this.d.variants?.slice()??b.map(()=>0),atoms:readonly InlayAtom[]=spec.atoms;
    b.splice(start,spec.width,...atoms.map(x=>x[0]));v.splice(start,spec.width,...atoms.map(x=>x[1]??0));
    const candidate=replaceBlocks(this.d,b,v),checked=parseTrack(makeMeta(candidate));
    if(!checked.closed||checked.errors.length)return 'Not enough clearance here: '+(checked.errors[0]??'the loop must close.');
    this.set(candidate,start);return '';
  }
  setVariant(k:number){
    const code=this.d.blocks[this.selected];if(!this.d.circuit||!code||!validVariant(code,k))return false;
    if((this.d.variants?.[this.selected]??0)===k)return true;
    const v=this.d.variants?.slice()??this.d.blocks.map(()=>0);v[this.selected]=k;
    this.set(replaceBlocks(this.d,[...this.d.blocks],v),this.selected);return true;
  }
  flip(){const c=this.d.blocks[this.selected];
    if(this.d.circuit&&c==='CORK')return this.setVariant(this.d.variants?.[this.selected]===-1?0:-1);
    if(this.d.circuit&&c==='LOOP'&&this.d.variants?.[this.selected])return this.setVariant(-this.d.variants[this.selected]);const p:Partial<Record<BlockCode,BlockCode>>={L:'R',R:'L',BL:'BR',BR:'BL',RU:'RD',RD:'RU'};
    const n=p[c];if(!n)return false;const b=[...this.d.blocks];b[this.selected]=n;this.set({...this.d,blocks:b},this.selected);return true}
  certify(time:number,fullStart:boolean,startedKey:string){
    if(!fullStart||!Number.isFinite(time)||time<=0||time>86400||draftKey(this.d)!==startedKey)return false;
    this.certificate={key:startedKey,time:Math.min(time,this.author??Infinity)};return true;
  }
}
