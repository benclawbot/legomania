/** Independent production Room clients talking to the real Worker HTTP server.
 * A Node timer adapter replaces the window only; no fake relay, poses or times. */
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {serveOnline} from './serve_online_local.mjs';
const app=await serveOnline();
const nativeFetch=globalThis.fetch;globalThis.fetch=(input,options)=>nativeFetch(typeof input==='string'&&input.startsWith('/')?app.origin+input:input,options);
globalThis.window={setTimeout:globalThis.setTimeout};
const result=await build({entryPoints:['src/online/room.ts'],bundle:true,platform:'node',format:'esm',write:false});
const {OnlineRoom}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function until(check,timeout=6000){
 const start=Date.now();while(Date.now()-start<timeout){if(check())return;await wait(30);}throw Error('Condition timed out.');
}
function car(x,z){return {tick:0,time:.3,pos:{x,y:1,z},forward:{x:0,y:0,z:1},up:{x:0,y:1,z:0},right:{x:1,y:0,z:0},s:0,lateral:0,speed:10,sideSpeed:0,heading:0,pitch:0,roll:0,airborne:false,drift:0,boost:0,checkpoint:0,finished:false,crashed:false,respawnTimer:0,block:0,events:[],lap:1};}
let a,b;
try{
 a=await OnlineRoom.create({name:'First browser',trackId:'Y1',laps:1,mode:'race'});b=await OnlineRoom.join(a.snapshot.code,'Second browser');
 await a.ready(true);await b.ready(true);await until(()=>a.snapshot.seats.every(s=>s.ready));await a.start();await until(()=>b.snapshot.startAt!=null);
 assert.equal(a.snapshot.startAt,b.snapshot.startAt);assert(Math.abs(a.countdown-b.countdown)<.3);
 a.update(car(2,5),{body:2,color:'#ff2200'});b.update(car(14,0),{body:3,color:'#1369ff'});
 await until(()=>a.renderCars(car(2,5)).some(p=>p.car.pos.x===14)&&b.renderCars(car(14,0)).some(p=>p.car.pos.x===2));
 const remote=a.renderCars(car(2,5))[0];assert.equal(remote.body,3);assert.equal(remote.color,'#1369ff');
 b.update(car(18,5),{body:3,color:'#1369ff'});
 await until(()=>a.renderCars(car(2,5))[0]?.car.pos.x>14.2);const interp=a.renderCars(car(2,5))[0].car.pos.x;assert(interp<=18);
 await until(()=>a.running&&b.running);assert(Math.abs(a.countdown-b.countdown)<.1);
 await a.finish(.2);await b.finish(.21);await until(()=>a.snapshot.seats.every(s=>s.finishTime!==null));
 assert.deepEqual(a.snapshot.seats.map(s=>s.finishTime),[.2,.21]);
 b.close();await until(()=>a.snapshot.seats.find(s=>s.id===1)?.left);assert.equal(a.renderCars(car(0,0)).length,0);
 console.log('PASS two production client instances: countdown, remote rendered poses, interpolation, appearance, finish propagation and leave.');
}finally{a?.close();b?.close();await wait(100);globalThis.fetch=nativeFetch;await app.close();}
