import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {SoftDepth,type Surface} from './soft-depth';
let frame:ImageData;const ctx={createImageData:(w:number,h:number)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),putImageData:(d:ImageData)=>{frame=d},drawImage:()=>{},globalAlpha:1};
const quad=(col:number,left:number,right:number):Surface=>({d:(left+right)/2,co:col,pts:[[0,0,left],[40,0,right],[40,22,right],[0,22,left]].map(([x,y,z])=>({x,y,z}))});
const pixel=(x:number,y:number)=>Array.from(frame.data.slice((x+y*frame.width)*4,(x+y*frame.width)*4+4));
beforeEach(()=>vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>ctx})}));afterEach(()=>vi.unstubAllGlobals());
it('two intersecting surfaces occlude one another by per-pixel depth in both submission orders',()=>{
 const a=quad(0xe04020,1,9),b=quad(0x2080d0,9,1),r=new SoftDepth();
 for(const surfaces of [[a,b],[b,a]]){r.draw(ctx as any,40,22,surfaces);expect(pixel(6,10)).toEqual([224,64,32,255]);expect(pixel(34,10)).toEqual([32,128,208,255]);}
 r.dispose()
});
it('a near opaque wheel hides a farther translucent ghost; shared triangle edges leave no holes',()=>{
 const front=quad(0xffb114,2,2),back={...quad(0x6382bb,6,6),alpha:.5},r=new SoftDepth();r.draw(ctx as any,40,22,[back,front]);
 for(let y=0;y<22;y++)for(let x=0;x<40;x++)expect(pixel(x,y)).toEqual([255,177,20,255]);r.dispose()
});
it('a genuine mirrored image is composited only into exposed eligible asphalt, never a nearer object or unstable stunt surface',()=>{
 const r=new SoftDepth(),mirror=new SoftDepth().mirror(12,8,[{...quad(0xffcb4e,4,4),pts:[{x:0,y:0,z:4},{x:12,y:0,z:4},{x:12,y:8,z:4},{x:0,y:8,z:4}]}]);
 const road={...quad(0x203044,5,5),gloss:255},car={...quad(0xed3030,2,2),pts:[{x:12,y:5,z:2},{x:28,y:5,z:2},{x:28,y:18,z:2},{x:12,y:18,z:2}]};
 r.draw(ctx as any,40,22,[road,car],mirror);expect(pixel(4,10)[0]).toBeGreaterThan(100);expect(pixel(18,10)).toEqual([237,48,48,255]);
 r.draw(ctx as any,40,22,[{...road,gloss:1},car],mirror);expect(pixel(4,10)).toEqual([32,48,68,255]);expect(pixel(18,10)).toEqual([237,48,48,255]);r.dispose()
});
it('directional shadow overlays are confined to asphalt and occluded by nearer bodywork',()=>{
 const r=new SoftDepth(),road={...quad(0x203044,5,5),gloss:255},shadow={...quad(0x000000,4.9,4.9),alpha:.3,roadOnly:true};
 r.draw(ctx as any,40,22,[road,shadow]);expect(pixel(4,10)[0]).toBeLessThan(30);
 r.draw(ctx as any,40,22,[{...road,gloss:0},shadow]);expect(pixel(4,10)).toEqual([32,48,68,255]);r.dispose()
});
