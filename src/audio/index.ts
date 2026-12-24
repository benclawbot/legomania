import type {CarState,Settings,SimEvent,WorldId} from '../core/contracts';
import {SCORE_STEPS,engineModel,scoreStep,getSong} from './score';
import {ArcadeBank,voiceRootHz} from './arcade-voices';
import type {Drum} from './arcade-voices';
import type {SfxId} from './sfx-data';
import type {ScoreNote} from './score';

type Context=AudioContext|OfflineAudioContext;
type Cue='click'|'countdown'|'go'|'medal'|'finish';
type Parameter=AudioParam;
const clip=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
function smooth(p:Parameter,v:number,t:number,seconds=.027){p.setTargetAtTime(v,t,seconds)}
/** Original music, continuous local motor/rolling sounds and licensed embedded PCM effects. No microphone, network or media stream. */
export class AudioEngine {
  private ctx:Context|null=null;
  private owned=false;
  private master!:GainNode;private fx!:GainNode;private music!:GainNode;
  private motor!:GainNode;private motorTone!:BiquadFilterNode;private motorLow!:OscillatorNode;private motorHigh!:OscillatorNode;
  private road!:GainNode;private roadTone!:BiquadFilterNode;private tire!:GainNode;private tireTone!:BiquadFilterNode;
  private bed:AudioBufferSourceNode|null=null;private buffer!:AudioBuffer;
  private body!:GainNode;private bodySource!:AudioBufferSourceNode;private bodyTone!:BiquadFilterNode;
  private tireSource!:AudioBufferSourceNode;private boostBed!:GainNode;private boostTone!:BiquadFilterNode;
  private bank!:ArcadeBank;private trackId?:string;private menu=false;
  private previousSide=0;private previousLateral=0;private contactAt=-10;private rattleAt=-10;
  private world:WorldId='kitchen';private next=0;private step=0;private active=false;private disposed=false;
  private eGain=.8;private mGain=.45;private lastTick=-1;private gear=-1;
  private notes=new Map<AudioScheduledSourceNode,GainNode>();private activeSamples=new Map<AudioScheduledSourceNode,GainNode>();private priorSpeed=0;
  private seen=new Set<string>();
  public lastUnlockError:string|null=null;
  constructor(private provided?:Context){
    if(typeof document!=='undefined')document.addEventListener('visibilitychange',this.visibility);
    if(typeof window!=='undefined')window.addEventListener('pagehide',this.pageHide);
  }
  private visibility=()=>{if(document.hidden){this.stop();if(this.ctx)this.fadeSources(this.activeSamples,this.ctx.currentTime);}};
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
    const limiter=c.createDynamicsCompressor();limiter.threshold.value=-12;limiter.knee.value=9;limiter.ratio.value=7;
    limiter.attack.value=.002;limiter.release.value=.10;
    // Last-stage soft-knee safety ceiling, with unchanged gain below 0.68.
    // Short sampled snare/landing transients can beat compressor attack otherwise.
    const ceiling=c.createWaveShaper(),curve=new Float32Array(4097);
    for(let i=0;i<curve.length;i++){
      const x=2*i/(curve.length-1)-1,z=Math.abs(x);
      curve[i]=Math.sign(x)*(z<=.68?z:.68+.27*Math.tanh((z-.68)/.27));
    }
    ceiling.curve=curve;ceiling.oversample='none';this.master.connect(limiter).connect(ceiling).connect(c.destination);
    this.fx=c.createGain();this.music=c.createGain();this.fx.gain.value=this.eGain;this.music.gain.value=this.mGain;
    this.fx.connect(this.master);this.music.connect(this.master);this.buildMusicRoom(c);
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
    this.tire=c.createGain();this.tire.gain.value=0;this.tireTone.connect(this.tire).connect(this.fx);this.bed.start();
    this.bank=new ArcadeBank(c);this.bank.preload();
    this.tireSource=c.createBufferSource();this.tireSource.buffer=this.bank.sfx('tireLoop');this.tireSource.loop=true;
    this.tireSource.connect(this.tireTone);this.tireSource.start();
    this.bodySource=c.createBufferSource();this.bodySource.buffer=this.bank.sfx('bodyLoop');this.bodySource.loop=true;
    this.body=c.createGain();this.body.gain.value=0;this.bodyTone=c.createBiquadFilter();this.bodyTone.type='lowpass';this.bodyTone.frequency.value=2200;
    this.bodySource.connect(this.bodyTone).connect(this.body).connect(this.fx);this.bodySource.start();
    this.boostTone=c.createBiquadFilter();this.boostTone.type='bandpass';this.boostTone.frequency.value=1070;this.boostTone.Q.value=.7;
    this.boostBed=c.createGain();this.boostBed.gain.value=0;this.bed.connect(this.boostTone).connect(this.boostBed).connect(this.fx);
    this.warmScore();
  }
  /** Short stereo console-style room. Decaying, filtered taps from an original
   * generated stereo impulse; music slider controls both direct and wet paths. */
  private buildMusicRoom(c:Context){
    const high=c.createBiquadFilter();high.type='highpass';high.frequency.value=185;
    const low=c.createBiquadFilter();low.type='lowpass';low.frequency.value=6500;
    const wet=c.createGain();wet.gain.value=.32;
    const room=c.createConvolver(),len=Math.round(c.sampleRate*.55),buf=c.createBuffer(2,len,c.sampleRate);
    let seed=0x7946b5;
    for(let ch=0;ch<2;ch++){
      const b=buf.getChannelData(ch);let z=0;
      for(let j=0;j<len;j++){
        const t=j/c.sampleRate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const x=seed/2147483648-1;z+=.40*(x-z);
        b[j]=t<.022?0:z*Math.exp(-(t-.022)*10)*.034;
      }
      for(const [i,sec] of (ch?[.029,.052,.077,.121,.194]:[.023,.039,.083,.137,.217]).entries()){
        const j=Math.round(c.sampleRate*sec);
        if(j<len)b[j]+=[.28,.15,.12,.07,.045][i]*(i%2?-1:1);
      }
    }
    room.normalize=false;room.buffer=buf;
    this.music.connect(high).connect(low).connect(room).connect(wet).connect(this.master);
  }
  private warmScore(){
    if(!this.ctx)return;const s=getSong(this.world,this.trackId);
    this.bank.warmMusic([s.lead,s.bass,s.comp,'bell','pluck','piano','guitar','brass','strings','pad','subBass']);
  }
  /** Every campaign course gets an original arrangement; custom tracks retain their world theme. */
  setTrack(world:WorldId,trackId?:string){this.menu=false;this.world=world;this.trackId=trackId;this.resetRace();this.warmScore();}
  setMenu(){if(this.menu)return;this.menu=true;this.trackId='menu';this.stop();this.step=0;this.next=0;this.warmScore();}
  updateMenu(settings:Settings,_dt=0){
    this.setVolumes(settings.music,settings.effects);if(!this.ctx||this.disposed)return;
    if(!this.menu)this.setMenu();this.scheduleScore(false);
  }
  private resetRace(){
    this.stop();this.fadeSources(this.activeSamples,this.ctx?.currentTime??0);
    this.gear=-1;this.priorSpeed=0;this.previousSide=0;this.previousLateral=0;this.contactAt=-10;this.rattleAt=-10;
    this.lastTick=-1;this.seen.clear();this.step=0;this.next=0;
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
    if(this.menu){this.menu=false;this.trackId=undefined;this.resetRace();}
    if(car.tick<this.lastTick)this.resetRace();
    this.lastTick=car.tick;const now=c.currentTime;
    const v=clip(car.speed,0,110),accel=clip((v-this.priorSpeed)/Math.max(.005,dt),-35,30);
    const side=clip(car.sideSpeed,-40,40),lateral=clip(car.lateral,-20,20);
    const sideImpulse=Math.abs(side-this.previousSide),lateralChange=Math.abs(lateral-this.previousLateral);
    const dynamics=(car as CarState & {dynamics?:{rideV?:number}}).dynamics;
    const suspension=clip(Math.abs(dynamics?.rideV??0)/2.2);
    this.priorSpeed=v;this.previousSide=side;this.previousLateral=lateral;
    const m=engineModel(v,this.gear);const shifted=this.gear>=0&&m.gear!==this.gear;
    this.gear=m.gear;
    const pitch=m.hz*(car.airborne?1.07:1);
    smooth(this.motorLow.frequency,pitch,now,.025);smooth(this.motorHigh.frequency,pitch*(2.012+v*.0002),now,.028);
    const halted=car.finished||car.crashed,grounded=!halted&&!car.airborne;
    const power=halted?0:.067+.079*v/80+.019*clip(accel/18);
    smooth(this.motor.gain,power,now,shifted?.035:.024);
    smooth(this.motorTone.frequency,Math.min(3100,610+v*17+Math.max(0,accel)*16+(car.boost>0?400:0)),now,.03);
    smooth(this.roadTone.frequency,200+v*12,now,.055);
    smooth(this.road.gain,halted?0:(car.airborne?.012:.018)+.047*v/90,now,.035);
    smooth(this.tireTone.frequency,900+v*10,now,.055);
    smooth(this.tireSource.playbackRate,.8+v/100,now,.07);
    const rub=grounded?(.012+.115*clip(Math.abs(side)/9)+.16*clip(car.drift/.6))*clip(v/18):0;
    smooth(this.tire.gain,rub,now,.042);
    // A single phase-continuous body sound. Low enough to sit under the soundtrack,
    // louder during bumps/slides; no per-frame retriggering of tiny click samples.
    smooth(this.bodySource.playbackRate,.52+v/57,now,.085);
    smooth(this.bodyTone.frequency,1300+v*8,now,.065);
    smooth(this.body.gain,grounded?clip(v/8)*(.021+.043*v/80+.032*suspension+.030*clip(Math.abs(side)/8)):0,now,.055);
    smooth(this.boostTone.frequency,760+v*19,now,.045);
    smooth(this.boostBed.gain,halted?0:car.boost>0?.095:0,now,.02);
    if(shifted&&v>5&&this.eGain>.001)this.sample('clackB',now,.12,1.15);
    // Distinct low-speed kerb/body bumps even when the simulation does not emit a crash.
    // Lateral loss at the track edge + abrupt side impulse is a contact, not a drift.
    if(grounded&&v>13&&Math.abs(lateral)>5.1&&sideImpulse>2.6&&lateralChange<1.5&&now-this.contactAt>.22&&this.eGain>.001){
      this.contactAt=now;this.sample('contact',now,.19+clip(sideImpulse/14)*.12,.94,Math.sign(lateral)*.24);
      this.sample('clackA',now+.022,.19,.93);this.bodyHit('tomLow',now,.16,.74,Math.sign(lateral)*.22);
    }else if(grounded&&v>7&&suspension>.64&&now-this.rattleAt>.28&&this.eGain>.001){
      this.rattleAt=now;this.sample('clackA',now,.085+.075*suspension,.85+suspension*.22);this.bodyHit('pulse',now,.09*suspension,.94);
    }
    this.playEvents(car.events);
    this.scheduleScore(v>50);
  }
  private scheduleScore(fast:boolean){
    const now=this.ctx!.currentTime,s=getSong(this.world,this.trackId),dur=60/s.bpm/4;
    if(!this.active){this.active=true;this.next=now+.022;}
    // No old-note burst after an inactive/background tab.
    if(this.next<now-.10)this.next=now+.014;
    while(this.next<now+.18){
      if(this.mGain>.001)for(const note of scoreStep(this.world,this.step,fast,this.trackId))this.perform(note,this.next);
      this.step=(this.step+1)%SCORE_STEPS;this.next+=dur;
    }
  }
  private cleanup(source:AudioScheduledSourceNode,nodes:AudioNode[],music:boolean,env:GainNode){
    if(music)this.notes.set(source,env);
    source.onended=()=>{source.disconnect();for(const n of nodes)n.disconnect();this.notes.delete(source);this.activeSamples.delete(source);};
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
  private playBuffer(buffer:AudioBuffer,rate:number,when:number,length:number,amp:number,pan:number,bus:AudioNode,music=false,shape?:ScoreNote['shape']){
    if(!this.ctx||amp<=0)return;
    const c=this.ctx,src=c.createBufferSource(),g=c.createGain(),nodes:AudioNode[]=[g];
    src.buffer=buffer;src.playbackRate.value=clip(rate,.1,8);
    const len=Math.max(.015,Math.min(length,buffer.duration/src.playbackRate.value-.001));
    const attack=shape==='pad'?.040:shape==='legato'?.012:shape==='drum'?.0017:.004;
    const release=shape==='drum'?.024:shape==='pad'?.13:shape==='legato'?.083:shape==='pluck'?.065:len*.28;
    const hold=Math.max(Math.min(attack,len*.14)+.001,len-Math.min(release,len*.44));
    g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(amp,when+Math.min(attack,len*.14));
    g.gain.setValueAtTime(amp,when+hold);g.gain.linearRampToValueAtTime(0,when+len);
    src.connect(g);this.stereo(g,bus,pan,nodes);this.cleanup(src,nodes,music,g);
    if(!music)this.activeSamples.set(src,g);
    src.start(when);src.stop(when+len+.001);
  }
  private sample(id:SfxId,when:number,volume:number,rate=1,pan=0){
    if(!this.ctx||this.eGain<.001||this.activeSamples.size>=30)return;
    const buffer=this.bank.sfx(id);this.playBuffer(buffer,rate,when,buffer.duration/rate,volume,pan,this.fx);
  }
  /** Physical sampled hit underneath the intentionally stylized retro cue.
   * Engine/brick bank is unchanged; close-mic kick and tom add N64-era weight. */
  private bodyHit(id:Drum,when:number,volume:number,rate=1,pan=0){
    if(!this.ctx||this.eGain<.001||this.activeSamples.size>=30)return;
    const b=this.bank.drum(id);
    this.playBuffer(b,rate,when,Math.min(.42,b.duration/rate),volume,pan,this.fx,false,'drum');
  }
  private perform(n:ScoreNote,when:number){
    const t=when+n.offset;
    if(n.voice){
      const wav=this.bank.music(n.voice),length=n.length;
      this.playBuffer(wav,n.hz/voiceRootHz(n.voice),t,length,n.volume*1.24,n.pan,this.music,true,n.shape);
    }else{
      const drum=n.part as Drum;
      this.playBuffer(this.bank.drum(drum),n.rate??1,t,n.length,n.volume*1.13,n.pan,this.music,true,'drum');
    }
  }
  playEvents(events:readonly SimEvent[]){
    if(!this.ctx||!events.length)return;
    const t=this.ctx.currentTime+.004;
    for(const e of events){
      const key=e.type+'|'+e.block+'|'+e.time+'|'+(e.detail??'');
      if(this.seen.has(key))continue;
      if(this.seen.size>1200)this.seen.delete(this.seen.values().next().value!);
      this.seen.add(key);if(this.eGain<.001)continue;
      switch(e.type){
        // Reuse the shipped effects bank; no new sound material.
        case 'arcade-pickup':this.sample('checkpoint',t,.26,1.05);break;
        case 'arcade-item':if(e.detail==='shield')this.sample('perfect',t,.27,1.04);else if(e.detail==='trap')this.sample('clackB',t,.22,.91);break;
        case 'arcade-hit':this.sample(e.detail==='shield'?'clackA':'contact',t,.24,.96);break;
        case 'arcade-smash':this.sample('brick',t,.29,1.02);break;
        case 'start':this.cue('go');break;
        case 'checkpoint':this.sample('checkpoint',t,.30,.88);break;
        case 'lap':this.sample('lap',t,.36,.96);this.fanfare([69,73,76,81],.048,.10);break;
        case 'trick':this.sample('charge',t,.28,1.24);break;
        case 'boost':this.sample('boost',t,.35,.92);this.sample('charge',t+.045,.17,1.06);break;
        case 'drift':this.sample('charge',t,.23,.97+clip((e.value??1)/3)*.28);break;
        case 'jump':{
          // Specialist cannon/spring events already provide their own launch sound.
          const detail=e.detail??'';
          if(detail!=='cannon'&&detail!=='spring'){
            this.sample('jump',t,.23,detail==='toast'?1.10:1);this.sample('clackA',t+.008,.18,.92);this.bodyHit('tomHigh',t,.19,1.22);
          }break;
        }
        case 'landing':{
          const impact=clip((e.value??8)/25);
          this.sample(impact>.28?'land':'landSoft',t,.14+.18*impact,.97-impact*.16);this.bodyHit('pulse',t,.17+.24*impact,.93-impact*.22);this.bodyHit('tomLow',t+.012,.12+.10*impact,.89);
          this.sample('clackB',t+.008,.24+.13*impact,.80+impact*.15);
          if(impact>.52)this.clatter(t+.03,3,.18);break;
        }
        case 'perfect':this.sample('perfect',t+.015,.31,1.04);break;
        case 'crash':this.sample('crash',t,.30,.92);this.bodyHit('pulse',t,.34,.75);this.bodyHit('tomLow',t+.014,.28,.68);this.clatter(t+.021,8,.32);break;
        case 'respawn':this.clatter(t,3,.20);this.fanfare([63,67,70,75],.046,.12);break;
        case 'finish':this.cue('finish');break;
        case 'hazard':{
          const h=(e.detail??'').toUpperCase();
          if(h.includes('DUCK')||h.includes('SOAP'))this.sample('squeak',t,.36,.87);
          else if(h.includes('TOAST')){this.sample('spring',t,.30,.93);this.clatter(t+.07,2,.17);}
          else {this.sample('contact',t,.35,.88);this.clatter(t+.035,4,.25);}
          break;
        }
        case 'brick':this.sample('brick',t,.27,.98);this.bodyHit('clap',t,.22,.80);this.bodyHit('tomHigh',t+.020,.14,.95);this.clatter(t+.018,6,.31);break;
        case 'cannon':this.sample('cannon',t,.36,.82);this.bodyHit('pulse',t,.29,.78);this.sample('boost',t+.065,.27,1.1);break;
        case 'spring':this.sample('spring',t,.25,.87);this.bodyHit('tomHigh',t,.19,1.14);this.sample('clackA',t+.004,.20,.83);break;
      }
    }
  }
  private clatter(t:number,n:number,amp=.26){
    for(let i=0;i<n;i++)this.sample(i%2?'clackB':'clackA',t+i*.028+(i%3)*.006,amp/(1+i*.15),.83+(i%4)*.13,Math.sin(i*2.4)*.41);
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
    if(name==='go')this.sample('go',t,.34,.90);
    else if(name==='countdown')this.sample('countdown',t,.26,.94);
    else if(name==='finish')this.fanfare([60,64,67,72,76],.095,.16);
    else if(name==='medal')this.fanfare([72,76,79,84,88],.078,.13);
    else this.sample('click',t,.24,.91);
  }
  horn(index:number){
    if(!this.ctx||this.eGain<.001)return;
    const t=this.ctx.currentTime+.004,i=Math.abs(index|0)%6,f=[315,415,555,275,730,390][i];
    this.note(this.fx,t,f,.22,.20,i%2?'triangle':'sawtooth',f*(i%2?1.36:.9),1650);
    this.note(this.fx,t+.028,f*1.26,.18,.11,'triangle',f*1.20,1320);
  }
  private fadeSources(sources:Map<AudioScheduledSourceNode,GainNode>,t:number){
    for(const [n,env] of sources){
      try{
        const p=env.gain;
        if(typeof p.cancelAndHoldAtTime==='function')p.cancelAndHoldAtTime(t);
        else{const level=p.value;p.cancelScheduledValues(t);p.setValueAtTime(level,t);}
        p.linearRampToValueAtTime(0,t+.018);n.stop(t+.021);
      }catch{/* source already ended */}
    }
    sources.clear();
  }
  stop(){
    if(!this.ctx)return;
    const t=this.ctx.currentTime;
    for(const p of [this.motor.gain,this.tire.gain,this.road.gain,this.body.gain,this.boostBed.gain]){p.cancelScheduledValues(t);smooth(p,0,t,.014);}
    this.fadeSources(this.notes,t);
    this.active=false;this.next=0;
  }
  dispose(){
    this.stop();this.disposed=true;
    if(typeof document!=='undefined')document.removeEventListener('visibilitychange',this.visibility);
    if(typeof window!=='undefined')window.removeEventListener('pagehide',this.pageHide);
    if(this.ctx){this.fadeSources(this.activeSamples,this.ctx.currentTime);this.motorLow.stop();this.motorHigh.stop();this.bed?.stop();this.bodySource.stop();this.tireSource.stop();this.master.disconnect();
      if(this.owned&&'close' in this.ctx&&this.ctx.state!=='closed')void this.ctx.close().catch(()=>{});}
    this.ctx=null;
  }
}
