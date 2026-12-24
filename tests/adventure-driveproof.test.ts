import {describe,it,expect} from 'vitest';
import {ACTIVITIES,PRISMS,districtAt,dist,angle,p,surface,type Point} from '../src/adventure/world';
import {STEP,createDrive,progress,tick,towards} from '../src/adventure/model';
describe('free-drive geographic acceptance',()=>{
 it('reaches all four districts on the same car with ordinary controls, no teleport or scene swap',()=>{
  const s=createDrive(),districts=new Set<string>([districtAt(s).id]),forms=new Set<string>();
  // Cross the arterial road through Commons, into Quarry, up to Harbour, then across to Skyline.
  const route=[p(-108,-104),p(-66,-104),p(24,-104),p(65,-104),p(86,-69),p(135,-36),p(161,-20),p(164,12),p(164,37),p(144,37),p(106,38),p(87,47),p(87,73),p(96,91),p(105,107),p(90,127),p(62,140),p(36,140),p(3,140),p(-22,149),p(-68,158),p(-108,145),p(-108,107)];
  for(const q of route){for(let i=0;i<1400&&dist(s,q)>4.1;i++){tick(s,towards(s,q,12));districts.add(districtAt(s).id);forms.add(s.form)}expect(dist(s,q),JSON.stringify({target:q,car:p(s.x,s.z)})).toBeLessThanOrEqual(4.1)}
  expect(districts.size).toBe(4);expect(forms.size).toBe(3);expect(s.dist).toBeGreaterThan(600);
 });
 it('every permanent prism can actually be reached by a nearby driving approach',()=>{
  for(const q of PRISMS){let ok=false;for(const dir of [0,1,2,3]){const a=dir*Math.PI/2,v=p(q.x+Math.sin(a)*8,q.z+Math.cos(a)*8),s=createDrive(progress(),{...v,yaw:angle(v,q)});
   for(let k=0;k<210;k++){tick(s,towards(s,q,6));if(s.progress.collectedIds.includes(q.id)){ok=true;break}}if(ok)break}expect(ok,q.id).toBe(true)}
 });
});
