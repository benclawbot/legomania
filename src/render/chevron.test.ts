import {it,expect} from 'vitest';
import {makeStage} from './stage';
import {sampleTrack,parseTrack} from '../track';
import {V,sub,dot,turn} from './geometry';
it('corner signs point into both left and right bends',()=>{
 for(const code of ['L','R','BL','BR']){
  const t=parseTrack({id:'sign'+code,name:'Signs',world:'kitchen',layout:'ST S4 '+code+' S4 FN',description:''});
  expect(t.errors).toEqual([]);
  const stage=makeStage(t),b=t.blocks.find(x=>x.code===code)!;
  const bars=stage.chunks.flatMap(c=>c.parts).filter(p=>p.color===0x1e3544&&p.size.x===1.14&&p.size.y===.26);
  expect(bars).toHaveLength(6);
  // At each built board, one upper/lower bar. At a left-turn sign, the upper
  // bar rises toward local right; right turn upper bar falls toward right.
  const at=sampleTrack(t,b.start+(b.end-b.start)*.2);
  const pair=bars.filter(p=>Math.abs(dot(sub(p.p,at.pos),at.forward))<.8);
  expect(pair).toHaveLength(2);
  const top=pair.sort((a,c)=>dot(sub(c.p,a.p),at.up))[0];
  const axis=turn(top.q,V(1,0,0));
  expect(Math.sign(dot(axis,at.up))).toBe(code.endsWith('L')?1:-1);
 }
});
