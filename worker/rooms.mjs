/** Casual room relay. D1 is the only authority for membership, readiness,
 * start time and collected prisms. Driving/result telemetry is explicitly
 * client-reported; this is not an anti-cheat or public ranked service. */
import {PRISMS,COLLECT_RADIUS} from '../src/adventure/prisms.ts';
export const TRACKS=Object.freeze(['K1','K2','K3','Y1','Y2','Y3','A1','A2','A3','B1','B2','B3']);
export const ROOM_TTL=45*60*1000,MAX_ROOMS=32,START_DELAY=5000;
const ALPH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>ALPH[v&31]).join('');
const randomToken=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),v=>v.toString(16).padStart(2,'0')).join('');
const sha=async token=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),v=>v.toString(16).padStart(2,'0')).join('');
const validCode=s=>typeof s==='string'&&/^[A-HJ-NP-Z2-9]{6}$/.test(s);
const codeOf=s=>typeof s==='string'?s.trim().toUpperCase():'';
const nameOf=s=>typeof s==='string'?s.replace(/[\x00-\x1f\x7f]/g,'').trim().slice(0,24):'';
const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const vector=(v,max)=>v&&finite(v.x,-max,max)&&finite(v.y,-max,max)&&finite(v.z,-max,max);
const norm=v=>Math.hypot(v.x,v.y,v.z);
class Fail extends Error{constructor(status,message){super(message);this.status=status}}
const requireThat=(value,status,error)=>{if(!value)throw new Fail(status,error);};
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const changes=r=>r?.meta?.changes??0;
const stmt=(db,sql,...params)=>db.prepare(sql).bind(...params);
const row=async (db,sql,...params)=>stmt(db,sql,...params).first();
const rows=async(db,sql,...params)=>(await stmt(db,sql,...params).all()).results;
const write=(db,sql,...params)=>stmt(db,sql,...params).run();
async function payload(req){
 requireThat((req.headers.get('content-type')||'').toLowerCase().startsWith('application/json'),415,'Use JSON.');
 requireThat(Number(req.headers.get('content-length')||0)<=8192,413,'Request is too large.');
 const reader=req.body?.getReader();requireThat(reader,400,'Missing JSON.');
 const chunks=[];let size=0;
 try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();throw new Fail(413,'Request is too large.');}chunks.push(value);}}
 finally{reader.releaseLock();}
 const buf=new Uint8Array(size);let at=0;for(const p of chunks){buf.set(p,at);at+=p.byteLength;}
 let value;try{value=JSON.parse(new TextDecoder().decode(buf));}catch{throw new Fail(400,'Invalid JSON.');}
 requireThat(value&&typeof value==='object'&&!Array.isArray(value),400,'Expected an object.');return value;
}
async function findRoom(db,code,now){
 requireThat(validCode(code),400,'Enter a six-character room code.');
 const room=await row(db,'SELECT * FROM lm_rooms WHERE code=? AND expires_at>? AND closed_at IS NULL',code,now);
 requireThat(room,404,'Room not found or expired.');return room;
}
async function authorize(db,room,req){
 const token=(req.headers.get('authorization')||'').match(/^Bearer ([a-f0-9]{48})$/)?.[1];
 requireThat(token,401,'Seat token missing. Join the room again.');
 const seat=await row(db,'SELECT * FROM lm_seats WHERE code=? AND token_hash=? AND left_at IS NULL',room.code,await sha(token));
 requireThat(seat,403,'This seat is no longer available.');return seat;
}
function validatedPose(v){
 if(v==null)return null;
 requireThat(v&&vector(v.pos,20000)&&vector(v.forward,1.01)&&vector(v.up,1.01)&&vector(v.right,1.01),400,'Invalid car pose.');
 requireThat([norm(v.forward),norm(v.up),norm(v.right)].every(n=>n>.8&&n<1.2)&&Math.abs(v.forward.x*v.up.x+v.forward.y*v.up.y+v.forward.z*v.up.z)<.3,400,'Invalid car orientation.');
 for(const [k,min,max] of [['time',0,2700],['s',0,120000],['totalDistance',0,600000],['speed',-20,200],['lateral',-10000,10000],['sideSpeed',-200,200],['heading',-4,4],['roll',-4,4],['pitch',-4,4],['boost',0,100],['drift',-10,10],['lap',0,5],['checkpoint',0,10000],['block',0,30000],['respawnTimer',0,10]])requireThat(finite(v[k],min,max),400,'Invalid '+k+'.');
 for(const k of ['airborne','crashed','finished'])requireThat(typeof v[k]==='boolean',400,'Invalid '+k+'.');
 const out={};for(const k of ['pos','forward','up','right'])out[k]={x:v[k].x,y:v[k].y,z:v[k].z};
 for(const k of ['time','s','totalDistance','speed','lateral','sideSpeed','heading','roll','pitch','boost','drift','lap','checkpoint','block','respawnTimer','airborne','crashed','finished'])out[k]=v[k];
 out.body=finite(v.body,0,5)?Math.floor(v.body):0;out.color=typeof v.color==='string'&&/^#[a-f0-9]{6}$/i.test(v.color)?v.color:'#ffd433';
 return out;
}
async function snapshot(db,room,me,now){
 const seats=await rows(db,'SELECT seat,name,ready,last_seen,left_at,seq,pose,finish_time FROM lm_seats WHERE code=? ORDER BY seat',room.code);
 const collected=room.mode==='roam'?await rows(db,'SELECT prism FROM lm_prisms WHERE code=? ORDER BY collected_at,prism',room.code):[];
 return {code:room.code,trackId:room.track_id,laps:room.laps,mode:room.mode,serverTime:now,startAt:room.start_at,expiresAt:room.expires_at,host:0,me,
 seats:seats.map(s=>({id:s.seat,name:s.name,ready:!!s.ready,connected:s.left_at==null&&now-s.last_seen<15000,left:s.left_at!=null,seq:s.seq,seenAt:s.last_seen,pose:s.pose?JSON.parse(s.pose):null,finishTime:s.finish_time})),collected:collected.map(x=>x.prism)};
}
export async function handleRooms(req,db,nowFn=Date.now){
 try{
  requireThat(db,503,'Online rooms are not deployed on this host.');
  const url=new URL(req.url),origin=req.headers.get('origin');
  requireThat(!origin||origin===url.origin,403,'Cross-origin room requests are not allowed.');
  requireThat(req.method==='POST',405,'Use POST for room operations.');
  const action=url.pathname.match(/^\/api\/rooms\/(create|join|ready|start|tick|finish|collect|leave)$/)?.[1];
  requireThat(action,404,'Unknown room operation.');
  const input=await payload(req),now=nowFn();
  if(action==='create'){
   const name=nameOf(input.name),mode=input.mode||'race',laps=input.laps;
   requireThat(name,400,'Enter a driver name.');requireThat(TRACKS.includes(input.trackId),400,'Unknown circuit.');
   requireThat(['race','roam'].includes(mode),400,'Unknown room mode.');requireThat([1,3,5].includes(laps),400,'Choose 1, 3 or 5 laps.');
   await write(db,'DELETE FROM lm_rooms WHERE expires_at<=? OR closed_at IS NOT NULL',now);
   for(let attempt=0;attempt<5;attempt++){
    const code=randomCode(),token=randomToken(),hash=await sha(token);
    // Conditional insert is atomic across simultaneous creators; no check-then-write capacity race.
    const result=await db.batch([
     stmt(db,'INSERT OR IGNORE INTO lm_rooms(code,track_id,laps,mode,created_at,expires_at) SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM lm_rooms WHERE expires_at>? AND closed_at IS NULL)<?',code,input.trackId,laps,mode,now,now+ROOM_TTL,now,MAX_ROOMS),
     stmt(db,'INSERT OR IGNORE INTO lm_seats(code,seat,token_hash,name,last_seen) SELECT code,0,?,?,? FROM lm_rooms WHERE code=? AND created_at=? AND NOT EXISTS(SELECT 1 FROM lm_seats WHERE code=lm_rooms.code)',hash,name,now,code,now)
    ]);
    if(changes(result[0])&&changes(result[1]))return json({token,snapshot:await snapshot(db,await findRoom(db,code,now),0,now)},201);
    const active=await row(db,'SELECT COUNT(*) AS n FROM lm_rooms WHERE expires_at>? AND closed_at IS NULL',now);
    if(active.n>=MAX_ROOMS)throw new Fail(503,'Room capacity reached. Try later.');
   }
   throw new Fail(503,'Could not create a room. Try again.');
  }
  const code=codeOf(input.code),room=await findRoom(db,code,now);
  if(action==='join'){
   const name=nameOf(input.name);requireThat(name,400,'Enter a driver name.');
   requireThat(room.start_at==null,409,'The race already started.');
   const token=randomToken(),hash=await sha(token);
   const result=await write(db,`INSERT INTO lm_seats(code,seat,token_hash,name,last_seen)
    SELECT ?,slots.seat,?,?,? FROM (SELECT 1 AS seat UNION ALL SELECT 2 UNION ALL SELECT 3) slots
    WHERE EXISTS(SELECT 1 FROM lm_rooms WHERE code=? AND start_at IS NULL AND expires_at>? AND closed_at IS NULL)
     AND NOT EXISTS(SELECT 1 FROM lm_seats WHERE code=? AND seat=slots.seat)
    ORDER BY slots.seat LIMIT 1`,code,hash,name,now,code,now,code);
   requireThat(changes(result),409,'Room is full or already started.');
   const guest=await row(db,'SELECT seat FROM lm_seats WHERE code=? AND token_hash=?',code,hash);
   return json({token,snapshot:await snapshot(db,await findRoom(db,code,now),guest.seat,now)},201);
  }
  const seat=await authorize(db,room,req),id=seat.seat;
  switch(action){
  case 'ready':{
   requireThat(typeof input.ready==='boolean',400,'Invalid ready state.');
   const r=await write(db,'UPDATE lm_seats SET ready=?,last_seen=? WHERE code=? AND seat=? AND token_hash=? AND left_at IS NULL AND EXISTS(SELECT 1 FROM lm_rooms WHERE code=? AND start_at IS NULL AND closed_at IS NULL)',+input.ready,now,code,id,seat.token_hash,code);
   requireThat(changes(r),409,'Race already started.');break;
  }
  case 'start':{
   requireThat(id===0,403,'Only the host can start.');
   const r=await write(db,`UPDATE lm_rooms SET start_at=? WHERE code=? AND start_at IS NULL AND expires_at>?
    AND closed_at IS NULL AND (SELECT COUNT(*) FROM lm_seats WHERE code=? AND left_at IS NULL)>=2
    AND NOT EXISTS(SELECT 1 FROM lm_seats WHERE code=? AND left_at IS NULL AND (ready=0 OR last_seen<=?))`,now+START_DELAY,code,now,code,code,now-15000);
   requireThat(changes(r),409,'At least two connected drivers must be ready.');break;
  }
  case 'tick':{
   requireThat(room.start_at!=null||input.pose==null,409,'Waiting for the start.');
   const pose=validatedPose(input.pose);
   requireThat(now-seat.last_seen>=140,429,'Slow down room updates.');
   // Sequence advances only with an actual pose (heartbeat must not reset interpolation).
   const updated=await write(db,'UPDATE lm_seats SET last_seen=?,seq=seq+?,pose=COALESCE(?,pose) WHERE code=? AND seat=? AND token_hash=? AND left_at IS NULL AND last_seen<=?',now,pose?1:0,pose?JSON.stringify(pose):null,code,id,seat.token_hash,now-140);
   requireThat(changes(updated),429,'Slow down room updates.');
   break;
  }
  case 'finish':{
   requireThat(room.mode==='race'&&room.start_at!=null&&now>=room.start_at,409,'Race has not started.');
   requireThat(finite(input.time,.1,2700)&&input.time<=(now-room.start_at)/1000+2,400,'Invalid finish time.');
   await write(db,'UPDATE lm_seats SET finish_time=COALESCE(finish_time,?),last_seen=? WHERE code=? AND seat=? AND token_hash=? AND left_at IS NULL',input.time,now,code,id,seat.token_hash);break;
  }
  case 'collect':{
   requireThat(room.mode==='roam'&&room.start_at!=null&&now>=room.start_at,409,'Roam has not started.');
   const prism=PRISMS.find(p=>p.id===input.prismId);requireThat(prism,400,'Unknown collectible.');
   // Collection can include the current pose rather than waiting on the next
   // 4 Hz tick; otherwise the accepted position must be recent. A small
   // allowance handles discrete physics and network delay, not arbitrary IDs.
   const pose=input.pose!=null?validatedPose(input.pose):(seat.pose&&now-seat.last_seen<=1500?JSON.parse(seat.pose):null);
   requireThat(pose&&Math.hypot(pose.pos.x-prism.x,pose.pos.z-prism.z)<=COLLECT_RADIUS+2,409,'Move closer to the prism.');
   const jobs=[];
   if(input.pose!=null)jobs.push(stmt(db,'UPDATE lm_seats SET pose=?,seq=seq+1,last_seen=? WHERE code=? AND seat=? AND token_hash=? AND left_at IS NULL',JSON.stringify(pose),now,code,id,seat.token_hash));
   jobs.push(stmt(db,'INSERT OR IGNORE INTO lm_prisms(code,prism,seat,collected_at) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM lm_seats WHERE code=? AND seat=? AND token_hash=? AND left_at IS NULL)',code,prism.id,id,now,code,id,seat.token_hash));
   await db.batch(jobs);
   break;
  }
  case 'leave':{
   if(room.start_at==null&&id===0)await write(db,'UPDATE lm_rooms SET closed_at=? WHERE code=?',now,code);
   else if(room.start_at==null)await write(db,'DELETE FROM lm_seats WHERE code=? AND token_hash=?',code,seat.token_hash);
   else await write(db,'UPDATE lm_seats SET left_at=?,last_seen=? WHERE code=? AND token_hash=?',now,now,code,seat.token_hash);
   return json({ok:true});
  }}
  return json({snapshot:await snapshot(db,await findRoom(db,code,now),id,now)});
 }catch(err){if(err instanceof Fail)return json({error:err.message},err.status);console.error('Room relay:',err);return json({error:'Room server is unavailable. Try again shortly.'},503);}
}
