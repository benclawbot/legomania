import {DEFAULT_SETTINGS,EMPTY_INPUT} from '../core/contracts';
import type {InputFrame,Settings} from '../core/contracts';
import {deadzone,tiltDegrees,tiltSteer} from './axes';

type Callbacks={restart:()=>void;respawn:()=>void;camera:()=>void;pause:()=>void};
type PadRole='left'|'right'|'brake'|'gas'|'air'|'hop'|'item';
interface Finger {role:PadRole;steerContact?:boolean;x:number;y:number;nowX:number;nowY:number}
const reserved:Record<string,string[]>={left:['KeyA'],right:['KeyD'],gas:['KeyW'],brake:['KeyS'],restart:['Backspace'],respawn:[],camera:[],pause:[],pitchup:['KeyI'],pitchdown:['KeyK'],rollleft:['KeyQ'],rollright:['KeyE'],hop:['Space'],item:['KeyF']};
const activeInput=(target:EventTarget|null)=>{
  const t=target as Element|null;return !!t?.closest?.('input,textarea,select,[contenteditable="true"]');
};
const styleText=`
.lm-drive-input{--lm-foam:#fff9e7;position:absolute;inset:0;z-index:5;pointer-events:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;overflow:hidden}
.lm-drive-input[hidden],.lm-drive-input [hidden]{display:none!important}
.lm-drive-input .lm-wheelgroup,.lm-drive-input .lm-pedals{position:absolute;bottom:max(15px,env(safe-area-inset-bottom));display:flex;align-items:flex-end;gap:8px}
.lm-drive-input .lm-wheelgroup{left:max(17px,env(safe-area-inset-left))}.lm-drive-input .lm-pedals{right:max(17px,env(safe-area-inset-right))}
.lm-drive-input button{display:grid;place-items:center;width:clamp(52px,8vw,76px);height:clamp(48px,9vh,64px);padding:0;border-radius:13px;border:1px solid #fff9d877;border-bottom:4px solid #071b30a6;
background:#183349ac;color:var(--lm-foam);font:800 12px/1 system-ui,sans-serif;letter-spacing:.055em;box-shadow:inset 0 1px 0 #ffffff38;pointer-events:auto;touch-action:none}
.lm-drive-input button.lm-brake{background:#b93743d9;width:clamp(68px,11vw,90px)}.lm-drive-input button.lm-gas{background:#0e856bd9}
.lm-drive-input .lm-arcadepad{position:absolute;right:max(17px,env(safe-area-inset-right));bottom:calc(max(15px,env(safe-area-inset-bottom)) + clamp(55px,10vh,73px));display:flex;gap:7px}.lm-drive-input .lm-arcadepad button{width:clamp(50px,7vw,63px);height:clamp(43px,7vh,50px);background:#195497df}.lm-drive-input .lm-arcadepad .lm-item{background:#7a32a9e6}.lm-drive-input .lm-arcadepad .lm-item[data-item=none]{opacity:.62}.lm-drive-input .lm-arcadepad .lm-item[data-item=turbo]{background:#075dd9}.lm-drive-input .lm-arcadepad .lm-item[data-item=shield]{background:#008f83}.lm-drive-input .lm-arcadepad .lm-item[data-item=trap]{background:#b14d10}
.lm-drive-input button[aria-pressed=true]{background:#fff0bc;color:#162b40;transform:translateY(2px);border-bottom-width:2px}
.lm-drive-input .lm-arr{border:solid currentColor;border-width:0 4px 4px 0;width:13px;height:13px;display:block;transform:rotate(135deg);margin-left:5px}.lm-drive-input .lm-arr.right{transform:rotate(-45deg);margin-left:-5px}
.lm-drive-input .lm-air{position:absolute;bottom:max(15px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:clamp(76px,18vw,145px);height:clamp(45px,9.5vh,70px);border-radius:100px;letter-spacing:.05em;font-size:11px;background:#17294191;border:1px dashed #fff9e777}
.lm-drive-input .lm-air[aria-pressed=true]{transform:translateX(-50%);background:#213c56d9;color:white}
.lm-drive-input .lm-air small{font-size:9px;font-weight:650;opacity:.76;letter-spacing:.05em}
@media(max-width:420px){.lm-drive-input .lm-wheelgroup,.lm-drive-input .lm-pedals{gap:6px}.lm-drive-input .lm-wheelgroup{left:max(10px,env(safe-area-inset-left))}.lm-drive-input .lm-pedals{right:max(10px,env(safe-area-inset-right))}.lm-drive-input button{width:clamp(48px,14vw,58px);min-height:55px}.lm-drive-input .lm-brake{width:64px!important}.lm-drive-input .lm-air{width:62px}}
@media(max-width:359px){.lm-drive-input .lm-air{bottom:calc(max(15px,env(safe-area-inset-bottom)) + 62px)}}
`;
export class InputManager {
  private layer:HTMLDivElement;
  private touch=new Map<number,Finger>();
  private keys=new Set<string>();private padButtons=new Set<number>();
  private settings:Settings=DEFAULT_SETTINGS;private active=false;private arcade=false;
  private modality:'touch'|'keyboard'|'gamepad';
  private lastPad=-1;private skipPadEdges=true;
  private sensorLive=false;private gotSensor=false;private calibrationPending=true;private neutral=0;private sensor=0;private sensorAt=-1e6;private orientAngle=0;
  private air=false;private touchScreen:boolean;private mapKey:string='';
  private buttons=new Map<PadRole,HTMLButtonElement>();private group:HTMLDivElement;private css:HTMLStyleElement;
  private win=window;
  constructor(private host:HTMLElement,private callbacks:Callbacks){
    this.touchScreen=!!navigator.maxTouchPoints||!!window.matchMedia?.('(pointer:coarse)').matches;
    this.modality=this.touchScreen?'touch':'keyboard';
    this.css=document.createElement('style');this.css.textContent=styleText;host.append(this.css);
    this.layer=document.createElement('div');this.layer.className='lm-drive-input';this.layer.hidden=true;
    this.group=document.createElement('div');this.group.className='lm-wheelgroup';this.layer.append(this.group);
    const pedals=document.createElement('div');pedals.className='lm-pedals';this.layer.append(pedals);
    const extras=document.createElement('div');extras.className='lm-arcadepad';this.layer.append(extras);
    for(const a of ['left','right','gas','brake','air','hop','item'] as PadRole[]){
      const b=document.createElement('button');b.type='button';b.tabIndex=-1;b.dataset.drive=a;b.className='lm-'+a;
      b.setAttribute('aria-label',({left:'Steer left',right:'Steer right',gas:'Accelerate',brake:'Brake / drift / air brake',air:'Drag for aerial tricks',hop:'Hop',item:'Use held item'})[a]);b.setAttribute('aria-pressed','false');
      if(a==='left'||a==='right'){const span=document.createElement('span');span.className='lm-arr '+a;b.append(span);this.group.append(b);}
      else if(a==='air'){b.innerHTML='<span>STUNT</span><small>SWIPE</small>';this.layer.append(b);}
      else if(a==='hop'||a==='item'){b.textContent=a==='hop'?'HOP':'ITEM';extras.append(b);}
      else{b.textContent=a==='gas'?'GAS':'BRAKE';pedals.append(b);}
      this.buttons.set(a,b);if(a==='hop'||a==='item')b.hidden=true;
    }
    this.host.append(this.layer);
    this.layer.addEventListener('pointerdown',this.pointerDown);
    this.layer.addEventListener('pointermove',this.pointerMove);
    this.layer.addEventListener('pointerup',this.pointerEnd);this.layer.addEventListener('pointercancel',this.pointerEnd);this.layer.addEventListener('lostpointercapture',this.pointerEnd);
    this.layer.addEventListener('contextmenu',this.contextMenu);
    this.win.addEventListener('keydown',this.keyDown);this.win.addEventListener('keyup',this.keyUp);
    this.win.addEventListener('blur',this.reset);this.win.addEventListener('pagehide',this.reset);
    document.addEventListener('visibilitychange',this.visibility);
    this.win.addEventListener('gamepaddisconnected',this.padDisconnect);
  }
  private visibility=()=>{if(document.hidden)this.reset();};
  private contextMenu=(e:Event)=>e.preventDefault();
  private reset=()=>{this.keys.clear();this.touch.clear();this.padButtons.clear();this.skipPadEdges=true;this.paintTouches();};
  private padDisconnect=(e:GamepadEvent)=>{if(e.gamepad.index===this.lastPad){this.lastPad=-1;this.padButtons.clear();this.skipPadEdges=true;this.modality=this.touchScreen?'touch':'keyboard';}};
  setActive(active:boolean){
    if(this.active===active)return;this.active=active;this.reset();this.updateUI();
  }
  setArcadeItem(item:'turbo'|'shield'|'trap'|null){const b=this.buttons.get('item')!;const text=item?item.toUpperCase():'ITEM';if(b.textContent!==text)b.textContent=text;b.dataset.item=item??'none';b.setAttribute('aria-label',item?'Use '+item:'No item held');}
  setArcade(active:boolean){if(this.arcade===active)return;this.arcade=active;this.reset();this.updateUI();}
  setAirborne(airborne:boolean){
    if(airborne===this.air)return;this.air=airborne;
    if(!airborne)for(const [id,t] of this.touch)if(t.role==='air')this.touch.delete(id);
    this.updateUI();
  }
  private fits(action:string,code:string):boolean {
    const k=this.settings.keys?.[action];
    if(k===code)return true;
    // WASD/arrow aliases are defaults, not permanent shortcuts that conflict with remaps.
    if(k!==undefined&&k!==DEFAULT_SETTINGS.keys[action])return false;
    return reserved[action]?.includes(code)??false;
  }
  private relevant(code:string){return Object.keys(reserved).some(a=>(this.arcade||a!=='hop'&&a!=='item')&&this.fits(a,code));}
  private keyDown=(e:KeyboardEvent)=>{
    if(!this.active||e.defaultPrevented||activeInput(e.target)||e.altKey||e.ctrlKey||e.metaKey||!this.relevant(e.code))return;
    e.preventDefault();this.modality='keyboard';const was=this.keys.has(e.code);this.keys.add(e.code);
    if(!was&&!e.repeat){
      for(const a of ['restart','respawn','camera','pause'] as (keyof Callbacks)[])if(this.fits(a,e.code)){this.callbacks[a]();break;}
    }
  };
  private keyUp=(e:KeyboardEvent)=>{if(this.active&&this.keys.has(e.code)&&!activeInput(e.target))e.preventDefault();this.keys.delete(e.code);};
  private pointerDown=(e:PointerEvent)=>{
    if(!this.active)return;const button=(e.target as HTMLElement|null)?.closest<HTMLButtonElement>('button[data-drive]');
    if(!button)return;e.preventDefault();e.stopPropagation();this.modality='touch';
    const role=button.dataset.drive as PadRole;
    this.touch.set(e.pointerId,{role,x:e.clientX,y:e.clientY,nowX:e.clientX,nowY:e.clientY});
    try{this.layer.setPointerCapture(e.pointerId);}catch{/* synthetic events have no capture target */}
    this.paintTouches();
  };
  private pointerMove=(e:PointerEvent)=>{
    const t=this.touch.get(e.pointerId);if(!t)return;e.preventDefault();
    t.nowX=e.clientX;t.nowY=e.clientY;
    if(t.role==='left'||t.role==='right'){
      if(typeof document.elementFromPoint==='function'){
        const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('button[data-drive]')?.dataset.drive;
        t.steerContact=hit==='left'||hit==='right';
        if(hit==='left'||hit==='right')t.role=hit;
      }
    }
    this.paintTouches();
  };
  private pointerEnd=(e:PointerEvent)=>{if(this.touch.delete(e.pointerId)){e.preventDefault();this.paintTouches();}};
  private paintTouches(){for(const [r,b] of this.buttons)b.setAttribute('aria-pressed',String(Array.from(this.touch.values()).some(t=>t.role===r&&t.steerContact!==false)));}
  private screenAngle(){const w=window as typeof window&{orientation?:number};return Number(screen.orientation?.angle??w.orientation??0);}
  private orientation=(e:DeviceOrientationEvent)=>{
    if(e.beta==null||e.gamma==null||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;
    const angle=this.screenAngle();this.sensor=tiltDegrees(e.beta,e.gamma,angle);this.sensorAt=performance.now();
    const changed=!this.gotSensor||angle!==this.orientAngle;
    if(this.calibrationPending||changed){this.neutral=this.sensor;this.calibrationPending=false;}
    this.gotSensor=true;this.orientAngle=angle;if(changed)this.updateUI();
  };
  async requestTilt():Promise<boolean>{
    if(typeof window.DeviceOrientationEvent==='undefined')return false;
    const event=window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {requestPermission?:()=>Promise<string>};
    try{
      if(event.requestPermission&&await event.requestPermission()!=='granted')return false;
      if(!this.sensorLive){
        this.win.addEventListener('deviceorientation',this.orientation,{passive:true});
        this.sensorLive=true;
      }
      this.calibrate();return true;
    }catch{return false;}
  }
  calibrate(){
    this.calibrationPending=true;
    if(this.gotSensor&&performance.now()-this.sensorAt<1000){this.neutral=this.sensor;this.calibrationPending=false;}
  }
  private hasTilt(){return this.settings.tilt&&this.gotSensor&&performance.now()-this.sensorAt<1500;}
  private updateUI(){
    const show=this.active&&this.touchScreen,tilt=this.hasTilt(),gas=!this.settings.autoThrottle;
    const key=[show,tilt,gas,this.air,this.arcade].join(':');if(key===this.mapKey)return;this.mapKey=key;
    this.layer.hidden=!show;this.group.hidden=tilt;this.buttons.get('gas')!.hidden=!gas;this.buttons.get('air')!.hidden=!this.air;this.buttons.get('hop')!.hidden=!this.arcade;this.buttons.get('item')!.hidden=!this.arcade;
  }
  private action(a:string){for(const k of this.keys)if(this.fits(a,k))return true;return false;}
  private getPad():Gamepad|null{
    try{
      const pads=Array.from(navigator.getGamepads?.()??[]).filter((p):p is Gamepad=>!!p&&p.connected!==false);
      const live=pads.find(p=>p.buttons.some(b=>b.value>.12||b.pressed)||p.axes.some(a=>Math.abs(a)>.2));
      return live??pads.find(p=>p.index===this.lastPad)??pads[0]??null;
    }catch{return null;}
  }
  read(settings:Settings):InputFrame{
    this.settings=settings;this.updateUI();if(!this.active)return {...EMPTY_INPUT};
    const p=this.getPad();let gpSteer=0,gpGas=0,gpBrake=0,gpPitch=0,gpRoll=0,gpHop=false,gpItem=false;
    if(p){
      if(p.index!==this.lastPad){this.lastPad=p.index;this.skipPadEdges=true;this.padButtons.clear();}
      const down=(i:number)=>!!p.buttons[i]?.pressed||(p.buttons[i]?.value??0)>.52;
      const trigger=(i:number)=>{const n=p.buttons[i];return n?Math.min(1,Math.max(0,n.value||(n.pressed?1:0))):0;};
      gpSteer=deadzone(p.axes[0]??0);gpGas=trigger(7);gpBrake=trigger(6);
      gpHop=down(0);gpItem=down(2);gpPitch=-deadzone(p.axes[3]??0,.16);gpRoll=deadzone(p.axes[2]??0,.16);
      const current=new Set<number>();for(let i=0;i<p.buttons.length;i++)if(down(i))current.add(i);
      const bindings:[number,keyof Callbacks][]=[[3,'restart'],[1,'respawn'],[11,'camera'],[9,'pause']];
      const previous=this.padButtons,suppress=this.skipPadEdges;
      this.padButtons=current;this.skipPadEdges=false;
      if(gpSteer||gpGas>.04||gpBrake>.04||gpPitch||gpRoll||current.size)this.modality='gamepad';
      if(!suppress)for(const [i,a] of bindings)if(current.has(i)&&!previous.has(i)){
        this.callbacks[a]();if(!this.active)return {...EMPTY_INPUT};
      }
    }else{this.padButtons.clear();this.skipPadEdges=true;}
    const fingers=Array.from(this.touch.values());
    const pressed=(r:PadRole)=>fingers.some(f=>f.role===r&&f.steerContact!==false);
    const kSteer=Number(this.action('right'))-Number(this.action('left')),tSteer=Number(pressed('right'))-Number(pressed('left'));
    const brake=Math.max(this.action('brake')?1:0,pressed('brake')?1:0,gpBrake);
    const auto=this.touchScreen&&settings.autoThrottle&&this.modality==='touch';
    const throttle=Math.max(this.action('gas')?1:0,pressed('gas')?1:0,gpGas,auto&&(brake<.12||this.arcade&&(Math.abs(kSteer||tSteer||gpSteer)>.20||this.hasTilt()&&Math.abs(tiltSteer(this.sensor,this.neutral,settings.sensitivity))>.20))?1:0);
    const tilt=this.modality==='touch'&&this.hasTilt()?tiltSteer(this.sensor,this.neutral,settings.sensitivity):0;
    const air=fingers.find(f=>f.role==='air'),cl=(v:number)=>Math.max(-1,Math.min(1,v));
    return {steer:cl(kSteer||tSteer||gpSteer||tilt),throttle,brake,...(settings.steeringAssist!==false?{assist:true}:{}),
      ...(this.arcade?{arcade:true,hop:this.action('hop')||pressed('hop')||gpHop,useItem:this.action('item')||pressed('item')||gpItem}:{}),
      pitch:cl(Number(this.action('pitchup'))-Number(this.action('pitchdown'))||gpPitch||(air?(air.y-air.nowY)/42:0)),
      roll:cl(Number(this.action('rollright'))-Number(this.action('rollleft'))||gpRoll||(air?(air.nowX-air.x)/42:0))};
  }
  dispose(){
    this.setActive(false);
    this.win.removeEventListener('keydown',this.keyDown);this.win.removeEventListener('keyup',this.keyUp);
    this.win.removeEventListener('blur',this.reset);this.win.removeEventListener('pagehide',this.reset);this.win.removeEventListener('gamepaddisconnected',this.padDisconnect);
    this.win.removeEventListener('deviceorientation',this.orientation);document.removeEventListener('visibilitychange',this.visibility);
    this.layer.remove();this.css.remove();
  }
}
