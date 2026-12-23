/** Tiny deterministic four-bar score. Pitch tables, not audio assets. */
import type {WorldId} from '../core/contracts';

export const SCORES = {
  kitchen: {bpm:144, key:60, mode:[0,2,4,5,7,9,11], roots:[0,3,4,0], lead:'triangle', bass:'triangle', brightness:3100, swing:.10,
    hook:[4,-1,-1,2,4,-1,6,-1,7,-1,4,-1,2,-1,1,-1]},
  yard: {bpm:134, key:57, mode:[0,2,4,5,7,9,10], roots:[0,4,3,4], lead:'sawtooth', bass:'sine', brightness:1550, swing:.18,
    hook:[-1,2,-1,4,-1,-1,6,-1,-1,4,-1,2,-1,1,-1,3]},
  attic: {bpm:158, key:54, mode:[0,2,3,5,7,8,10], roots:[0,5,2,4], lead:'sine', bass:'triangle', brightness:4600, swing:0,
    hook:[0,-1,7,4,2,-1,6,-1,4,-1,9,6,2,4,-1,1]},
  bath: {bpm:140, key:62, mode:[0,2,4,6,7,9,11], roots:[0,1,4,0], lead:'triangle', bass:'sine', brightness:2400, swing:.13,
    hook:[7,-1,-1,4,-1,2,-1,1,-1,4,-1,-1,2,-1,0,-1]},
} as const;

export type Part='lead'|'echo'|'chord'|'bass'|'tick'|'kick'|'snare'|'hat';
export interface ScoreNote {part:Part; hz:number; length:number; volume:number; pan:number; offset:number}
const hz=(midi:number)=>440*2**((midi-69)/12);
const degree=(mode:readonly number[],n:number)=>mode[(n%7+7)%7]+Math.floor(n/7)*12;

/** Emits note intents for exactly one sixteenth; percussion is a separate speed layer. */
export function scoreStep(world:WorldId,step:number,fast:boolean):ScoreNote[] {
  const s=SCORES[world],beat=60/s.bpm,ix=((step%64)+64)%64,bar=ix>>4,sub=ix&15;
  const root=s.roots[bar],swing=sub%2?s.swing*beat/4:0;
  const notes:ScoreNote[]=[];
  function add(part:Part,h:number,len:number,gain:number,pan=0,offset=0) {
    notes.push({part,hz:h,length:len,volume:gain,pan,offset:swing+offset});
  }
  if(sub===0||sub===6||sub===8||sub===14){
    const v=root+(sub===6?4:sub===14&&bar===3?-1:0);
    add('bass',hz(s.key-24+degree(s.mode,v)),beat*(sub===0?.84:.37),sub===0?.20:.145);
  }
  if((world==='yard'&&(sub===2||sub===6||sub===10||sub===14))||
     (world!=='yard'&&(sub===2||sub===10))){
    [0,2,4].forEach((d,j)=>add('chord',hz(s.key+degree(s.mode,root+d)),beat*.24,.046,j===0?-.42:j===2?.42:0,j*.006));
  }
  const h=s.hook[sub];
  if(h>=0){
    const pitch=hz(s.key+12+degree(s.mode,root+h+((bar===3&&sub>=12)?-2:0)));
    add('lead',pitch,beat*(sub%4===0?.64:.31),sub%4===0?.14:.115,world==='attic'?(sub%4?.32:-.32):.08);
    if((world==='attic'&&sub%4===0)||(world==='bath'&&sub===0))
      add('echo',pitch*2,beat*.15,.037,-.38,beat*.18);
  }
  if(sub===2||sub===10) add('tick',world==='bath'?1550:1250,.021,.044,-.35);
  if(fast){
    if(sub===0||sub===8||(sub===14&&bar%2===1)) add('kick',125,.12,.29);
    if(sub===4||sub===12) add('snare',175,.10,.16,.10);
    if(sub%2===0||sub===15) add('hat',6350,.035,sub%4===0?.065:.043,sub%4===0?-.44:.45);
  }
  return notes;
}

const GEAR_EDGES=[0,14,28,43,59,100];
export function engineModel(speed:number,previousGear=-1){
  const v=Math.max(0,Math.min(110,Number.isFinite(speed)?speed:0));
  let gear=GEAR_EDGES.slice(1,-1).filter(edge=>v>=edge).length;
  if(previousGear>=0&&previousGear<=4&&gear<previousGear&&v>GEAR_EDGES[previousGear]-1.9)gear=previousGear;
  const t=Math.max(0,Math.min(1,(v-GEAR_EDGES[gear])/(GEAR_EDGES[gear+1]-GEAR_EDGES[gear])));
  const rpm=(gear===0?940:3520)+(gear===0?6120:3540)*t;
  return {gear,rpm,hz:rpm/60*1.5};
}
