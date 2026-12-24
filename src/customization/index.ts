import {BRICK_SHAPES,STICKERS,BUILD_LIMIT,drawSticker,type CustomBrick,type CustomBuild,type BuildTarget,type BrickShape,type StickerId,type Rotation} from '../core/customization';
import {BuildHistory,CAR_TEMPLATES,DRIVER_TEMPLATES,bounds,clampBrick,getCustomBuild,setCustomBuild,template,palette,nudgeBrick,mirrorBrick,savedBuilds,NAMED_BUILD_LIMIT} from './model';
import './studio.css';
export {getCustomBuild,setCustomBuild} from './model';
type Callbacks={onBack:()=>void;onSave:()=>void};
type P={x:number;y:number;z:number};
type Screen={x:number;y:number;depth:number};
type Face={points:P[];color:string;part?:CustomBrick;sticker?:StickerId};
const colorShade=(hex:string,a:number)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*a))).toString(16).padStart(2,'0')).join('');
const number=(x:number)=>Number(x.toFixed(2));
let seq=0;
const nextId=()=> 'part-'+Date.now().toString(36)+'-'+(++seq).toString(36);

export function openCustomization(container:HTMLElement, callbacks:Callbacks):()=>void{
 const history=new BuildHistory(getCustomBuild()??{car:template('car',0),driver:template('driver',0)});
 let target:BuildTarget='car',selected:string|null=history.state.car[0]?.id??null;
 let yaw=.9,tilt=.48,zoom=1;let dirty=false,discardArmed=false,removeArmed='',factoryArmed=false;let pointer:{x:number;y:number;id:number;moved:boolean}|null=null;
 const page=document.createElement('section');page.className='lm-studio';page.dataset.testid='customization';
 page.innerHTML=`<header class="lm-st-head"><button data-act="back" class="lm-st-small" aria-label="Back to garage">BACK</button><div><strong>BRICK LAB</strong><span>Design your race machine.</span></div><button data-act="save" class="lm-st-save" data-testid="custom-save">SAVE &amp; EQUIP</button></header>
 <nav class="lm-st-tabs" aria-label="Build target"><button data-target="car" aria-pressed="true" data-testid="custom-car">CAR</button><button data-target="driver" aria-pressed="false" data-testid="custom-driver">DRIVER</button></nav>
 <div class="lm-st-layout"><div class="lm-st-stage"><canvas aria-label="Orbit and tap the model to select bricks" tabindex="0"></canvas><div class="lm-st-view-tools"><button data-act="rotleft" aria-label="Orbit left">↶</button><button data-act="rotright" aria-label="Orbit right">↷</button><button data-act="zoomout" aria-label="Zoom out">−</button><button data-act="zoomin" aria-label="Zoom in">+</button><button data-act="viewreset">RESET VIEW</button></div><p class="lm-st-view-hint">Drag to orbit · Tap a brick to select · Scroll to zoom</p></div>
 <aside class="lm-st-tools"><section class="lm-st-garage"><strong>MY GARAGE</strong><small>Store up to ${NAMED_BUILD_LIMIT} complete car + driver builds.</small><label>Saved builds<select data-select="saved" aria-label="Saved builds" data-testid="custom-saved"></select></label><div class="lm-st-history"><button data-act="loadsaved" data-testid="custom-load-saved">LOAD BUILD</button><button data-act="deletesaved" data-testid="custom-delete-saved">REMOVE</button></div><label>Build name<input type="text" maxlength="32" placeholder="My racing machine" data-build-name data-testid="custom-build-name" aria-label="Build name"></label><button data-act="saveslot" data-testid="custom-save-slot">SAVE / UPDATE SLOT</button></section><label>STARTING TEMPLATE <select data-select="template" aria-label="Starting template" data-testid="custom-template"></select></label><button data-act="loadtemplate" data-testid="custom-load-template">LOAD TEMPLATE</button>
 <div class="lm-st-history"><button data-act="undo">UNDO</button><button data-act="redo">REDO</button></div>
 <div class="lm-st-part-title"><strong>BRICKS <span data-count></span></strong><label><span>Shape</span><select data-select="newshape" aria-label="New brick shape">${BRICK_SHAPES.map(s=>'<option>'+s+'</option>').join('')}</select></label><button data-act="add" data-testid="custom-add">+ ADD BRICK</button></div>
 <div class="lm-st-list" data-list aria-label="Parts"></div>
 <div data-inspector></div><p data-status role="status" aria-live="polite" class="lm-st-status"></p><button data-act="factory">USE FACTORY CAR & DRIVER</button></aside></div>`;
 container.replaceChildren(page);
 const q=<T extends HTMLElement>(s:string)=>page.querySelector<T>(s)!;
 const canvas=q<HTMLCanvasElement>('canvas'),ctx=canvas.getContext('2d')!;
 const list=q<HTMLDivElement>('[data-list]'),inspector=q<HTMLDivElement>('[data-inspector]'),tmpl=q<HTMLSelectElement>('[data-select=template]'),status=q<HTMLParagraphElement>('[data-status]');
 let hit:{path:Path2D;id:string}[]=[];
 const getPart=()=>history.state[target].find(p=>p.id===selected);
 const current=()=>history.state[target];
 const report=(s:string)=>{status.textContent=s};
 const savedSelect=q<HTMLSelectElement>('[data-select=saved]'),buildName=q<HTMLInputElement>('[data-build-name]');
 const syncSlots=(want=savedSelect.value)=>{
   const items=savedBuilds.list();
   const no=document.createElement('option');no.value='';no.textContent=items.length?'Choose a saved build':'No saved builds yet';
   savedSelect.replaceChildren(no,...items.map(s=>{const o=document.createElement('option');o.value=s.id;o.textContent=s.name;return o}));
   if(items.some(x=>x.id===want))savedSelect.value=want;
   for(const action of ['loadsaved','deletesaved'])q<HTMLButtonElement>('[data-act='+action+']').disabled=!savedSelect.value;
 };
 const setTemplates=()=>{tmpl.replaceChildren(...(target==='car'?CAR_TEMPLATES:DRIVER_TEMPLATES).map((s,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=s;return o}));};
 const change=(fn:(x:CustomBuild)=>void)=>{history.change(fn);dirty=true;discardArmed=false;factoryArmed=false;refresh()};
 const edit=(fn:(p:CustomBrick)=>void)=>{const id=selected;if(!id)return;change(x=>{const p=x[target].find(b=>b.id===id);if(p){fn(p);Object.assign(p,clampBrick(p,target))}})};
 function refresh(){
  if(!getPart())selected=current()[0]?.id??null;
  q('[data-count]').textContent=`${current().length}/${BUILD_LIMIT}`;
  q<HTMLButtonElement>('[data-act=undo]').disabled=!history.canUndo;
  q<HTMLButtonElement>('[data-act=redo]').disabled=!history.canRedo;
  q<HTMLButtonElement>('[data-act=add]').disabled=current().length>=BUILD_LIMIT;
  list.replaceChildren(...current().map((p,i)=>{const el=document.createElement('button');el.type='button';el.dataset.part=p.id;el.setAttribute('aria-pressed',String(p.id===selected));el.className='lm-st-pick';const chip=document.createElement('i');chip.style.background=p.color;const title=document.createElement('span');title.textContent=`${String(i+1).padStart(2,'0')} ${p.shape}`;el.append(chip,title);return el}));
  const p=getPart();
  if(!p){inspector.innerHTML='<p>Select or add a brick to edit.</p>';draw();return}
  const fields=(['x','y','z','w','h','d'] as const).map(k=>`<label>${({x:'Right / left',y:'Height',z:'Front / back',w:'Width',h:'Thickness',d:'Depth'})[k]}<input type="number" step="${target==='car'?'.25':'.05'}" min="${['w','h','d'].includes(k)?'.025':'-4'}" max="4" value="${number(p[k])}" data-num="${k}" aria-label="${k}"></label>`).join('');
  inspector.innerHTML=`<section class="lm-st-inspector"><strong>SELECTED BRICK</strong><div class="lm-st-row"><label>Shape<select data-prop="shape" data-testid="custom-shape">${BRICK_SHAPES.map(s=>`<option ${s===p.shape?'selected':''}>${s}</option>`).join('')}</select></label><label>Sticker<select data-prop="sticker" data-testid="custom-sticker">${STICKERS.map(s=>`<option ${s===(p.sticker??'none')?'selected':''}>${s}</option>`).join('')}</select></label><canvas class="lm-st-sticker-preview" width="64" height="64" aria-hidden="true"></canvas></div>
  <div class="lm-st-colors" aria-label="Brick colors">${palette.map(c=>`<button data-color="${c}" aria-label="Color ${c}" aria-pressed="${c===p.color}" style="--color:${c}"></button>`).join('')}<input type="color" data-prop="color" value="${p.color}" aria-label="Custom color"></div>
  <div class="lm-st-nudge" aria-label="Nudge selected brick"><span>MOVE BRICK ON GRID</span><button data-act="nudge:x:-1" aria-label="Move left">←</button><button data-act="nudge:x:1" aria-label="Move right">→</button><button data-act="nudge:y:1" aria-label="Move up">↑</button><button data-act="nudge:y:-1" aria-label="Move down">↓</button><button data-act="nudge:z:1" aria-label="Move forward">FWD</button><button data-act="nudge:z:-1" aria-label="Move backward">BACK</button></div>
  <div class="lm-st-fields">${fields}</div><div class="lm-st-history"><button data-act="rotate" data-testid="custom-rotate">ROTATE ${p.rotation}°</button><button data-act="duplicate">DUPLICATE</button><button data-act="delete">DELETE</button></div><div class="lm-st-history"><button data-act="mirror" data-testid="custom-mirror">MIRROR ACROSS CENTER</button></div></section>`;
  const decal=inspector.querySelector<HTMLCanvasElement>('.lm-st-sticker-preview');
  if(decal){const paint=decal.getContext('2d');if(paint&&p.sticker)drawSticker(paint,p.sticker,64);}
  draw();
 }
 function boxFaces(part:CustomBrick,origin:P={x:0,y:0,z:0}):Face[]{
  const a=part.rotation*Math.PI/180,C=Math.cos(a),S=Math.sin(a),w=part.w/2,h=part.h/2,d=part.d/2;
  const local=(x:number,y:number,z:number):P=>({x:origin.x+part.x+x*C+z*S,y:origin.y+part.y+y,z:origin.z+part.z-x*S+z*C});
  const p=[local(-w,-h,-d),local(w,-h,-d),local(w,-h,d),local(-w,-h,d),local(-w,h,-d),local(w,h,-d),local(w,h,d),local(-w,h,d)];
  if(part.shape==='slope'){p[6]=local(w,-h,d);p[7]=local(-w,-h,d)}
  if(part.shape==='wedge'){p[7]=local(0,h,d);p[3]=local(0,-h,d)}
  let faces:Face[]=[];
  const add=(ids:number[],brightness:number,sticker=false)=>faces.push({points:ids.map(i=>p[i]),color:colorShade(part.color,brightness),part,sticker:sticker?part.sticker:undefined});
  if(part.shape==='round'||part.shape==='stud'){
    const ring=(y:number)=>Array.from({length:16},(_,i)=>local(Math.cos(i*Math.PI/8)*w,y,Math.sin(i*Math.PI/8)*d));
    const lo=ring(-h),hi=ring(h);
    faces.push({points:hi,color:colorShade(part.color,1.18),part,sticker:part.sticker});
    for(let i=0;i<16;i++)faces.push({points:[lo[i],lo[(i+1)%16],hi[(i+1)%16],hi[i]],color:colorShade(part.color,.67+.28*Math.sin(i*Math.PI/8+a)),part});
  }else{add([0,1,5,4],.66,true);add([1,2,6,5],.82,true);add([2,3,7,6],.92,true);add([3,0,4,7],.73,true);add([4,5,6,7],1.16,true);add([0,1,2,3],.55);
    if(part.shape==='brick'||part.shape==='plate'){
      const nx=Math.max(1,Math.min(6,Math.round(part.w/(target==='car'?.5:.16)))),nz=Math.max(1,Math.min(8,Math.round(part.d/(target==='car'?.5:.16))));
      for(let x=0;x<nx;x++)for(let z=0;z<nz;z++){
        const cx=-w+(x+.5)*part.w/nx,cz=-d+(z+.5)*part.d/nz,rad=Math.min(part.w/nx,part.d/nz)*.22;
        const top=Array.from({length:10},(_,i)=>local(cx+Math.cos(i*2*Math.PI/10)*rad,h+rad*.38,cz+Math.sin(i*2*Math.PI/10)*rad));
        faces.push({points:top,color:colorShade(part.color,1.27),part});
      }
    }
  }
  return faces;
 }
 function draw(){
   if(!ctx)return;
   const dpr=Math.min(window.devicePixelRatio||1,2),r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
   const W=r.width,H=r.height;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.scale(dpr,dpr);
   const g=ctx.createRadialGradient(W*.5,H*.38,12,W*.5,H*.46,Math.max(W,H)*.7);g.addColorStop(0,'#3c5870');g.addColorStop(1,'#12233f');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
   const scale=Math.min(W,H)*(target==='car'?.18:.45)*zoom;
   const centerY=target==='car'?.48:.46,C=Math.cos(yaw),S=Math.sin(yaw),T=Math.sin(tilt),U=Math.cos(tilt);
   const pr=(v:P):Screen=>{const x=C*v.x-S*v.z,z=S*v.x+C*v.z;return {x:W/2+x*scale,y:H*.54-(v.y-centerY)*U*scale+z*T*scale,depth:z*U+(v.y-centerY)*T}};
   const grid=target==='car'?.5:.15,lim=target==='car'?3:1.2;
   ctx.strokeStyle='#a0c2ce2c';ctx.lineWidth=1;for(let i=-lim;i<=lim+.001;i+=grid){const a=pr({x:i,y:0,z:-lim}),b=pr({x:i,y:0,z:lim}),c=pr({x:-lim,y:0,z:i}),d=pr({x:lim,y:0,z:i});ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.moveTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.stroke()}
   let faces=current().flatMap(p=>boxFaces(p));
   if(target==='car'){
     const dummy=(id:string,shape:BrickShape,x:number,y:number,z:number,w:number,h:number,d:number,color:string,rotation:Rotation=0):CustomBrick=>({id,shape,x,y,z,w,h,d,color,rotation});
     const base=[dummy('chassis','brick',0,.12,0,1.72,.22,3.1,'#173249')];
     // fixed chassis and wheels, preview with polygon tread and hub cylinders.
     for(const x of [-1.08,1.08])for(const z of [-1.27,1.27]){
       const tire=dummy('tire','round',x,.28,z,.75,.31,.75,'#192638',0);
       // cylinder expressed as local Y-axis ring rotated 90 degrees about Z to lie on axle
       const transform=(P:P):P=>({x:x-(P.y-.28),y:.28+(P.x-x),z:P.z});
       const fs=boxFaces(tire);for(const face of fs){face.points=face.points.map(transform);face.part=undefined}faces.push(...fs);
     }
     for(const part of base){const fs=boxFaces(part);for(const f of fs)f.part=undefined;faces.push(...fs)}
   }
   faces.sort((a,b)=>a.points.reduce((s,p)=>s+pr(p).depth,0)/a.points.length-b.points.reduce((s,p)=>s+pr(p).depth,0)/b.points.length);
   hit=[];
   for(const f of faces){
     const pts=f.points.map(pr),path=new Path2D();pts.forEach((p,i)=>i?path.lineTo(p.x,p.y):path.moveTo(p.x,p.y));path.closePath();ctx.fillStyle=f.color;ctx.fill(path);ctx.strokeStyle=f.part?.id===selected?'#fff7ab':'#0e243e66';ctx.lineWidth=f.part?.id===selected?1.6:.7;ctx.stroke(path);
     if(f.part)hit.push({path,id:f.part.id});
     if(f.sticker&&f.sticker!=='none'&&pts.length>=4){
       const x=pts.reduce((s,p)=>s+p.x,0)/pts.length,y=pts.reduce((s,p)=>s+p.y,0)/pts.length;
       const a=Math.hypot(pts[1].x-pts[0].x,pts[1].y-pts[0].y),b=Math.hypot(pts[2].x-pts[1].x,pts[2].y-pts[1].y),size=Math.min(a,b)*.58;
       if(size>=9){ctx.save();ctx.clip(path);ctx.translate(x-size/2,y-size/2);drawSticker(ctx,f.sticker,size);ctx.restore()}
     }
   }
   ctx.font='700 12px system-ui';ctx.fillStyle='#ddf2dc88';ctx.fillText(target==='car'?'FUNCTIONAL CHASSIS · COSMETIC BRICKS':'ORIGINAL DRIVER · COSMETIC BRICKS',12,18);
 }
 function action(act:string){
   if(act==='back'){if(dirty&&!discardArmed){report('Unsaved changes. Save & Equip, save a named slot, or tap Back again to discard.');discardArmed=true;return}callbacks.onBack();return}
   if(act==='save'){const ok=setCustomBuild(history.state);report(ok?'Build saved.':'Build available this session; storage unavailable.');dirty=false;callbacks.onSave();return}
   if(act==='factory'){
     if(!factoryArmed){report('Use the factory model? Tap again to equip it. Your named builds are kept.');factoryArmed=true;return}
     setCustomBuild(null);dirty=false;callbacks.onSave();return;
   }
   if(act==='saveslot'){
     const result=savedBuilds.upsert(buildName.value,history.state);
     if(!result.ok){report(result.reason);return}
     syncSlots(result.id);buildName.value=savedBuilds.load(result.id)?.name??'';
     report(savedBuilds.persistent?'Named build saved. Save & Equip to race with it.':'Named build available for this session only. Save & Equip to race with it.');return;
   }
   if(act==='loadsaved'){
     const stored=savedBuilds.load(savedSelect.value);if(!stored)return;
     buildName.value=stored.name;change(x=>{x.car=stored.build.car;x.driver=stored.build.driver});report('Build loaded. Undo to return to your previous model. Save & Equip to race with it.');return;
   }
   if(act==='deletesaved'){
     const id=savedSelect.value,stored=savedBuilds.load(id);if(!stored)return;
     if(removeArmed!==id){removeArmed=id;report('Remove "'+stored.name+'" from your garage? Tap Remove again. Current model stays intact.');return}
     savedBuilds.remove(id);removeArmed='';syncSlots('');buildName.value='';report('Named slot removed. Your equipped model and current draft are unchanged.');return;
   }
   if(act==='mirror'){
     const p=getPart();if(!p)return;
     if(Math.abs(p.x)<.0001){report('Move the brick off-center first to create a mirrored copy.');return}
     if(current().length>=BUILD_LIMIT){report('Part limit reached.');return}
     const mirrored=mirrorBrick(p,target,nextId());selected=mirrored.id;change(x=>x[target].push(mirrored));report('Mirrored copy placed.');return;
   }
   if(act.startsWith('nudge:')){
     const [,axis,direction]=act.split(':');
     if(axis==='x'||axis==='y'||axis==='z')edit(p=>Object.assign(p,nudgeBrick(p,target,axis,direction==='-1'?-1:1)));return;
   }
   if(act==='undo'){history.undo();dirty=true;discardArmed=false;refresh();return}if(act==='redo'){history.redo();dirty=true;discardArmed=false;refresh();return}
   if(act==='loadtemplate'){change(x=>x[target]=template(target,Number(tmpl.value)));report('Template loaded. Undo restores your previous model.');return}
   if(act==='rotleft'){yaw-=.35;draw();return}if(act==='rotright'){yaw+=.35;draw();return}
   if(act==='zoomout'){zoom=Math.max(.6,zoom-.16);draw();return}if(act==='zoomin'){zoom=Math.min(2.2,zoom+.16);draw();return}
   if(act==='viewreset'){yaw=.9;tilt=.48;zoom=1;draw();return}
   if(act==='add'||act==='duplicate'){
     if(current().length>=BUILD_LIMIT){report('Part limit reached.');return}
     const old=getPart(),s=q<HTMLSelectElement>('[data-select=newshape]').value as BrickShape;
     const car=target==='car',brick:CustomBrick=act==='duplicate'&&old?{...old,id:nextId(),y:old.y+old.h}:{
       id:nextId(),shape:s,x:0,y:car?1:.9,z:0,w:car?.5:.2,h:car?(s==='plate'||s==='tile'?.12:.25):(s==='plate'||s==='tile'?.05:.15),d:car?.5:.2,rotation:0,color:palette[current().length%palette.length],sticker:'none'
     };
     selected=brick.id;change(x=>x[target].push(clampBrick(brick,target)));report('Part added. Move with position controls.');return
   }
   if(act==='delete'&&selected){const id=selected;change(x=>x[target]=x[target].filter(b=>b.id!==id));return}
   if(act==='rotate')edit(p=>p.rotation=((p.rotation+90)%360) as Rotation)
 }
 const click=(e:MouseEvent)=>{const el=(e.target as HTMLElement).closest<HTMLElement>('button');if(!el)return;
   if(el.dataset.target){target=el.dataset.target as BuildTarget;selected=current()[0]?.id??null;page.querySelectorAll('[data-target]').forEach(b=>b.setAttribute('aria-pressed',String((b as HTMLElement).dataset.target===target)));setTemplates();refresh();return}
   if(el.dataset.part){selected=el.dataset.part;refresh();return}
   if(el.dataset.color){edit(p=>p.color=el.dataset.color!);return}
   if(el.dataset.act)action(el.dataset.act);
 };
 const changed=(e:Event)=>{const t=e.target as HTMLInputElement;
  if(t===savedSelect as unknown as HTMLInputElement){removeArmed='';const stored=savedBuilds.load(savedSelect.value);buildName.value=stored?.name??'';syncSlots(savedSelect.value);return;}
  if(t.dataset.num&&Number.isFinite(t.valueAsNumber)){const k=t.dataset.num as 'x'|'y'|'z'|'w'|'h'|'d';const n=t.valueAsNumber;edit(p=>p[k]=n)}
  if(t.dataset.prop==='shape')edit(p=>p.shape=t.value as BrickShape);
  if(t.dataset.prop==='sticker')edit(p=>p.sticker=t.value as StickerId);
  if(t.dataset.prop==='color')edit(p=>p.color=t.value);
 };
 page.addEventListener('click',click);page.addEventListener('change',changed);
 const down=(e:PointerEvent)=>{pointer={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};canvas.setPointerCapture(e.pointerId)};
 const move=(e:PointerEvent)=>{if(!pointer||pointer.id!==e.pointerId)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;if(Math.abs(dx)+Math.abs(dy)>3||pointer.moved){yaw+=dx*.012;tilt=Math.max(.12,Math.min(1.35,tilt+dy*.007));pointer.moved=true;pointer.x=e.clientX;pointer.y=e.clientY;draw()}};
 const up=(e:PointerEvent)=>{if(!pointer)return;if(!pointer.moved){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*(canvas.width/r.width),y=(e.clientY-r.top)*(canvas.height/r.height);for(let i=hit.length-1;i>=0;i--)if(ctx.isPointInPath(hit[i].path,x,y)){selected=hit[i].id;refresh();break}}pointer=null};
 const wheel=(e:WheelEvent)=>{e.preventDefault();zoom=Math.max(.6,Math.min(2.2,zoom-e.deltaY*.001));draw()};
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',()=>pointer=null);canvas.addEventListener('wheel',wheel,{passive:false});
 const obs=new ResizeObserver(draw);obs.observe(canvas);setTemplates();syncSlots();refresh();
 return ()=>{obs.disconnect();page.removeEventListener('click',click);page.removeEventListener('change',changed);page.remove()};
}
