import type {Track,BlockCode,WorldId} from '../core/contracts';
import {WORLD_NAMES} from '../core/contracts';
import {parseTrack,BLOCK_CODES} from '../track';
import {WorkshopModel,INLAYS,inlayStart,CATALOGUE,WORLDS,MAX_BLOCKS,blockLimit,validVariants,circuitTemplates,circuitTemplate,cleanName,draftKey,makeMeta,labelOf,blankDraft,closedDemoDraft,idOf,type Draft,type Family,type Certificate,type Quarter} from './model';
import {encodeShare,decodeShare} from './share';
import {BlueprintView} from './view';import {icon} from './icons';import './style.css';
export interface EditorCallbacks{onBack:()=>void;onTest:(track:Track,startBlock:number,onComplete:(time:number|null)=>void)=>void}
const key='legomania.workshop.v1';
const fmt=(s:number)=>Math.floor(s/60)+':'+(s%60).toFixed(3).padStart(6,'0');
const checkCert=(c:unknown):c is Certificate=>!!c&&typeof c==='object'&&typeof (c as Certificate).key==='string'&&Number.isFinite((c as Certificate).time)&&(c as Certificate).time>0&&(c as Certificate).time<=86400;
function load():{model:WorkshopModel;warning:string}{
 const model=new WorkshopModel(closedDemoDraft());
 try{const s=localStorage.getItem(key);if(!s)return {model,warning:''};if(s.length>40000)throw new Error('Too large');const v=JSON.parse(s);
 if(v.version!==1||!v.d||typeof v.d.name!=='string'||!WORLDS.includes(v.d.world)||![0,1,2,3].includes(v.d.rotation)||!Array.isArray(v.d.blocks)||v.d.blocks.length>blockLimit({circuit:v.d.circuit===true})||v.d.blocks.some((b:BlockCode)=>idOf(b)<0)||!validVariants(v.d))throw new Error('Invalid workshop file');
 const m=new WorkshopModel({name:cleanName(v.d.name),world:v.d.world,rotation:v.d.rotation as Quarter,blocks:v.d.blocks,...(v.d.variants?{variants:v.d.variants}:{}),...(v.d.circuit===true?{circuit:true}:{})});if(Number.isSafeInteger(v.selected))m.select(v.selected);
 if(checkCert(v.certificate))m.certificate=v.certificate;if(checkCert(v.imported))m.imported=v.imported;return {model:m,warning:''};
 }catch{return {model,warning:'Saved draft unavailable. Starting on a fresh workbench.'}}
}
function save(m:WorkshopModel){
 try{localStorage.setItem(key,JSON.stringify({version:1,d:m.d,selected:m.selected,certificate:m.certificate,imported:m.imported}));return true}catch{return false}
}
function errorIndices(s:string,n:number){const indices=new Set<number>();const nums=s.matchAll(/\b(?:block|piece)\s*#?\s*(\d+)/gi);for(const a of nums){const i=Number(a[1])-1;if(i>=0&&i<n)indices.add(i)}return [...indices]}
const modalHtml='<div class="lm-modal-inner"><span class="lm-work-brand">CREATOR EXCHANGE</span><h2>Share a circuit</h2><p data-certified></p><div class="lm-flex"><button type="button" data-make-code>Get share code</button><button type="button" data-copy-code>Copy code</button></div><label class="lm-label" for="lm-workshop-code">Course code</label><textarea id="lm-workshop-code" data-code-box rows="3" spellcheck="false" autocomplete="off" placeholder="LM2."></textarea><p class="lm-feedback" role="status" data-code-msg></p><div class="lm-flex"><button type="button" data-import-code>Load course</button><button type="button" data-close-code>Close</button></div></div>';
export function openEditor(container:HTMLElement,callbacks:EditorCallbacks):()=>void{
 const {model:m,warning}=load();let family:Family='Road',track:Track,disposed=false,testing=false,transient=warning,saveDown=false,compiledKey='';
 const host=document.createElement('section');host.className='lm-editor';host.setAttribute('aria-label','Legomania track workshop');host.tabIndex=-1;
 host.innerHTML=`<header class="lm-build-header"><div class="lm-build-headgroup"><button class="lm-work-back" data-action="back" aria-label="Back to main menu" title="Back to menu">‹</button><div><span class="lm-work-brand">LEGOMANIA</span><h1>Track Workshop</h1></div></div><div class="lm-build-acts"><button data-action="new" title="Start a blank blueprint (undoable)">New</button><button data-action="share" title="Share or import course">Share / Import</button><button class="lm-test" data-action="drive" title="Drive full course (Shift+T)">Test from start</button></div></header>
 <div class="lm-build-body"><div class="lm-work-layout"><div class="lm-board"><canvas aria-label="Orbitable track blueprint. Choose pieces using the strip below." role="img"></canvas><div class="lm-telemetry"><i class="lm-live"></i><span data-gauge></span></div><div class="lm-map-controls" role="group" aria-label="Map view"><button data-action="spin" title="Orbit camera" aria-label="Orbit camera">⟳</button><button data-action="out" title="Zoom out" aria-label="Zoom out">−</button><button data-action="in" title="Zoom in" aria-label="Zoom in">+</button><button data-action="fit">Fit</button></div></div><div class="lm-strip" data-strip role="group" aria-label="Course sequence"></div></div>
 <aside class="lm-shelf" aria-label="Block palette"><div class="lm-settings-line"><label class="lm-label">Track name<input data-name maxlength="60" aria-label="Track name"/></label><label class="lm-label">World<select data-world aria-label="Workshop world"></select></label><label class="lm-label">Track type<select data-circuit aria-label="Workshop track type"><option value="closed">Closed circuit</option><option value="sprint">Legacy sprint</option></select></label></div><label class="lm-label">Start from a circuit<select data-template aria-label="Workshop circuit template" title="Loads a modifiable copy; Undo restores your draft"><option value="">Choose a template…</option></select></label><span class="lm-label">Snap a piece</span><div class="lm-work-tabs" role="group" aria-label="Piece category"></div><div class="lm-part-label" data-insert-where></div><div class="lm-pieces"></div><div class="lm-selected"><span class="lm-sel-name" data-selected></span><label class="lm-label" data-inlay-wrap hidden>Stamp into straight road<select data-inlay aria-label="Stamp a stunt without moving the circuit"></select></label><label class="lm-label" data-geometry-wrap hidden>Piece geometry<select data-geometry aria-label="Selected piece geometry"></select></label><div class="lm-flex"><button data-action="try" title="Test from selected block (T)">Drive here</button><button data-action="flip" title="Mirror curve or switch slope">Flip</button><button data-action="remove" title="Delete selection (Delete)">Delete</button></div><div class="lm-flex lm-bend"><button data-action="bend-l" title="Add a connecting left bend before the selected piece">Bend entry left</button><button data-action="bend-r" title="Add a connecting right bend before the selected piece">Bend entry right</button></div></div><div class="lm-flex"><button data-action="rot" title="Rotate entire snapped course 90° (R)">Rotate 90°</button></div><div class="lm-warn-list" data-errors></div><p class="lm-help">Tap a straight to stamp a stunt in place, or insert a piece at the mint socket. Drag to orbit, pinch to zoom. Shift-drag pans. T drives from the selected piece.</p></aside></div>
 <footer class="lm-build-foot"><p class="lm-note" data-note aria-live="polite"></p><div class="lm-ledger"><button data-action="undo" title="Undo (Ctrl+Z)">Undo</button><button data-action="redo" title="Redo (Ctrl+Shift+Z)">Redo</button></div></footer><dialog class="lm-modal" aria-label="Share or import custom circuit">${modalHtml}</dialog>`;
 container.append(host);
 const $=<T extends Element=HTMLElement>(s:string)=>host.querySelector<T>(s)!;
 const button=(s:string)=>$<HTMLButtonElement>('[data-action="'+s+'"]');
 const trackName=$<HTMLInputElement>('[data-name]'),world=$<HTMLSelectElement>('[data-world]'),shelf=$<HTMLElement>('.lm-pieces'),strip=$<HTMLElement>('[data-strip]'),tabs=$<HTMLElement>('.lm-work-tabs'),dialog=$<HTMLDialogElement>('dialog'),codeBox=$<HTMLTextAreaElement>('[data-code-box]');
 const circuit=$<HTMLSelectElement>('[data-circuit]'),templates=$<HTMLSelectElement>('[data-template]'),geometry=$<HTMLSelectElement>('[data-geometry]'),inlays=$<HTMLSelectElement>('[data-inlay]');
 templates.add(new Option('Rookie circuit · short starter','rookie'));
 for(const worldId of WORLDS){const g=document.createElement('optgroup');g.label=WORLD_NAMES[worldId];
  for(const t of circuitTemplates.filter(t=>t.world===worldId))g.append(new Option(t.id+' · '+t.name,t.id));templates.append(g);}
 const view=new BlueprintView($<HTMLCanvasElement>('canvas'),i=>select(i),()=>{const first=shelf.querySelector<HTMLButtonElement>('button:not(:disabled)');first?.focus();first?.scrollIntoView({block:'nearest'});message('Choose a piece to snap into this socket.')});
 const abort=new AbortController();const opt={signal:abort.signal};const dataBtn=(s:string)=>$<HTMLButtonElement>(s);
 for(const w of WORLDS){const o=new Option(WORLD_NAMES[w],w);world.add(o)}
 for(const f of ['Road','Stunts','Hazards'] as Family[]){const b=document.createElement('button');b.type='button';b.textContent=f;b.dataset.family=f;tabs.append(b)}
 function message(text:string,bad=false){transient=text;const n=$('[data-note]');n.textContent=text;n.classList.toggle('bad',bad)}
 function persist(){saveDown=!save(m)}
 function markControls(){
  const selected=m.d.blocks[m.selected],valid=track.blocks.length>1&&!track.errors.length;
  button('undo').disabled=!m.past.length;button('redo').disabled=!m.future.length;button('drive').disabled=!valid;
  button('try').disabled=!valid||selected==='FN';const variant=m.d.variants?.[m.selected]??0;
  button('flip').disabled=!(['L','R','BL','BR','RU','RD'].includes(selected)||(m.d.circuit&&(selected==='CORK'||(selected==='LOOP'&&variant!==0))));
  const opts:[number,string][]=!m.d.circuit?[]:['L','R','BL','BR'].includes(selected)?[0,3,4,5,6,7,8,9].map(k=>[k,((k||2)*16)+' m radius']):selected==='CORK'?[[0,'Right-hand roll'],[-1,'Left-hand roll']]:selected==='LOOP'?[[0,'Classic · right 16 m'],[2,'Right 32 m'],[-2,'Left 32 m'],[3,'Right 48 m'],[-3,'Left 48 m']]:[];
  $('[data-geometry-wrap]').hidden=!opts.length;geometry.replaceChildren(...opts.map(([k,caption])=>new Option(caption,String(k))));
  geometry.value=String(variant===2&&['L','R','BL','BR'].includes(selected)||variant===1&&selected==='CORK'?0:variant);
  const choices=INLAYS.filter(p=>inlayStart(m.d,m.selected,p.width)>=0);
  $('[data-inlay-wrap]').hidden=!choices.length;
  inlays.replaceChildren(new Option('Choose a drop-in stunt…',''),...choices.map(p=>new Option(p.title+' · '+p.width+' tiles',p.id)));
  button('remove').disabled=!m.d.blocks.length;button('bend-l').disabled=button('bend-r').disabled=!m.d.blocks.length||m.d.blocks.length>=blockLimit(m.d);
  $('[data-gauge]').textContent=(track.length>=1000?(track.length/1000).toFixed(2)+' KM':Math.round(track.length)+' M')+'   /   '+m.d.blocks.length+'/'+blockLimit(m.d)+' PIECES  /  '+(m.d.circuit?(track.closed&&!track.errors.length?'CLOSED LOOP':'OPEN SEAM'):'LEGACY SPRINT');
  $('[data-selected]').textContent=selected?String(m.selected+1).padStart(2,'0')+'  ·  '+labelOf(selected):'No piece selected';
  $('[data-insert-where]').textContent=selected?(selected==='FN'?'Insert before finish':'Insert after '+(m.selected+1)+' · '+labelOf(selected)):'Insert the first piece';
  if(!transient)message(saveDown?'Storage unavailable. Your draft stays in this session.':track.errors.length?track.errors[0]:m.author?'Certified · '+fmt(m.author):m.target?'Imported author time · '+fmt(m.target):(m.d.circuit?'Circuit closed. Complete one full lap to share.':'Legacy sprint ready. Finish a run from the start to share.'),track.errors.length>0||saveDown);
 }
 function redrawPalette(){
  for(const b of tabs.querySelectorAll<HTMLButtonElement>('button'))b.setAttribute('aria-pressed',String(b.dataset.family===family));
  shelf.replaceChildren();for(const [code,label,fam,hint] of CATALOGUE){if(fam!==family||!BLOCK_CODES.includes(code))continue;const b=document.createElement('button');b.type='button';b.className='lm-piece';b.dataset.insert=code;b.dataset.family=fam;b.setAttribute('aria-label','Add '+label+' ('+code+')');b.title=hint;
   b.innerHTML=icon(code)+'<span>'+label+'<small class="lm-code">'+code+'</small></span>';b.disabled=((code==='ST'||code==='FN')&&m.d.blocks.includes(code))||m.d.blocks.length>=blockLimit(m.d);shelf.append(b)}
 }
 function refreshTrack(persistNow=true){
  const author=m.target??m.author??undefined,k=JSON.stringify([m.d.name,draftKey(m.d),author??0]);
  if(k!==compiledKey){track=parseTrack(makeMeta(m.d,author));if(author)Object.assign(track.meta,{authorTime:author});compiledKey=k}
  const previousFocus=document.activeElement as HTMLButtonElement|null;
  const restoreInsert=previousFocus?.dataset.insert,restoreStrip=previousFocus?.dataset.block!==undefined;
  const scrollLeft=strip.scrollLeft;
  if(trackName!==document.activeElement)trackName.value=m.d.name;world.value=m.d.world;circuit.value=m.d.circuit?'closed':'sprint';
  strip.replaceChildren();const errs=new Set<number>();const errGroup=$('[data-errors]');errGroup.replaceChildren();
  for(const err of track.errors){const ids=errorIndices(err,m.d.blocks.length);ids.forEach(x=>errs.add(x));const b=document.createElement('button');b.type='button';b.textContent=err;if(ids.length)b.dataset.jump=''+ids[0];else b.disabled=true;errGroup.append(b)}
  m.d.blocks.forEach((code,i)=>{const b=document.createElement('button');b.type='button';b.dataset.block=''+i;b.title=(i+1)+'. '+labelOf(code);b.setAttribute('aria-label','Select piece '+(i+1)+': '+labelOf(code));b.setAttribute('aria-current',String(m.selected===i));b.classList.toggle('lm-err',errs.has(i));const n=document.createElement('small');n.textContent=String(i+1).padStart(2,'0');b.append(n,document.createTextNode(code));strip.append(b)});
  redrawPalette();strip.scrollLeft=scrollLeft;
  if(restoreInsert)shelf.querySelector<HTMLButtonElement>('[data-insert="'+restoreInsert+'"]:not(:disabled)')?.focus({preventScroll:true});
  if(restoreStrip)strip.querySelector<HTMLButtonElement>('[aria-current=true]')?.focus({preventScroll:true});
  if(persistNow)persist();markControls();view.setTrack(track,m.selected,errs);
 }
 function select(n:number){m.select(n);transient='';refreshTrack(false);const b=strip.querySelector<HTMLButtonElement>('[aria-current=true]');if(b){const left=b.offsetLeft-strip.offsetLeft;if(left<strip.scrollLeft||left+b.offsetWidth>strip.scrollLeft+strip.clientWidth)strip.scrollLeft=Math.max(0,left-strip.clientWidth/2)}}
 function edited(text?:string){transient='';refreshTrack();if(text)message(text)}
 function test(start:number){if(testing||disposed||track.errors.length||!track.blocks.length)return;
  const co=track,startedKey=draftKey(m.d),startIndex=Math.max(0,Math.min(start,co.blocks.length-1));if(co.blocks[startIndex].code==='FN'){message('Choose a piece before the finish gate.',true);return}
  testing=true;host.hidden=true;let returned=false;const back=(time:number|null)=>{
    if(returned||disposed)return;returned=true;testing=false;host.hidden=false;
    if(time!==null&&m.certify(time,startIndex===0,startedKey)){transient='';refreshTrack();message('Creator run certified · '+fmt(m.author!)+' · ready to share.')}
    else{message(time!==null?'Practice finished. Drive from the start to certify this course.':'Back at the same socket.');view.request()}
    host.focus({preventScroll:true});
  };try{callbacks.onTest(co,startIndex,back)}catch(e){back(null);message('Test drive could not start: '+(e instanceof Error?e.message:'unknown error'),true)}
 }
 function openShare(){
  const author=m.author,ref=m.target;const desc=$('[data-certified]');
  desc.textContent=author?'Your full start-to-finish run set the author medal at '+fmt(author)+'.':ref?'Imported author medal: '+fmt(ref)+'. Finish it yourself before re-sharing.':'Finish this connected course from the start gate to set its author medal and unlock sharing. You can import a code at any time.';
  dataBtn('[data-make-code]').disabled=!author||!!track.errors.length;dataBtn('[data-copy-code]').disabled=true;codeBox.value='';$('[data-code-msg]').textContent='';
  if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
 }
 function closeShare(){if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');button('share').focus()}
 host.addEventListener('click',e=>{const b=(e.target as Element).closest<HTMLButtonElement>('button');if(!b||b.disabled)return;e.stopPropagation();
  if(b.dataset.family&&!b.dataset.insert){family=b.dataset.family as Family;redrawPalette();return}
  if(b.dataset.insert){const err=m.insert(b.dataset.insert as BlockCode);if(err)message(err,true);else edited();return}
  if(b.dataset.block!==undefined||b.dataset.jump!==undefined){select(+(b.dataset.block??b.dataset.jump!));return}
  if(b.hasAttribute('data-close-code')){closeShare();return}
  if(b.hasAttribute('data-make-code')){try{codeBox.value=encodeShare(m.d,m.author??0);codeBox.select();$('[data-code-msg]').textContent='Code ready. Copy it to share your track.';dataBtn('[data-copy-code]').disabled=false}catch(err){$('[data-code-msg]').textContent=String(err)}return}
  if(b.hasAttribute('data-copy-code')){codeBox.select();if(navigator.clipboard?.writeText)navigator.clipboard.writeText(codeBox.value).then(()=>{$('[data-code-msg]').textContent='Copied to clipboard.'},()=>{$('[data-code-msg]').textContent='Code selected. Use Copy on your device.'});else $('[data-code-msg]').textContent='Code selected. Use Copy on your device.';return}
  if(b.hasAttribute('data-import-code')){try{const incoming=decodeShare(codeBox.value);const t=parseTrack(makeMeta(incoming.draft));if(t.errors.length)throw new Error(t.errors[0]);m.set(incoming.draft,0);m.certificate=null;m.imported={key:draftKey(incoming.draft),time:incoming.authorTime};closeShare();view.fit();edited('Imported '+incoming.draft.name+' · author '+fmt(incoming.authorTime));}catch(err){$('[data-code-msg]').textContent=err instanceof Error?err.message:'Unable to import code.'}return}
  switch(b.dataset.action){
   case 'back':callbacks.onBack();break;case 'drive':test(0);break;case 'try':test(Math.max(0,m.selected));break;
   case 'new':m.set(blankDraft(true),0);family='Road';view.fit();edited('Fresh closed-circuit blueprint. Return to the start gate with the same direction. Undo restores the old course.');break;
   case 'share':openShare();break;case 'remove':if(m.remove())edited();break;case 'flip':if(m.flip())edited('Piece flipped. The rest of the track remains connected.');break;
   case 'bend-l':case 'bend-r':{const dir=b.dataset.action==='bend-l'?-1:1,i=m.selected,err=m.bend(dir);if(err)message(err,true);else edited(i===0?'Start gate and track rotated by 90°.':'Entry turned 90° with a snapped bend.');break}
   case 'rot':m.quay();edited('Entire connected blueprint rotated to '+m.d.rotation*90+'°.');break;
   case 'undo':if(m.undo())edited();break;case 'redo':if(m.redo())edited();break;case 'spin':view.orbit(Math.PI/4);break;
   case 'fit':view.fit();break;case 'in':view.scale(1.24);break;case 'out':view.scale(1/1.24);break;
  }
 },opt);
 templates.addEventListener('change',()=>{if(!templates.value)return;try{
  const d=circuitTemplate(templates.value);templates.value='';m.set(d,0);family='Road';edited('Template loaded: '+d.name+'. Every piece is editable. Undo restores your previous draft.');view.fit();
 }catch{message('That template could not be opened.',true)}},opt);
 inlays.addEventListener('change',()=>{if(!inlays.value)return;const id=inlays.value;inlays.value='';const err=m.stampInlay(id);if(err){message(err,true);return;}edited('Stunt fitted. Both ends meet the original road; the rest of your circuit is unchanged.');},opt);
 geometry.addEventListener('change',()=>{if(m.setVariant(Number(geometry.value)))edited('Piece geometry changed; the remaining pieces follow its exit.');},opt);
 trackName.addEventListener('change',()=>{const n=cleanName(trackName.value);trackName.value=n;if(n!==m.d.name){m.set({...m.d,name:n},m.selected);edited()}},opt);
 circuit.addEventListener('change',()=>{const next=circuit.value==='closed';if(next!==!!m.d.circuit){
  if(!next&&(m.d.blocks.length>MAX_BLOCKS||m.d.variants?.some(Boolean))){circuit.value='closed';message('This blueprint uses full-size circuit pieces. Start a new draft to build a legacy sprint.',true);return;}
  const d={...m.d};if(next)d.circuit=true;else delete d.circuit;m.set(d,m.selected);edited(next?'Close the physical loop to validate your circuit.':'Legacy sprint mode. New circuits use a closed route.')}},opt);
 world.addEventListener('change',()=>{if(WORLDS.includes(world.value as WorldId)){m.set({...m.d,world:world.value as WorldId},m.selected);edited()}},opt);
 window.addEventListener('keydown',(e:KeyboardEvent)=>{if(disposed||testing||host.hidden||dialog.open||(e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable=true]')))return;const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();if(e.shiftKey?m.redo():m.undo())edited();return}
  if((e.ctrlKey||e.metaKey)&&k==='y'){e.preventDefault();if(m.redo())edited();return}
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  if(k==='t'){e.preventDefault();test(e.shiftKey?0:Math.max(0,m.selected))}
  else if(k==='delete'||k==='backspace'){e.preventDefault();if(m.remove())edited()}
  else if(k==='r'){e.preventDefault();m.quay();edited('Blueprint rotated '+m.d.rotation*90+'°.')}
  else if(k==='['||k===']'){e.preventDefault();select(m.selected+(k==='['?-1:1))}
  else if(k==='escape'){e.preventDefault();callbacks.onBack()}
 },opt);
 trackName.value=m.d.name;refreshTrack(false);host.focus({preventScroll:true});
 if(warning)message(warning,true);
 return ()=>{if(disposed)return;disposed=true;save(m);abort.abort();view.dispose();if(dialog.open)closeShare();host.remove()};
}
