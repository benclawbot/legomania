export * from './types';
export {OnlineRoom} from './room';
import {OnlineRoom} from './room';
import type {TrackMeta} from '../core/contracts';
import type {RoomLaps,RoomMode} from './types';
import {esc,icon} from '../ui/components';
import './style.css';
interface LobbyCallbacks{onBack:()=>void;onStart:(room:OnlineRoom)=>void}
export function openOnlineLobby(host:HTMLElement,tracks:readonly TrackMeta[],callbacks:LobbyCallbacks):()=>void{
 let room:OnlineRoom|null=null,alive=true,handed=false,busy=false,off=()=>{},offError=()=>{};
 const abort=new AbortController(),wrap=document.createElement('section');wrap.className='lm-online lm-ui';wrap.setAttribute('aria-label','Online rooms');host.replaceChildren(wrap);
 const find=(selector:string)=>wrap.querySelector<HTMLElement>(selector)!;
 const message=(text:string)=>{const e=wrap.querySelector<HTMLElement>('[data-online-status]');if(e)e.textContent=text;};
 const common='<header class="lm-online-header"><button type="button" class="lm-btn" data-online="back">'+icon('back')+' Main menu</button><span class="lm-kicker">BRICK FESTIVAL / LIVE ROOMS</span></header>';
 function home(){wrap.innerHTML=common+'<div class="lm-online-panel"><h1>Race with friends</h1><p>Share a room code and drive the same course together. Your cars are non-contact and results are casual.</p><form class="lm-online-form"><label>Driver name<input name="name" maxlength="24" required autocomplete="nickname" value="Driver"></label><fieldset><legend>Host a room</legend><label>Course<select name="track">'+tracks.map(t=>'<option value="'+esc(t.id)+'">'+esc(t.name)+'</option>').join('')+'</select></label><div class="lm-online-pair"><label>Mode<select name="mode"><option value="race">Race</option><option value="roam">Free roam</option></select></label><label>Laps<select name="laps"><option value="1">1 lap</option><option value="3" selected>3 laps</option><option value="5">5 laps</option></select></label></div><button type="button" class="lm-btn primary" data-online="create">Create room</button></fieldset><fieldset><legend>Join friends</legend><label>Room code<input name="code" minlength="6" maxlength="6" autocapitalize="characters" spellcheck="false" placeholder="ABC234"></label><button type="button" class="lm-btn" data-online="join">Join room</button></fieldset></form><p role="status" aria-live="polite" data-online-status></p></div>';}
 function lobby(){
  if(!room)return;
  const s=room.snapshot,self=s.seats.find(x=>x.id===s.me),all=s.seats.filter(x=>!x.left);
  if(s.startAt!==null&&!handed){handed=true;off();offError();callbacks.onStart(room);return;}
  const track=tracks.find(t=>t.id===s.trackId)?.name??s.trackId;
  // Update status without replacing the ready/start buttons on every network poll.
  if(!wrap.querySelector('.lm-online-room')){
   wrap.innerHTML=common+'<div class="lm-online-panel lm-online-room"><h1>Starting grid</h1><div class="lm-online-code"><span>Invite code</span><strong data-online-code></strong><button type="button" class="lm-btn" data-online="copy">Copy code</button></div><p data-online-track></p><ul class="lm-online-seats" data-online-seats aria-label="Drivers"></ul><div class="lm-online-actions"><button type="button" class="lm-btn" data-online="ready"></button>'+(room.isHost?'<button type="button" class="lm-btn primary" data-online="start">Start together</button>':'')+'</div><p role="status" aria-live="polite" data-online-status></p></div>';
  }
  find('[data-online-code]').textContent=s.code;
  find('[data-online-track]').textContent=track+' · '+(s.mode==='roam'?'Free roam':s.laps+(s.laps===1?' lap':' laps'))+' · '+all.length+'/4 seats';
  find('[data-online-seats]').innerHTML=all.map(x=>'<li><strong>'+esc(x.name)+(x.id===s.me?' (you)':'')+(x.id===s.host?' · host':'')+'</strong><span class="'+(x.connected&&x.ready?'ready':'')+'">'+(!x.connected?'Disconnected':x.ready?'Ready':'Not ready')+'</span></li>').join('');
  const ready=find('[data-online="ready"]') as HTMLButtonElement;ready.textContent=self?.ready?'Unready':'I’m ready';ready.disabled=busy;
  const start=wrap.querySelector<HTMLButtonElement>('[data-online="start"]');if(start)start.disabled=busy||all.length<2||all.some(x=>!x.ready||!x.connected);
 }
 async function action(event:Event){
  const el=(event.target as Element).closest<HTMLElement>('[data-online]');if(!el||!wrap.contains(el))return;event.preventDefault();event.stopPropagation();
  const type=el.dataset.online;if(type==='back'){dispose();callbacks.onBack();return;}if(busy||!alive)return;
  if(type==='copy'&&room){try{await navigator.clipboard.writeText(room.snapshot.code);message('Room code copied.');}catch{message('Share this code: '+room.snapshot.code);}return;}
  busy=true;for(const b of wrap.querySelectorAll<HTMLButtonElement>('.lm-online-form button,.lm-online-actions button'))b.disabled=true;
  try{
   if(type==='create'||type==='join'){
    const form=wrap.querySelector<HTMLFormElement>('form')!,data=new FormData(form),name=String(data.get('name')||'').trim();
    if(!name)throw Error('Enter a driver name.');
    message('Connecting…');const joined=type==='create'?await OnlineRoom.create({name,trackId:String(data.get('track')),laps:Number(data.get('laps')) as RoomLaps,mode:String(data.get('mode')) as RoomMode},abort.signal):await OnlineRoom.join(String(data.get('code')||''),name,abort.signal);
    if(!alive){joined.close();return;}room=joined;off=room.subscribe(lobby);offError=room.onError(text=>message(text));lobby();
   }else if(room){
    if(type==='ready')await room.ready(!room.snapshot.seats.find(x=>x.id===room!.snapshot.me)?.ready);
    if(type==='start')await room.start();
   }
  }catch(error){if(alive)message(error instanceof Error?error.message:'Room connection failed.');}
  finally{busy=false;if(alive&&!handed){if(room)lobby();else for(const b of wrap.querySelectorAll<HTMLButtonElement>('.lm-online-form button'))b.disabled=false;}}
 }
 function dispose(){if(!alive)return;alive=false;abort.abort();off();offError();wrap.removeEventListener('click',action);if(!handed)room?.close();wrap.remove();}
 home();wrap.addEventListener('click',action);wrap.addEventListener('submit',e=>e.preventDefault());
 return dispose;
}
