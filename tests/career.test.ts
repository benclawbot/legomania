import {describe,it,expect} from 'vitest';
import {CUPS, CareerStore, careerLevel, cupStandings, type CupRound} from '../src/game/career';
import {campaign} from '../src/track';
import type {Standing} from '../src/game/rivals';

function storage():Storage{const m=new Map<string,string>();return {getItem:(k)=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:(k)=>{m.delete(k)},clear:()=>m.clear(),get length(){return m.size},key:i=>Array.from(m.keys())[i]??null}}
function finishers(round:CupRound, order:number[],dnf:number[]=[]):Standing[]{return order.map((id,n)=>({id,player:id===0,rank:n+1,name:'Driver '+id,color:'#fff',distance:12345,time:dnf.includes(id)?null:60+n,dnf:dnf.includes(id)}))}

describe('Career championship contract',()=>{
  it('has five ordered cups and covers all twelve playable courses',()=>{
    expect(CUPS).toHaveLength(5);
    expect(new Set(CUPS.flatMap(c=>[...c.tracks]))).toEqual(new Set(campaign.map(c=>c.id)));
    expect(CUPS.every(c=>c.tracks.length>=3&&c.tracks.length<=4)).toBe(true);
  });
  it('grants score only once for an actual settled ranked round and blocks malformed/stale results',()=>{
    const s=new CareerStore('test',null);expect(s.start('masters','expert')).toBe(false);
    expect(s.start('syrup','easy')).toBe(true);
    expect(s.start('syrup','easy')).toBe(false);
    const r=s.nextRound()!;
    const rows=finishers(r,[1,0,2,3]);
    expect(s.recordRound(r,rows,false)).toBe(false);
    expect(s.recordRound(r,[...rows.slice(0,3),{...rows[3],time:null,dnf:false}],true)).toBe(false);
    expect(s.recordRound(r,[...rows.slice(0,3),{...rows[3],id:0}],true)).toBe(false);
    expect(s.recordRound(r,[...rows.slice(0,3),{...rows[3],time:12}],true)).toBe(false);
    expect(s.recordRound(r,{length:0} as Standing[],true)).toBe(false);
    expect(s.recordRound(r,rows,true)).toBe(true);expect(s.progress.xp).toBe(22);
    expect(s.recordRound(r,rows,true)).toBe(false);expect(s.progress.xp).toBe(22);
    expect(s.nextRound()?.trackId).toBe('K2');expect(s.unlocked('backyard')).toBe(false);
  });
  it('reopens partial cup exactly and preserves unrelated player saves',()=>{
    const disk=storage();disk.setItem('legomania-v2','persisted PB');disk.setItem('legomania.customBuild.v1','custom body');
    const one=new CareerStore('career',disk);
    one.start('syrup','sport');const a=one.nextRound()!;
    expect(one.recordRound(a,finishers(a,[0,1,2,3]),true)).toBe(true);
    const two=new CareerStore('career',disk);
    expect(two.nextRound()).toMatchObject({cupId:'syrup',runId:a.runId,round:1,trackId:'K2',level:'sport',count:3,laps:1});
    expect(two.recordRound(a,finishers(a,[0,1,2,3]),true)).toBe(false);
    expect(two.progress.xp).toBe(31);
    expect(disk.getItem('legomania-v2')).toBe('persisted PB');
    expect(disk.getItem('legomania.customBuild.v1')).toBe('custom body');
  });
  it('uses actual points including zero for DNF and unlocks the next cup on completion',()=>{
    const disk=storage(),s=new CareerStore('career',disk);s.start('syrup','easy');
    for(const order of [[0,1,2,3],[1,0,2,3],[0,1,2,3]]){const r=s.nextRound()!;expect(s.recordRound(r,finishers(r,order,[3]),true)).toBe(true)}
    expect(s.lastResult()).toMatchObject({cupId:'syrup',points:42,rank:1});
    expect(s.progress.xp).toBe(122);expect(careerLevel(s.progress.xp)).toBe(2);expect(s.nextRound()).toBe(null);
    expect(cupStandings(s.progress.active!).map((r)=>[r.id,r.points])).toEqual([[0,42],[1,39],[2,30],[3,0]]);
    expect(s.progress.best.syrup).toMatchObject({points:42,rank:1});
    const restarted=new CareerStore('career',disk);expect(restarted.unlocked('backyard')).toBe(true);expect(restarted.start('backyard','expert')).toBe(true);expect(restarted.unlocked('orbit')).toBe(false);
    expect(restarted.abandon()).toBe(true);expect(restarted.nextRound()).toBe(null);expect(restarted.progress.best.syrup?.rank).toBe(1);expect(restarted.progress.xp).toBe(122);
    expect(restarted.start('syrup','easy')).toBe(true);
  });
  it('rejects stale races from abandoned attempts, invalid save rows and tolerates unavailable disk',()=>{
    const s=new CareerStore('career',null);s.start('syrup','easy');const old=s.nextRound()!;s.abandon();s.start('syrup','easy');expect(s.recordRound(old,finishers(old,[0,1,2,3]),true)).toBe(false);
    const disk=storage();disk.setItem('career','{"schema":1,"xp":50,"active":{"runId":"abc","cupId":"syrup","level":"easy","rounds":[{"trackId":"K1","finishers":[{"id":0,"rank":1,"time":1}]}]}}');
    const b=new CareerStore('career',disk);expect(b.nextRound()).toBe(null);expect(b.progress.xp).toBe(50);
  });
});

it('adventure rewards are recorded once, capped and survive a reload',()=>{
 const values=new Map<string,string>();
 const storage={getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>{values.set(k,v);}} as Storage;
 const first=new CareerStore('adventure-qa',storage);expect(first.recordAdventure(20)).toBe(true);
 expect(first.recordAdventure(20)).toBe(false);expect(first.recordAdventure(10)).toBe(false);expect(first.recordAdventure(9000)).toBe(false);
 const later=new CareerStore('adventure-qa',storage);expect(later.progress.xp).toBe(20);expect(later.recordAdventure(35)).toBe(true);expect(later.progress.xp).toBe(35);
});
