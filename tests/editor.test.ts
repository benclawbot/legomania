import {describe,expect,it} from 'vitest';
// The workshop's public behavior is tested independent of Canvas/DOM.
import {CATALOGUE,MAX_BLOCKS,MAX_EDITS,WorkshopModel,blankDraft,demoDraft,draftKey,makeMeta,type Draft,type Quarter,WORLDS} from '../src/editor/model';
import {encodeShare,decodeShare} from '../src/editor/share';
import {BLOCK_CODES,parseTrack} from '../src/track';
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
  const m=new WorkshopModel();const start=parseTrack(makeMeta(m.d)),next=(t:typeof start)=>t.blocks.at(-1)!.exit;
  for(let i=1;i<=3;i++){m.quay();expect(parseTrack(makeMeta(m.d)).errors).toEqual([]);expect(next(parseTrack(makeMeta(m.d)))).not.toEqual(next(start))}
  m.quay();expect(next(parseTrack(makeMeta(m.d)))).toEqual(next(start));m.select(m.d.blocks.indexOf('R'));expect(m.flip()).toBe(true);expect(m.d.blocks[m.selected]).toBe('L');expect(next(parseTrack(makeMeta(m.d))).x).toBe(-next(start).x);
 });
 it('turns the chosen piece and its successors using a real, connected quarter-turn adapter',()=>{
  const m=new WorkshopModel();m.select(3);const before=parseTrack(makeMeta(m.d));const code=m.d.blocks[m.selected];expect(m.bend(1)).toBe('');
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
