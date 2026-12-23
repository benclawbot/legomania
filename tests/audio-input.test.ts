import {describe,expect,it,afterEach,vi} from 'vitest';
import {SCORES,SCORE_STEPS,TRACK_SONGS,scoreStep,engineModel} from '../src/audio/score';
import {decodeSfxPcm,decodeMusicPcm,voiceRootHz,ArcadeBank} from '../src/audio/arcade-voices';
import {MUSIC_PCM,MUSIC_RATE} from '../src/audio/music-data';
import type {MusicSample} from '../src/audio/music-data';
import musicBank from '../src/audio/music-provenance.json';
import {SFX_PCM,SFX_RATE} from '../src/audio/sfx-data';
import type {SfxId} from '../src/audio/sfx-data';
import sfxManifest from '../src/audio/sfx-provenance.json';
import {AudioEngine} from '../src/audio';
import {InputManager} from '../src/input';
import {tiltDegrees,tiltSteer,deadzone} from '../src/input/axes';
import {DEFAULT_SETTINGS} from '../src/core/contracts';
import type {WorldId,Settings} from '../src/core/contracts';

describe('original four-world score and motor',()=>{
  it('loops four distinct 16-bar patterns, changes timbre and stays within the tempo brief',()=>{
    const signatures=new Set<string>();
    for(const w of Object.keys(SCORES) as WorldId[]){
      expect(SCORES[w].bpm).toBeGreaterThanOrEqual(130);expect(SCORES[w].bpm).toBeLessThanOrEqual(160);
      const song=Array.from({length:SCORE_STEPS},(_,i)=>scoreStep(w,i,false));
      expect(song).toEqual(Array.from({length:SCORE_STEPS},(_,i)=>scoreStep(w,i+SCORE_STEPS,false)));signatures.add(JSON.stringify(song));
      const high=Array.from({length:SCORE_STEPS},(_,i)=>scoreStep(w,i,true)).flat();
      expect(high.filter(n=>n.part==='hat').length).toBeGreaterThan(16);
      expect(song.flat().some(n=>n.part==='kick'||n.part==='snare'||n.part==='hat')).toBe(false);
      expect(high.every(n=>n.hz>=20&&n.hz<20000&&n.volume>0&&n.length>0)).toBe(true);
    }expect(signatures.size).toBe(4);
  });
  it('provides twelve individually authored 16-bit course songs and a separate menu',()=>{
    const ids=Object.keys(TRACK_SONGS),hooks=new Set<string>(),grooves=new Set<string>(),signatures=new Set<string>();
    expect(ids.length).toBe(13);
    for(const id of ids){
      const world:WorldId=id[0]==='K'?'kitchen':id[0]==='Y'?'yard':id[0]==='A'?'attic':'bath';
      const music=TRACK_SONGS[id];
      hooks.add(JSON.stringify(music.hook));grooves.add(music.groove);
      expect(music.roots).toHaveLength(16);
      expect(music.hook).toHaveLength(16);expect(music.answer).toHaveLength(16);expect(music.bridge).toHaveLength(16);
      const score=Array.from({length:SCORE_STEPS},(_,i)=>scoreStep(world,i,false,id));
      const phrase=(bar:number)=>score.slice(bar*16,(bar+1)*16).flatMap(a=>a.filter(n=>n.part==='lead'));
      expect(phrase(0).length).toBeGreaterThan(2);expect(phrase(8)).not.toEqual(phrase(0));
      expect(score).toEqual(Array.from({length:SCORE_STEPS},(_,i)=>scoreStep(world,i+SCORE_STEPS,false,id)));
      signatures.add(JSON.stringify(score.flat().map(n=>[n.part,n.voice,n.hz,n.length])));
    }
    expect(hooks.size).toBe(13);expect(grooves.size).toBe(13);expect(signatures.size).toBe(13);
    expect(TRACK_SONGS.menu.bpm).toBeLessThan(130);
  });
  it('decodes 15 real CC0 recorded 32kHz instruments with verified pitched sample roots',()=>{
    expect(MUSIC_RATE).toBe(32000);
    const ids=Object.keys(MUSIC_PCM) as MusicSample[];
    expect(ids).toHaveLength(15);
    expect(ArcadeBank.sizes().recorded).toBe(15);
    const unique=new Set<string>();
    for(const id of ids){const x=decodeMusicPcm(id),meta=musicBank.sources[id];
      expect(x.length).toBe(meta.frames);expect(meta.sourceSha256).toMatch(/^[a-f0-9]{64}$/);
      unique.add(meta.pcmSha256);let peak=0,energy=0;
      for(const v of x){if(!Number.isFinite(v))throw Error('invalid recorded sample '+id);energy+=v*v;peak=Math.max(peak,Math.abs(v));}
      expect(peak).toBeGreaterThan(.83);expect(peak).toBeLessThan(.88);expect(energy/x.length).toBeGreaterThan(.0001);
      expect(Math.abs(x[0])).toBeLessThan(.002);expect(Math.abs(x[x.length-1])).toBeLessThan(.002);
    }
    expect(unique.size).toBe(15);
    // VSCO/VCSL naming vs MIDI convention measured directly from source wave fundamentals.
    expect(voiceRootHz('brass')).toBeCloseTo(1046.5,1);
    expect(voiceRootHz('strings')).toBeCloseTo(523.251,1);
    expect(voiceRootHz('bass')).toBeCloseTo(65.406,1);
    expect(voiceRootHz('guitar')).toBeCloseTo(261.626,1);
  });
  it('arranges real drums, long string beds and harmonized choruses at ordinary driving speed',()=>{
    for(const id of Object.keys(TRACK_SONGS).filter(v=>v!=='menu')){
      const w:WorldId=id[0]==='K'?'kitchen':id[0]==='Y'?'yard':id[0]==='A'?'attic':'bath';
      const notes=Array.from({length:SCORE_STEPS},(_,i)=>scoreStep(w,i,false,id)).flat();
      expect(notes.some(n=>n.part==='pulse')).toBe(true);
      expect(notes.some(n=>n.part==='clap')).toBe(true);
      expect(notes.some(n=>n.part==='tomHigh'||n.part==='tomLow')).toBe(true);
      expect(notes.some(n=>n.part==='pad'&&n.length>1)).toBe(true);
      expect(notes.some(n=>n.part==='lead'&&n.length>.20)).toBe(true);
      expect(notes.some(n=>n.part==='counter'&&n.length>.12)).toBe(true);
    }
  });
  it('decodes a local 21-effect bank; authored jumps/impacts and chassis loops are distinct, finite, de-clicked',()=>{
    expect(SFX_RATE).toBe(22050);const ids=Object.keys(SFX_PCM) as SfxId[],peaks=new Set<string>();
    expect(ids).toHaveLength(21);
    for(const id of ids){
      const b=decodeSfxPcm(id),m=sfxManifest.samples[id];
      expect(b.length).toBe(m.frames);let peak=0,rms=0;
      for(const x of b){if(!Number.isFinite(x))throw new Error('non-finite audio: '+id);peak=Math.max(peak,Math.abs(x));rms+=x*x;}
      expect(peak).toBeGreaterThan(.77);expect(peak).toBeLessThan(.9);expect(Math.sqrt(rms/b.length)).toBeGreaterThan(.025);
      expect(Math.abs(b[0]-b[b.length-1])).toBeLessThan(id.endsWith('Loop')?.20:.005);peaks.add(m.pcmSha256);
    }
    expect(peaks.size).toBe(ids.length);
  });
  it('revs and drops pitch in each of five virtual gears, with downshift hysteresis',()=>{
    expect(engineModel(0).gear).toBe(0);expect(engineModel(108).gear).toBe(4);
    for(const edge of [14,28,43,59]){const a=engineModel(edge-.01),b=engineModel(edge);expect(a.rpm).toBeGreaterThan(b.rpm);expect(b.gear).toBe(a.gear+1);expect(engineModel(edge-.5,b.gear).gear).toBe(b.gear);}
    expect(engineModel(NaN).hz).toBeGreaterThan(0);
  });
  it('is safely silent on devices without Web Audio',async()=>{
    const audio=new AudioEngine();await expect(audio.unlock()).resolves.toBeUndefined();
    expect(audio.lastUnlockError).toMatch(/unavailable/i);expect(()=>{audio.setTrack('attic');audio.playEvents([{type:'spring',block:2,time:1}]);audio.horn(2);audio.stop();audio.dispose();}).not.toThrow();
  });
});
describe('tilt axes',()=>{
  it('maps pressure and deadzones; follows primary and secondary landscape orientation, calibrates before steering',()=>{
    expect(deadzone(.1)).toBe(0);expect(deadzone(-1)).toBe(-1);expect(deadzone(Infinity)).toBe(0);
    expect(tiltDegrees(30,0,90)).toBeCloseTo(30);expect(tiltDegrees(30,0,270)).toBeCloseTo(-30);
    expect(tiltDegrees(0,30,0)).toBeCloseTo(30);expect(tiltDegrees(0,30,180)).toBeCloseTo(-30);
    expect(tiltSteer(13,13,2)).toBe(0);expect(tiltSteer(22,10,2)).toBeGreaterThan(tiltSteer(22,10,1));
  });
});

type Listener=(e:any)=>void;
class Target {
  handlers=new Map<string,Set<Listener>>();
  addEventListener(k:string,l:Listener){const v=this.handlers.get(k)??new Set();v.add(l);this.handlers.set(k,v);}
  removeEventListener(k:string,l:Listener){this.handlers.get(k)?.delete(l);}
  emit(k:string,o:Record<string,unknown>={}){
    const e={type:k,target:null,preventDefault(){},stopPropagation(){},...o};
    for(const l of this.handlers.get(k)??[])l(e);
  }
}
class ElementStub extends Target{
  dataset:Record<string,string>={};attrs:Record<string,string>={};children:ElementStub[]=[];hidden=false; className='';parent?:ElementStub;
  append(...els:ElementStub[]){for(const el of els){this.children.push(el);el.parent=this;}}
  setAttribute(k:string,v:string){this.attrs[k]=v;}
  closest(selector:string){if(selector.includes('data-drive')&&this.dataset.drive)return this;return null;}
  setPointerCapture(){}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);}
}
function harness(touch=false){
  const win=Object.assign(new Target(),{matchMedia:()=>({matches:touch}),DeviceOrientationEvent:{}});
  const doc=Object.assign(new Target(),{hidden:false,createElement:()=>new ElementStub(),elementFromPoint:()=>null});
  const pads:{connected:boolean;index:number;axes:number[];buttons:{pressed:boolean;value:number}[]}[]=[];
  vi.stubGlobal('window',win);vi.stubGlobal('document',doc);vi.stubGlobal('screen',{orientation:{angle:90}});
  vi.stubGlobal('navigator',{maxTouchPoints:touch?5:0,getGamepads:()=>pads});
  const cb={restart:vi.fn(),respawn:vi.fn(),pause:vi.fn(),camera:vi.fn()};
  const host=new ElementStub(), manager=new InputManager(host as unknown as HTMLElement,cb);manager.setActive(true);
  const layer=host.children[1],button=(role:string)=>[...layer.children,...layer.children.flatMap(c=>c.children)].find(b=>b.dataset.drive===role)!;
  const key=(type:string,code:string)=>win.emit(type,{code,repeat:false});
  return {win,doc,pads,cb,host,manager,layer,button,key,s:{...DEFAULT_SETTINGS,keys:{...DEFAULT_SETTINGS.keys}} as Settings};
}
afterEach(()=>vi.unstubAllGlobals());
describe('input manager on actual public control paths',()=>{
  it('feeds assisted frames by default, preserves Classic on opt-out and neutralizes a thumb dragged off the arrows',()=>{
    const h=harness(true);
    expect(h.manager.read(h.s).assist).toBe(true);h.s.steeringAssist=false;
    h.layer.emit('pointerdown',{target:h.button('left'),pointerId:4,clientX:22,clientY:33});
    expect(h.manager.read(h.s)).toMatchObject({steer:-1,throttle:1});expect(h.manager.read(h.s).assist).toBeUndefined();
    h.layer.emit('pointermove',{pointerId:4,clientX:200,clientY:150});expect(h.manager.read(h.s).steer).toBe(0);
    expect(h.button('left').attrs['aria-pressed']).toBe('false');
    // A captured finger may re-enter on the opposite arrow without a fresh tap.
    Object.assign(h.doc,{elementFromPoint:()=>h.button('right')});
    h.layer.emit('pointermove',{pointerId:4,clientX:63,clientY:33});
    expect(h.manager.read(h.s).steer).toBe(1);h.layer.emit('pointerup',{pointerId:4});
    expect(h.manager.read(h.s).steer).toBe(0);
  });
  it('respects race focus, key rebinding, one-shot commands and release on blur',()=>{
    const h=harness();let a=h.manager.read(h.s);expect(a.throttle).toBe(0);
    h.key('keydown','KeyW');h.key('keydown','ArrowLeft');a=h.manager.read(h.s);expect([a.throttle,a.steer]).toEqual([1,-1]);
    h.key('keydown','KeyR');h.key('keydown','KeyR');expect(h.cb.restart).toHaveBeenCalledTimes(1);
    h.win.emit('blur');a=h.manager.read(h.s);expect([a.throttle,a.steer]).toEqual([0,0]);
    h.s.keys.gas='KeyZ';h.manager.read(h.s);h.key('keydown','KeyW');expect(h.manager.read(h.s).throttle).toBe(0);
    h.key('keydown','KeyZ');expect(h.manager.read(h.s).throttle).toBe(1);
    h.manager.setActive(false);h.key('keydown','KeyR');expect(h.cb.restart).toHaveBeenCalledTimes(1);expect(h.manager.read(h.s).throttle).toBe(0);
    h.manager.dispose();expect(h.host.children).toHaveLength(0);
  });
  it('supports simultaneous touch steering/brake, release, optional gas and aerial swipes',()=>{
    const h=harness(true);expect(h.manager.read(h.s).throttle).toBe(1);
    const down=(id:number,role:string,x=25,y=30)=>h.layer.emit('pointerdown',{target:h.button(role),pointerId:id,clientX:x,clientY:y});
    down(3,'left');down(7,'brake');
    let a=h.manager.read(h.s);expect([a.steer,a.brake,a.throttle]).toEqual([-1,1,0]);
    h.layer.emit('pointercancel',{pointerId:7});expect(h.manager.read(h.s).throttle).toBe(1);
    h.layer.emit('pointerup',{pointerId:3});h.s.autoThrottle=false;expect(h.manager.read(h.s).throttle).toBe(0);
    down(2,'gas');h.manager.setAirborne(true);down(6,'air');
    h.layer.emit('pointermove',{pointerId:6,clientX:94,clientY:-25});a=h.manager.read(h.s);expect([a.roll,a.pitch,a.throttle]).toEqual([1,1,1]);
    h.win.emit('blur');a=h.manager.read(h.s);expect([a.roll,a.pitch,a.throttle]).toEqual([0,0,0]);
  });
  it('samples real Gamepad API layout continuously while actions activate once per press',()=>{
    const h=harness();const p={connected:true,index:0,axes:[.55,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};h.pads.push(p);
    p.buttons[7].value=.83;p.buttons[6].value=.21;let a=h.manager.read(h.s);
    expect(a.steer).toBeGreaterThan(.35);expect(a.throttle).toBe(.83);expect(a.brake).toBe(.21);
    for(const [i,cb] of [[3,'restart'],[1,'respawn'],[11,'camera'],[9,'pause']] as const){
      p.buttons[i].pressed=true;h.manager.read(h.s);h.manager.read(h.s);expect(h.cb[cb]).toHaveBeenCalledTimes(1);p.buttons[i].pressed=false;h.manager.read(h.s);
    }
    h.pads.pop();a=h.manager.read(h.s);expect(a.throttle).toBe(0);
  });
  it('retains manual arrows until real sensor samples; calibrates neutral and supports reset',async()=>{
    const h=harness(true);h.s.tilt=true;expect(await h.manager.requestTilt()).toBe(true);
    h.manager.read(h.s);expect(h.button('left').parent?.hidden).toBe(false);
    h.win.emit('deviceorientation',{beta:12,gamma:0});expect(h.manager.read(h.s).steer).toBeCloseTo(0);
    h.win.emit('deviceorientation',{beta:29,gamma:0});expect(h.manager.read(h.s).steer).toBeGreaterThan(.4);
    expect(h.button('left').parent?.hidden).toBe(true);h.manager.calibrate();expect(h.manager.read(h.s).steer).toBe(0);
  });
});
