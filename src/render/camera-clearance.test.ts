// Camera-to-car optical ray against the actual banked ribbon, not a screen-pixel proxy.
import {expect,it} from 'vitest';
import {Renderer} from './index';import {createCar} from '../sim';import {sampleTrack,parseTrack} from '../track';
import {DEFAULT_SETTINGS,type CarState,type Track,type Settings,type Vec3} from '../core/contracts';
import {basis,V,sub,add,scale,dot,cross,len,unit} from './geometry';import type {CameraPose} from './backend';
function hit(o:Vec3,dir:Vec3,a:Vec3,b:Vec3,c:Vec3){
 const ab=sub(b,a),ac=sub(c,a),p=cross(dir,ac),det=dot(ab,p);if(Math.abs(det)<1e-6)return false;
 const d=1/det,t=sub(o,a),u=dot(t,p)*d;if(u<0||u>1)return false;
 const q=cross(t,ab),v=dot(dir,q)*d;if(v<0||u+v>1)return false;
 const k=dot(ac,q)*d;return k>.012&&k<.99
}
type Stub={track:Track;mode:string;cam:CameraPose|null;clock:number;shake:number;modeTime:number;presentationT:number;stageData:{floor:number};host:{clientWidth:number;clientHeight:number};camera(c:CarState,s:Settings,dt:number):CameraPose};
const t=parseTrack({id:'boom',world:'yard',layout:'ST S5 LOOP S5 CORK S5 WALL S5 FN',name:'',description:''});
it.each(['chase','far','hood'] as const)('%s camera clears real loop, corkscrew and wall ribbon; car centre visible in external views',camera=>{
 const r=Object.assign(Object.create(Renderer.prototype),{track:t,cam:null,stageData:{floor:-150},host:{clientWidth:1000,clientHeight:600},mode:'race',clock:0,shake:0,modeTime:2,presentationT:0}) as Stub;
 let failures:string[]=[];const base=createCar(t);
 for(const lane of [-4.7,0,4.7])for(const block of t.blocks.filter(b=>['LOOP','CORK','WALL'].includes(b.code))){r.cam=null;
  for(let f=.02;f<.99;f+=.007){const s=block.start+(block.end-block.start)*f,at=sampleTrack(t,s),body=add(add(at.pos,scale(at.right,lane)),scale(at.up,.065)),car={...base,...at,pos:body,s,boost:0,speed:52,lateral:lane,airborne:false} as CarState;
   const cam=r.camera(car,{...DEFAULT_SETTINGS,camera},(block.end-block.start)*.007/52),target=add(body,scale(at.up,1)),ray=sub(cam.eye,target);
   if(camera==='hood'){if(dot(sub(cam.eye,body),at.up)<1.58)failures.push(block.code+':hood eye too low');continue}
   const fw=unit(sub(cam.look,cam.eye)),side=unit(cross(cam.up,fw)),up=unit(cross(fw,side)),to=sub(target,cam.eye),depth=dot(to,fw);
   const vv=Math.abs(dot(to,up)/(depth*Math.tan(cam.fov*Math.PI/360)));if(depth<.15||vv>.98)failures.push(block.code+':car cropped at '+f.toFixed(2));
   const width=t.width/2;
   for(let k=Math.max(0,s-18);k<s+3;k+=1.12){const aa=sampleTrack(t,k),bb=sampleTrack(t,k+1.12),A=basis(aa,-width,0),B=basis(bb,-width,0),C=basis(bb,width,0),D=basis(aa,width,0);
    if(hit(target,ray,A,B,C)||hit(target,ray,A,C,D)){failures.push(block.code+':occluded '+f.toFixed(3));break}}
  }
 }
 expect(failures.slice(0,12)).toEqual([]);
});
