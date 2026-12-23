import type {CarState,Settings,SimEvent,WorldId} from '../core/contracts';
import {SCORES,engineModel,scoreStep} from './score';
import type {ScoreNote} from './score';

type Context=AudioContext|OfflineAudioContext;
type Cue='click'|'countdown'|'go'|'medal'|'finish';
type Parameter=AudioParam;
const clip=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
function smooth(p:Parameter,v:number,t:number,seconds=.027){p.setTargetAtTime(v,t,seconds)}
/** All source signals are synthesized locally. No microphone, media stream, URL or downloads. */
export class AudioEngine {
  private ctx:Context|null=null;
  private owned=false;
  private master!:GainNode;private fx!:GainNode;private music!:GainNode;
  private motor!:GainNode;private motorTone!:BiquadFilterNode;private motorLow!:OscillatorNode;private motorHigh!:OscillatorNode;
  private road!:GainNode;private roadTone!:BiquadFilterNode;private tire!:GainNode;private tireTone!:BiquadFilterNode;
  private bed:AudioBufferSourceNode|null=null;private buffer!:AudioBuffer;
  private world:WorldId='kitchen';private next=0;private step=0;private active=false;private disposed=false;
  private eGain=.8;private mGain=.45;private lastTick=-1;private gear=-1;
  private notes=new Map<AudioScheduledSourceNode,GainNode>();private scheduleOffset=0;private priorSpeed=0;
  private seen=new Set<string>();
  public lastUnlockError:string|null=null;
  constructor(private provided?:Context){
    if(typeof document!=='undefined')document.addEventListener('visibilitychange',this.visibility);
    if(typeof window!=='undefined')window.addEventListener('pagehide',this.pageHide);
  }
  private visibility=()=>{if(document.hidden)this.stop();};
  private pageHide=()=>this.stop();
  async unlock():Promise<void>{
    if(this.disposed)return;
    try{
      if(!this.ctx){
        const global=globalThis as typeof globalThis & {webkitAudioContext?:typeof AudioContext};
        const AC=global.AudioContext??global.webkitAudioContext;
        if(!this.provided&&!AC){this.lastUnlockError='Web Audio is unavailable on this browser';return;}
        this.ctx=this.provided??new AC({latencyHint:'interactive'});
        this.owned=!this.provided;this.build(this.ctx);
      }
      // OfflineAudioContext.resume() has different semantics. Never call it awaiting startRendering().
      if('close' in this.ctx&&this.ctx.state!=='running'&&this.ctx.state!=='closed')await this.ctx.resume();
      this.lastUnlockError=null;
    }catch(e){this.lastUnlockError=e instanceof Error?e.message:String(e);}
  }
  private build(c:Context){
    this.master=c.createGain();this.master.gain.value=.76;
    const limiter=c.createDynamicsCompressor();limiter.threshold.value=-10;limiter.knee.value=10;limiter.ratio.value=6;
    limiter.attack.value=.004;limiter.release.value=.10;this.master.connect(limiter).connect(c.destination);
    this.fx=c.createGain();this.music=c.createGain();this.fx.gain.value=this.eGain;this.music.gain.value=this.mGain;
    this.fx.connect(this.master);this.music.connect(this.master);
    this.motor=c.createGain();this.motor.gain.value=0;
    this.motorTone=c.createBiquadFilter();this.motorTone.type='lowpass';this.motorTone.Q.value=.62;
    this.motorTone.frequency.value=800;this.motorTone.connect(this.motor).connect(this.fx);
    // Two detuned, phase-continuous oscillators with an uneven firing-order spectrum.
    this.motorLow=c.createOscillator();this.motorHigh=c.createOscillator();
    const real=new Float32Array(18),imag=new Float32Array(18);
    [1,.27,.32,.11,.14,.08,.10,.038,.061,.032,.032,.024,.014,.019,.010,.008,.006].forEach((n,i)=>{imag[i+1]=n;});
    this.motorLow.setPeriodicWave(c.createPeriodicWave(real,imag));this.motorHigh.type='triangle';
    this.motorLow.frequency.value=24;this.motorHigh.frequency.value=49;this.motorHigh.detune.value=7;
    const top=c.createGain();top.gain.value=.19;this.motorHigh.connect(top).connect(this.motorTone);
    this.motorLow.connect(this.motorTone);this.motorLow.start();this.motorHigh.start();
    const count=Math.round(c.sampleRate*1.8);
    this.buffer=c.createBuffer(1,count,c.sampleRate);const b=this.buffer.getChannelData(0);
    let seed=856226;for(let i=0;i<count;i++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;b[i]=(seed/2147483648-1)*.82;}
    const seam=Math.min(count>>3,Math.round(c.sampleRate*.025));for(let i=0;i<seam;i++){b[i]*=i/seam;b[count-1-i]*=i/seam;}
    this.bed=c.createBufferSource();this.bed.buffer=this.buffer;this.bed.loop=true;
    this.roadTone=c.createBiquadFilter();this.roadTone.type='bandpass';this.roadTone.frequency.value=450;this.roadTone.Q.value=.55;
    this.road=c.createGain();this.road.gain.value=0;this.bed.connect(this.roadTone).connect(this.road).connect(this.fx);
    this.tireTone=c.createBiquadFilter();this.tireTone.type='bandpass';this.tireTone.frequency.value=1480;this.tireTone.Q.value=4.2;
    this.tire=c.createGain();this.tire.gain.value=0;this.bed.connect(this.tireTone).connect(this.tire).connect(this.fx);this.bed.start();
  }
  setTrack(world:WorldId){this.world=world;this.resetRace();}
  private resetRace(){
    this.stop();this.gear=-1;this.priorSpeed=0;this.lastTick=-1;this.seen.clear();this.step=0;this.next=0;
  }
  setVolumes(music:number,effects:number){
    const m=clip(music),e=clip(effects);
    if(this.ctx){
      const t=this.ctx.currentTime;
      if(m!==this.mGain)smooth(this.music.gain,m,t);
      if(e!==this.eGain)smooth(this.fx.gain,e,t);
    }
    this.mGain=m;this.eGain=e;
  }
  update(car:CarState,settings:Settings,dt:number){
    this.setVolumes(settings.music,settings.effects);
    const c=this.ctx;if(!c||this.disposed)return;
    if(car.tick<this.lastTick)this.resetRace();
    this.lastTick=car.tick;const now=c.currentTime;
    if(!this.active){this.active=true;this.next=now+.02;}
    const v=clip(car.speed,0,110),accel=clip((v-this.priorSpeed)/Math.max(.005,dt),-35,30);
    this.priorSpeed=v;
    const m=engineModel(v,this.gear);const shifted=this.gear>=0&&m.gear!==this.gear;
    this.gear=m.gear;
    const pitch=m.hz*(car.airborne?1.048:1);
    smooth(this.motorLow.frequency,pitch,now,.025);smooth(this.motorHigh.frequency,pitch*(2.012+v*.0002),now,.028);
    const power=car.finished||car.crashed?0:.115+.105*v/80+.024*clip(accel/18);
    smooth(this.motor.gain,power,now,shifted?.035:.024);
    smooth(this.motorTone.frequency,Math.min(3100,610+v*17+Math.max(0,accel)*16+(car.boost>0?400:0)),now,.03);
    smooth(this.roadTone.frequency,200+v*12,now,.055);
    smooth(this.road.gain,car.finished||car.crashed?0:.025+.105*v/90+(car.boost>0?.07:0),now,.035);
    smooth(this.tireTone.frequency,1080+v*11+Math.sin(now*23)*120,now,.055);
    smooth(this.tire.gain,car.airborne||car.finished||car.crashed?0:(car.drift>0?.19:.004)*clip(v/30),now,.045);
    if(shifted&&v>5&&this.eGain>.001)this.noise(this.fx,now,.033,.07,950,'bandpass');
    this.playEvents(car.events);
    // Never backlog old beats when a background tab wakes.
    const dur=60/SCORES[this.world].bpm/4;
    if(this.next<now-.10)this.next=now+.014;
    while(this.next<now+.14){
      if(this.mGain>.001)for(const note of scoreStep(this.world,this.step,v>50))this.perform(note,this.next);
      this.step=(this.step+1)%64;this.next+=dur;
    }
  }
  private cleanup(source:AudioScheduledSourceNode,nodes:AudioNode[],music:boolean,env:GainNode){
    if(music)this.notes.set(source,env);
    source.onended=()=>{source.disconnect();for(const n of nodes)n.disconnect();this.notes.delete(source);};
  }
  private stereo(from:AudioNode,to:AudioNode,pan:number,nodes:AudioNode[]){
    const c=this.ctx!;
    if(pan&&'createStereoPanner' in c){const s=c.createStereoPanner();s.pan.value=clip(pan,-1,1);from.connect(s).connect(to);nodes.push(s);}
    else from.connect(to);
  }
  private note(bus:AudioNode,t:number,hz:number,len:number,amp:number,wave:OscillatorType='sine',end=hz,lp=0,pan=0,music=false){
    const c=this.ctx;if(!c)return;
    const source=c.createOscillator(),g=c.createGain(),nodes:AudioNode[]=[g];
    source.type=wave;source.frequency.setValueAtTime(Math.max(14,hz),t);
    if(end!==hz)source.frequency.exponentialRampToValueAtTime(Math.max(12,end),t+len*.84);
    const a=Math.min(.009,len*.20);g.gain.setValueAtTime(.00001,t);
    g.gain.exponentialRampToValueAtTime(Math.max(.00002,amp),t+a);
    g.gain.exponentialRampToValueAtTime(.00001,t+len);g.gain.setValueAtTime(0,t+len+.002);
    if(lp){const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=lp;l.Q.value=.50;source.connect(l).connect(g);nodes.push(l);}
    else source.connect(g);
    this.stereo(g,bus,pan,nodes);this.cleanup(source,nodes,music,g);
    source.start(t);source.stop(t+len+.004);
  }
  private noise(bus:AudioNode,t:number,len:number,amp:number,center:number,type:BiquadFilterType='highpass',pan=0,music=false){
    const c=this.ctx;if(!c)return;
    const q=c.createBufferSource();q.buffer=this.buffer;const f=c.createBiquadFilter();f.type=type;f.Q.value=type==='bandpass'?.95:.7;
    f.frequency.value=center;const g=c.createGain();g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(amp,t+Math.min(.008,len*.2));g.gain.exponentialRampToValueAtTime(.00001,t+len);g.gain.setValueAtTime(0,t+len+.002);
    q.connect(f).connect(g);const nodes:AudioNode[]=[f,g];this.stereo(g,bus,pan,nodes);this.cleanup(q,nodes,music,g);
    this.scheduleOffset=(this.scheduleOffset+.137)%(this.buffer.duration*.65);
    q.start(t,this.scheduleOffset);q.stop(t+len+.004);
  }
  private perform(n:ScoreNote,when:number){
    const bus=this.music,t=when+n.offset,s=SCORES[this.world],a=n.volume;
    switch(n.part){
      case 'kick':this.note(bus,t,n.hz,n.length,a,'sine',42,0,0,true);break;
      case 'snare':this.noise(bus,t,n.length,a*1.4,1250,'bandpass',n.pan,true);this.note(bus,t,185,.055,a*.45,'triangle',97,0,0,true);break;
      case 'hat':this.noise(bus,t,n.length,a,n.hz,'highpass',n.pan,true);break;
      case 'tick':this.note(bus,t,n.hz,n.length,a,'triangle',n.hz*.8,0,n.pan,true);break;
      case 'bass':this.note(bus,t,n.hz,n.length,a,s.bass,n.hz,820,0,true);break;
      case 'chord':this.note(bus,t,n.hz,n.length,a,'triangle',n.hz,1650,n.pan,true);break;
      default:this.note(bus,t,n.hz,n.length,a,s.lead,n.hz,s.brightness,n.pan,true);
        if(n.part==='lead'&&(this.world==='kitchen'||this.world==='bath'))this.note(bus,t+.002,n.hz*2.006,n.length*.31,a*.25,'sine',n.hz*2,0,-.12,true);
    }
  }
  playEvents(events:readonly SimEvent[]){
    if(!this.ctx||!events.length)return;
    const t=this.ctx.currentTime+.001,b=this.fx;
    for(const e of events){
      const key=e.type+'|'+e.block+'|'+e.time+'|'+(e.detail??'');
      if(this.seen.has(key))continue;
      if(this.seen.size>1200)this.seen.delete(this.seen.values().next().value!);
      this.seen.add(key);if(this.eGain<.001)continue;
      switch(e.type){
        case 'start':this.cue('go');break;
        case 'checkpoint':this.fanfare([71,78],.072,.12);break;
        case 'trick':this.fanfare([76,80,83],.05,.10);break;
        case 'boost':this.noise(b,t,.35,.34,1270,'bandpass');this.note(b,t,115,.27,.28,'triangle',430);break;
        case 'drift':this.note(b,t,580+(e.value??0)*160,.075,.085,'triangle',1080);break;
        case 'jump':this.noise(b,t,.19,.25,2120,'bandpass');break;
        case 'landing':this.note(b,t,113,.105,.37,'sine',37);this.noise(b,t,.068,.23,680,'bandpass');break;
        case 'perfect':this.fanfare([79,86,91],.042,.13);break;
        case 'crash':this.clatter(t,11);this.noise(b,t,.24,.35,460,'lowpass');break;
        case 'respawn':this.fanfare([63,67,70,75],.046,.105);break;
        case 'finish':this.cue('finish');break;
        case 'hazard':{
          const h=(e.detail??'').toUpperCase();
          if(h.includes('DUCK')||h.includes('SOAP')){this.note(b,t,480,.12,.19,'triangle',1230,1650);this.note(b,t+.095,1070,.085,.16,'sawtooth',430,1320);}
          else if(h.includes('TOAST')){this.note(b,t,230,.13,.19,'triangle',880);this.clatter(t+.09,2);}
          else{this.clatter(t,4);this.note(b,t,150,.11,.18,'sine',61);}
          break;
        }
        case 'brick':this.clatter(t,7);break;
        case 'cannon':this.note(b,t,220,.28,.43,'sine',36);this.noise(b,t,.34,.42,1100,'lowpass');break;
        case 'spring':this.note(b,t,180,.15,.24,'triangle',710);this.note(b,t+.11,550,.18,.14,'triangle',285);break;
      }
    }
  }
  private clatter(t:number,n:number){
    for(let i=0;i<n;i++){
      const at=t+i*.021+(i%3)*.004,pan=Math.sin(i*2.4)*.38,f=540+(i*383)%1450;
      this.note(this.fx,at,f,.036+i*.002,.15/(1+i*.11),'triangle',f*.74,3700,pan);
      this.noise(this.fx,at,.026,.19/(1+i*.16),f*1.6,'bandpass',pan);
    }
  }
  private fanfare(midi:number[],step:number,a:number){
    const t=this.ctx!.currentTime+.004;
    for(let j=0;j<midi.length;j++){
      const f=440*2**((midi[j]-69)/12),last=j===midi.length-1;
      this.note(this.fx,t+j*step,f,last?.40:.15,a,'triangle',f,3200,(j%3-1)*.15);
      this.note(this.fx,t+j*step+.003,f*2,.09,a*.22,'sine');
    }
  }
  cue(name:Cue|string){
    if(!this.ctx||this.eGain<.001)return;
    const t=this.ctx.currentTime+.003;
    if(name==='go')this.fanfare([69,76],.044,.18);
    else if(name==='countdown')this.note(this.fx,t,523.25,.115,.14,'triangle',520);
    else if(name==='finish')this.fanfare([60,64,67,72,76],.095,.16);
    else if(name==='medal')this.fanfare([72,76,79,84,88],.078,.13);
    else{this.note(this.fx,t,900,.032,.105,'triangle',630);this.noise(this.fx,t,.023,.12,1900,'bandpass');}
  }
  horn(index:number){
    if(!this.ctx||this.eGain<.001)return;
    const t=this.ctx.currentTime+.004,i=Math.abs(index|0)%6,f=[315,415,555,275,730,390][i];
    this.note(this.fx,t,f,.22,.20,i%2?'triangle':'sawtooth',f*(i%2?1.36:.9),1650);
    this.note(this.fx,t+.028,f*1.26,.18,.11,'triangle',f*1.20,1320);
  }
  stop(){
    if(!this.ctx)return;
    const t=this.ctx.currentTime;
    for(const p of [this.motor.gain,this.tire.gain,this.road.gain]){p.cancelScheduledValues(t);smooth(p,0,t,.012);}
    for(const [n,env] of this.notes){
      try{
        const p=env.gain;
        if(typeof p.cancelAndHoldAtTime==='function')p.cancelAndHoldAtTime(t);
        else{const level=p.value;p.cancelScheduledValues(t);p.setValueAtTime(level,t);}
        p.linearRampToValueAtTime(0,t+.011);n.stop(t+.012);
      }catch{/* source already ended */}
    }
    this.notes.clear();
    this.active=false;this.next=0;
  }
  dispose(){
    this.stop();this.disposed=true;
    if(typeof document!=='undefined')document.removeEventListener('visibilitychange',this.visibility);
    if(typeof window!=='undefined')window.removeEventListener('pagehide',this.pageHide);
    if(this.ctx){this.motorLow.stop();this.motorHigh.stop();this.bed?.stop();this.master.disconnect();
      if(this.owned&&'close' in this.ctx&&this.ctx.state!=='closed')void this.ctx.close().catch(()=>{});}
    this.ctx=null;
  }
}
