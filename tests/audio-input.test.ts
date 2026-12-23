import {describe,expect,it,afterEach,vi} from 'vitest';
import {SCORES,scoreStep,engineModel} from '../src/audio/score';
import {AudioEngine} from '../src/audio';
import {InputManager} from '../src/input';
import {tiltDegrees,tiltSteer,deadzone} from '../src/input/axes';
import {DEFAULT_SETTINGS} from '../src/core/contracts';
import type {WorldId,Settings} from '../src/core/contracts';

describe('original four-world score and motor',()=>{
  it('loops four distinct 64-sixteenth patterns, changes timbre and stays within the tempo brief',()=>{
    const signatures=new Set<string>();
    for(const w of Object.keys(SCORES) as WorldId[]){
      expect(SCORES[w].bpm).toBeGreaterThanOrEqual(130);expect(SCORES[w].bpm).toBeLessThanOrEqual(160);
      const song=Array.from({length:64},(_,i)=>scoreStep(w,i,false));
      expect(song).toEqual(Array.from({length:64},(_,i)=>scoreStep(w,i+64,false)));signatures.add(JSON.stringify(song));
      const high=Array.from({length:64},(_,i)=>scoreStep(w,i,true)).flat();
      expect(high.filter(n=>n.part==='hat').length).toBeGreaterThan(16);
      expect(song.flat().some(n=>n.part==='kick'||n.part==='snare'||n.part==='hat')).toBe(false);
      expect(high.every(n=>n.hz>=20&&n.hz<20000&&n.volume>0&&n.length>0)).toBe(true);
    }expect(signatures.size).toBe(4);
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
