import {describe,expect,it} from 'vitest';
import {BLOCK_CODES,BLOCK_LABELS,MAX_BLOCKS,campaign,dailyTrack,expandLayout,parseTrack,sampleTrack} from '../src/track';
import type {TrackMeta,Vec3} from '../src/core/contracts';
const custom=(layout:string):TrackMeta=>({id:'custom',world:'yard',name:'Test circuit',description:'',layout});
const dot=(a:Vec3,b:Vec3)=>a.x*b.x+a.y*b.y+a.z*b.z;
const dist=(a:Vec3,b:Vec3)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const cross=(a:Vec3,b:Vec3)=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});

describe('track compiler',()=>{
  it('parses each original full campaign course, in order, without crossing itself',()=>{
    expect(campaign.map(c=>c.id).join(' ')).toBe('K1 K2 K3 Y1 Y2 Y3 A1 A2 A3 B1 B2 B3');
    for(const meta of campaign){
      const t=parseTrack(meta);
      expect(t.errors,meta.id).toEqual([]);
      expect(t.width).toBe(16);expect(t.length).toBeGreaterThan(600);
      expect(t.samples.at(-1)?.s).toBe(t.length);
      expect(t.blocks[0].code).toBe('ST');expect(t.blocks.at(-1)?.code).toBe('FN');
      for(let i=1;i<t.blocks.length;i++){
        const b=t.blocks[i];expect(b.start).toBe(t.blocks[i-1].end);expect(dist(b.origin,t.blocks[i-1].exit)).toBeLessThan(1e-7);
        expect(sampleTrack(t,b.start).block).toBe(i);
        expect(sampleTrack(t,b.start-.0001).block).toBe(i-1);
      }
      for(const s of t.checkpoints)expect(sampleTrack(t,s).code).toBe('CK');
    }
  });
  it('has continuously increasing arc lengths, unit normal chassis basis and finite interpolation in all worlds',()=>{
    let maxDot=0,maxUnitError=0,maxHandedError=0,maxSpacing=0,minStep=Infinity;
    for(const meta of campaign){
      const t=parseTrack(meta);
      for(let i=1;i<t.samples.length;i++){
        const delta=t.samples[i].s-t.samples[i-1].s;minStep=Math.min(minStep,delta);maxSpacing=Math.max(maxSpacing,delta);
      }
      for(let s=0;s<t.length;s+=.63){
        const a=sampleTrack(t,s),f=a.forward,r=a.right,u=a.up;
        maxDot=Math.max(maxDot,Math.abs(dot(f,r)),Math.abs(dot(u,f)),Math.abs(dot(u,r)));
        maxUnitError=Math.max(maxUnitError,Math.abs(dot(f,f)-1),Math.abs(dot(u,u)-1),Math.abs(dot(r,r)-1));
        maxHandedError=Math.max(maxHandedError,dist(cross(u,f),r));
      }
    }
    expect(minStep).toBeGreaterThan(0);expect(maxSpacing).toBeLessThan(1.1);
    expect(maxDot).toBeLessThan(1e-10);expect(maxUnitError).toBeLessThan(1e-10);expect(maxHandedError).toBeLessThan(1e-10);
  });
  it('gives real quarter turns, 6m lifts, local right and left, and rotates the whole blueprint',()=>{
    const t=parseTrack(custom('ST R S L RU RD FN'));
    expect(t.errors).toEqual([]);const b=t.blocks[1];
    expect(b.exit.x-b.origin.x).toBeCloseTo(32);expect(b.exit.z-b.origin.z).toBeCloseTo(32);
    expect(t.blocks[4].exit.y-t.blocks[4].origin.y).toBe(6);
    expect(t.blocks[5].exit.y).toBeCloseTo(0);
    const r=parseTrack(custom('@90 ST R S L RU RD FN'));
    for(let s=0;s<t.length;s+=5){const a=sampleTrack(t,s),b=sampleTrack(r,s);expect(b.pos.x).toBeCloseTo(a.pos.z,7);expect(b.pos.z).toBeCloseTo(-a.pos.x,7);}
    expect(parseTrack(custom('ST L FN')).blocks[1].exit.x).toBeCloseTo(-32);
  });
  it('models the inverted parts, sideways exits and roll continuously instead of flattening stunts',()=>{
    for(const c of ['LOOP','CORK','WALL','BR','BL']){
      const t=parseTrack(custom('ST S6 '+c+' S2 FN')),b=t.blocks.find(b=>b.code===c)!;
      const mid=sampleTrack(t,(b.start+b.end)/2);
      if(c==='LOOP'){
        expect(b.exit.x-b.origin.x).toBeCloseTo(16);expect(b.exit.z-b.origin.z).toBeCloseTo(48);
        expect(mid.pos.y-b.origin.y).toBeGreaterThan(29);expect(mid.forward.z).toBeLessThan(-.6);expect(mid.up.y).toBeLessThan(-.9);
      }
      if(c==='CORK'){expect(mid.up.y).toBeLessThan(-.8);expect(mid.pos.y-b.origin.y).toBeGreaterThan(8);}
      if(c==='WALL')expect(Math.abs(mid.up.y)).toBeLessThan(.15);
      if(c==='BR')expect(mid.right.y).toBeLessThan(-.30);
      if(c==='BL')expect(mid.right.y).toBeGreaterThan(.30);
      expect(mid.magnet).toBe(['LOOP','CORK','WALL'].includes(c));
      expect(dist(sampleTrack(t,b.start+.001).forward,sampleTrack(t,b.start-.001).forward)).toBeLessThan(.02);
    }
  });
  it('only omits road geometry over actual 16, 32, 48 and 112m gaps',()=>{
    for(const c of ['J1','J2','J3','CAN']){
      const t=parseTrack(custom('ST S8 BOOST '+c+' S2 FN')),b=t.blocks.find(b=>b.code===c)!;
      expect(t.errors).toEqual([]);const missing=t.samples.filter(q=>q.block===b.index&&!q.ground);
      const gap=c==='CAN'?112:16*Number(c[1]);
      expect(missing[0].pos.z-b.origin.z).toBeCloseTo(16,7);
      const after=t.samples.find(q=>q.block===b.index&&q.s>missing[missing.length-1].s)!;
      expect(after.pos.z-missing[0].pos.z).toBeCloseTo(gap,7);expect(after.ground).toBe(true);
      if(c!=='CAN'){
        const lip=sampleTrack(t,missing[0].s-.0001);
        expect(Math.atan2(lip.forward.y,lip.forward.z)).toBeCloseTo(Math.PI/12,3);
      }
    }
  });
  it('bounds untrusted counts, accepts partial builds, and reports actionable piece numbers',()=>{
    expect(expandLayout('st s3 ck s2 fn').codes).toEqual(['ST','S','S','S','CK','S','S','FN']);
    for(const layout of ['ST S0 FN','ST S999999999999 FN','ST ?, FN','ST @90 S2 FN','@8 ST S FN','S FN','ST S2','ST FN S','ST S3 ST FN','ST J3 FN']){
      expect(parseTrack(custom(layout)).errors.length,layout).toBeGreaterThan(0);
    }
    const partial=parseTrack(custom('ST S CK'));expect(partial.blocks).toHaveLength(3);expect(partial.errors.join(' ')).toMatch(/Open end after block 3/);
    expect(parseTrack(custom('ST ST FN')).errors[0]).toMatch(/Block 2/);
    expect(expandLayout('ST S'+MAX_BLOCKS+' FN').errors.length).toBeGreaterThan(0);
    expect(expandLayout('S'.repeat(10000)).codes).toHaveLength(0);
    expect(parseTrack(custom('ST S3 R S3 R S3 R S3 R S3 FN')).errors.join(' ')).toContain('overlaps');
    // True same centreline at a different level is an overpass rather than a false collision.
    expect(parseTrack(custom('ST S3 RU R S3 R S3 R S3 R S3 FN')).errors.filter(e=>e.includes('overlaps block 2 '))).toEqual([]);
  });
  it('contains every declared catalogue entry, including all fresh physical surfaces and hazards',()=>{
    expect(BLOCK_CODES).toHaveLength(28);expect(new Set(BLOCK_CODES).size).toBe(28);
    const seen=new Set(campaign.flatMap(c=>expandLayout(c.layout).codes));expect([...seen].sort()).toEqual([...BLOCK_CODES].sort());
    expect(BLOCK_CODES.every(c=>BLOCK_LABELS[c])).toBe(true);
  });
  it('makes deterministic, valid and varied daily layouts in all four worlds',()=>{
    const layouts=new Set<string>(),worlds=new Set<string>();
    for(let i=0;i<32;i++){const day=new Date(Date.UTC(2026,11,1+i)).toISOString().slice(0,10),m=dailyTrack(day);
      expect(m).toEqual(dailyTrack(day));expect(parseTrack(m).errors,day).toEqual([]);expect(m.id).toBe('D-'+day);layouts.add(m.layout);worlds.add(m.world);
    }
    expect(layouts.size).toBeGreaterThan(25);expect(worlds.size).toBe(4);
  });
});
