import {describe,it,expect} from 'vitest';
import {BuildLibrary,CAR_TEMPLATES,DRIVER_TEMPLATES,NAMED_BUILD_LIMIT,template,validateBuild,mirrorBrick,nudgeBrick,bounds,clampBrick} from '../src/customization/model';
import {STICKERS,drawSticker} from '../src/core/customization';
function storage():Storage {const m=new Map<string,string>();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>{m.set(k,v)},removeItem:k=>{m.delete(k)},clear:()=>m.clear(),get length(){return m.size},key:i=>[...m.keys()][i]??null}}
const build=()=>({car:template('car',6),driver:template('driver',5)});

describe('V7 garage & workshop tools',()=>{
  it('has eight distinct valid starting models per target and more original decals',()=>{
    for(const [target,names] of [['car',CAR_TEMPLATES],['driver',DRIVER_TEMPLATES]] as const){
      expect(names.length).toBe(8);
      const all=names.map((_,i)=>template(target,i));
      expect(new Set(all.map(v=>JSON.stringify(v))).size).toBe(8);
      for(const variant of all){const possible={car:[],driver:[],[target]:variant};expect(validateBuild(possible)).not.toBeNull()}
    }
    expect(STICKERS).toHaveLength(17);
    let count=0;
    const ctx=new Proxy({}, {get(_,key){return ()=>{if(key==='fill'||key==='fillRect')count++}}}) as CanvasRenderingContext2D;
    for(const id of ['mountain','crown','wave','shield','pixel','comet','paw','stripe'] as const){const previous=count;drawSticker(ctx,id,64);expect(count).toBeGreaterThan(previous)}
  });
  it('clamps rotations to the actual footprint and nudges in target-sized steps',()=>{
    for(const target of ['car','driver'] as const){
      const p={...template(target,0)[1],x:0,y:.5,z:0,rotation:90 as const,w:10,d:10,h:.08};
      const capped=clampBrick(p,target);
      expect(capped.x+capped.d/2).toBeLessThanOrEqual(bounds[target].x);
      expect(capped.z+capped.w/2).toBeLessThanOrEqual(bounds[target].z);
      const b={...p,w:.1,d:.1};
      const shifted=nudgeBrick(b,target,'x',1);expect(shifted.x).toBeCloseTo(target==='car'?.25:.05);
      expect(nudgeBrick(shifted,target,'x',-1).x).toBeCloseTo(0);
      expect(mirrorBrick(shifted,target,'pair')).toMatchObject({id:'pair',x:-shifted.x,rotation:270,color:b.color,sticker:b.sticker});
    }
  });
  it('stores independent named snapshots, updates by normalized names, and never overwrites equipped V3 build',()=>{
    const disk=storage();disk.setItem('legomania.customBuild.v1','original equipped car');
    const garage=new BuildLibrary(disk);const b=build();
    const one=garage.upsert(' Snow  Rocket ',b);expect(one.ok).toBe(true);if(!one.ok)return;
    const color=b.car[0].color;
    b.car[0].color='#aabbcc';expect(garage.load(one.id)?.build.car[0].color).toBe(color);
    const snapshot=garage.load(one.id)!;snapshot.build.driver[0].color='#000001';expect(garage.load(one.id)?.build.driver[0].color).not.toBe('#000001');
    expect(garage.upsert('snow rocket',b)).toEqual({ok:true,id:one.id});
    expect(new BuildLibrary(disk).load(one.id)?.build.car[0].color).toBe('#aabbcc');
    expect(new BuildLibrary(disk).list()).toHaveLength(1);expect(disk.getItem('legomania.customBuild.v1')).toBe('original equipped car');
    const reopened=new BuildLibrary(disk);expect(reopened.remove(one.id)).toBe(true);expect(new BuildLibrary(disk).list()).toHaveLength(0);
    expect(disk.getItem('legomania.customBuild.v1')).toBe('original equipped car');
  });
  it('bounds slots, rejects invalid data, and retains a volatile session when disk is unavailable',()=>{
    const garage=new BuildLibrary(null);
    expect(garage.upsert('  ',build())).toMatchObject({ok:false});
    expect(garage.upsert('invalid',{car:[{...build().car[0],x:Infinity}],driver:[]})).toMatchObject({ok:false});
    for(let n=0;n<NAMED_BUILD_LIMIT;n++)expect(garage.upsert('Slot '+n,build()).ok).toBe(true);
    expect(garage.upsert('too many slots',build())).toMatchObject({ok:false});
    expect(garage.upsert('Slot 0',build()).ok).toBe(true);
    expect(garage.persistent).toBe(false);expect(garage.list()).toHaveLength(NAMED_BUILD_LIMIT);
    const disk=storage();disk.setItem('legomania.workshop.v1','[{"id":"broken","name":"test","build":{}}]');
    expect(new BuildLibrary(disk).list()).toHaveLength(0);
  });
});
