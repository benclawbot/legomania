import {describe,expect,it} from 'vitest';
// The workshop's public behavior is tested independent of Canvas/DOM.
import {CATALOGUE,MAX_BLOCKS,CIRCUIT_MAX_BLOCKS,MAX_EDITS,circuitTemplate,circuitTemplates,WorkshopModel,blankDraft,demoDraft,draftKey,makeMeta,type Draft,type Quarter,WORLDS} from '../src/editor/model';
import {encodeShare,decodeShare} from '../src/editor/share';
import {BLOCK_CODES,parseTrack,campaign} from '../src/track';
import {createCar,botInput,stepCar} from '../src/sim';
describe('workshop snap and history',()=>{
 it('has an actual palette entry for every simulation block code',()=>{expect(CATALOGUE.map(v=>v[0]).sort()).toEqual([...BLOCK_CODES].sort())});
 it('builds a connected route from a single start; selected insertion keeps the finish last',()=>{
  const m=new WorkshopModel(blankDraft());for(const c of ['S','S','S','CK','R','S','FN'] as const)expect(m.insert(c)).toBe('');
  expect(m.insert('S')).toBe('');expect(m.d.blocks.at(-1)).toBe('FN');expect(parseTrack(makeMeta(m.d)).errors).toEqual([]);
  expect(m.insert('ST')).toMatch(/only one/);expect(m.insert('FN')).toMatch(/only one/);
 });
 it('allows removing and restoring the unique start and finish; rejects unclosed courses',()=>{
  const m=new WorkshopModel();m.select(0);m.remove();expect(parseTrack(makeMeta(m.d)).errors.length).toBeGreaterThan(0);m.insert('ST');expect(m.d.blocks[0]).toBe('ST');
  m.select(10000);m.remove();expect(parseTrack(makeMeta(m.d)).errors.join(' ')).toMatch(/finish|open end/i);m.insert('FN');expect(parseTrack(makeMeta(m.d)).errors).toEqual([]);
 });
 it('keeps 100 independent snapshots; undo restores prior selection and redo is cleared by a new edit',()=>{
  const m=new WorkshopModel(blankDraft());for(let i=0;i<115;i++)m.insert('S');expect(m.past).toHaveLength(MAX_EDITS);const final=m.d.blocks.length;
  for(let i=0;i<100;i++)expect(m.undo()).toBe(true);expect(m.d.blocks.length).toBe(final-100);expect(m.undo()).toBe(false);expect(m.redo()).toBe(true);m.insert('BL');expect(m.redo()).toBe(false);
 });
 it('rotates the real physical course by four quarter-turns and flips selected turn handedness',()=>{
  const m=new WorkshopModel(demoDraft());const start=parseTrack(makeMeta(m.d)),next=(t:typeof start)=>t.blocks.at(-1)!.exit;
  for(let i=1;i<=3;i++){m.quay();expect(parseTrack(makeMeta(m.d)).errors).toEqual([]);expect(next(parseTrack(makeMeta(m.d)))).not.toEqual(next(start))}
  m.quay();expect(next(parseTrack(makeMeta(m.d)))).toEqual(next(start));m.select(m.d.blocks.indexOf('R'));expect(m.flip()).toBe(true);expect(m.d.blocks[m.selected]).toBe('L');expect(next(parseTrack(makeMeta(m.d))).x).toBe(-next(start).x);
 });
 it('turns the chosen piece and its successors using a real, connected quarter-turn adapter',()=>{
  const m=new WorkshopModel(demoDraft());m.select(3);const before=parseTrack(makeMeta(m.d));const code=m.d.blocks[m.selected];expect(m.bend(1)).toBe('');
  const after=parseTrack(makeMeta(m.d));expect(after.errors).toEqual([]);expect(m.d.blocks[m.selected]).toBe(code);expect(after.blocks[m.selected].heading-before.blocks[3].heading).toBeCloseTo(Math.PI/2);expect(after.blocks[m.selected-1].exit).toEqual(after.blocks[m.selected].origin);
 });
 it('does not author-certify mid-track runs, bad times, or stale drafts',()=>{
  const m=new WorkshopModel(),k=draftKey(m.d);expect(m.certify(12,false,k)).toBe(false);for(const x of [0,-1,Infinity,NaN,86401])expect(m.certify(x,true,k)).toBe(false);
  expect(m.certify(22,true,k)).toBe(true);m.certify(25,true,k);expect(m.author).toBe(22);m.insert('S');expect(m.certify(12,true,k)).toBe(false);expect(m.author).toBeNull();m.undo();expect(m.author).toBe(22);
 });
});
describe('versioned bounded course exchange',()=>{
 it('round-trips all 28 codes, world IDs, rotations, Unicode title and millisecond author time',()=>{
  for(const world of WORLDS)for(const rot of [0,1,2,3] as Quarter[]){
   const d:Draft={name:'Côte du Jouet 🦆',world,rotation:rot,blocks:['ST',...BLOCK_CODES.filter(c=>c!=='ST'&&c!=='FN'),'FN']};
   const code=encodeShare(d,19.243);expect(code).toMatch(/^LM1\.[a-zA-Z0-9_-]+$/);expect(decodeShare(code)).toEqual({draft:d,authorTime:19.243});expect(encodeShare(decodeShare(code).draft,19.243)).toBe(code)
  }
 });
 it('bounds block counts and uses actual run compression for repeated tiles',()=>{
  const d:Draft={...demoDraft(),name:'Run',blocks:['ST',...Array(MAX_BLOCKS-2).fill('S'),'FN']};const code=encodeShare(d,28);expect(code.length).toBeLessThan(90);expect(decodeShare(code).draft).toEqual(d);
  d.blocks.splice(1,0,'R');expect(()=>encodeShare(d,28)).toThrow(/length/)
 });
 it('rejects incomplete and malformed codes before altering a draft',()=>{
  const d=demoDraft(),good=encodeShare(d,12.3);
  for(const x of ['', 'whatever',good.replace('LM1','LM2'),good.slice(0,-1),good.slice(0,7)+'!'+good.slice(8),good+'AA','LM1.'+'A'.repeat(1000),good.slice(0,12)+(good[12]==='X'?'Y':'X')+good.slice(13)])expect(()=>decodeShare(x)).toThrow();
  expect(()=>encodeShare({...d,blocks:['ST','S']},12)).toThrow();expect(()=>encodeShare(d,0)).toThrow();
 });
 it('rejects structurally invalid but correctly copied envelopes',()=>{
  const d=demoDraft(),good=encodeShare(d,14.75),raw=Uint8Array.from(atob(good.slice(4).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  function encoded(edit:(a:Uint8Array)=>void){
   const a=raw.slice();edit(a);let copy=2166136261;for(const n of a.subarray(0,-4))copy=Math.imul(copy^n,16777619)>>>0;new DataView(a.buffer).setUint32(a.length-4,copy);
   return 'LM1.'+btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/g,'')
  }
  const first=9+raw[8];for(const change of [(a:Uint8Array)=>{a[0]=0},(a:Uint8Array)=>{a[1]=17},(a:Uint8Array)=>{a[2]=255},(a:Uint8Array)=>{a[3]=1},(a:Uint8Array)=>{a[8]=230},(a:Uint8Array)=>{a[first]=31},(a:Uint8Array)=>{a[first]=255},(a:Uint8Array)=>{a[9]=255},(a:Uint8Array)=>{a[first]=1},(a:Uint8Array)=>{a[3]--}])expect(()=>decodeShare(encoded(change))).toThrow()
 });
 it('preserves literal title characters as text, without creating markup',()=>{
  const d={...demoDraft(),name:'<Mint & Pepper>'};expect(decodeShare(encodeShare(d,5)).draft.name).toBe(d.name);expect(()=>encodeShare({...d,name:'Bad\u0000name'},5)).toThrow()
 });
 it('builds, legally completes, shares and imports the very same driveable circuit',()=>{
  const m=new WorkshopModel(blankDraft());for(const c of ['S','S','S','CK','S','S','S','FN'] as const)m.insert(c);
  const t=parseTrack(makeMeta(m.d));expect(t.errors).toEqual([]);let car=createCar(t);for(let tick=0;tick<120*60&&!car.finished;tick++)car=stepCar(t,car,botInput(t,car));
  expect(car.finished).toBe(true);expect(car.time).toBeGreaterThan(0);expect(m.certify(car.time,true,draftKey(m.d))).toBe(true);
  const restored=decodeShare(encodeShare(m.d,m.author!));const t2=parseTrack(makeMeta(restored.draft,restored.authorTime));expect(t2.errors).toEqual([]);expect(t2.blocks).toEqual(t.blocks);expect(restored.authorTime).toBeCloseTo(car.time,3);
 });
});

describe('closed circuit workshop exchange',()=>{
 it('requires an exact closed seam before using LM2 and preserves its mode in the share',()=>{
  const d:Draft={name:'Rookie circuit',world:'yard',rotation:0,circuit:true,blocks:['ST','S','S','CK','S','BR','S','S','S','BR','S','S','S','S','S','CK','BR','S','S','S','BR','FN']};
  const t=parseTrack(makeMeta(d));expect(t.errors).toEqual([]);expect(t.closed).toBe(true);
  expect(t.samples[0].pos).toEqual(t.samples.at(-1)!.pos);
  const code=encodeShare(d,22.51);expect(code).toMatch(/^LM2\./);expect(decodeShare(code)).toEqual({draft:d,authorTime:22.51});
  const malformed={...d,blocks:d.blocks.filter((_,i)=>i!==1)};expect(()=>encodeShare(malformed,20)).toThrow();
  const old={...d};delete old.circuit;expect(draftKey(old)).not.toBe(draftKey(d));expect(encodeShare(old,22.51)).toMatch(/^LM1\./);
 });
});

describe('full-scale circuit workshop and bounded LM2 exchange',()=>{
 /** Equal opposite legs, arbitrary even count; alternating the permits access to
  * both sides of the old one-byte AND the old transfer-text ceiling. */
 function square640(n=640):Draft{
  const half=(n-4)/2,a=Math.floor(half/2),b=half-a,north=Math.floor(a/2),south=a-north;
  const straight=(n:number)=>Array.from({length:n},(_,i)=>i%2?'S' as const:'BOOST' as const);
  const d:Draft={name:'Maximum race · 640 🏁',world:'yard',rotation:3,circuit:true,blocks:[
    'ST',...straight(north-1),'BR',...straight(b),'BR',...straight(a),'BR',...straight(b),'BR',...straight(south-1),'FN']};
  d.blocks[12]='CK';return d;
 }
 function retag(text:string,edit:(b:Uint8Array)=>void){
  const b=Uint8Array.from(atob(text.slice(4).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  edit(b);let c=2166136261;for(const x of b.subarray(0,-4))c=Math.imul(c^x,16777619)>>>0;new DataView(b.buffer).setUint32(b.length-4,c);
  return 'LM2.'+btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/g,'');
 }
 it('starts new UI/model sessions on a safe closed course; legacy stays explicit',()=>{
   expect(new WorkshopModel().d.circuit).toBe(true);expect(parseTrack(makeMeta(new WorkshopModel().d)).closed).toBe(true);
   expect(demoDraft().circuit).toBeUndefined();expect(blankDraft(true).circuit).toBe(true);
   expect(()=>circuitTemplate('absent')).toThrow();
 });
 it('round-trips every full-size campaign template including every radius, stunt hand, position and sector',()=>{
  const names=new Set<string>();
  for(const meta of campaign){
    const draft=circuitTemplate(meta.id);names.add(draft.name);expect(draft.blocks.length).toBeGreaterThanOrEqual(400);
    const code=encodeShare(draft,119.213),copied=decodeShare(code);
    expect(copied).toEqual({draft,authorTime:119.213});expect(encodeShare(copied.draft,copied.authorTime)).toBe(code);
    const original=parseTrack(meta),copy=parseTrack(makeMeta(copied.draft));
    expect(copy.errors).toEqual([]);expect(copy.closed).toBe(true);expect(copy.length).toBeCloseTo(original.length,12);
    expect(copy.checkpoints).toEqual(original.checkpoints);expect(copy.samples.length).toBe(original.samples.length);
    for(let i=0;i<original.samples.length;i+=127){expect(copy.samples[i].pos).toEqual(original.samples[i].pos);expect(copy.samples[i].up).toEqual(original.samples[i].up);}
  }
  expect(circuitTemplates.length).toBe(12);expect(names.size).toBe(12);
 });
 it('supports 400–640-piece circuits even with incompressible data; rejects 641 or invalid variant tables',()=>{
  for(const count of [400,512,640]){
   const d=square640(count),code=encodeShare(d,120.001);expect(d.blocks).toHaveLength(count);expect(decodeShare(code)).toEqual({draft:d,authorTime:120.001});
   if(count===640)expect(code.length).toBeGreaterThan(680);
  }
  expect(CIRCUIT_MAX_BLOCKS).toBe(640);const d=square640(),m=new WorkshopModel(d);
  expect(m.insert('R')).toContain('640');m.select(3);expect(m.bend(1)).toMatch(/space/);
  expect(()=>encodeShare({...d,blocks:[...d.blocks.slice(0,-1),'S','FN']},120)).toThrow(/length/);
  expect(()=>encodeShare({...d,circuit:false},120)).toThrow(/length/);
  expect(()=>encodeShare({...d,variants:[9]},120)).toThrow(/geometry/);
  const v=d.blocks.map(()=>0);v[12]=8;expect(()=>encodeShare({...d,variants:v},120)).toThrow(/geometry/);
 });
 it('keeps signed stunt variants attached to the correct piece across splice, bend, flip, undo and redo',()=>{
  const m=new WorkshopModel(circuitTemplate('Y2')),base=draftKey(m.d),index=m.d.blocks.indexOf('LOOP'),k=m.d.variants![index];
  m.select(index);expect(k).toBe(2);expect(m.flip()).toBe(true);expect(m.d.variants![index]).toBe(-2);
  expect(draftKey(m.d)).not.toBe(base);m.undo();expect(draftKey(m.d)).toBe(base);m.redo();
  m.select(index-1);m.insert('S');expect(m.d.blocks[index+1]).toBe('LOOP');expect(m.d.variants![index+1]).toBe(-2);
  expect(m.d.variants![index]).toBe(0);m.remove();expect(m.d.variants![index]).toBe(-2);
  m.select(index);m.bend(1);expect(m.d.blocks[m.selected]).toBe('LOOP');expect(m.d.variants![m.selected]).toBe(-2);
  m.select(index);expect(m.setVariant(7)).toBe(true);expect(m.setVariant(-3)).toBe(false);
  const original=circuitTemplate('Y2');expect(original.variants![original.blocks.indexOf('LOOP')]).toBe(2);
 });
 it('bounds extended headers and variant token decoding before geometry validation',()=>{
  const d=circuitTemplate('K1'),good=encodeShare(d,122.221),tooLong='LM2.'+'A'.repeat(4000);
  const ext=(b:Uint8Array)=>{for(let i=10+b[9];i<b.length-4;i++)if((b[i]&31)===31)return i;throw Error('missing fixture variant');};
  expect(()=>decodeShare(tooLong)).toThrow(/long/);
  for(const f of [(b:Uint8Array)=>new DataView(b.buffer).setUint16(3,641),(b:Uint8Array)=>new DataView(b.buffer).setUint16(3,0),
    (b:Uint8Array)=>{b[ext(b)+1]=31;},(b:Uint8Array)=>{b[ext(b)+2]=127;},(b:Uint8Array)=>{b[ext(b)+2]=0;},
    (b:Uint8Array)=>{b[b.length-5]=31;},(b:Uint8Array)=>{new DataView(b.buffer).setUint32(5,0);}])
    expect(()=>decodeShare(retag(good,f))).toThrow();
 });
});
