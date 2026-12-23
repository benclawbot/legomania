/** Original 16-bit-era arcade arrangements. Authored motifs, no external music. */
import type {WorldId} from '../core/contracts';

export type Voice='fmLead'|'brass'|'pluck'|'bell'|'bass'|'slap'|'guitar'|'organ'|'pad'|'flute'|'piano'|'strings'|'subBass';
type Groove='speed'|'funk'|'rock'|'bounce'|'jungle'|'gallop'|'dance'|'anthem'|'motor'|'swing'|'ska'|'boss'|'menu';
export interface Song {
  title:string;bpm:number;key:number;mode:readonly number[];roots:readonly number[];
  lead:Voice;bass:Voice;comp:Voice;groove:Groove;swing:number;
  hook:readonly number[];answer:readonly number[];bridge:readonly number[];
}
const major=[0,2,4,5,7,9,11],minor=[0,2,3,5,7,8,10],mix=[0,2,4,5,7,9,10],dor=[0,2,3,5,7,9,10],lyd=[0,2,4,6,7,9,11],phry=[0,1,3,5,7,8,10];
const h=(...v:number[])=>v;
const song=(title:string,bpm:number,key:number,mode:number[],roots:number[],lead:Voice,bass:Voice,comp:Voice,groove:Groove,swing:number,hook:number[],answer:number[],bridge:number[]):Song=>({title,bpm,key,mode,roots,lead,bass,comp,groove,swing,hook,answer,bridge});
/** Each score has its own harmonic path, named groove and three explicitly authored motifs. */
export const TRACK_SONGS:Record<string,Song>={
  K1:song('Breakfast Grand Prix',148,60,major,[0,5,3,4,0,2,3,4,5,3,1,4,0,3,4,0],'brass','slap','guitar','speed',.06,
    h(0,-1,-1,2,4,-1,-1,5,7,-1,-1,-1,6,4,2,-1),
    h(4,-1,2,0,2,-1,-1,4,6,-1,7,-1,4,-1,-1,-1),
    h(7,-1,-1,9,11,-1,-1,-1,9,-1,7,6,7,-1,-1,-1)),
  K2:song('Strawberry Shift',145,62,dor,[0,0,3,4,0,6,3,4,5,3,4,4,0,3,6,0],'organ','slap','guitar','funk',.19,
    h(4,-1,-1,2,-2,0,2,-1,4,-1,6,-2,5,3,-1,-2),
    h(7,-1,6,-1,4,-1,-2,2,0,-1,2,3,4,-1,-1,-1),
    h(9,-1,7,-1,6,7,-1,9,6,-1,-1,4,3,-1,2,-1)),
  K3:song('Toast to the Limit',158,64,minor,[0,5,6,4,0,3,5,4,3,4,5,6,0,5,4,0],'guitar','slap','piano','rock',.02,
    h(0,-1,2,4,7,-1,-1,-1,6,7,9,-1,7,-1,4,2),
    h(4,-1,-1,6,7,9,8,7,6,-1,-1,4,2,-1,4,6),
    h(11,-1,9,7,9,-1,-1,-1,7,6,4,-1,6,-1,7,9)),
  Y1:song('Sandbox Skyline',138,67,mix,[0,3,4,0,5,3,1,4,2,5,3,4,0,3,4,0],'piano','bass','pluck','bounce',.10,
    h(2,-1,-1,-1,4,-1,5,-1,7,-1,6,4,2,-1,-1,-1),
    h(0,-1,2,-1,4,-1,-1,6,5,-1,4,2,1,-1,0,-1),
    h(6,-1,7,9,11,-1,-1,-1,9,-1,7,-1,5,-1,4,-1)),
  Y2:song('Timber Turbo',153,57,dor,[0,3,0,4,0,6,5,4,3,6,0,5,1,4,6,0],'brass','slap','organ','jungle',.13,
    h(0,-1,2,-1,4,-1,3,2,4,-1,-2,6,7,-1,4,2),
    h(7,-1,-1,6,4,2,-1,4,3,-1,-1,0,2,-1,4,-1),
    h(10,-1,7,9,11,-1,-1,-1,9,6,7,-1,4,-1,6,-1)),
  Y3:song('Jurassic Dragster',159,54,minor,[0,6,5,3,0,1,4,4,5,6,0,2,3,5,4,0],'fmLead','bass','guitar','gallop',0,
    h(4,-1,4,0,3,-1,2,-1,7,-1,-1,6,4,-1,2,-1),
    h(0,2,4,7,9,-1,-1,7,6,-1,4,-1,2,4,6,-1),
    h(7,9,11,-1,10,9,7,4,9,-1,-1,-1,6,-1,4,-1)),
  A1:song('Lunar Slipstream',152,61,minor,[0,5,3,6,0,5,2,4,3,6,5,4,0,3,6,0],'flute','bass','bell','dance',.025,
    h(7,-1,-1,-1,4,-1,6,-1,9,-1,-1,-1,7,-1,6,4),
    h(11,-1,-1,7,6,-1,-1,4,6,-1,9,-1,7,-1,-1,-1),
    h(4,-1,6,7,11,-1,-1,-1,13,-1,11,9,7,-1,6,4)),
  A2:song('Rocket Relay',155,59,major,[0,4,5,3,0,4,1,5,3,2,5,4,0,3,4,0],'brass','slap','pad','anthem',.02,
    h(0,-1,0,-1,4,-1,7,9,11,-1,-1,-1,9,-1,7,-1),
    h(4,-1,7,9,11,-1,9,-1,7,-1,4,5,6,-1,7,-1),
    h(9,-1,7,6,7,-1,9,11,14,-1,-1,-1,11,-1,9,7)),
  A3:song('Terminal Velocity',160,64,phry,[0,1,0,4,0,6,5,4,1,2,5,6,0,3,4,0],'fmLead','bass','organ','motor',0,
    h(0,1,4,-1,7,-1,-1,6,4,-1,1,0,1,-1,4,6),
    h(7,-1,9,8,7,-1,-1,6,4,6,7,9,11,-1,9,-1),
    h(14,-1,11,9,8,7,6,7,9,-1,-1,7,6,-1,4,1)),
  B1:song('Soapstream Samba',141,62,lyd,[0,1,2,4,0,5,1,4,3,1,2,4,0,2,4,0],'flute','slap','organ','swing',.22,
    h(4,-1,7,-1,6,4,-1,-1,2,-1,4,7,9,-1,7,6),
    h(2,4,-1,5,7,-1,-1,-1,4,-1,2,1,4,-1,6,-1),
    h(11,-1,-1,9,7,9,-1,-1,4,-1,6,-1,4,2,1,-1)),
  B2:song('Duck Parade',149,65,major,[0,0,3,4,0,5,1,4,3,0,3,4,0,3,4,0],'piano','slap','brass','ska',.15,
    h(0,-1,4,-1,-2,4,2,-1,5,-1,4,-1,2,0,2,-1),
    h(7,4,7,-1,6,-1,4,-1,2,-1,4,2,0,-1,2,-1),
    h(9,-1,7,9,11,-1,-1,9,7,-1,4,6,4,-1,2,-1)),
  B3:song('Drainstorm Finale',156,55,dor,[0,3,5,4,0,2,6,4,5,6,1,4,0,3,4,0],'fmLead','bass','pad','boss',.025,
    h(0,2,4,7,9,-1,-1,-1,6,4,5,6,7,-1,9,-1),
    h(4,-1,7,6,4,6,7,9,11,-1,-1,-1,9,7,6,4),
    h(13,11,9,-1,11,9,7,6,7,9,11,13,14,-1,-1,-1)),
  menu:song('Pit Lane Party',124,60,major,[0,2,5,4,0,3,1,4,5,3,2,4,0,3,4,0],'piano','slap','organ','menu',.14,
    h(0,-1,2,4,7,-1,-1,-1,5,-1,4,2,1,-1,0,-1),
    h(2,-1,4,-1,7,-1,6,4,9,-1,-1,-1,7,-1,4,2),
    h(9,-1,7,6,4,-1,-1,6,7,-1,-1,-1,4,2,0,-1))
};
const DEFAULT_TRACK:Record<WorldId,string>={kitchen:'K1',yard:'Y1',attic:'A1',bath:'B1'};
export const SCORES=Object.fromEntries(Object.entries(DEFAULT_TRACK).map(([w,id])=>[w,TRACK_SONGS[id]])) as Record<WorldId,Song>;
export const SCORE_STEPS=256;
export function getSong(world:WorldId,trackId?:string){return (trackId?TRACK_SONGS[trackId.toUpperCase()]??TRACK_SONGS[trackId]:undefined)??SCORES[world];}
type Part='lead'|'echo'|'chord'|'pad'|'bass'|'counter'|'tick'|'pulse'|'clap'|'kick'|'snare'|'hat'|'openHat'|'tomHigh'|'tomLow'|'crash'|'ride';
export interface ScoreNote {part:Part;hz:number;length:number;volume:number;pan:number;offset:number;voice?:Voice;shape?:'legato'|'pluck'|'pad'|'drum';rate?:number}
const freq=(midi:number)=>440*2**((midi-69)/12);
const degree=(mode:readonly number[],n:number)=>mode[(n%7+7)%7]+Math.floor(n/7)*12;
interface Pattern {bass:readonly number[];bassNotes:readonly number[];comp:readonly number[];chords:'chops'|'arp'|'pad'|'power';kick:readonly number[];snare:readonly number[];counter:readonly number[]}
const gp=(bass:number[],bassNotes:number[],comp:number[],chords:Pattern['chords'],kick:number[],snare:number[],counter:number[]):Pattern=>({bass,bassNotes,comp,chords,kick,snare,counter});
const GROOVES:Record<Groove,Pattern>={
  speed:gp([0,3,6,8,10,14],[0,0,4,0,7,4],[2,6,10,14],'chops',[0,8,11],[4,12],[3,11,15]),
  funk:gp([0,2,5,8,11,13,15],[0,7,4,0,2,4,-1],[2,7,10,15],'chops',[0,6,10],[4,12],[1,9]),
  rock:gp([0,2,4,6,8,10,12,14],[0,0,0,4,0,7,4,2],[0,4,8,11,14],'power',[0,6,8,14],[4,12],[7,15]),
  bounce:gp([0,4,8,12,14],[0,4,0,4,-1],[0,2,4,6,8,10,12,14],'arp',[0,8],[4,12],[5,13]),
  jungle:gp([0,1,4,7,8,12,15],[0,7,4,0,7,4,-1],[2,6,9,14],'chops',[0,3,8,10,15],[4,12],[5,11]),
  gallop:gp([0,2,3,4,6,7,8,10,11,12,14,15],[0,0,7,0,4,7,0,0,7,0,4,2],[0,8,14],'power',[0,6,8,10,15],[4,12],[3,11]),
  dance:gp([2,6,10,14],[0,0,0,4],[0,3,6,8,11,14],'arp',[0,4,8,12],[4,12],[5,13]),
  anthem:gp([0,4,6,8,12,14],[0,0,4,7,4,2],[0,8],'pad',[0,6,8,11],[4,12],[2,10,15]),
  motor:gp([0,2,4,6,8,10,12,14],[0,7,0,4,0,7,0,-1],[1,3,5,7,9,11,13,15],'arp',[0,3,8,11,14],[4,12],[6,14]),
  swing:gp([0,3,6,8,11,14],[0,2,4,7,6,4],[2,6,10,14],'chops',[0,7,8,14],[4,12],[5,13]),
  ska:gp([0,4,6,8,12,14],[0,4,7,4,2,4],[2,6,10,14],'chops',[0,8,13],[4,12],[1,9,15]),
  boss:gp([0,2,5,6,8,10,13,14],[0,7,4,7,0,0,4,2],[0,6,8,14],'power',[0,3,8,11,15],[4,12],[3,7,15]),
  menu:gp([0,4,8,10,12,14],[0,4,0,7,4,2],[2,6,10,14],'chops',[0,8],[4,12],[3,11])
};
/** Accepts a track ID, falls back to a world's theme for custom/daily layouts. 16 bars loop. */
export function scoreStep(world:WorldId,step:number,fast:boolean,trackId?:string):ScoreNote[]{
  const s=getSong(world,trackId),g=GROOVES[s.groove],beat=60/s.bpm,ix=((step%SCORE_STEPS)+SCORE_STEPS)%SCORE_STEPS,bar=ix>>4,sub=ix&15,unit=beat/4;
  const root=s.roots[bar],swing=sub%2?s.swing*unit:0,notes:ScoreNote[]=[];
  const add=(part:Part,hz:number,length:number,volume:number,pan=0,offset=0,voice?:Voice,shape?:ScoreNote['shape'],rate?:number)=>notes.push({part,hz,length,volume,pan,offset:swing+offset,voice,shape,rate});
  const nHz=(deg:number,octave=0)=>freq(s.key+degree(s.mode,deg)+octave*12);
  const phraseB=bar>=8&&bar<12,final=bar===15,menu=s.groove==='menu';
  const leadMotif=phraseB?s.bridge:bar%4>=2?s.answer:s.hook;
  const chorus=bar>=4&&bar<8||bar>=12,leadVoice=phraseB&&s.lead==='guitar'?'fmLead':s.lead;
  const b=g.bass.indexOf(sub);
  if(b>=0){
    const next=g.bass[b+1]??16,len=Math.min(.44,(next-sub)*unit*.93);
    const bd=root+g.bassNotes[b];
    const pitch=nHz(bd-(bd>=8?7:0),-2);
    add('bass',pitch,len,sub%4===0?.23:.158,-.04,0,s.bass,'pluck');
    if(sub===0||sub===8)add('bass',pitch,len*.94,.075,.04,0,'subBass','legato');
  }
  const h=leadMotif[sub];
  if(h>=0){
    let span=1;while(sub+span<16&&leadMotif[sub+span]===-1&&span<6)span++;
    // Longer phrases, breath/rest distinction, lower register and actual attacks.
    let melodic=root+h;if(melodic>15)melodic-=7;if(melodic>=12&&sub<8&&!phraseB)melodic-=7;
    const pitch=nHz(melodic,0),len=Math.max(unit*.83,Math.min(beat*1.55,span*unit*.95));
    add('lead',pitch,len,sub%4===0?.205:.17,.08,0,leadVoice,leadVoice==='piano'||leadVoice==='guitar'?'pluck':'legato');
    // Distinct bridge and chorus instrumentation, staggered stereo harmony.
    if(chorus&&(sub%4===0||span>=3)){
      add('echo',pitch*.5,Math.min(len,.46),.068,-.44,unit*.05,leadVoice==='brass'?'fmLead':'guitar','legato');
      if(span>=2)add('counter',nHz(melodic+2,0),len*.87,.067,.42,unit*.045,leadVoice==='flute'?'strings':'brass','legato');
    }else if(bar%4===0&&sub===0&&span>=2)add('echo',pitch,len*.55,.045,-.38,unit*.55,'piano','pluck');
  }
  const c=g.comp.indexOf(sub);
  if(c>=0){
    if(g.chords==='arp'){
      const seq=phraseB?[0,4,7,9,7,4,2,4]:[0,2,4,7,4,2,4,2];
      add('chord',nHz(root+seq[c%seq.length],-1),unit*1.32,.080,c%2?.54:-.47,0,s.comp,'pluck');
    }else{
      const chord=g.chords==='power'?[0,4,7]:g.chords==='pad'?[0,2,4,7]:[0,2,4,6];
      const length=g.chords==='pad'?unit*6.9:g.chords==='power'?unit*2.8:unit*1.6;
      chord.forEach((d,j)=>add('chord',nHz(root+d,-1),length,g.chords==='pad'?.052:g.chords==='power'?.079:.062,j%2?.53:-.47,j*.005,s.comp,s.comp==='pad'?'pad':'pluck'));
    }
  }
  // Soundfont-style string bed in every race; voice-led triads stay inside a
  // narrow register rather than root-position block chords climbing all bar.
  if(sub===0||sub===8&&phraseB){
    const padVoice=menu||s.groove==='dance'||s.groove==='anthem'?'pad':'strings';
    const voicing=[root,root+2,root+4,root+6];
    voicing.forEach((d,j)=>{
      let v=d;while(v>8)v-=7;
      const len=(phraseB?beat*1.82:beat*3.86);
      add('pad',nHz(v,-1+(j===3?1:0)),len,j===3?.034:.047,j%2?.70:-.64,j*.004,padVoice,'pad');
    });
  }
  if(g.counter.includes(sub)&&h<0&&(bar%4===1||phraseB)){
    const i=g.counter.indexOf(sub);add('counter',nHz(root+[4,6,2,0][(bar+i)%4],0),unit*1.38,.069,-.39,0,bar%2?'piano':'guitar','pluck');
  }
  // Recorded close-mic drums. A complete drum kit plays even at low speed;
  // additional sampled fills and open cymbal energy arrive above 50 m/s.
  const drum=(part:Part,len:number,vol:number,pan=0,rate=1)=>add(part,part==='pulse'||part==='kick'?100:part==='clap'||part==='snare'?190:3200,len,vol,pan,0,undefined,'drum',rate);
  if(g.kick.includes(sub))drum('pulse',.35,menu?.27:.38,0,sub%8===0?1:.965);
  if(g.snare.includes(sub))drum('clap',.36,menu?.22:.32,.04,sub===12?.98:1.015);
  if(sub%2===0)drum(phraseB&&sub%4===2?'ride':'tick',phraseB?.30:.142,sub%4===0?.112:.077,-.26,sub%4===0?1:.96);
  if(sub===0&&(bar%4===0||bar===15))drum('crash',1.30,menu?.115:.18,.36);
  if(!menu&&(sub===6||sub===14))drum('openHat',unit*1.6,.097,.22);
  if((bar%4===3)&&(sub===13||sub===15)){
    drum(sub===13?'tomHigh':'tomLow',.28,menu?.15:.245,sub===13?-.34:.34,sub===13?1:.94);
  }
  if(fast){
    if(!g.kick.includes(sub)&&(sub===3||sub===11))drum('kick',.27,.225,0,1.055);
    if(sub===7||(bar%4===3&&sub===15))drum('snare',.17,.14,-.08,1.08);
    if(sub%2===1)drum('hat',.115,.081,sub%4===1?-.45:.43,1.05);
    if(final&&sub===10)drum('tomHigh',.28,.16,.2);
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
