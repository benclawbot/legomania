/**
 * Optional separate native DSP check (not needed by game/test/CI).
 * With node-web-audio-api installed outside the game: set LEGOMANIA_AUDIO_NATIVE
 * to its index.js and run node tests/audio-native.mjs from repository root.
 * Uses actual OfflineAudioContext nodes, not stubs; no soundcard required.
 */
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const native=process.env.LEGOMANIA_AUDIO_NATIVE;
const {OfflineAudioContext}=await import(native?pathToFileURL(native).href:'node-web-audio-api');
const bundle=await build({entryPoints:['src/audio/index.ts'],bundle:true,platform:'node',target:'es2022',format:'esm',write:false});
const {AudioEngine}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
const kinds=['start','checkpoint','boost','drift','jump','landing','perfect','crash','respawn','finish','hazard','brick','cannon','spring','trick'];
function stats(buffer){
  let energy=0,mx=0,maxJump=0;
  for(let ch=0;ch<buffer.numberOfChannels;ch++){const b=buffer.getChannelData(ch);let prev=b[0];
    for(const v of b){assert(Number.isFinite(v));energy+=v*v;mx=Math.max(mx,Math.abs(v));maxJump=Math.max(maxJump,Math.abs(v-prev));prev=v;}
  }
  return {rms:Math.sqrt(energy/(buffer.length*buffer.numberOfChannels)),peak:mx,maxJump,digest:createHash('sha256').update(Buffer.from(buffer.getChannelData(0).buffer)).digest('hex').slice(0,12)};
}
async function render({world='kitchen',rate=48000,speed=64,music=.45,effects=.8,events=true,length=2.1,duplicate=false}={}){
  const ctx=new OfflineAudioContext(2,Math.ceil(rate*length),rate),engine=new AudioEngine(ctx);
  engine.setVolumes(music,effects);await engine.unlock();assert.equal(engine.lastUnlockError,null);engine.setTrack(world);
  const car={tick:0,time:0,speed,airborne:false,drift:0,boost:0,finished:false,crashed:false,events:[]};
  const settings={music,effects};
  function tick(i){
    const t=i*.05,kind=events&&i%2===0?kinds[i/2]:undefined;
    Object.assign(car,{tick:Math.round(t*120),time:t,events:kind?[{type:kind,block:i,time:t,detail:kind==='hazard'?'DUCK':undefined}]:[],airborne:events&&i%8===5,drift:events&&i%8===1?.75:0,boost:events&&i%8===3?1:0});
    if(duplicate)engine.playEvents(car.events);
    engine.update(car,settings,.05);
  }
  tick(0);
  const susp=[];
  for(let i=1;i*.05<length-.02;i++)susp.push(ctx.suspend(i*.05).then(async()=>{tick(i);await ctx.resume();}));
  const b=await ctx.startRendering();await Promise.all(susp);const res=stats(b);engine.dispose();return res;
}
const results=[];
for(const rate of [44100,48000,96000])for(const world of ['kitchen','yard','attic','bath']){
  const m=await render({world,rate});assert(m.rms>.006);assert(m.peak<.98);results.push({world,rate,...m});
}
assert.equal(new Set(results.filter(x=>x.rate===48000).map(x=>x.digest)).size,4);
const slow=await render({speed:42,effects:0,events:false}),fast=await render({speed:64,effects:0,events:false});
assert(fast.rms>slow.rms);assert(fast.digest!==slow.digest);
const mute=await render({effects:0,music:0});assert(mute.peak<.00001);
const dedup=await render({duplicate:true});const orig=results.find(x=>x.rate===48000&&x.world==='kitchen');
assert(Math.abs(dedup.rms-orig.rms)<.00005);
console.log(JSON.stringify({results,slowMusicRms:slow.rms,fastMusicRms:fast.rms,mutedPeak:mute.peak,dedupRmsDiff:Math.abs(dedup.rms-orig.rms)},null,2));
