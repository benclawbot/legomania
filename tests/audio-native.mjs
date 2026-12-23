/**
 * Optional external native DSP render; never a runtime dependency of the game.
 * Install node-web-audio-api 2.3.0 in a separate scratch directory, then set
 * LEGOMANIA_AUDIO_NATIVE to its index.js and run node tests/audio-native.mjs.
 * Set LEGOMANIA_AUDIO_PREVIEWS to a scratch directory to render WAV auditions.
 */
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const native=process.env.LEGOMANIA_AUDIO_NATIVE;
const {OfflineAudioContext}=await import(native?pathToFileURL(native).href:'node-web-audio-api');
const bundle=await build({stdin:{contents:"export * from './src/audio/index'; export * from './src/audio/score'; export * from './src/audio/arcade-voices';",resolveDir:process.cwd()},bundle:true,platform:'node',target:'es2022',format:'esm',write:false});
const {AudioEngine,TRACK_SONGS}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
const kinds=['start','checkpoint','lap','boost','drift','jump','landing','perfect','crash','respawn','finish','hazard','brick','cannon','spring','trick'];
const worldFor=id=>({K:'kitchen',Y:'yard',A:'attic',B:'bath'})[id[0]]??'kitchen';
function stats(buffer,start=0,end=buffer.duration){
  const startIndex=Math.floor(start*buffer.sampleRate),endIndex=Math.min(buffer.length,Math.floor(end*buffer.sampleRate));
  let energy=0,mx=0,maxJump=0;
  for(let ch=0;ch<buffer.numberOfChannels;ch++){
    const b=buffer.getChannelData(ch).subarray(startIndex,endIndex);let prev=b[0];
    for(const v of b){assert(Number.isFinite(v));energy+=v*v;mx=Math.max(mx,Math.abs(v));maxJump=Math.max(maxJump,Math.abs(v-prev));prev=v;}
  }
  return {rms:Math.sqrt(energy/((endIndex-startIndex)*buffer.numberOfChannels)),peak:mx,maxJump,digest:createHash('sha256').update(Buffer.from(buffer.getChannelData(0).subarray(startIndex,endIndex).buffer)).digest('hex').slice(0,12)};
}
async function wav(name,b){
  const directory=process.env.LEGOMANIA_AUDIO_PREVIEWS;if(!directory)return;await mkdir(directory,{recursive:true});
  const data=Buffer.alloc(44+b.length*b.numberOfChannels*2);
  data.write('RIFF');data.writeUInt32LE(data.length-8,4);data.write('WAVEfmt ',8);
  data.writeUInt32LE(16,16);data.writeUInt16LE(1,20);data.writeUInt16LE(b.numberOfChannels,22);data.writeUInt32LE(b.sampleRate,24);
  data.writeUInt32LE(b.sampleRate*b.numberOfChannels*2,28);data.writeUInt16LE(b.numberOfChannels*2,32);data.writeUInt16LE(16,34);data.write('data',36);data.writeUInt32LE(data.length-44,40);
  const channels=Array.from({length:b.numberOfChannels},(_,c)=>b.getChannelData(c));let j=44;
  for(let i=0;i<b.length;i++)for(const arr of channels){data.writeInt16LE(Math.round(Math.max(-1,Math.min(1,arr[i]))*32767),j);j+=2;}
  await writeFile(join(directory,name+'.wav'),data);
}
async function render({id='K1',rate=48000,speed=64,music=.45,effects=.8,events=true,length=2.3,duplicate=false,stopTime=-1,air=false,menu=false,name}={}){
  const ctx=new OfflineAudioContext(2,Math.ceil(rate*length),rate),engine=new AudioEngine(ctx);
  engine.setVolumes(music,effects);await engine.unlock();assert.equal(engine.lastUnlockError,null);
  if(menu)engine.setMenu();else engine.setTrack(worldFor(id),id);
  const car={tick:0,time:0,speed,airborne:air,drift:0,boost:0,finished:false,crashed:false,events:[],sideSpeed:.1,lateral:0};
  const settings={music,effects};
  function tick(i){
    const t=i*.055,kind=events&&i%2===0?kinds[i/2]:undefined;
    Object.assign(car,{tick:Math.round(t*120),time:t,events:kind?[{type:kind,block:i,time:t,detail:kind==='hazard'?'DUCK':undefined,value:kind==='landing'?18:1}]:[],airborne:air||events&&i%8===5,drift:events&&i%8===1?.75:0,boost:events&&i%8===3?1:0});
    if(stopTime>=0&&t>=stopTime){if(t-.056<stopTime)engine.stop();return;}
    if(menu){engine.updateMenu(settings,.055);return;}
    if(duplicate)engine.playEvents(car.events);
    engine.update(car,settings,.055);
  }
  tick(0);const susp=[];
  for(let i=1;i*.055<length-.02;i++)susp.push(ctx.suspend(i*.055).then(async()=>{tick(i);await ctx.resume();}));
  // Native polyfill registers suspends asynchronously (unlike browser WebAudio).
  // Give all its registration tasks time to settle before starting this offline probe.
  await new Promise(r=>setTimeout(r,60));
  const b=await ctx.startRendering();await Promise.all(susp);
  const res={...stats(b),tail:stats(b,Math.max(0,length-.25)).rms};
  if(name)await wav(name,b);
  engine.dispose();return res;
}
async function isolate(kind,detail){
  const ctx=new OfflineAudioContext(2,Math.ceil(48000*1.3),48000),engine=new AudioEngine(ctx);
  engine.setVolumes(0,.8);await engine.unlock();engine.playEvents([{type:kind,time:1,block:2,value:kind==='landing'?18:1,detail}]);
  const b=await ctx.startRendering();await wav('sfx-'+kind,b);const res=stats(b);engine.dispose();return {kind,...res};
}
const rates=[];
for(const rate of [44100,48000,96000])for(const id of ['K1','Y1','A1','B1']){
  console.error("native rate",id,rate);const m=await render({id,rate});assert(m.rms>.006);assert(m.peak<.98);rates.push({id,rate,...m});
}
const songs=[];
for(const id of Object.keys(TRACK_SONGS)){
  console.error("native song",id);const m=await render({id,events:false,length:7.8,music:.92,effects:0,menu:id==='menu',name:'music-'+id});
  assert(m.rms>.013);assert(m.peak<.98);songs.push({id,title:TRACK_SONGS[id].title,bpm:TRACK_SONGS[id].bpm,...m});
}
assert.equal(new Set(songs.map(x=>x.digest)).size,13);
const effects=[];
for(const kind of kinds){
  const m=await isolate(kind,kind==='hazard'?'DUCK':undefined);
  assert(m.rms>.004,kind+' silent: '+m.rms);assert(m.peak<.98,kind+' clipping');effects.push(m);
}
assert.equal(new Set(effects.map(x=>x.digest)).size,kinds.length);
const slow=await render({speed:42,effects:0,events:false}),fast=await render({speed:64,effects:0,events:false});
assert(fast.rms>slow.rms);assert(fast.digest!==slow.digest);
const mute=await render({effects:0,music:0});assert(mute.peak<.00001);
const dedup=await render({duplicate:true});const orig=rates.find(x=>x.rate===48000&&x.id==='K1');
assert(Math.abs(dedup.rms-orig.rms)<.00005);
const pause=await render({events:false,length:3.2,stopTime:1.04});assert(pause.tail<.0001);
const engine=await render({events:false,length:3,effects:.8,music:0,speed:55,name:'engine-and-rolling'});
const airborne=await render({events:false,length:3,effects:.8,music:0,air:true,speed:55});
assert(engine.digest!==airborne.digest);
const phraseLength=16*4*60/TRACK_SONGS.K1.bpm;
const fullLoop=await render({id:'K1',events:false,effects:0,music:.92,length:phraseLength+3.2});
assert(fullLoop.tail>.013);assert(fullLoop.peak<.98);
console.log(JSON.stringify({rates,songs,effects,slowMusicRms:slow.rms,fastMusicRms:fast.rms,mutedPeak:mute.peak,dedupRmsDiff:Math.abs(dedup.rms-orig.rms),pauseTailRms:pause.tail,engine,airborne,fullLoop:{duration:phraseLength+3.2,phraseLength,...fullLoop}},null,2));
