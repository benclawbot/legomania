import {describe,it,expect} from 'vitest';
import {bakeFestivalLight,indirectAt} from './indirect';
import {V,part,dot,len,sub,cross} from './geometry';import type {Stage} from './stage';
import {makeStage} from './stage';import {parseTrack} from '../track';
const scene=(c:number,roof=false):Stage=>({actors:[],labels:[],extent:{minX:-13,maxX:13,minZ:-13,maxZ:13},floor:0,chunks:[{center:V(),radius:40,tris:[],parts:[part('brick',V(-3,6,0),V(3,12,17),c),...roof?[part('brick',V(0,12.25,0),V(22,1,23),0x121212)]:[]]}]});
describe('festival real first-bounce transport',()=>{
 it('repainting a physical wall changes the colour entering the facing side of a neutral receiver',()=>{
  const R=bakeFestivalLight(scene(0xff0704),0x10121b),B=bakeFestivalLight(scene(0x031fff),0x10121b);
  const r=indirectAt(R,V(5,5,0),V(-1)),b=indirectAt(B,V(5,5,0),V(-1));
  expect(r.x).toBeGreaterThan(r.z+.10);expect(b.z).toBeGreaterThan(b.x+.07);
  const away=indirectAt(R,V(5,5,0),V(1));expect(r.x).toBeGreaterThan(away.x);
  expect(R.stats.rays).toBe(R.stats.probes*26);expect(R.stats.hits).toBeGreaterThan(0);expect(R.stats.bytes).toBe(R.stats.probes*24);
 });
 it('a real opaque roof alters the transfer, and identical geometry is deterministic',()=>{
  const A=bakeFestivalLight(scene(0xff1804),0x141618),B=bakeFestivalLight(scene(0xff1804,true),0x141618),C=bakeFestivalLight(scene(0xff1804),0x141618);
  expect(BufferLikeEqual(A.pixels,C.pixels)).toBe(true);const at=V(5,5,0),a=indirectAt(A,at,V(-1)),b=indirectAt(B,at,V(-1));expect(b.x).toBeLessThan(a.x);
 });
 it('maintains a continuous analytical lighting frame along the actual inverted driving ribbon, not one normal per triangle',()=>{
  const t=parseTrack({id:'normaltest',world:'yard',name:'',layout:'ST S4 LOOP S4 FN',description:''});const stage=makeStage(t);
  const tris=stage.chunks.flatMap(x=>x.tris).filter(t=>t.na&&t.nb&&t.nc);let curved=0,inverted=0;
  for(const f of tris){const {na,nb,nc}=f;if(na!.y<-.85)inverted++;if(dot(na!,nb!)<.9999)curved++}
  expect(inverted).toBeGreaterThan(50);expect(curved).toBeGreaterThan(50);
  const samples=tris.filter((_,i)=>i%137===0);for(const f of samples){expect(len(f.na!)).toBeCloseTo(1,3);expect(len(f.nb!)).toBeCloseTo(1,3);expect(dot(f.nb!,f.na!)).toBeGreaterThan(.8)}
 });
});
function BufferLikeEqual(a:Uint8Array,b:Uint8Array){return a.length===b.length&&a.every((n,i)=>n===b[i])}
