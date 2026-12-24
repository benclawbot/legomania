import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {serveOnline} from './serve_online_local.mjs';
import {PRISMS} from '../src/adventure/prisms.ts';
const app=await serveOnline(),base=app.origin,wait=ms=>new Promise(r=>setTimeout(r,ms));
const pose=(x=0,z=0)=>({pos:{x,y:1,z},forward:{x:0,y:0,z:1},up:{x:0,y:1,z:0},right:{x:1,y:0,z:0},time:0,s:0,totalDistance:0,speed:0,lateral:0,sideSpeed:0,heading:0,roll:0,pitch:0,boost:0,drift:0,lap:1,checkpoint:0,block:0,respawnTimer:0,airborne:false,crashed:false,finished:false,body:1,color:'#ff0022'});
async function request(action,body,token,status=200,origin){
 const r=await fetch(base+'/api/rooms/'+action,{method:'POST',headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{}),...(origin?{origin}:{})},body:JSON.stringify(body)});
 const data=await r.json();assert.equal(r.status,status,action+': '+JSON.stringify(data));return data;
}
function client(token,code){return {token,code,op:(action,data={},status=200)=>request(action,{code,...data},token,status)};}
async function create(name,mode='race'){
 const response=await request('create',{name,mode,trackId:'K1',laps:3},undefined,201);
 assert(/^[a-f0-9]{48}$/.test(response.token));return client(response.token,response.snapshot.code);
}
async function join(host,name){const res=await request('join',{code:host.code,name},undefined,201);assert.notEqual(res.token,host.token);return client(res.token,host.code);}
try{
 const html=await(await fetch(base)).text(),entry=html.match(/src="\.\/(assets\/[^"]+\.js)"/)[1];
 const frontend=await fetch(base+'/'+entry);assert(frontend.ok);assert.deepEqual(Buffer.from(await frontend.arrayBuffer()),await fs.readFile('dist/'+entry));
 assert.equal((await fetch(base+'/private-token')).status,404);
 const host=await create('Tom'),guest=await join(host,'Guest');
 await request('join',{code:host.code,name:'cross origin'},undefined,403,'https://elsewhere.invalid');
 await request('ready',{code:host.code,ready:true},undefined,401);
 await guest.op('start',{},403);await host.op('start',{},409);
 const guestReady=await guest.op('ready',{ready:true});assert.equal(guestReady.snapshot.seats.length,2);assert(!JSON.stringify(guestReady).includes(host.token));assert(!JSON.stringify(guestReady).includes(guest.token));assert(!JSON.stringify(guestReady).includes('token_hash'));
 await host.op('ready',{ready:true});const hStart=await host.op('start');const start=hStart.snapshot.startAt;assert(start>Date.now());
 await host.op('start',{},409);
 await request('join',{code:host.code,name:'Late'},undefined,409);
 // Parallel independent room, including server-deduplicated shared prisms.
 const roamHost=await create('Explorer','roam'),roamGuest=await join(roamHost,'Co-driver');
 await request('ready',{code:host.code,ready:true},roamHost.token,403);
 await roamHost.op('ready',{ready:true});await roamGuest.op('ready',{ready:true});const roamStart=(await roamHost.op('start')).snapshot.startAt;
 await wait(250);
 const gStart=await guest.op('tick');assert.equal(gStart.snapshot.startAt,start);
 await guest.op('tick',{},429);
 await wait(180);
 await host.op('tick',{pose:pose(25,16)});
 const peer=(await guest.op('tick',{pose:pose(12,8)})).snapshot.seats.find(s=>s.id===0);
 assert.equal(peer.pose.pos.x,25);assert.equal(peer.seq,1);assert(peer.connected&&!peer.left);
 await host.op('tick',{pose:{...pose(),pos:{x:0,y:null,z:1}}},400);
 await host.op('finish',{time:1},409);
 await wait(Math.max(start,roamStart)-Date.now()+250);
 await host.op('finish',{time:.2});await guest.op('finish',{time:.21});
 const finalized=await guest.op('tick',{},429);assert(finalized.error);
 await wait(150);
 assert.deepEqual((await host.op('tick')).snapshot.seats.map(s=>s.finishTime),[.2,.21]);
 await host.op('finish',{time:.25});await wait(160);assert.equal((await host.op('tick')).snapshot.seats[0].finishTime,.2);
 const prism=PRISMS[0];
 await roamHost.op('collect',{prismId:prism.id,pose:pose(0,0)},409);
 await roamHost.op('collect',{prismId:'fake',pose:pose(prism.x,prism.z)},400);
 await Promise.all([roamHost.op('collect',{prismId:prism.id,pose:pose(prism.x,prism.z)}),roamGuest.op('collect',{prismId:prism.id,pose:pose(prism.x,prism.z)})]);
 await wait(160);
 assert.deepEqual((await roamGuest.op('tick')).snapshot.collected,[prism.id]);
 // Atomic seat cap with concurrent joins; no duplicate seat or late overfill.
 const cap=await create('Capacity');
 const simultaneous=await Promise.all(Array.from({length:6},(_,i)=>fetch(base+'/api/rooms/join',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:cap.code,name:'Guest '+i})}).then(r=>r.status)));
 assert.equal(simultaneous.filter(s=>s===201).length,3);assert.equal(simultaneous.filter(s=>s===409).length,3);
 await cap.op('leave');await cap.op('tick',{},404);
 app.db.db.prepare('UPDATE lm_rooms SET expires_at=0 WHERE code=?').run(host.code);
 await guest.op('tick',{},404);
 await create('Cleanup');assert.equal(app.db.db.prepare('SELECT COUNT(*) AS n FROM lm_seats WHERE code=?').get(host.code).n,0);
 console.log('PASS production ESM via real HTTP + SQLite: asset bytes; two isolated seats; token isolation; origin/body checks; readiness/host gating; common countdown; peer pose + seq; throttle; idempotent client finish; concurrent prism dedup/position checks; concurrent capacity; leave and TTL cleanup.');
}finally{await app.close();}
