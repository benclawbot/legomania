import {describe,it,expect} from 'vitest';
import {campaign,parseTrack,sampleTrack} from '../track';
import {makeStage} from './stage';
import {routeLandmarks} from '../data/route-art';
import {carModel} from './props';

describe('festival geometry at full circuit scale',()=>{
 it('keeps all 12 actual stunts surrounded by modular scenery, with a safe floor and one closed-seam gate',()=>{
  expect(campaign).toHaveLength(12);
  for(const m of campaign){
   const t=parseTrack(m);expect(t.errors,m.id).toHaveLength(0);expect(t.closed,m.id).toBe(true);
   const st=makeStage(t);expect(st.actors.filter(a=>a.mode==='cheer').length,m.id).toBeGreaterThan(20);
   for(const lm of routeLandmarks(t))expect(st.labels.some(l=>l.text===lm.name.toUpperCase()),m.id+': '+lm.name).toBe(true);
   const hero=t.blocks.find(b=>['LOOP','CORK','WALL'].includes(b.code));
   expect(hero,m.id).toBeDefined();
   const q=sampleTrack(t,hero!.start-40);
   let parts=0,kit=0,lamps=0,lower=Infinity,invalid=0;
   for(const c of st.chunks){
    for(const a of c.tris)for(const p of [a.a,a.b,a.c])lower=Math.min(lower,p.y);
    for(const p of c.parts){
     if(!Number.isInteger(p.color)||!Number.isFinite(p.p.x+p.p.y+p.p.z+p.size.x+p.size.y+p.size.z)||Math.min(p.size.x,p.size.y,p.size.z)<=0)invalid++;
     if(Math.hypot(p.p.x-q.pos.x,p.p.z-q.pos.z)<92){parts++;if(p.tag==='kit-brick')kit++;if(p.tag==='lamp')lamps++;}
    }
   }
   expect(invalid,m.id).toBe(0);
   expect(lower-st.floor,m.id).toBeGreaterThan(.8);
   expect(st.labels.filter(x=>x.text==='START / FINISH'),m.id).toHaveLength(1);
   expect(st.labels.filter(x=>['BRICK GP','LAP CLUB','STUNT LEAGUE'].includes(x.text)).length,m.id).toBeGreaterThanOrEqual(2);
   expect(parts,m.id).toBeGreaterThan(1000);expect(kit,m.id).toBeGreaterThan(110);expect(lamps,m.id).toBeGreaterThan(5);
   expect(st.chunks.length,m.id).toBeLessThan(850);
  }
 },20000);
 it('preserves real wheel/hub pieces and dual wide exhaust outlets in all six car presets',()=>{
  for(let preset=0;preset<6;preset++){
   const ps=carModel(preset,0xf51e19);
   expect(ps.filter(p=>p.tag==='wheel'),String(preset)).toHaveLength(4);
   expect(ps.filter(p=>p.tag==='hub').length).toBeGreaterThanOrEqual(4);
   const sockets=ps.filter(p=>p.tag==='exhaustOutlet');
   expect(sockets).toHaveLength(2);
   expect(sockets.every(p=>Math.abs(p.p.x)>.5&&p.p.z< -2.12&&p.size.x>=.35)).toBe(true);
   expect(ps.every(p=>Number.isFinite(p.color)&&Math.min(p.size.x,p.size.y,p.size.z)>0)).toBe(true);
  }
 });
});
