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
