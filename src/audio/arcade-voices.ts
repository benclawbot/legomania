/**
 * Late-90s arcade console sound bank: recorded 32 kHz PCM instruments +
 * a few original multi-operator FM/ensemble timbres. No plain PSG square leads.
 * All buffers decoded/generated once, and the playable soundfont runtime never fetches.
 */
import {SFX_PCM,SFX_RATE} from './sfx-data';
import type {SfxId} from './sfx-data';
import {MUSIC_PCM,MUSIC_RATE,MUSIC_MIDI} from './music-data';
import type {MusicSample} from './music-data';
import type {Voice} from './score';
type Context=AudioContext|OfflineAudioContext;
export const ARCADE_ROOT=261.6255653;
const RATE=32000,TAU=Math.PI*2;
export type Drum='pulse'|'clap'|'tick'|'kick'|'snare'|'hat'|'openHat'|'tomHigh'|'tomLow'|'crash'|'ride';
const voiceList:Voice[]=['fmLead','brass','pluck','bell','bass','slap','guitar','organ','pad','flute','piano','strings','subBass'];
const drumList:Drum[]=['pulse','clap','tick','kick','snare','hat','openHat','tomHigh','tomLow','crash','ride'];
const drumSource:Record<Drum,MusicSample>={pulse:'bd',kick:'bd',clap:'sn',snare:'sn',tick:'ch',hat:'ch',openHat:'oh',tomHigh:'ht',tomLow:'lt',crash:'cy',ride:'ri'};
const recordVoice:Partial<Record<Voice,keyof typeof MUSIC_MIDI>>={brass:'brass',flute:'flute',strings:'strings',piano:'piano',guitar:'guitarSample',bass:'bassFinger',slap:'bassPick'};
function decode(text:string):Float32Array {
  const str=atob(text),out=new Float32Array(str.length>>1);
  for(let j=0;j<out.length;j++){let x=str.charCodeAt(j*2)|(str.charCodeAt(j*2+1)<<8);if(x>=32768)x-=65536;out[j]=x/32768;}
  return out;
}
export function decodeSfxPcm(id:SfxId):Float32Array{return decode(SFX_PCM[id]);}
export function decodeMusicPcm(id:MusicSample):Float32Array{return decode(MUSIC_PCM[id]);}
export function sampleBuffer(c:Context,data:Float32Array,rate:number):AudioBuffer{
  const b=c.createBuffer(1,data.length,rate);b.getChannelData(0).set(data);return b;
}
export function voiceRootHz(voice:Voice):number {
  const id=recordVoice[voice];return id?440*2**((MUSIC_MIDI[id]-69)/12):ARCADE_ROOT;
}
function instrument(id:Voice):Float32Array{
  const len=3.2,N=Math.round(len*RATE),out=new Float32Array(N);
  let seed=2789807,phase=0,filt=0,slow=0;
  const k=TAU*ARCADE_ROOT/RATE;
  for(let j=0;j<N;j++){
    const t=j/RATE,attack=Math.min(1,t/(id==='pad'?.045:id==='fmLead'?.018:.008));
    phase+=k*(1+(.0015+.0040*Math.min(1,t*.4))*Math.sin(TAU*5.4*t));
    const p=phase;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const rnd=seed/2147483648-1;slow+=.13*(rnd-slow);
    let x=0;
    switch(id){
      case 'fmLead':{
        // Four operators, detuned phase stack, evolving harmonics and short pick chirp.
        const e=1.2*Math.exp(-5*t)+.48;
        x=.49*Math.sin(p+e*Math.sin(2*p+.42*Math.sin(3*p)))+
          .25*Math.sin(p*1.004+(.8+e*.45)*Math.sin(p*2.007))+
          .13*Math.sin(p*.997+.22*Math.sin(3*p))+.084*Math.sin(2.002*p)+.022*rnd*Math.exp(-t*53);
        break;
      }
      case 'pluck':{
        // FM e-piano/Rhodes style hammer, body resonance and tine detuning.
        const body=Math.exp(-t*2.3),tine=Math.exp(-t*6.7);
        x=body*(.66*Math.sin(p+.85*tine*Math.sin(2*p))+.16*Math.sin(p*.999))+
          tine*(.13*Math.sin(p*3.991+.34*Math.sin(2*p))+.08*Math.sin(6.997*p));
        break;
      }
      case 'bell':{
        const e=Math.exp(-t*2.5);
        x=e*(.59*Math.sin(p+(1.1+1.3*Math.exp(-t*7))*Math.sin(2*p))+.19*Math.sin(2.003*p))+
          .16*Math.sin(4.008*p)*Math.exp(-t*7.5)+.09*Math.sin(7.03*p)*Math.exp(-t*12);
        break;
      }
      case 'organ':{
        // Tonewheel registers with a rotary cabinet tremolo, not a raw pulse.
        const rotary=.85+.13*Math.cos(TAU*.95*t);
        x=rotary*(.42*Math.sin(p)+.24*Math.sin(2*p)+.19*Math.sin(3.002*p)+.085*Math.sin(4.006*p)+
          .056*Math.sin(6.004*p)+.02*Math.sin(8.01*p))+.045*rnd*Math.exp(-t*55);
        break;
      }
      case 'pad':{
        // Three soft saw-like, filtered ensemble voices with very slight detuning.
        const saw=(q:number)=>.57*Math.sin(q)+.24*Math.sin(2*q)+.11*Math.sin(3*q)+.05*Math.sin(4*q)+.03*Math.sin(5*q);
        x=.44*saw(p)+.29*saw(p*1.004+.08*Math.sin(TAU*.7*t))+.27*saw(p*.995+.11*Math.sin(TAU*.62*t));
        break;
      }
      case 'subBass':x=.75*Math.sin(p)+.21*Math.sin(p+.8*Math.sin(2*p))+.04*Math.sin(2*p);break;
      // Recorded instruments are returned by music() before synthesis.
      default:x=.8*Math.sin(p);
    }
    filt+=(id==='pad'?.27:.47)*(x-filt);
    const fade=Math.min(attack,(N-j-1)/(RATE*.014),1);
    out[j]=Math.round(Math.max(-.92,Math.min(.92,filt*.87*fade))*32767)/32768;
  }
  return out;
}
export class ArcadeBank {
  private sounds=new Map<SfxId,AudioBuffer>();private recorded=new Map<MusicSample,AudioBuffer>();private voices=new Map<Voice,AudioBuffer>();
  constructor(private c:Context){}
  sfx(id:SfxId){const b=this.sounds.get(id);if(b)return b;const f=sampleBuffer(this.c,decodeSfxPcm(id),SFX_RATE);this.sounds.set(id,f);return f;}
  private rec(id:MusicSample){const b=this.recorded.get(id);if(b)return b;const f=sampleBuffer(this.c,decodeMusicPcm(id),MUSIC_RATE);this.recorded.set(id,f);return f;}
  music(id:Voice){
    const sample=recordVoice[id];if(sample)return this.rec(sample);
    const b=this.voices.get(id);if(b)return b;
    const f=sampleBuffer(this.c,instrument(id),RATE);this.voices.set(id,f);return f;
  }
  drum(id:Drum){return this.rec(drumSource[id]);}
  preload(){for(const id of Object.keys(SFX_PCM) as SfxId[])this.sfx(id);}
  warmMusic(voices:Voice[]){for(const id of voices)this.music(id);for(const id of drumList)this.drum(id);}
  static sizes(){return {sfx:Object.keys(SFX_PCM).length,voices:voiceList.length,drums:drumList.length,recorded:Object.keys(MUSIC_PCM).length};}
}
