import type {Track,TrackSample,Vec3} from '../core/contracts';
import {familyOf} from './model';
import {inkPath} from './icons';
type Pt={x:number;y:number};type Proj=Pt&{d:number};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const v=(a:Vec3,b:Vec3,t:number):Vec3=>({x:a.x+b.x*t,y:a.y+b.y*t,z:a.z+b.z*t});
const shade={Road:['#58727f','#284557','#8fa8ac'],Stunts:['#e6a744','#9b6635','#ffe7a1'],Hazards:['#db765e','#8e483c','#ffcbb4']} as const;
const leg=(p:Pt,a:Pt,b:Pt)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t)};
export class BlueprintView {
 private ctx:CanvasRenderingContext2D|null;private frame=0;private track:Track|null=null;private selected=-1;private errors=new Set<number>();private pointer=new Map<number,Pt>();private moved=false; private prev:Pt|null=null;private pinch=0;
 private hits:{a:Pt;b:Pt;i:number}[]=[];private plus:Pt|null=null;private obs:ResizeObserver|null=null;private abort=new AbortController();
 az=-.67; alt=.63;zoom=1;pan:Pt={x:0,y:0};
 constructor(private canvas:HTMLCanvasElement,private pick:(i:number)=>void,private next:()=>void) {
  this.ctx=canvas.getContext('2d');canvas.style.touchAction='none';
  if(typeof ResizeObserver!=='undefined'){this.obs=new ResizeObserver(()=>this.request());this.obs.observe(canvas)}
  const opt={signal:this.abort.signal};
  const pos=(e:PointerEvent):Pt=>({x:e.clientX-canvas.getBoundingClientRect().left,y:e.clientY-canvas.getBoundingClientRect().top});
  canvas.addEventListener('pointerdown',e=>{this.pointer.set(e.pointerId,pos(e));canvas.setPointerCapture(e.pointerId);if(this.pointer.size===1){this.prev=pos(e);this.moved=false}else {this.moved=true;this.pinch=0}},{...opt});
  canvas.addEventListener('pointermove',e=>{
    const old=this.pointer.get(e.pointerId);if(!old)return;const p=pos(e);this.pointer.set(e.pointerId,p);
    if(this.pointer.size>=2){const [a,b]=[...this.pointer.values()];const dist=Math.hypot(a.x-b.x,a.y-b.y);if(this.pinch>3){this.zoom=Math.min(8,Math.max(.35,this.zoom*dist/this.pinch));this.pan.x+=(p.x-old.x)*.5;this.pan.y+=(p.y-old.y)*.5}this.pinch=dist;this.request();return}
    if(!this.moved&&this.prev&&Math.hypot(p.x-this.prev.x,p.y-this.prev.y)>4)this.moved=true;
    if(!this.moved)return;const dx=p.x-old.x,dy=p.y-old.y;if(e.shiftKey||(e.buttons&2)!==0){this.pan.x+=dx;this.pan.y+=dy}else {this.az+=dx*.009;this.alt=Math.max(.14,Math.min(1.48,this.alt+dy*.008))}this.request();
  },opt);
  const finish=(e:PointerEvent,cancel=false)=>{if(!this.pointer.has(e.pointerId))return;const p=pos(e);this.pointer.delete(e.pointerId);this.pinch=0;if(!cancel&&!this.moved&&!this.pointer.size){if(this.plus&&Math.hypot(this.plus.x-p.x,this.plus.y-p.y)<18){this.next();return}let index=-1,best=22;for(const h of this.hits){const d=leg(p,h.a,h.b);if(d<best){best=d;index=h.i}}if(index>=0)this.pick(index)}};
  canvas.addEventListener('pointerup',e=>finish(e),opt);canvas.addEventListener('pointercancel',e=>finish(e,true),opt);canvas.addEventListener('contextmenu',e=>e.preventDefault(),opt);
  canvas.addEventListener('wheel',e=>{e.preventDefault();this.scale(e.deltaY<0?1.12:1/1.12)},{...opt,passive:false});
 }
 setTrack(t:Track,selected:number,errors:Set<number>){this.track=t;this.selected=selected;this.errors=errors;this.request()}
 scale(z:number){this.zoom=Math.max(.35,Math.min(8,this.zoom*z));this.request()}
 orbit(a:number){this.az+=a;this.request()}
 fit(){this.pan={x:0,y:0};this.zoom=1;this.alt=.63;this.az=-.67;this.request()}
 request(){if(!this.frame)this.frame=requestAnimationFrame(()=>{this.frame=0;this.draw()})}
 private draw(){
  const c=this.ctx,t=this.track;if(!c||!t)return;
  const w=this.canvas.clientWidth,h=this.canvas.clientHeight;if(w<5||h<5)return;
  const dpr=Math.min(2,devicePixelRatio||1);if(this.canvas.width!==Math.round(w*dpr)||this.canvas.height!==Math.round(h*dpr)){this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr)}
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);this.hits=[];this.plus=null;
  const extra=(vec:Vec3)=>{const x=vec.x*Math.cos(this.az)+vec.z*Math.sin(this.az),z=-vec.x*Math.sin(this.az)+vec.z*Math.cos(this.az);return {x,y:z*Math.sin(this.alt)-vec.y*Math.cos(this.alt),d:z*Math.cos(this.alt)+vec.y*Math.sin(this.alt)}};
  let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;for(const s of t.samples){const p=extra(s.pos);xmin=Math.min(xmin,p.x);xmax=Math.max(xmax,p.x);ymin=Math.min(ymin,p.y);ymax=Math.max(ymax,p.y)}
  if(!t.samples.length){xmin=ymin=-20;xmax=ymax=20}
  const scale=Math.max(.001,Math.min((w-55)/(xmax-xmin+29),(h-60)/(ymax-ymin+24),5.2))*this.zoom;
  const proj=(vec:Vec3):Proj=>{const q=extra(vec);return {x:(q.x-(xmin+xmax)/2)*scale+w/2+this.pan.x,y:(q.y-(ymin+ymax)/2)*scale+h/2+this.pan.y,d:q.d}};
  function line(a:Pt,b:Pt,color:string,width:number){c!.beginPath();c!.moveTo(a.x,a.y);c!.lineTo(b.x,b.y);c!.strokeStyle=color;c!.lineWidth=width;c!.stroke()}
  function poly(p:Pt[],color:string,outline?:string){c!.beginPath();c!.moveTo(p[0].x,p[0].y);for(const f of p.slice(1))c!.lineTo(f.x,f.y);c!.closePath();c!.fillStyle=color;c!.fill();if(outline){c!.strokeStyle=outline;c!.lineWidth=.55;c!.stroke()}}
  let minx=0,maxx=0,minz=0,maxz=0;for(const s of t.samples){minx=Math.min(minx,s.pos.x);maxx=Math.max(maxx,s.pos.x);minz=Math.min(minz,s.pos.z);maxz=Math.max(maxz,s.pos.z)}
  const span=Math.max(maxx-minx,maxz-minz,100),gr=16*Math.max(1,2**Math.ceil(Math.log2(span/600)));const bx0=Math.floor(minx/gr)*gr-5*gr,bx1=Math.ceil(maxx/gr)*gr+5*gr,bz0=Math.floor(minz/gr)*gr-5*gr,bz1=Math.ceil(maxz/gr)*gr+5*gr;
  for(let x=bx0;x<=bx1;x+=gr)line(proj({x,y:-4,z:bz0}),proj({x,y:-4,z:bz1}),'#314450',.65);
  for(let z=bz0;z<=bz1;z+=gr)line(proj({x:bx0,y:-4,z}),proj({x:bx1,y:-4,z}),'#314450',.65);
  if(!t.samples.length){c.textAlign='center';c.fillStyle='#e9f3ee';c.font='600 15px system-ui';c.fillText('Snap in a start gate to begin.',w/2,h/2);return}
  type Seg={a:TrackSample;b:TrackSample;lo:Proj;hi:Proj;lo2:Proj;hi2:Proj;cen:Proj;end:Proj};
  const segs:Seg[]=[];let i=0;
  while(i<t.samples.length-1){
    const a=t.samples[i];let j=i+1;
    const spacing=Math.max(1.2,Math.min(7,3.8/scale));
    while(j<t.samples.length-1&&t.samples[j+1].block===a.block&&t.samples[j+1].ground===a.ground&&t.samples[j+1].s-a.s<=spacing)j++;
    const b=t.samples[j];segs.push({a,b,lo:proj(v(a.pos,a.right,-t.width*.47)),hi:proj(v(a.pos,a.right,t.width*.47)),lo2:proj(v(b.pos,b.right,-t.width*.47)),hi2:proj(v(b.pos,b.right,t.width*.47)),cen:proj(a.pos),end:proj(b.pos)});i=j;
  }
  segs.sort((a,b)=>a.cen.d-b.cen.d);
  // Contact shadow always remains under each piece, including bridges.
  c.globalAlpha=.23;for(const s of segs){const a=proj({...s.a.pos,y:-2}),b=proj({...s.b.pos,y:-2});line(a,b,'#071923',Math.max(1,t.width*scale*.67))}c.globalAlpha=1;
  for(const s of segs){const a=s.a;const sw=this.selected===a.block,err=this.errors.has(a.block);
    const tones=shade[familyOf(a.code)];const top=err?'#dd695e':sw?'#64dbca':a.code==='ST'?'#66ae94':a.code==='FN'?'#d3e2cd':a.code==='CK'?'#ac98e5':tones[0];
    const dark=err?'#86423d':sw?'#257d77':tones[1];const edge=err?'#ffd1bc':sw?'#c5ffea':tones[2];
    this.hits.push({a:s.cen,b:s.end,i:a.block});
    if(!a.ground&&!s.b.ground){c.save();c.setLineDash([3,3]);line(s.cen,s.end,sw?'#a7f0dc':'#b8b9ab',1.4);c.restore();continue}
    const drop=Math.max(1,Math.min(8,2.4*scale));poly([s.lo,s.lo2,{x:s.lo2.x,y:s.lo2.y+drop},{x:s.lo.x,y:s.lo.y+drop}],dark);
    poly([s.hi,s.hi2,{x:s.hi2.x,y:s.hi2.y+drop},{x:s.hi.x,y:s.hi.y+drop}],dark);
    poly([s.lo,s.hi,s.hi2,s.lo2],top,top);
    line(s.lo,s.lo2,edge,Math.max(.7,Math.min(2,.55*scale)));line(s.hi,s.hi2,edge,Math.max(.7,Math.min(2,.55*scale)));
    if(a.code==='BOOST'&&Math.floor(a.s/4)!==Math.floor(s.b.s/4)){
      const a0={x:mix(s.lo.x,s.hi.x,.25),y:mix(s.lo.y,s.hi.y,.25)},b0={x:mix(s.lo.x,s.hi.x,.75),y:mix(s.lo.y,s.hi.y,.75)};line(a0,s.end,'#fff4c9',1.4);line(b0,s.end,'#fff4c9',1.4)
    }
    if(scale>1.1&&Math.floor(a.s/4)!==Math.floor(s.b.s/4)){c.fillStyle=edge;for(const p of [s.lo,s.hi]){c.beginPath();c.ellipse(p.x,p.y-.7*scale,Math.min(2.2,scale*.56),Math.min(1.35,scale*.35),0,0,Math.PI*2);c.fill()}}
  }
  // Clip-on pictogram posts identify a stunt even when its colour is ambiguous.
  // Cull close labels in screen space; route geometry is always preserved.
  const labels:Pt[]=[];
  for(const b of t.blocks){
    if(familyOf(b.code)==='Road'||this.errors.has(b.index)||b.index===this.selected)continue;
    const p=proj(b.origin),q=proj(b.exit),mid={x:(p.x+q.x)*.5,y:Math.min(p.y,q.y)-10};
    if(mid.x<12||mid.x>w-12||mid.y<15||mid.y>h-14||labels.some(x=>Math.hypot(x.x-mid.x,x.y-mid.y)<26))continue;
    labels.push(mid);
    c.save();c.beginPath();c.arc(mid.x,mid.y,8.2,0,Math.PI*2);c.fillStyle=familyOf(b.code)==='Stunts'?'#53442a':'#663b37';c.fill();c.strokeStyle=familyOf(b.code)==='Stunts'?'#ffdd83':'#ffc3a2';c.lineWidth=1;c.stroke();
    if(typeof Path2D!=='undefined'){c.translate(mid.x-5.8,mid.y-5.8);c.scale(.49,.49);c.strokeStyle='#fff9df';c.lineWidth=2.1;c.lineCap='round';c.lineJoin='round';c.stroke(new Path2D(inkPath(b.code)))}c.restore();
  }
  // Anchor marks, checkpoint arch, error badges.
  for(const b of t.blocks){const p=proj(b.origin);if(p.x<0||p.x>w||p.y<0||p.y>h)continue;
    if(b.code==='ST'||b.code==='FN'||b.code==='CK'){
      const arr=t.samples;let l=0,rr=arr.length-1;while(l<rr){const m=(l+rr)>>>1;if(arr[m].s<b.start)l=m+1;else rr=m+0}const sm=arr[l];if(!sm)continue;
      const a=v(sm.pos,sm.right,-t.width*.53),q=v(sm.pos,sm.right,t.width*.53),A=proj(v(a,sm.up,5.3)),B=proj(v(q,sm.up,5.3)),co=b.code==='CK'?'#c7b1ff':b.code==='ST'?'#a5efbd':'#fff3d2';
      line(proj(a),A,co,Math.max(2,scale));line(proj(q),B,co,Math.max(2,scale));line(A,B,co,Math.max(2.5,scale*1.6));
    }
    if(b.index===this.selected||this.errors.has(b.index)){
      const m=proj({x:(b.origin.x+b.exit.x)/2,y:(b.origin.y+b.exit.y)/2,z:(b.origin.z+b.exit.z)/2});const error=this.errors.has(b.index);const name=(error?'! ':'')+(b.index+1)+' · '+b.code;c.font='bold 11px ui-monospace, monospace';const ww=c.measureText(name).width+12;const yy=m.y-16;
      c.fillStyle=error?'#9c403d':'#155d5b';c.fillRect(m.x-ww/2,yy-12,ww,17);c.fillStyle='#f4fff0';c.textAlign='center';c.fillText(name,m.x,yy);line({x:m.x,y:yy+5},m,error?'#ff9791':'#66e9d2',1);
    }
  }
  const last=t.blocks[this.selected]??t.blocks.at(-1);
  if(last){const p=proj(last.code==='FN'?last.origin:last.exit);this.plus=p;c.beginPath();c.arc(p.x,p.y,8,0,Math.PI*2);c.fillStyle='#092a2e';c.fill();c.strokeStyle='#78f4d2';c.lineWidth=1.7;c.stroke();line({x:p.x-3,y:p.y},{x:p.x+3,y:p.y},'#aaffdf',1.6);line({x:p.x,y:p.y-3},{x:p.x,y:p.y+3},'#aaffdf',1.6)}
 }
 dispose(){this.obs?.disconnect();if(this.frame)cancelAnimationFrame(this.frame);this.abort.abort()}
}
