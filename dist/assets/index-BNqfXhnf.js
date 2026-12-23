(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();const Mr={music:.45,effects:.8,quality:"auto",camera:"chase",reducedMotion:!1,colorblind:!1,tilt:!1,sensitivity:1,autoThrottle:!0,keys:{left:"ArrowLeft",right:"ArrowRight",gas:"ArrowUp",brake:"ArrowDown",restart:"KeyR",respawn:"Enter",camera:"KeyC",pause:"Escape"}},Sc={steer:0,throttle:0,brake:0,pitch:0,roll:0},va={kitchen:"Kitchen Chaos",yard:"Toy Yard",attic:"Attic Space",bath:"Bath Splash"},bn=(i,t,e,n,s)=>({id:i,name:t,world:e,layout:n,description:s}),de=[bn("K1","Breakfast Sprint","kitchen","ST S4 CK S2 R S3 L S3 J1 S3 CK BR S3 BOOST LOOP S3 FN","Thread the breakfast bowls, jump a missing tile, then take the syrup loop."),bn("K2","Jam Session","kitchen","ST S4 BL S3 JAM JAM S2 CK BOOST J2 S3 BR S3 BRK S2 CK RU RU S3 RD RD BOOST CORK S3 FN","Cut through strawberry jam, punch the biscuit wall and roll home."),bn("K3","Toaster Rocket","kitchen","ST S3 TOAST S4 BR S3 HAMMER S3 CK BOOST LOOP S4 BL S3 BOOST J3 S3 CK BL S2 WALL S3 FN","Bounce off the toaster and thread the whisk for a triple-tile finale."),bn("Y1","Sandpit Hop","yard","ST S4 RU S2 J1 S3 L S4 CK SPRING S5 R S3 RD S3 FN","Hop a sandcastle trench before the garden spring launches you skyward."),bn("Y2","Timber","yard","ST S4 CK LOG LOG S3 BL S3 BOOST WALL S3 BL S3 CK SPRING S5 BOOST LOOP S3 FN","Two rolling logs, a fence wall ride and one giant grassy loop."),bn("Y3","Dino Snack","yard","ST S3 RU RU RU S3 BR S3 CK CAN S3 BR S2 CHOMP S3 BOOST J2 S3 CK RD RD RD S3 FN","Scale the play fort and blast past the dinosaur before its jaws snap shut."),bn("A1","Moon Fans","attic","ST S4 BOOST J2 S3 CK BL S3 FAN FAN S3 BL S3 CK BOOST CORK S3 FN","Fan currents buffet the moonlit runway. Hold steady for the corkscrew."),bn("A2","Human Cannonball","attic","ST S5 LOOP S3 CK BR S3 CAN S3 BR S3 CK BOOST LOOP S3 BOOST J3 S3 FN","Orbit the lamp moon and cross the attic in a single cannon shot."),bn("A3","Orbit Attic","attic","ST S4 BOOST WALL S2 CORK S3 BL S3 CK CAN S3 BL S3 FAN S2 CK BOOST J3 S3 BOOST LOOP S3 FN","Wall, corkscrew, launch: a long orbital transfer round the hanging planets."),bn("B1","Slippery Start","bath","ST S4 SOAP SOAP S3 BR S3 CK BOOST J2 S3 BL S3 DUCK S3 CK RU S2 RD S3 FN","Two soap bars, a yellow duck and a sprint over the taps."),bn("B2","Duck Alley","bath","ST S4 SOAP BL S3 BOOST LOOP S3 CK CAN S3 BL S3 DUCK S2 DUCK S3 CK BOOST J2 S3 FN","Race a pair of squeaky bath ducks through the splash zone."),bn("B3","The Big Drain","bath","ST S4 BOOST CORK S3 BR S3 SOAP SOAP S2 CK RU RU BOOST J3 S3 BR S3 CK CAN S3 BOOST LOOP S4 WALL S3 FN","The final whirlpool: surf a wall after a cannon, a cork and a washbasin loop.")],Qh=["ST","FN","S","L","R","BL","BR","RU","RD","J1","J2","J3","CK","BOOST","SPRING","LOOP","CORK","WALL","CAN","FAN","SOAP","JAM","LOG","HAMMER","CHOMP","DUCK","TOAST","BRK"],$d=new Set(Qh),$n=Math.PI,yr=2*$n,jn=16,Qd=16,tr=256;function tu(i){const t=[],e=[];let n=0;if(typeof i!="string"||i.length>8192)return{codes:t,rotation:n,errors:["Layout must be a text string of at most 8,192 characters."]};const s=i.toUpperCase().trim().split(/[\s,;]+/).filter(Boolean);let r=0;s[0]?.startsWith("@")&&(/^@(0|90|180|270)$/.test(s[0])?n=Number(s[0].slice(1)):e.push("Block 1: start rotation must be @0, @90, @180 or @270."),r++);for(let a=r;a<s.length;a++){const o=s[a],l=/^S(\d+)$/.exec(o);let c,h=1;if(l){if(h=Number(l[1]),c="S",!Number.isSafeInteger(h)||h<1||h>tr){e.push("Block "+(t.length+1)+": straight repeat count must be 1–"+tr+".");continue}}else if($d.has(o))c=o;else{e.push("Block "+(t.length+1)+": unknown piece “"+o.slice(0,30)+"”.");continue}if(t.length+h>tr){e.push("Block "+(tr+1)+": a course may contain at most "+tr+" blocks.");break}for(let u=0;u<h;u++)t.push(c)}return{codes:t,rotation:n,errors:e}}const Ae=(i,t,e)=>({x:i,y:t,z:e}),zo=(i,t)=>Ae(i.x-t.x,i.y-t.y,i.z-t.z),eu=(i,t)=>i.x*t.x+i.y*t.y+i.z*t.z,Ho=(i,t)=>Ae(i.y*t.z-i.z*t.y,i.z*t.x-i.x*t.z,i.x*t.y-i.y*t.x),jl=(i,t)=>Ae(i.x*t,i.y*t,i.z*t),$i=i=>jl(i,1/(Math.hypot(i.x,i.y,i.z)||1)),qa=(i,t,e)=>Ae(i.x+(t.x-i.x)*e,i.y+(t.y-i.y)*e,i.z+(t.z-i.z)*e),xr=i=>Math.abs(i)<1e-10?0:i,Ya=i=>Ae(xr(i.x),xr(i.y),xr(i.z)),nu=(i,t,e)=>Math.max(t,Math.min(i,e)),iu=i=>i*i*(3-2*i),La=i=>i*i*i*(10+i*(-15+6*i)),_a=(i,t)=>{const e=xr(Math.cos(t)),n=xr(Math.sin(t));return Ae(i.x*e+i.z*n,i.y,i.z*e-i.x*n)},wc=(i,t,e)=>{const n=_a(i,e);return Ae(n.x+t.x,n.y+t.y,n.z+t.z)},td=i=>i==="L"||i==="R"||i==="BL"||i==="BR",su=i=>i==="BL"||i==="BR",Tr=i=>i==="J1"||i==="J2"||i==="J3",ru=i=>i==="LOOP"||i==="WALL"||i==="CORK",ql=i=>i==="L"||i==="BL"?-1:i==="R"||i==="BR"?1:0,au=i=>td(i)?64:i==="CAN"?144:i==="LOOP"?192:i==="CORK"||i==="WALL"?128:Tr(i)?(Number(i[1])+2)*jn:32,ou=Math.tan($n/12),lu=i=>ou*(i<2?i*i/4:i-1);function Ma(i,t){if(td(i)){const e=t*$n/2;return Ae(ql(i)*32*(1-Math.cos(e)),0,32*Math.sin(e))}if(i==="RU"||i==="RD")return Ae(0,(i==="RU"?6:-6)*iu(t),jn*t);if(Tr(i)){const e=(Number(i[1])+2)*jn,n=e*t;return Ae(0,lu(Math.min(n,jn,e-n)),n)}if(i==="CAN")return Ae(0,0,144*t);if(i==="LOOP"){if(t<.125)return Ae(0,0,128*t);if(t>.875)return Ae(jn,0,32+(t-.875)*128);const e=(t-.125)/.75,n=yr*e,s=La(e);return Ae(jn*s,15*(1-Math.cos(n)),16+jn*s+15*Math.sin(n))}if(i==="CORK"){const e=yr*La(t);return Ae(3.4*Math.sin(e),4.4*(1-Math.cos(e)),64*t)}if(i==="WALL"){const e=Math.sin($n*t)**2;return Ae(3.2*e,4.4*e,64*t)}return Ae(0,0,jn*t)}function cu(i,t){if(su(i))return ql(i)*.48*Math.sin($n*t)**2;if(i==="CORK")return yr*La(t);if(i==="WALL"){const e=Math.min(t/.32,(1-t)/.32,1);return $n*.5*La(e)}return 0}function hu(i,t){const e=Tr(i)?Number(i[1]):i==="CAN"?7:0;if(!e)return!0;const n=t*(e+2);return n<1-1e-8||n>=e+1-1e-8}function du(i,t){const e=Ma(i,t);let n=Math.max(t-1e-5,0),s=Math.min(t+1e-5,1);if(Tr(i)){const u=Number(i[1])+2;Math.abs(t*u-Math.round(t*u))<1e-7&&t<1&&(n=t)}const r=$i(zo(Ma(i,s),Ma(i,n))),a=$i(i==="LOOP"?zo(Ae(1,0,0),jl(r,r.x)):Ho(Ae(0,1,0),r)),o=$i(Ho(r,a)),l=cu(i,t),c=Math.cos(l),h=Math.sin(l);return{p:e,f:r,r:Ae(a.x*c-o.x*h,a.y*c-o.y*h,a.z*c-o.z*h),u:Ae(o.x*c+a.x*h,o.y*c+a.y*h,o.z*c+a.z*h),bank:l}}function uu(i){const{blocks:t,samples:e,errors:n}=i;(!t.length||t[0].code!=="ST")&&n.push("Block 1: a course must start with ST."),(!t.length||t[t.length-1].code!=="FN")&&n.push("Open end after block "+t.length+": add FN to close the course.");let s=0;for(let l=0;l<t.length;l++){const c=t[l],h=c.code;if(l>0&&h==="ST"&&n.push("Block "+(l+1)+": only the first block may be ST."),l<t.length-1&&h==="FN"&&n.push("Block "+(l+1)+": there are pieces after the finish."),Tr(h)){const d=[0,31,44,54][Number(h[1])];s+.05<d&&n.push("Block "+(l+1)+": "+h+" needs a longer run-up ("+d+" m/s) or a boost before the ramp.")}const u=Math.exp(-36*(c.end-c.start)/4900);s=Math.sqrt(Math.max(0,4900-(4900-s*s)*u)),h==="JAM"&&(s=Math.min(s,35)),(h==="L"||h==="R")&&(s=Math.min(s,38)),h==="BOOST"&&(s=Math.min(100,s+25))}const r=new Map,a=new Set;let o=-100;for(const l of e){if(l.s-o<3.5&&l.s<i.length)continue;o=l.s;const c=Math.floor(l.pos.x/jn),h=Math.floor(l.pos.z/jn);for(let f=-1;f<=1;f++)for(let g=-1;g<=1;g++)for(const v of r.get(c+g+","+(h+f))??[]){if(l.block-v.block<2||l.s-v.s<23||Math.abs(v.pos.y-l.pos.y)>=5.2)continue;const p=l.pos.x-v.pos.x,m=l.pos.z-v.pos.z;if(p*p+m*m>=196)continue;const x=v.block+","+l.block;a.has(x)||(a.add(x),a.size<=20&&n.push("Block "+(l.block+1)+": overlaps block "+(v.block+1)+" at the same height."))}const u=c+","+h,d=r.get(u);d?d.push(l):r.set(u,[l])}}function Da(i){const t=tu(i.layout),e=[],n=[],s=[];let r=t.rotation*$n/180,a=Ae(0,0,0),o=0,l;for(let h=0;h<t.codes.length;h++){const u=t.codes[h],d=au(u),f=o;h&&n.pop();for(let v=0;v<=d;v++){const p=v/d,m=du(u,p),x=wc(m.p,a,r);l&&(o+=Math.hypot(x.x-l.x,x.y-l.y,x.z-l.z)),n.push({s:o,pos:x,forward:Ya(_a(m.f,r)),up:Ya(_a(m.u,r)),right:Ya(_a(m.r,r)),block:h,code:u,ground:hu(u,p),bank:m.bank,magnet:ru(u)}),l=x}const g=wc(Ma(u,1),a,r);e.push({index:h,code:u,start:f,end:o,origin:a,exit:g,heading:r,level:Math.round(a.y/6)}),u==="CK"&&s.push((f+o)/2),a=g,r+=ql(u)*$n/2}const c={meta:{...i},samples:n,blocks:e,length:o,checkpoints:s,width:Qd,errors:t.errors};return uu(c),c}const fu={s:0,pos:Ae(0,0,0),forward:Ae(0,0,1),up:Ae(0,1,0),right:Ae(1,0,0),block:0,code:"S",ground:!1,magnet:!1,bank:0};function De(i,t){const e=i.samples,n=e.length;if(!n)return{...fu};const s=nu(Number.isFinite(t)?t:0,0,i.length);if(s<=0)return e[0];if(s>=i.length)return e[n-1];let r=0,a=n-1;for(;r+1<a;){const p=a+r>>>1;e[p].s<=s?r=p:a=p}const o=e[r],l=e[a],c=(s-o.s)/Math.max(l.s-o.s,1e-12);if(c<1e-9)return o;const h=o.ground!==l.ground?0:c,u=$i(qa(o.forward,l.forward,h)),d=qa(o.right,l.right,h),f=$i(zo(d,jl(u,eu(d,u)))),g=$i(Ho(u,f));let v=l.bank-o.bank;return v>$n&&(v-=yr),v<-$n&&(v+=yr),{s,pos:qa(o.pos,l.pos,c),forward:u,right:f,up:g,block:o.block,code:o.code,ground:o.ground,magnet:o.magnet,bank:o.bank+v*c}}function pu(i){let t=2166136261;for(let e=0;e<i.length;e++)t=Math.imul(t^i.charCodeAt(e),16777619);return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e^=e+Math.imul(e^e>>>7,61|e),((e^e>>>14)>>>0)/4294967296}}function mu(i){const t=i.slice(0,32),e=pu("LEGOMANIA-1:"+t),n=l=>l[Math.floor(e()*l.length)],s=["kitchen","yard","attic","bath"],r=n(s),a={kitchen:["TOAST S4","JAM S3","HAMMER S3","BRK S2"],yard:["LOG S3","CHOMP S3","SPRING S5","RU S2 RD S3"],attic:["FAN S3","CAN S3","BOOST WALL S3"],bath:["DUCK S3","SOAP S3","FAN S3"]};let o={id:"D-"+t,name:"Daily Chaos",world:r,description:"A new toy-box course for "+t+".",layout:""};for(let l=0;l<10;l++){const c=e()<.5,h=d=>d?e()<.5?"BL":"L":e()<.5?"BR":"R",u=["ST","S"+n([4,5,6]),n(a[r]),"CK",h(c),"S3","BOOST",n(["J1","J2","J3","CORK","LOOP","WALL"]),"S3",h(!c),"S3",n(a[r]),"CK",h(c),"S3","BOOST",n(["CORK","J2","LOOP","WALL"]),"S3","FN"];if(o={...o,layout:u.join(" ")},Da(o).errors.length===0)return o}return{...o,layout:de[0].layout}}const gu=1e3,xu=4,vu=2.2,_u=1.4,Mu=30,yu=3e4,bu=3300,Su=.45,wu=2.65,Eu=1.62,Tu=.1,Au=18,Ru=70,Cu=100,Iu=30,Pu=2.4,Lu=1.1,Du=.9,Nu=.35,Uu=.1,ku=2.5,Fu=27,Ou=25,Bu=.1745329252,zu=5,Hu=20,Gu=.6,Vu=1.2,Wu=2,Xu=6,ju=12,qu=20,Yu=.8,Zu=25,Ku=1.5,Ju=24,$u=13,Qu=35,tf=20,ef=.4,nf=24,sf=38,rf=70,af=13,of=.85,lf=1.55,cf=1.9,hf=.52,df=19e-5,uf=.38,ff=1.25,pf=.9,mf=68.5,gf=35,xf=58,vf=.105,ed={mass:gu,length:xu,width:vu,height:_u,gravity:Mu,spring:yu,damper:bu,springRest:Su,wheelbase:wu,wheelTrack:Eu,rayMount:Tu,acceleration:Au,maxSpeed:Ru,boostMax:Cu,braking:Iu,yawLow:Pu,yawHigh:Lu,groundGrip:Du,driftGrip:Nu,soapGrip:Uu,airTorque:ku,magnetSpeed:Fu,crashNormalSpeed:Ou,perfectAngle:Bu,perfectBonus:zu,driftSpeed:Hu,driftTier1:Gu,driftTier2:Vu,driftTier3:Wu,driftBonus1:Xu,driftBonus2:ju,driftBonus3:qu,driftBoostTime:Yu,padBonus:Zu,padDuration:Ku,springLaunch:Ju,toastLaunch:$u,jamMax:Qu,brickSmashSpeed:tf,respawnTime:ef,respawnSpeed:nf,flatCornerSpeed:sf,bankCornerSpeed:rf,steerResponse:af,neutralReturn:of,driftYawMultiplier:lf,bankYawMultiplier:cf,coastDrag:hf,coastQuadratic:df,kerbMargin:uf,fallMargin:ff,airTrim:pf,botCruise:mf,botFlat:gf,botBanked:xf,botLookAhead:vf},_f=1/120,ht={...ed};function Mf(){Object.assign(ht,ed)}const ae=_f,Yl=Math.PI*2,ee=(i,t,e)=>Math.max(t,Math.min(e,i)),Qi=(i,t=0)=>Number.isFinite(i)?i:t,di=(i,t)=>i.x*t.x+i.y*t.y+i.z*t.z,kn=(i,t,e)=>({x:i,y:t,z:e}),ur=i=>{const t=Math.hypot(i.x,i.y,i.z)||1;return kn(i.x/t,i.y/t,i.z/t)},yf=(i,t)=>kn(i.y*t.z-i.z*t.y,i.z*t.x-i.x*t.z,i.x*t.y-i.y*t.x);function Ls(i,t,e,n){return kn(i.x*t+e.x*n,i.y*t+e.y*n,i.z*t+e.z*n)}function vr(i,t,e){return kn(i.x+t.x*e,i.y+t.y*e,i.z+t.z*e)}function Yn(i,t){return vr(i.pos,i.right,t)}function En(i,t){return De(i,ee(t,0,i.length))}function Na(){return Math.max(.02,ht.springRest-ht.mass*ht.gravity/(4*ht.spring)-ht.rayMount)}function nd(){return{ride:Na(),rideV:0,rayLengths:Array(4).fill(ht.rayMount+Na()),wheelCompression:Array(4).fill(.25),steer:0,airY:0,airV:0,airTargetSpeed:0,pitchV:0,rollV:0,airElapsed:0,launch:"jump",tricks:0,driftPower:0,boostAccel:0,boostFeed:0,checkpointS:0,checkpointSpeed:0,lastHazard:-1,lastPad:-1,lastCrash:"",offroadTime:0}}function Zl(i,t){const e=i.dynamics,n=Yn(t,i.lateral);i.pos=i.airborne?kn(n.x,e.airY,n.z):vr(n,t.up,e.ride);const s=i.airborne?ur(kn(t.forward.x,0,t.forward.z)):t.forward,r=i.airborne?kn(s.z,0,-s.x):t.right,a=i.airborne?kn(0,1,0):t.up,o=Ls(s,Math.cos(i.heading),r,Math.sin(i.heading)),l=Ls(r,Math.cos(i.heading),s,-Math.sin(i.heading)),c=Ls(a,Math.cos(i.pitch),o,-Math.sin(i.pitch));i.forward=ur(Ls(o,Math.cos(i.pitch),a,Math.sin(i.pitch))),i.right=ur(Ls(l,Math.cos(i.roll),c,Math.sin(i.roll))),i.up=ur(yf(i.forward,i.right))}function Kl(i,t,e,n=0){const s=En(i,t),r=nd();r.checkpointS=e>0?i.checkpoints[e-1]:0;const a={tick:0,time:0,pos:{...s.pos},forward:{...s.forward},up:{...s.up},right:{...s.right},s:s.s,lateral:0,speed:n,sideSpeed:0,heading:0,pitch:0,roll:0,airborne:!1,drift:0,boost:0,checkpoint:e,finished:!1,crashed:!1,respawnTimer:0,block:s.block,events:[],dynamics:r};return Zl(a,s),a}function ts(i){return Kl(i,0,0)}function bf(i,t){if(t<=0)return ts(i);const e=i.blocks[ee(Math.floor(t),0,i.blocks.length-1)]?.start??0,n=i.blocks[Math.min(i.blocks.length-1,Math.floor(t))]?.code,s=n==="J3"?59:n==="J2"?49:n==="J1"?37:n==="LOOP"||n==="CORK"||n==="WALL"?42:ht.respawnSpeed;return Kl(i,e,i.checkpoints.filter(r=>r<=e).length,s)}function nn(i,t,e,n){i.events.push({type:t,time:i.time,block:i.block,...e===void 0?{}:{value:e},...n===void 0?{}:{detail:n}})}function Ec(i,t){const e=t.tick,n=t.time,s=t.checkpoint,r=t.dynamics.checkpointS,a=r>0?ee(t.dynamics.checkpointSpeed,ht.respawnSpeed,60):0;Object.assign(t,Kl(i,r,s,a),{tick:e,time:n}),t.dynamics.checkpointSpeed=a,nn(t,"respawn")}function Ds(i,t){i.crashed||(i.crashed=!0,i.respawnTimer=ht.respawnTime,i.dynamics.lastCrash=t,i.drift=0,i.boost=0,nn(i,"crash",i.speed,t))}function Jl(i,t,e,n=16){const r={LOG:2.8,HAMMER:2.5,CHOMP:3,DUCK:3.4,FAN:2.25}[i]??3,a=((t/r+e*.137)%1+1)%1,o=Math.sin(a*Yl);return{lateral:i==="CHOMP"?0:o*n*.33,phase:a,active:i==="CHOMP"?a>.43&&a<.69:i==="HAMMER"?a>.18&&a<.66:!0}}function Or(i){return i>=ht.driftTier3?3:i>=ht.driftTier2?2:i>=ht.driftTier1?1:0}function Go(i,t){const e=t.s-i.s;return e<.001?0:Math.atan2(di(t.forward,i.right),di(t.forward,i.forward))/e}function id(i,t,e){const n=ee(i/ht.maxSpeed,0,1);return(ht.yawLow+(ht.yawHigh-ht.yawLow)*n)*(t==="BL"||t==="BR"?ht.bankYawMultiplier:1)*(e?ht.driftYawMultiplier:1)*ee(i/5,0,1)}function Sf(i,t,e){const n=t.dynamics,s=Math.cos(t.heading),r=Math.sin(t.heading),a=Yn(e,t.lateral),o=ht.rayMount+n.ride;let l=0,c=0,h=0;for(const u of[ht.wheelbase/2,-ht.wheelbase/2])for(const d of[-ht.wheelTrack/2,ht.wheelTrack/2]){const f=u*s-d*r,g=u*r+d*s,v=En(i,t.s+f),p=vr(vr(vr(a,e.forward,f),e.right,g),e.up,o),m=Yn(v,t.lateral+g),x=di(e.up,v.up),T=x>.2?di(kn(p.x-m.x,p.y-m.y,p.z-m.z),v.up)/x:1,b=v.ground&&Math.abs(t.lateral+g)<i.width/2+.3&&T<ht.springRest+.02,I=b?ee(ht.springRest-T,0,ht.springRest+.1):0;if(b){const C=ee((n.rayLengths[h]-T)/ae,-10,10);l+=ee(I*ht.spring+C*ht.damper,0,ht.mass*ht.gravity*2),c++}n.rayLengths[h]=ee(T,-.1,ht.springRest+.05),n.wheelCompression[h]=I,h++}return n.rideV+=(l/ht.mass-(e.magnet?ht.gravity:Math.max(3,ht.gravity*e.up.y)))*ae,n.ride=ee(n.ride+n.rideV*ae,-.06,.78),n.ride<=-.06&&n.rideV<0&&(n.rideV=0),c}function fr(i,t,e,n,s=i.speed){if(i.airborne)return;const r=i.dynamics,a=Yn(t,i.lateral);i.pitch=Math.asin(ee(i.forward.y,-1,1)),i.roll=Math.asin(ee(i.right.y,-1,1)),i.airborne=!0,r.airY=a.y+r.ride*t.up.y,r.airV=e,r.airTargetSpeed=s,r.pitchV=0,r.rollV=0,r.airElapsed=0,r.tricks=0,r.launch=n,n==="cannon"?nn(i,"cannon"):n==="spring"&&nn(i,"spring"),nn(i,"jump",e,n)}function wf(i,t,e){const n=i.blocks[e.block],s=t.dynamics;if(!n||s.lastHazard===e.block||t.s<n.start+(n.end-n.start)*.48)return;if((e.code==="TOAST"||e.code==="SPRING")&&(s.lastHazard=e.block,!t.airborne)){const l=e.code==="SPRING"?ht.springLaunch:ht.toastLaunch,c=2*l/ht.gravity,h=i.blocks.slice(e.block+1).find(d=>d.code!=="S"&&d.code!=="CK"),u=h?ee((h.start-t.s-2)/c,t.speed*.89,t.speed):t.speed;fr(t,e,l,e.code==="SPRING"?"spring":"toast",u)}if(!["LOG","HAMMER","CHOMP","DUCK","BRK"].includes(e.code)||(s.lastHazard=e.block,t.airborne&&s.airY>Yn(e,t.lateral).y+1.5))return;if(e.code==="BRK"){t.speed>=ht.brickSmashSpeed?(nn(t,"brick",200,"BRK"),t.speed=Math.max(0,t.speed-2.2)):Ds(t,"brick wall");return}const r=Jl(e.code,t.time,e.block,i.width),a=e.code==="CHOMP"?2.6:e.code==="LOG"?2.35:2;if(!r.active||Math.abs(t.lateral-r.lateral)>a)return;const o=t.lateral===r.lateral?e.block%2?1:-1:Math.sign(t.lateral-r.lateral);t.sideSpeed+=o*(e.code==="HAMMER"?12:e.code==="LOG"?7:6),t.heading+=o*(e.code==="HAMMER"?.22:.09),t.speed*=e.code==="CHOMP"?.56:e.code==="HAMMER"?.76:.87,nn(t,"hazard",Math.abs(t.sideSpeed),e.code)}function Ef(i,t,e,n){const s=t.dynamics;if(s.airElapsed+=ae,n.brake>.25)s.pitchV=0,s.rollV=0;else{if(s.airElapsed<=ae+1e-9&&s.launch!=="fall"&&(Math.abs(n.pitch)>.45&&(s.pitchV+=2.25*ee(Qi(n.pitch),-1,1)),Math.abs(n.roll)>.45&&(s.rollV+=2.25*ee(Qi(n.roll),-1,1))),s.pitchV+=ee(Qi(n.pitch),-1,1)*ht.airTorque*ae,s.rollV+=ee(Qi(n.roll),-1,1)*ht.airTorque*ae,Math.abs(n.pitch)<.02&&Math.abs(t.pitch)<.55){const l=ee(Math.atan2(s.airV,Math.max(8,t.speed))*.24,-.18,.18);s.pitchV+=ee(7*(l-t.pitch)-3.8*s.pitchV,-ht.airTorque,ht.airTorque)*ae}s.pitchV*=1-.1*ae,s.rollV*=1-.1*ae}t.pitch+=s.pitchV*ae,t.roll+=s.rollV*ae;const r=Math.floor(Math.max(Math.abs(t.pitch),Math.abs(t.roll))/Yl);r>s.tricks&&(s.tricks=r,nn(t,"trick",r,Math.abs(t.pitch)>Math.abs(t.roll)?"FLIP":"ROLL")),s.airY+=s.airV*ae-.5*ht.gravity*ae*ae,s.airV-=ht.gravity*ae,s.launch!=="fall"&&(t.speed+=ee(s.airTargetSpeed-t.speed,-5,5)*ht.airTrim*ae);const a=Yn(e,t.lateral);if(s.launch==="fall"&&(s.airElapsed>.3||s.airY<a.y-1.2)){Ds(t,"lost contact");return}if(Math.abs(t.lateral)>8.5&&s.airElapsed>.32){Ds(t,"off the road");return}if(!e.ground&&s.airY<a.y-1.6){Ds(t,"short of landing");return}const o=s.airV-e.forward.y*t.speed;if(e.ground&&s.airElapsed>.065&&o<0&&s.airY<=a.y+Na()){const l=s.launch==="cannon"&&e.code==="CAN",c=ur(kn(e.forward.x,0,e.forward.z)),h=kn(c.z,0,-c.x),u=Ls(c,Math.sqrt(Math.max(0,t.speed*t.speed-t.sideSpeed*t.sideSpeed)),h,t.sideSpeed);u.y=s.airV;const d=Math.max(0,-di(u,e.up));Zl(t,e);const f=ee(di(t.up,e.up),-1,1);let g=Math.acos(f);for(const m of[-ht.wheelbase/2,ht.wheelbase/2])for(const x of[-ht.wheelTrack/2,ht.wheelTrack/2]){const T=En(i,t.s+m*Math.cos(t.heading)-x*Math.sin(t.heading)),b=t.lateral+m*Math.sin(t.heading)+x*Math.cos(t.heading);g=Math.max(g,!T.ground||Math.abs(b)>i.width/2?Math.PI:Math.acos(ee(di(t.up,T.up),-1,1)))}if(d>ht.crashNormalSpeed&&!l||f<0){Ds(t,"hard landing");return}const v=Math.asin(ee(di(t.forward,e.up),-1,1)),p=Math.asin(ee(di(t.right,e.up),-1,1));t.airborne=!1,s.ride=Na(),s.rideV=ee(o*.12,-3.4,0),s.rayLengths.fill(ht.rayMount+s.ride),t.pitch=v,t.roll=p,nn(t,"landing",d,l?"net":s.launch),g<ht.perfectAngle&&(t.speed=Math.min(ht.boostMax,t.speed+ht.perfectBonus),nn(t,"perfect",ht.perfectBonus))}}function Vo(i,t,e){const n=t;if(n.dynamics||Object.assign(n,{dynamics:nd()}),e.restart)return Object.assign(n,ts(i)),n;if(n.events=[],n.finished)return n;if(n.tick++,n.time=n.tick*ae,n.tick===1&&nn(n,"start"),e.respawn)return Ec(i,n),n;if(n.crashed)return n.respawnTimer-=ae,n.respawnTimer<=1e-9&&Ec(i,n),n;const s=n.dynamics,r=En(i,n.s),a=En(i,n.s+1),o=Go(r,a),l=ee(Qi(e.throttle),0,1),c=ee(Qi(e.brake),0,1),h=ee(Qi(e.steer),-1,1);s.steer+=(h-s.steer)*(1-Math.exp(-ht.steerResponse*ae));const u=!n.airborne&&c>.21&&Math.abs(h)>(n.drift>0?.08:.19)&&n.speed>ht.driftSpeed-(n.drift>0?3:0);if(u){const N=Or(n.drift);n.drift+=ae,Or(n.drift)>N&&nn(n,"drift",Or(n.drift),"charge")}else if(n.drift>0){const N=Or(n.drift);if(n.drift=0,N){const w=[0,ht.driftBonus1,ht.driftBonus2,ht.driftBonus3][N];s.boostAccel=w/ht.driftBoostTime,s.boostFeed=ht.driftBoostTime,n.boost=Math.max(n.boost,ht.driftBoostTime),nn(n,"boost",w,"drift")}}!n.airborne&&r.code==="BOOST"&&s.lastPad!==r.block&&(s.lastPad=r.block,n.boost=ht.padDuration,n.speed=Math.min(ht.boostMax,n.speed+ht.padBonus),nn(n,"boost",ht.padBonus,"pad"));const d=r.code==="JAM"&&!n.airborne?ht.jamMax:n.boost>0?ht.boostMax:ht.maxSpeed,f=n.airborne?l*.08:l,g=ht.acceleration*(1-(Math.min(n.speed,d)/d)**2)*f,v=(1-f)*(ht.coastDrag+n.speed*n.speed*ht.coastQuadratic),p=n.airborne?0:c*ht.braking*(u?.12:1),m=n.airborne||r.magnet?0:-ht.gravity*r.forward.y;n.speed=ee(n.speed+(g-v-p+m)*ae+(s.boostFeed>0?Math.min(ae,s.boostFeed)*s.boostAccel:0),0,ht.boostMax),n.speed>d&&(n.speed=Math.max(d,n.speed-(r.code==="JAM"?95:5.5)*ae)),n.boost=Math.max(0,n.boost-ae),s.boostFeed=Math.max(0,s.boostFeed-ae);const x=Math.asin(ee(n.sideSpeed/Math.max(n.speed,1),-.96,.96)),T=ee(1-o*n.lateral,.65,1.5),b=n.speed*Math.max(.2,Math.cos(x))/T,I=r.magnet?0:o*b,C=ht.neutralReturn*(1-Math.abs(s.steer)),k=s.steer*id(n.speed,r.code,u)*(n.airborne?.22:1);n.heading=ee(n.heading+(k-I-C*n.heading)*ae,-1.37,1.37);const y=1-(1-(n.airborne?.014:r.code==="SOAP"?ht.soapGrip:u?ht.driftGrip:ht.groundGrip))**(ae/.1);if(n.sideSpeed-=I*n.speed*ae,n.sideSpeed+=(Math.sin(n.heading)*n.speed-n.sideSpeed)*y,r.code==="FAN"){const N=Math.sin((n.time/2.25+r.block*.137)*Yl);n.sideSpeed+=(8.5+4.5*N)*(r.block%2?1:-1)*ae,n.heading+=(r.block%2?1:-1)*.085*ae}n.sideSpeed=ee(n.sideSpeed,-Math.max(1,n.speed*.96),Math.max(1,n.speed*.96));const G=n.s;n.lateral+=n.sideSpeed*ae,n.s=Math.min(i.length,n.s+b*ae);const S=En(i,n.s);for(n.block=S.block;n.checkpoint<i.checkpoints.length&&n.s>=i.checkpoints[n.checkpoint];)s.checkpointS=i.checkpoints[n.checkpoint],s.checkpointSpeed=n.speed,n.checkpoint++,nn(n,"checkpoint",n.checkpoint);if(!n.airborne)if(r.ground&&!S.ground)if(S.code==="CAN"){const N=i.blocks[S.block],w=N.end-8;n.speed=ee(n.speed,63,83);const B=(w-n.s)/Math.max(1,n.speed),A=Yn(En(i,w),n.lateral).y-Yn(r,n.lateral).y;fr(n,r,Math.max(8,.5*ht.gravity*B+A/B),"cannon")}else{const N=i.blocks[S.block],w=Math.min(i.length,N.end+5),B=ee((w-n.s)/Math.max(1,n.speed),.18,3),A=Yn(En(i,w),n.lateral).y-Yn(r,n.lateral).y,z=.5*ht.gravity*B+A/B,F=n.speed*Math.sin(Math.PI/12);fr(n,r,Math.max(0,Math.min(F,Math.max(F*(1-ht.airTrim),z))),"jump")}else if(S.magnet&&n.speed<ht.magnetSpeed&&S.up.y<.55)fr(n,r,r.forward.y*n.speed,"fall");else if(Math.abs(n.lateral)>i.width/2+ht.fallMargin)fr(n,r,2,"fall");else{Sf(i,n,S);const N=i.width/2-ht.kerbMargin;Math.abs(n.lateral)-N>0&&Math.sign(n.sideSpeed)===Math.sign(n.lateral)&&(Math.abs(n.sideSpeed)>ht.crashNormalSpeed?Ds(n,"kerb impact"):Math.abs(n.sideSpeed)<10&&(n.lateral=Math.sign(n.lateral)*N,n.sideSpeed*=-.15,n.speed=Math.max(0,n.speed-1.3*ae))),n.pitch*=Math.exp(-7*ae),n.roll+=(ee(-s.steer*n.speed*.0019,-.16,.16)-n.roll)*(1-Math.exp(-8*ae))}return n.crashed||(wf(i,n,S),n.airborne&&Ef(i,n,S,e)),Zl(n,S),!n.crashed&&n.s>=i.length-1e-8&&(n.finished=!0,b>0&&(n.time=(n.tick-1)*ae+(i.length-G)/b),nn(n,"finish",n.time)),n}function Wo(i,t){const e=En(i,t.s),n=ee(t.speed*ht.botLookAhead,2,8.5),s=En(i,t.s+n),r=En(i,t.s+n+3),a=Go(e,En(i,t.s+2)),o=Go(s,r);let l=ht.botCruise,c=0;const h=i.blocks[e.block];for(let b=Math.max(0,e.block);b<i.blocks.length;b++){const I=i.blocks[b],C=Math.max(0,I.start-t.s);if(C>170)break;let k=I.code==="L"||I.code==="R"?ht.botFlat:I.code==="BL"||I.code==="BR"?ht.botBanked:1e3;if(I.code==="SPRING"){const _=i.blocks.slice(b+1,b+10).find(y=>y.code==="R"||y.code==="L"||y.code==="BL"||y.code==="BR");if(_){const y=Math.max(0,_.start-(I.start+I.end)/2-8),G=2*ht.springLaunch/ht.gravity,S=_.code==="L"||_.code==="R"?ht.botFlat:ht.botBanked;k=Math.min(k,Math.max(24,-25*G+Math.sqrt((25*G)**2+S*S+50*y)))}}if(l=Math.min(l,Math.sqrt(k*k+50*Math.max(0,C-6))),["HAMMER","LOG","CHOMP","DUCK"].includes(I.code)){const _=(I.start+I.end)/2,y=_-t.s;if(y>-3&&y<55){const G=Jl(I.code,t.time+Math.max(0,y)/Math.max(10,t.speed),I.index,i.width);G.active&&Math.abs(G.lateral)<4&&(c=G.lateral>=0?-4.2:4.2);break}}}const u=!!h&&(h.code==="L"||h.code==="R"),d=!t.airborne&&u&&t.speed>30,f=Math.max(9,t.speed*.38),g=ee((c-t.lateral)/f-t.sideSpeed/Math.max(70,t.speed*2.5),-.56,.56),v=e.magnet?0:a*.6+o*.4,p=(g-t.heading)*3.7,m=ee((v*t.speed+p)/Math.max(.18,id(t.speed,e.code,d)),-1,1),x=t.speed-l,T=t.airborne?Math.abs(t.pitch)<.06&&Math.abs(t.roll)<.08?1:0:x>2?ee(.2+x*.18,.2,1):d?.34:0;return{steer:m,throttle:x>1?0:ee(.62+(l-t.speed)*.25,0,1),brake:T,pitch:0,roll:0}}function Tc(i){return{t:i.time,s:i.s,lateral:i.lateral,pos:{...i.pos},forward:{...i.forward},up:{...i.up},roll:i.roll}}const Ac=new WeakMap;function Xo(i){if(i.errors.length)throw new Error("Invalid track: "+i.errors.join("; "));const t=JSON.stringify(ht),e=Ac.get(i);if(e?.key===t)return e.ghost;const n=ts(i),s=[],r=[Tc(n)],a=[],o=Math.ceil((30+Math.max(i.length/9,55))*120);let l=0;for(let h=0;h<o&&!n.finished;h++){const u=Wo(i,n);s.push(u),Vo(i,n,u);for(const d of n.events)d.type==="checkpoint"&&d.value!==void 0&&(a[d.value-1]=d.time);if(n.events.some(d=>d.type==="crash")&&++l>8)break;(n.tick%12===0||n.finished)&&r.push(Tc(n))}if(!n.finished)throw new Error("Bot could not finish "+i.meta.id+" at "+n.s.toFixed(1)+" m / "+i.length.toFixed(1)+" ("+l+" crashes, "+n.dynamics.lastCrash+")");const c={time:n.time,inputs:s,samples:r,splits:a};return Ac.set(i,{key:t,ghost:c}),c}function Rc(i){const t=Xo(i).time;return{author:t,gold:t*1.06,silver:t*1.15,bronze:t*1.3}}const st=(i=0,t=0,e=0)=>({x:i,y:t,z:e}),Ke={x:0,y:0,z:0,w:1},Wt=(i,t)=>st(i.x+t.x,i.y+t.y,i.z+t.z),ze=(i,t)=>st(i.x-t.x,i.y-t.y,i.z-t.z),ie=(i,t)=>st(i.x*t,i.y*t,i.z*t),ui=(i,t)=>i.x*t.x+i.y*t.y+i.z*t.z,ks=i=>Math.hypot(i.x,i.y,i.z),Oe=i=>ie(i,1/(ks(i)||1)),mi=(i,t)=>st(i.y*t.z-i.z*t.y,i.z*t.x-i.x*t.z,i.x*t.y-i.y*t.x),ps=(i,t,e)=>Wt(i,ie(ze(t,i),e)),Ze=(i,t,e)=>Math.min(e,Math.max(i,t));function $l(i,t){const e=Math.sin(t/2);return{x:i.x*e,y:i.y*e,z:i.z*e,w:Math.cos(t/2)}}const we=i=>$l(st(1),i),Ue=i=>$l(st(0,1),i),Ne=i=>$l(st(0,0,1),i);function Ee(i,t){return{x:i.w*t.x+i.x*t.w+i.y*t.z-i.z*t.y,y:i.w*t.y-i.x*t.z+i.y*t.w+i.z*t.x,z:i.w*t.z+i.x*t.y-i.y*t.x+i.z*t.w,w:i.w*t.w-i.x*t.x-i.y*t.y-i.z*t.z}}function Fn(i,t){const e=2*(i.y*t.z-i.z*t.y),n=2*(i.z*t.x-i.x*t.z),s=2*(i.x*t.y-i.y*t.x);return st(t.x+i.w*e+i.y*s-i.z*n,t.y+i.w*n+i.z*e-i.x*s,t.z+i.w*s+i.x*n-i.y*e)}function gn(i,t){const e=Oe(i),n=Oe(mi(t,e)),s=mi(e,n),r=n.x+s.y+e.z;let a,o;return r>0?(a=Math.sqrt(r+1)*2,o={w:.25*a,x:(s.z-e.y)/a,y:(e.x-n.z)/a,z:(n.y-s.x)/a}):n.x>s.y&&n.x>e.z?(a=Math.sqrt(1+n.x-s.y-e.z)*2,o={w:(s.z-e.y)/a,x:a*.25,y:(s.x+n.y)/a,z:(e.x+n.z)/a}):s.y>e.z?(a=Math.sqrt(1+s.y-n.x-e.z)*2,o={w:(e.x-n.z)/a,x:(s.x+n.y)/a,y:a*.25,z:(e.y+s.z)/a}):(a=Math.sqrt(1+e.z-n.x-s.y)*2,o={w:(n.y-s.x)/a,x:(e.x+n.z)/a,y:(e.y+s.z)/a,z:a*.25}),o}function ri(i,t,e,n=0){return{x:i.pos.x+i.right.x*t+i.up.x*e+i.forward.x*n,y:i.pos.y+i.right.y*t+i.up.y*e+i.forward.y*n,z:i.pos.z+i.right.z*t+i.up.z*e+i.forward.z*n}}const xn=(i,t,e,n,s=Ke,r=0,a)=>({shape:i,p:t,size:e,color:n,q:s,detail:r,tag:a});function fi(i,t,e){return Math.round((i>>16&255)*(1-e)+(t>>16&255)*e)<<16|Math.round((i>>8&255)*(1-e)+(t>>8&255)*e)<<8|Math.round((i&255)*(1-e)+(t&255)*e)}function Dn(i,t){return Ze(Math.round((i>>16)*t),0,255)<<16|Ze(Math.round((i>>8&255)*t),0,255)<<8|Ze(Math.round((i&255)*t),0,255)}const ya=i=>"#"+i.toString(16).padStart(6,"0"),Se=i=>{const t=Math.sin(i*127.1+311.7)*43758.5453;return t-Math.floor(t)},zs={kitchen:{sky:16768691,top:9361106,fog:16374979,floor:7455661,accent:15552827,secondary:16764236,back:15180397,road:3560806,edge:16737360,base:10244425,lines:16770734},yard:{sky:12380624,top:5611464,fog:13032641,floor:6925916,accent:16612140,secondary:4105934,back:9289335,road:3955044,edge:16750140,base:9465933,lines:16768131},attic:{sky:5067404,top:1382200,fog:5920893,floor:5261166,accent:16274855,secondary:4842722,back:7957655,road:3752025,edge:11558143,base:4928605,lines:8777198},bath:{sky:13891055,top:7585495,fog:13692647,floor:6013129,accent:16765777,secondary:16418167,back:11196885,road:4286325,edge:6085586,base:3573656,lines:16771766}};class ln{constructor(t=st(),e=Ke,n=1){this.p=t,this.q=e,this.k=n}p;q;k;parts=[];at(t,e,n){return Wt(this.p,Fn(this.q,st(t*this.k,e*this.k,n*this.k)))}shape(t,e,n,s,r,a,o,l,c=Ke,h=0,u){this.parts.push(xn(t,this.at(e,n,s),st(r*this.k,a*this.k,o*this.k),l,Ee(this.q,c),h,u))}box(t,e,n,s,r,a,o,l=Ke,c=0,h){this.shape("brick",t,e,n,s,r,a,o,l,c,h)}sphere(t,e,n,s,r,a,o,l){this.shape("ball",t,e,n,s,r,a,o,Ke,0,l)}cyl(t,e,n,s,r,a,o,l=Ke,c){this.shape("tube",t,e,n,s,r,a,o,l,0,c)}stud(t,e,n,s,r,a=1){this.shape("stud",t,e,n,s,s*.3,s,r,Ke,a)}block(t,e,n,s,r,a,o,l=2,c=2){this.box(t,e,n,s,r,a,o);const h=Math.min(s/l,a/c)*.64;for(let u=0;u<l;u++)for(let d=0;d<c;d++)this.stud(t+((u+.5)/l-.5)*s,e+r/2+h*.14,n+((d+.5)/c-.5)*a,h,o)}tubeBetween(t,e,n,s){const r=ze(e,t),a=Oe(r),o=Math.abs(a.y+1)<1e-5?we(Math.PI):{x:a.z,z:-a.x,w:1+a.y},l=Math.sqrt(o.x*o.x+o.z*o.z+o.w*o.w)||1;this.cyl((t.x+e.x)/2,(t.y+e.y)/2,(t.z+e.z)/2,n,ks(r),n,s,{x:o.x/l,y:0,z:o.z/l,w:o.w/l})}}const Ge=16773329,_n=1847368,as=16749382,cn=15294018,Ql=4702124,Hs=16748207,Tn=16764751,sd=1778743;function Tf(i,t,e){const n=(e>>1)%3,s=[15710786,cn,5749159][n],r=15,a=25,o=7;i.box(0,a/2,0,r,a,o,s),i.box(0,a*.83,0,r+.17,2.2,o+.18,Ge),i.box(0,a*.18,0,r+.17,4.8,o+.18,_n),i.box(0,a+.23,0,r-.18,.45,o-.25,Dn(s,1.15)),i.box(-r*.47,a*.5,0,.22,a-.4,o+.25,Dn(s,.72)),t.push({p:i.at(0,17,3.65),q:i.q,w:13.4*i.k,h:7.5*i.k,text:["POP!","OAT","LOOP"][n],sub:["MORNING CLUB","ROCKET RINGS","HONEY CIRCUIT"][n],ink:_n,paper:Ge});for(let l=0;l<11;l++){const c=(Se(e*45+l)-.5)*11,h=6+Se(e+l*4)*6;i.shape("ring",c,h,3.69,1.6,1.6,.42,l%2?Ge:Tn,we(Math.PI/2),1)}}function Af(i,t){const e=[cn,Ql,Tn,Hs][t%4];i.cyl(0,5,0,13,10,13,e),i.shape("ring",0,10,0,13.2,1,13.2,e),i.cyl(0,10.11,0,11.2,.19,11.2,6831158),i.shape("ring",7.6,6,0,6.4,2.1,7.4,e,we(Math.PI/2)),i.cyl(0,.21,0,15,.42,15,Ge);for(let n=0;n<5;n++)i.sphere(Math.cos(n*1.4)*4,10.25,Math.sin(n*1.4)*4,1.6,.12,.8,15583889)}function Rf(i){i.cyl(0,4.6,0,10,8.8,10,12402519),i.cyl(0,9.5,0,10.4,1.5,10.4,Ge),i.cyl(0,5.2,0,10.12,3.3,10.12,15779233);for(let t=0;t<10;t++){let e=t*Math.PI/5;i.box(Math.cos(e)*4.7,10,Math.sin(e)*4.7,1.5,.35,1.2,cn,Ue(-e))}}function Cf(i){i.box(0,15.1,0,18,30,13,Ql),i.box(0,20,6.7,17.3,11.7,1.3,10412994),i.box(0,7.2,6.7,17.3,13.2,1.4,9360567),i.box(0,28,6.6,17.3,3,1.3,10412994),i.box(-6,22,7.7,.75,4.5,.75,Ge),i.box(-6,11.4,7.7,.75,3.7,.75,Ge);for(let t=0;t<6;t++)i.box((Se(t)*2-1)*5,16+Se(t+44)*8,7.48,1.7,2.7,.22,[Hs,Ge,Tn][t%3],Ne((Se(t+21)-.5)*.5),1)}function If(i){i.cyl(0,6.4,0,1.8,13,1.8,cn);for(let t=0;t<5;t++)i.shape("ring",0,15.5,0,6.4,.6,11,10271669,Ee(Ue(t*Math.PI/5),we(Math.PI/2)));i.cyl(0,12.1,0,2,.7,2,_n)}function Pf(i){i.cyl(0,4,0,2,8,2,9987143),i.block(0,7.6,0,7,3.7,7,3177320,3,3),i.block(.3,10.3,-.3,5.9,2.8,5.8,5156469,2,2),i.block(0,12.5,0,3.6,2.4,3.7,7917181,2,2)}function Lf(i){i.cyl(0,4.7,0,.75,9,.8,4561254);for(let t=0;t<7;t++){const e=t*Math.PI*2/7;i.sphere(Math.sin(e)*2.3,9+Math.cos(e)*2.3,0,2.9,3.2,1.35,[Tn,Hs,cn][t%3])}i.cyl(0,9,.5,2,1,2,as,we(Math.PI/2))}function Df(i){i.block(0,7.7,0,7.3,6,10.8,6077033,3,4),i.block(0,11,3.2,5,5,4.7,6077033,2,2),i.block(0,13.1,6.5,6,4.2,7.4,10214776,2,3),i.box(0,11.3,8,5.8,.6,4.9,Ge);for(const n of[-1,1])i.box(n*2.45,3.5,-1.9,2.5,6.5,3.5,6077033),i.box(n*2.45,.8,-.9,2.8,1.45,5,10214776),i.sphere(n*2.87,13.7,5.3,.75,1.18,1.2,Ge),i.sphere(n*3.2,13.7,5.45,.33,.68,.65,sd),i.box(n*3.8,8,3.5,1.2,2.15,2.9,10214776);for(let n=0;n<5;n++)i.block(0,7.1+n*.28,-6-n*1.8,5-n*.72,3.6-n*.52,3.2,6077033,1,1),i.shape("cone",0,11-n*.54,-3-n*2.4,2,2.8,2,as)}function Nf(i){for(const e of[-8,8])i.tubeBetween(st(e,0,-5),st(e,15,0),1.2,3436964),i.tubeBetween(st(e,0,5),st(e,15,0),1.2,3436964);i.tubeBetween(st(-9,15,0),st(9,15,0),1.3,Tn);for(const e of[-3,3])i.cyl(e,10,0,.28,10.4,.28,Ge);i.block(0,4.7,0,7,.85,3.2,cn,4,2)}function Uf(i){i.block(0,1,0,17,1.3,15,14597501,6,5);for(let t=0;t<4;t++)i.box(t<2?t?8.7:-8.7:0,1.5,t>=2?t===2?-7.6:7.6:0,t<2?.95:18,2.3,t<2?16:.95,[Ql,cn,Tn,as][t]);for(let t=0;t<5;t++){const e=(t%3-1)*4.2,n=(Math.floor(t/3)-.4)*6.5;i.cyl(e,3.7,n,3,4.4,3,15255684),i.shape("cone",e,6.7,n,3.6,3,3.6,16767632),i.stud(e,8.2,n,.7,cn)}}function kf(i){i.cyl(0,9,0,6.3,12,6.3,Ge),i.shape("cone",0,17.2,0,6.3,5,6.3,cn),i.cyl(0,6.1,0,6.5,2,6.5,cn),i.cyl(0,11,3.1,3.1,.65,3.1,_n,we(Math.PI/2)),i.cyl(0,11,3.45,2.15,.2,2.15,7263722,we(Math.PI/2));for(let t=0;t<3;t++){const e=t*Math.PI*2/3;i.box(Math.sin(e)*3.4,3,Math.cos(e)*3.4,1.25,5,3,cn,Ue(e))}i.cyl(0,2.5,0,4.2,2,4.2,_n)}function Ff(i,t){const e=4+Se(t)*3;i.tubeBetween(st(0,0,0),st(0,24,0),.28,14000494),i.sphere(0,19,0,2*e,2*e,2*e,[Tn,15632514,10193881,7195076][t%4]),i.shape("ring",0,19,0,3.2*e,1.1,3.2*e,16039568,Ne(-.29)),i.sphere(e*.5,20,e*.72,e*.44,.5,e*.48,14985581)}function Of(i,t){for(let e=0;e<3;e++){const n=14-e*2;i.box(e*.7,4.5+e*7.4,0,n,8,n*.84,[11959891,14460778,12161388][e],Ue(e*.09)),i.box(e*.7,8.55+e*7.4,0,1.5,.12,n*.84,15057815,Ue(e*.09)),i.box(e*.7,5+e*7.4,n*.42+.12,4.2,2.3,.2,Ge),i.box(e*.7-3,5+e*7.4,n*.42+.18,.66,2.3,.17,_n)}}function Bf(i){i.cyl(0,.7,0,12,1.4,12,13145957),i.tubeBetween(st(0,0,0),st(-2,10,0),1.15,15645030),i.tubeBetween(st(-2,10,0),st(2,19,0),1.05,15645030),i.sphere(2,21,0,11,11,11,16770722);for(let t=0;t<6;t++){const e=t*.95;i.sphere(2+4.6*Math.sin(e),21+1.7*Math.cos(e),3.2*Math.cos(e),2.3,1.3,2,14599305)}}function rd(i){i.sphere(0,2.4,0,8.4,4.7,9.8,Tn),i.sphere(0,5.8,2.8,5.1,5.2,5.05,Tn),i.box(0,5.38,5.48,3.25,.76,2.35,as),i.box(0,5.04,5.4,2.95,.49,2.16,cn);for(const t of[-1,1])i.sphere(t*1.95,6.3,4.2,.57,.65,.56,sd),i.sphere(t*3.7,2.6,-.35,1.2,2.4,5.2,15903796);i.shape("wedge",0,3.4,-4.2,2.8,2.4,2.4,Tn,Ue(Math.PI))}function zf(i){i.cyl(0,6,0,3,12,3,12245715),i.tubeBetween(st(0,11,0),st(0,15,4),2.8,14214348),i.tubeBetween(st(0,15,4),st(0,15,8),2.8,14214348),i.cyl(0,13.7,8,2.8,2.6,2.8,12703432);for(const t of[-1,1])i.cyl(t*5,2.6,0,2.5,5.2,2.5,Ge),i.box(t*5,5.5,0,5.5,1,1.3,t>0?cn:4493002),i.box(t*5,5.5,0,1.3,1,5.5,t>0?cn:4493002)}function Hf(i){i.box(0,1.8,0,7.8,2.8,12.6,cn),i.box(0,3.2,0,7.4,.8,12.2,Ge),i.block(0,4.5,0,5,2.3,5.6,4494525,2,2),i.cyl(0,8,0,.45,8,.45,_n),i.shape("wedge",2,8,0,3.7,5.8,.4,Tn);for(let t=0;t<3;t++)i.box((t-1)*1.45,4.6,2.9,.83,.85,.28,_n)}function Gf(i,t){let e=[Hs,5290945,8692188,16167283][t%4];i.box(0,6,0,7,11.8,4.8,e),i.cyl(0,12.6,0,2,1.5,2,Ge),i.box(.9,13.6,0,4,.8,1.7,_n),i.box(0,6.6,2.5,5.5,3.6,.15,Ge),i.sphere(-.2,6.7,2.75,1.5,2.2,.25,e)}function Vf(i,t,e,n,s){const r=new ln(e,n,s),a=[],o=[],l=Math.abs(t);let c="";if(i==="kitchen")if(c=["cereal","mug","fridge","jar","whisk","mug","cereal","cat"][l%8],c==="cereal")Tf(r,a,l);else if(c==="fridge")Cf(r);else if(c==="jar")Rf(r);else if(c==="whisk")If(r);else if(c==="mug")Af(r,l);else{r.box(0,7,0,10,14,10,as),r.sphere(0,15,0,12,5,10,as);for(let u=0;u<3;u++)r.sphere((u-1)*3.3,13.6,4.6,3.4,3,3.4,Hs)}if(i==="yard")if(c=["dino","tree","swing","sand","flower","hose","tree","flower"][l%8],c==="dino")Df(r);else if(c==="swing")Nf(r);else if(c==="sand")Uf(r);else if(c==="flower")Lf(r);else if(c==="hose"){for(let u=0;u<5;u++)r.shape("ring",0,.8+u*.66,0,12-u*.4,1.4,12-u*.4,4892549);r.tubeBetween(st(4,1,0),st(8,1,4),1.4,4892549),r.tubeBetween(st(8,1,4),st(10,2,2),1.6,as)}else Pf(r);if(i==="attic"&&(c=["rocket","planet","cartons","moon","planet","cartons"][l%6],c==="rocket"?kf(r):c==="planet"?Ff(r,l):c==="moon"?Bf(r):Of(r)),i==="bath")if(c=["duck","tap","boat","bottle","foam","bottle","boat"][l%7],c==="duck")rd(r);else if(c==="tap")zf(r);else if(c==="boat")Hf(r);else if(c==="bottle")Gf(r,l);else for(let u=0;u<12;u++)r.sphere(Se(u+l)*9-4,Se(u+l*13)*2+1,Se(u+56)*6-3,3.7,3,4.2,[Ge,13892340,11725288][u%3]);const h=new ln(st(),Ke,s);if(c==="mug"){for(let u=0;u<3;u++)h.sphere(u*.98,2+u*1.6,0,1.3-u*.12,1.3,1.2,16771020);o.push({p:r.at(-1.4,10.3,0),q:n,parts:h.parts,mode:"steam",phase:l})}if(c==="flower"||c==="tree"){for(let u=0;u<2;u++)h.sphere(u?-.55:.55,0,0,1.12,.2,1.42,u?Hs:Tn);h.sphere(0,0,0,.22,.38,1.16,_n),o.push({p:r.at(3.5,8.4,3),q:n,parts:h.parts,mode:"butterfly",phase:l})}if(c==="rocket"&&(h.sphere(0,0,0,.82,.82,.89,16745804),o.push({p:r.at(0,18.8,0),q:n,parts:h.parts,mode:"blink",phase:l})),c==="foam"||c==="tap"){for(let u=0;u<3;u++)h.sphere(u*1.15,u*1.3,0,1.45+u*.27,1.45+u*.27,1.45+u*.27,11464172),h.sphere(u*1.15-.4,u*1.3+.3,.4,.3,.24,.2,Ge);o.push({p:r.at(0,4,4),q:n,parts:h.parts,mode:"bubble",phase:l})}if(["boat","dino","cat"].includes(c)){const u=r.parts.map(d=>({...d,p:Fn({x:-n.x,y:-n.y,z:-n.z,w:n.w},{x:d.p.x-e.x,y:d.p.y-e.y,z:d.p.z-e.z}),q:Ee({x:-n.x,y:-n.y,z:-n.z,w:n.w},d.q)}));return o.push({parts:u,p:e,q:n,mode:c,phase:l}),{parts:[],labels:a,actors:o}}return{parts:r.parts,labels:a,actors:o}}function Wf(i,t,e,n,s){i.box(t,e+.38,n,1,.75,.64,_n),i.box(t,e+1.38,n,1.35,1.35,.75,s),i.cyl(t,e+2.52,n,1.06,.95,1.06,16760693),i.shape("stud",t,e+3.03,n,.65,.24,.65,s),i.sphere(t-.2,e+2.52,n+.5,.15,.16,.1,_n),i.sphere(t+.2,e+2.52,n+.5,.15,.16,.1,_n),i.box(t+.81,e+1.85,n,.4,1.12,.43,s,Ne(-.46)),i.box(t-.82,e+1.6,n,.41,.93,.41,s,Ne(.31))}function Xf(i,t){const e=new ln,n=i%6,s=t,r=[16767840,15266794,5628635,16038897,16759410,14279796][n],a=2635082,o=1976372,l=[1.04,1.13,1.03,.98,1.06,1.11][n],c=[0,.09,.16,.03,.11,.07][n];e.box(0,.54,0,1.85,.35,3.86,a),e.box(0,.76,-.05,1.72,.33,3.75,s);for(const h of[-1,1]){e.block(h*.94,.78,-.2,.36,.46,2,s,1,4);for(const u of[-1.3,1.22]){e.cyl(h*l,.46,u,.92,.46,.92,o,Ne(Math.PI/2),"wheel"),e.cyl(h*(l+.235),.46,u,.62,.03,.62,5595763,Ne(Math.PI/2),"hub"),e.cyl(h*(l+.259),.46,u,.38,.04,.38,r,Ne(Math.PI/2),"hub"),e.cyl(h*(l+.293),.46,u,.15,.025,.15,a,Ne(Math.PI/2));for(let d=0;d<5;d++){const f=d*2*Math.PI/5;e.box(h*(l+.253),.46+Math.cos(f)*.22,u+Math.sin(f)*.22,.029,.14,.07,11123646,we(-f),2)}e.box(h*.87,.99,u,.48,.22,.9,s)}e.box(h*.84,.65,1.67,.36,.25,.45,r),e.box(h*.76,.83,1.84,.56,.19,.095,16772012),e.box(h*.79,.78,-1.88,.56,.22,.12,15682110),e.box(h*.79,.79,-1.95,.32,.103,.032,16756853),e.box(h*.51,.6,-1.87,.33,.12,.16,10398120),e.cyl(h*.54,.54,-1.99,.19,.24,.19,a,we(Math.PI/2)),e.box(h*.62,1.09,-1.38,.16,.66,.27,a,we(-.16)),e.box(h*.59,1.09,.31,.15,.41,.67,a),e.box(h*.67,.92,.64,.36,.2,.82,s)}e.box(0,.72,1.92,2.07,.16,.32,a),e.box(0,.98,1.29,1.57,.18,.98,s),e.shape("wedge",0,1.09,1.27,1.4,.28,1.12,s,Ue(Math.PI)),e.box(0,1.14,1.35,.24,.12,.91,r),e.box(0,1,-1.13,1.58,.24,.96,s);for(let h=-1;h<=1;h++)for(let u=0;u<2;u++)e.stud(h*.42,1.19,-1.03-u*.36,.27,s);e.box(0,1.45+c,-1.48,n===3?1.23:2.15,.16,.45,n===2?r:s);for(const h of[-1,1])e.box(h*(n===3?.57:.99),1.56+c,-1.47,.11,.34,.49,r);if(e.box(0,1.01,-.15,1.15,.19,1.17,a),e.box(0,1.23,-.49,.75,.47,.25,a),e.box(0,1.29,.53,1.14,.15,.21,7522518,we(-.24)),n===1||n===2){for(const h of[-1,1])e.tubeBetween(st(h*.55,1,-.67),st(h*.54,1.81,-.44),.12,a),e.tubeBetween(st(h*.54,1.81,-.44),st(h*.52,1.05,.5),.12,a);e.box(0,1.83,-.4,1.3,.12,.4,r)}if(n===3)for(const h of[-1,1])for(let u=0;u<3;u++)e.cyl(h*.66,1.28,1.43-u*.27,.16,.61,.16,13158073,Ne(h*.16));if(n===4)for(const h of[-1,1])e.shape("wedge",h*.73,1.25,-.99,.19,.65,.9,r);n===5&&(e.shape("ball",0,1.16,.45,1.21,.53,.64,7980497),e.box(0,1.5,-.83,.38,.59,.65,r)),e.box(0,1.26,-.16,.59,.56,.45,15842642,Ke,0,"driver"),e.cyl(0,1.79,-.15,.56,.48,.56,16759672,Ke,"head"),e.shape("ball",0,2,-.17,.66,.35,.67,r,Ke,0,"head"),e.box(0,1.97,.08,.48,.085,.29,r,Ke,0,"head"),e.box(0,1.87,.105,.44,.112,.06,a,Ke,0,"head");for(const h of[-1,1])e.sphere(h*.105,1.865,.146,.075,.057,.028,12909567,"head"),e.box(h*.36,1.37,.045,.17,.44,.21,s,we(.52),0,h>0?"armR":"armL"),e.sphere(h*.36,1.32,.236,.17,.18,.17,16759672,h>0?"armR":"armL");return e.box(0,1.69,.134,.13,.039,.027,a,Ke,0,"head"),e.box(-.13,2.04,-.34,.2,.13,.41,7029295,we(-.24),0,"hair"),e.parts}function jf(i){const t=i.meta.world,e=zs[t],n=i.width/2,s=[],r=[],a=[];let o=1/0,l=1/0,c=-1/0,h=-1/0,u=1/0;for(const G of i.samples){const S=G.pos;o=Math.min(o,S.x),c=Math.max(c,S.x),l=Math.min(l,S.z),h=Math.max(h,S.z),u=Math.min(u,S.y)}const d=u-4.4,f={minX:o,maxX:c,minZ:l,maxZ:h},g=new Map;function v(G){const S=Math.floor(G.x/60),N=Math.floor(G.z/60),w=Math.floor(G.y/60),B=S+":"+w+":"+N;let A=g.get(B);return A||(A={center:st(S*60+30,w*60+30,N*60+30),radius:58,parts:[],tris:[]},g.set(B,A),s.push(A)),A}function p(G){for(const S of G){const N=v(S.p);N.parts.push(S),N.radius=Math.max(N.radius,Math.hypot(N.center.x-S.p.x,N.center.y-S.p.y,N.center.z-S.p.z)+Math.max(S.size.x,S.size.y,S.size.z)*.72)}}function m(G,S,N,w,B,A){G.tris.push({a:S,b:N,c:w,color:A},{a:S,b:w,c:B,color:A})}function x(G,S,N,w,B,A,z){m(v(G.pos),ri(G,N,B),ri(S,N,B),ri(S,w,A),ri(G,w,A),z)}const T=De(i,0),b=G=>({...T,pos:ri(T,0,0,G)});for(let G=-12;G<0;G+=2){const S=b(G),N=b(G+2);x(S,N,-n,n,0,0,e.road);for(const w of[-1,1])x(S,N,w*(n-.72),w*n,.14,.14,G%4?e.edge:16772559)}let I=0;for(const G of i.blocks){const{code:S,start:N,end:w}=G,B=Math.max(1,Math.ceil((w-N)/(G.code==="LOOP"?1.1:2.6)));for(let L=0;L<B;L++){const R=De(i,N+(w-N)*L/B),D=De(i,N+(w-N)*(L+1)/B);if(!De(i,(R.s+D.s)/2).ground)continue;const nt=S==="SOAP"?7186865:S==="JAM"?10242389:S==="BOOST"?3042153:S==="SPRING"?4814708:S==="CORK"||S==="LOOP"||S==="WALL"?fi(e.road,6317460,.28):e.road;x(R,D,-n,n,0,0,Dn(nt,G.index%2?.97:1)),x(R,D,-n-1,-n,-.58,-.02,Dn(e.base,.82)),x(R,D,n,n+1,-.02,-.58,e.base);for(const ft of[-1,1]){const Tt=n*ft;let K=Math.floor((R.s+D.s)/8)%2===0?e.edge:16772559;(S==="LOOP"||S==="CORK")&&(K=Math.floor((R.s+D.s)/7)%2?e.edge:e.secondary),x(R,D,Tt-ft*.73,Tt+ft*.03,.15,.15,K),x(R,D,Tt-ft*.73,Tt-ft*.73,0,.15,Dn(K,.73)),x(R,D,ft*(n-1.18),ft*(n-1.045),.016,.016,15329486)}if(S==="ST"||S==="FN"){const ft=S==="ST"?N+.6:w-3.6;if(R.s>=ft-2&&R.s<ft+2){const Tt=De(i,Math.max(0,ft)),K=De(i,Math.min(i.length,ft+1)),lt=De(i,Math.min(i.length,ft+2));for(let rt=0;rt<14;rt++){let xt=-n+rt/14*i.width,gt=xt+i.width/14;x(Tt,K,xt,gt,.031,.031,rt%2?16314575:2371908),x(K,lt,xt,gt,.031,.031,rt%2?2371908:16314575)}}}else I%4===0&&["S","L","R","BL","BR","RU","RD"].includes(S)&&x(R,D,-.095,.095,.013,.013,Dn(e.lines,.92));I++}const A=De(i,(N+w)/2),z=gn(A.forward,A.up),F=new ln(A.pos,z),Q=G.index%2?1:-1;for(let L=N+1;L<w;L+=3.15){const R=De(i,L);if(R.ground)for(const D of[-1,1]){const U=D*(n-.33),nt=Math.floor(L/4)%2?16771254:e.edge;v(R.pos).parts.push(xn("stud",ri(R,U,.24),st(.55,.19,.55),nt,gn(R.forward,R.up),1))}}if(A.ground){const L=De(i,N+.16);x(L,De(i,Math.min(w,N+.22)),-n+.8,n-.8,.016,.016,Dn(e.road,.83))}if(A.pos.y-d>2&&A.ground&&!A.magnet&&G.index%2===0)for(const L of[-1,1]){const R=ri(A,L*(n-1.3),-.85),D=R.y-d;D>1&&F.parts.push(xn("brick",st(R.x,d+D/2,R.z),st(1.6,D,1.8),e.base))}if(["ST","CK","FN"].includes(S)){const L=S==="FN"?De(i,w):S==="ST"?De(i,N):A,R=new ln(L.pos,gn(L.forward,L.up)),D=S==="CK"?4637606:e.accent,U=7.6;for(const nt of[-1,1]){R.block(nt*(n+.08),.71,0,1.9,1.42,2.5,D,2,3);for(let ft=0;ft<4;ft++)R.box(nt*(n+.06),2.34+ft*1.35,0,1.03,1.31,1.5,ft%2?D:e.secondary);R.cyl(nt*(n+.06),U+.9,0,.14,3.5,.14,3621968),R.box(nt*(n+.06)+.8,U+2,0,1.62,.89,.08,e.secondary)}R.box(0,U,0,i.width+2.8,1.65,2.25,D),R.box(0,U,-1.21,i.width+1.8,1.05,.19,2307401);for(let nt=-4;nt<=4;nt++)R.stud(nt*1.75,U+1,0,.9,D);if(r.push({p:R.at(0,U,-1.319),q:Ee(R.q,Ue(Math.PI)),w:11.2,h:1.12,text:S==="ST"?"START":S==="FN"?"FINISH":"CHECKPOINT",paper:2307401,ink:S==="CK"?10813390:16772531}),p(R.parts),S==="FN"||S==="ST")for(const nt of[-1,1]){R.parts=[];for(let ft=0;ft<6;ft++){const Tt=(ft-2.5)*2.2;R.box(nt*(n+4.3),.33,Tt,4.2,.66,2.25,e.secondary),Wf(R,nt*(n+4.3+ft%2*.6),.7,Tt,[e.accent,e.secondary,4557521,6928542][(ft+(nt>0?0:1))%4])}p(R.parts)}}if(S==="BOOST")for(let L=0;L<3;L++)for(const R of[-1,1]){const D=F.at(R*2.15,.047,-5+L*4);F.parts.push(xn("tile",D,st(4.8,.052,.9),L===1?8716256:16770197,Ee(z,Ue(R*.46))))}if(S==="BR"||S==="BL"||S==="L"||S==="R"){const L=S.endsWith("L")?1:-1;for(let R=0;R<3;R++){const D=De(i,N+(w-N)*(.2+R*.3)),U=new ln(ri(D,L*(n+1.5),0),gn(D.forward,D.up));U.cyl(0,1.6,0,.27,3.2,.27,5595745),U.box(0,3.43,0,3.45,1.88,.33,e.secondary);for(const nt of[-1,1])U.box(L*.18,3.43+nt*.26,-.18,1.14,.26,.08,1979716,Ne(-L*nt*.52));p(U.parts)}}if(S==="J1"||S==="J2"||S==="J3")for(let L=0;L<4;L++){const R=De(i,N+(w-N)*(.32+.12*L)),D=2.9+Math.sin((L+1)*Math.PI/5)*3.9;F.parts.push(xn("stud",ri(R,0,D),st(1.2,.5,1.2),e.secondary,we(Math.PI/2),0))}if(S==="CAN"){const L=De(i,N+13),R=new ln(L.pos,gn(L.forward,L.up));for(const U of[-1,1])R.box(U*4.1,1.6,0,1.8,3.1,6.2,e.accent),R.cyl(U*4.08,2,-1,3.8,.7,3.8,2439754,Ne(Math.PI/2));R.shape("ring",0,2,1.8,9.4,1.9,9.4,e.secondary,we(1.24)),R.shape("ring",0,2.9,5,9.4,1.6,9.4,e.accent,we(1.24));for(const U of[-1,1])R.cyl(U*5.5,3.5,2.5,.35,6.8,.35,4805737);p(R.parts);const D=new ln(De(i,w-14).pos,z);for(const U of[-1,1])D.cyl(U*(n+.4),3,0,.3,6,.3,e.accent);for(let U=0;U<8;U++)D.box(-n+U*2.22,-.25,0,.13,.1,7,13956075);for(let U=0;U<5;U++)D.box(0,-.18,U*1.65-3,i.width,.1,.12,13956075);p(D.parts)}if(["LOG","HAMMER","CHOMP","DUCK","BRK","SPRING","TOAST","FAN"].includes(S)){const L=new ln;let R=S;if(S==="LOG"){L.cyl(0,.82,0,2,9.5,2,11632208,Ne(Math.PI/2));for(let D=0;D<3;D++)L.cyl((D-1)*3,.82,0,2.16,.32,2.16,8674627,Ne(Math.PI/2))}if(S==="HAMMER"&&(F.cyl(n+1,4.3,0,1,8.6,1,e.accent),F.box(n-1.3,8.38,0,5.4,.8,.8,e.secondary),L.box(0,4.9,0,.65,6.3,.72,10975060),L.block(0,1.22,0,4.2,2.1,2.1,e.accent,3,2)),S==="CHOMP"){L.block(0,2.2,0,4.5,2.5,4,6006629,3,2),L.box(0,2.4,-2.3,4.6,.59,2.7,11852917);for(let D=0;D<5;D++)L.shape("cone",(D-2)*.72,1.97,-3.35,.5,.7,.52,16773579,we(Math.PI));for(const D of[-1,1])L.sphere(D*1.6,3.55,-.8,.9,.85,.85,qf),L.sphere(D*1.6,3.56,-1.17,.48,.45,.28,1847368)}if(S==="DUCK"){const D=new ln(st(),Ue(Math.PI/2),.59);rd(D),L.parts=D.parts}if(S==="BRK")for(let D=0;D<4;D++)for(let U=0;U<6;U++){const nt=(U-2.5)*2.24+(D%2?.4:0);L.block(nt,.5+D*.98,0,2.19,.94,1.4,[15362887,15510849,15096645][(D+U)%3],2,1)}if(S==="SPRING"){for(let D=0;D<4;D++)L.shape("ring",0,.17+D*.25,0,6.7,.29,6.7,5491120);L.box(0,1.07,0,7.4,.34,6.6,e.secondary)}if(S==="TOAST"&&(F.box(0,.38,0,9,.79,4.6,9159345),F.box(0,.81,0,7.6,.15,2.45,4799037),L.shape("wedge",0,1.25,0,7.2,2.4,4,14391375),L.box(0,1.74,-.84,6.3,.1,2.6,15847044,we(.45))),S==="FAN"){const D=new ln;F.cyl(Q*(n+2.7),2.2,0,.66,4.4,.66,3559270);for(let U=0;U<5;U++){const nt=U*2*Math.PI/5;D.box(0,Math.cos(nt)*1.7,Math.sin(nt)*1.7,.36,3.15,.95,e.secondary,we(nt))}D.cyl(0,0,0,1.1,.7,1.1,e.accent,Ne(Math.PI/2)),D.shape("ring",0,0,0,7.4,.38,7.4,4617097,Ne(Math.PI/2)),a.push({parts:D.parts,p:F.at(Q*(n+2.7),4.35,0),q:z,mode:"FAN",phase:G.index,block:G.index}),R=""}R&&a.push({parts:L.parts,p:A.pos,q:z,mode:R,phase:G.index,block:G.index})}if(S==="JAM"||S==="SOAP")for(let L=0;L<14;L++){const R=(Se(L+G.index)-.5)*i.width*.88,D=(Se(L*4+G.index)-.5)*13;F.shape(S==="SOAP"?"ball":"stud",R,.052,D,S==="SOAP"?.65:2.6,S==="SOAP"?.24:.09,S==="SOAP"?.65:1.52,S==="SOAP"?13104872:14109017,Ke,1)}p(F.parts)}const C=i.samples.filter((G,S)=>S%7===0);let k=0;for(let G=0;G<i.length;G+=25.5){const S=De(i,Math.min(i.length-.2,G)),N=Oe(st(S.forward.x,0,S.forward.z));if(Math.abs(S.up.y)<.85||S.magnet)continue;const w=Oe(mi(st(0,1),N));for(const B of[-1,1]){const A=k++,z=.75+Se(A+8)*.7;let F;for(const D of[25+Se(A+99)*8,40,56]){const U=Wt(S.pos,ie(w,B*D));if(C.every(nt=>(nt.pos.x-U.x)**2+(nt.pos.z-U.z)**2>(n+10*z)**2)){F=st(U.x,d,U.z);break}}if(!F)continue;const Q=Oe(ze(st(S.pos.x,d,S.pos.z),F)),L=Ee(gn(Q,st(0,1)),Ue((Se(A+11)-.5)*.5)),R=Vf(t,A,F,L,z);p(R.parts),r.push(...R.labels),a.push(...R.actors)}}const _=l-64,y=h+100;for(let G=o-100,S=0;G<=c+100;G+=29,S++)for(const[N,w]of[[_,1],[y,-1]]){const B=st(G,d,N),A=new ln(B,w<0?Ue(Math.PI):Ke);if(t==="kitchen")A.box(0,12,0,28.9,24,17,fi(12419681,15775101,Se(S))),A.box(0,24.7,0,29,1.25,18,14996148),A.box(0,14,8.8,25.5,12,.53,13210996),A.box(0,17,9.15,6.4,.55,.53,15066058),A.box(0,3.8,8.8,25.5,6.2,.53,13210996);else if(t==="yard"){for(let z=0;z<4;z++)A.box(-10+z*6.7,7.1,0,5.8,14,1.7,fi(11967095,12959111,Se(S)));A.box(0,4.2,0,30,2.3,2.8,10590059),A.shape("ball",0,16,-12,32,32,29,6205048)}else if(t==="attic")A.box(0,13,-4,29,26,3.8,fi(8805977,10847341,Se(S))),A.box(-11,13,-1.9,2,30,2,6769748),A.box(1,28,-3,32,2.7,3.5,7689051,Ne(.22));else{for(let z=0;z<4;z++)for(let F=0;F<3;F++)A.box(-9.7+F*9.7,4.2+z*8.6,0,9.55,8.4,1.9,fi(11984860,15463134,Se(F+z+S)));A.box(0,18.4,1.13,29,2.1,.72,9619658)}p(A.parts)}return{chunks:s,labels:r,actors:a,floor:d,extent:f}}const qf=16773071;const tc="183",Yf=0,Cc=1,Zf=2,ba=1,ad=2,pr=3,Fi=0,hn=1,Nn=2,gi=0,Fs=1,Ic=2,Pc=3,Lc=4,Kf=5,Ki=100,Jf=101,$f=102,Qf=103,tp=104,ep=200,np=201,ip=202,sp=203,jo=204,qo=205,rp=206,ap=207,op=208,lp=209,cp=210,hp=211,dp=212,up=213,fp=214,Yo=0,Zo=1,Ko=2,Gs=3,Jo=4,$o=5,Qo=6,tl=7,od=0,pp=1,mp=2,Kn=0,ld=1,cd=2,hd=3,ec=4,dd=5,ud=6,fd=7,pd=300,ls=301,Vs=302,Za=303,Ka=304,Ba=306,Ua=1e3,pi=1001,el=1002,Je=1003,gp=1004,Br=1005,sn=1006,Ja=1007,es=1008,vn=1009,md=1010,gd=1011,br=1012,nc=1013,Qn=1014,On=1015,_i=1016,ic=1017,sc=1018,Sr=1020,xd=35902,vd=35899,_d=1021,Md=1022,Bn=1023,Mi=1026,ns=1027,rc=1028,ac=1029,Ws=1030,oc=1031,lc=1033,Sa=33776,wa=33777,Ea=33778,Ta=33779,nl=35840,il=35841,sl=35842,rl=35843,al=36196,ol=37492,ll=37496,cl=37488,hl=37489,dl=37490,ul=37491,fl=37808,pl=37809,ml=37810,gl=37811,xl=37812,vl=37813,_l=37814,Ml=37815,yl=37816,bl=37817,Sl=37818,wl=37819,El=37820,Tl=37821,Al=36492,Rl=36494,Cl=36495,Il=36283,Pl=36284,Ll=36285,Dl=36286,xp=3200,yd=0,vp=1,Di="",en="srgb",Xs="srgb-linear",ka="linear",be="srgb",ms=7680,Dc=519,_p=512,Mp=513,yp=514,cc=515,bp=516,Sp=517,hc=518,wp=519,Nc=35044,Ep=35048,Uc="300 es",Zn=2e3,wr=2001;function Tp(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Fa(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Ap(){const i=Fa("canvas");return i.style.display="block",i}const kc={};function Fc(...i){const t="THREE."+i.shift();console.log(t,...i)}function bd(i){const t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function qt(...i){i=bd(i);const t="THREE."+i.shift();{const e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function me(...i){i=bd(i);const t="THREE."+i.shift();{const e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Oa(...i){const t=i.join(" ");t in kc||(kc[t]=!0,qt(...i))}function Rp(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}const Cp={[Yo]:Zo,[Ko]:Qo,[Jo]:tl,[Gs]:$o,[Zo]:Yo,[Qo]:Ko,[tl]:Jo,[$o]:Gs};class Zs{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const s=n[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}}const Qe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],$a=Math.PI/180,Nl=180/Math.PI;function Ar(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Qe[i&255]+Qe[i>>8&255]+Qe[i>>16&255]+Qe[i>>24&255]+"-"+Qe[t&255]+Qe[t>>8&255]+"-"+Qe[t>>16&15|64]+Qe[t>>24&255]+"-"+Qe[e&63|128]+Qe[e>>8&255]+"-"+Qe[e>>16&255]+Qe[e>>24&255]+Qe[n&255]+Qe[n>>8&255]+Qe[n>>16&255]+Qe[n>>24&255]).toLowerCase()}function oe(i,t,e){return Math.max(t,Math.min(e,i))}function Ip(i,t){return(i%t+t)%t}function Qa(i,t,e){return(1-e)*i+e*t}function er(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function fn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}class Jt{constructor(t=0,e=0){Jt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(oe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ks{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],f=r[a+1],g=r[a+2],v=r[a+3];if(u!==v||l!==d||c!==f||h!==g){let p=l*d+c*f+h*g+u*v;p<0&&(d=-d,f=-f,g=-g,v=-v,p=-p);let m=1-o;if(p<.9995){const x=Math.acos(p),T=Math.sin(x);m=Math.sin(m*x)/T,o=Math.sin(o*x)/T,l=l*m+d*o,c=c*m+f*o,h=h*m+g*o,u=u*m+v*o}else{l=l*m+d*o,c=c*m+f*o,h=h*m+g*o,u=u*m+v*o;const x=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=x,c*=x,h*=x,u*=x}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],d=r[a+1],f=r[a+2],g=r[a+3];return t[e]=o*g+h*u+l*f-c*d,t[e+1]=l*g+h*d+c*u-o*f,t[e+2]=c*g+h*f+o*d-l*u,t[e+3]=h*g-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),d=l(n/2),f=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:qt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>u){const f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>u){const f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(oe(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class q{constructor(t=0,e=0,n=0){q.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Oc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Oc.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this.z=oe(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this.z=oe(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return to.copy(this).projectOnVector(t),this.sub(to)}reflect(t){return this.sub(to.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(oe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const to=new q,Oc=new Ks;class te{constructor(t,e,n,s,r,a,o,l,c){te.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],v=s[0],p=s[3],m=s[6],x=s[1],T=s[4],b=s[7],I=s[2],C=s[5],k=s[8];return r[0]=a*v+o*x+l*I,r[3]=a*p+o*T+l*C,r[6]=a*m+o*b+l*k,r[1]=c*v+h*x+u*I,r[4]=c*p+h*T+u*C,r[7]=c*m+h*b+u*k,r[2]=d*v+f*x+g*I,r[5]=d*p+f*T+g*C,r[8]=d*m+f*b+g*k,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,g=e*u+n*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return t[0]=u*v,t[1]=(s*c-h*n)*v,t[2]=(o*n-s*a)*v,t[3]=d*v,t[4]=(h*e-s*l)*v,t[5]=(s*r-o*e)*v,t[6]=f*v,t[7]=(n*l-c*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(eo.makeScale(t,e)),this}rotate(t){return this.premultiply(eo.makeRotation(-t)),this}translate(t,e){return this.premultiply(eo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const eo=new te,Bc=new te().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),zc=new te().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Pp(){const i={enabled:!0,workingColorSpace:Xs,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===be&&(s.r=xi(s.r),s.g=xi(s.g),s.b=xi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===be&&(s.r=Os(s.r),s.g=Os(s.g),s.b=Os(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Di?ka:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Oa("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Oa("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Xs]:{primaries:t,whitePoint:n,transfer:ka,toXYZ:Bc,fromXYZ:zc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:en},outputColorSpaceConfig:{drawingBufferColorSpace:en}},[en]:{primaries:t,whitePoint:n,transfer:be,toXYZ:Bc,fromXYZ:zc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:en}}}),i}const ue=Pp();function xi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Os(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let gs;class Lp{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{gs===void 0&&(gs=Fa("canvas")),gs.width=t.width,gs.height=t.height;const s=gs.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=gs}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Fa("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=xi(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(xi(e[n]/255)*255):e[n]=xi(e[n]);return{data:e,width:t.width,height:t.height}}else return qt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Dp=0;class dc{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Dp++}),this.uuid=Ar(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(no(s[a].image)):r.push(no(s[a]))}else r=no(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function no(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Lp.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(qt("Texture: Unable to serialize Texture."),{})}let Np=0;const io=new q;class rn extends Zs{constructor(t=rn.DEFAULT_IMAGE,e=rn.DEFAULT_MAPPING,n=pi,s=pi,r=sn,a=es,o=Bn,l=vn,c=rn.DEFAULT_ANISOTROPY,h=Di){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Np++}),this.uuid=Ar(),this.name="",this.source=new dc(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Jt(0,0),this.repeat=new Jt(1,1),this.center=new Jt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new te,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(io).x}get height(){return this.source.getSize(io).y}get depth(){return this.source.getSize(io).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){qt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){qt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==pd)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ua:t.x=t.x-Math.floor(t.x);break;case pi:t.x=t.x<0?0:1;break;case el:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ua:t.y=t.y-Math.floor(t.y);break;case pi:t.y=t.y<0?0:1;break;case el:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}rn.DEFAULT_IMAGE=null;rn.DEFAULT_MAPPING=pd;rn.DEFAULT_ANISOTROPY=1;class Fe{constructor(t=0,e=0,n=0,s=1){Fe.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],v=l[2],p=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-v)<.01&&Math.abs(g-p)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+v)<.1&&Math.abs(g+p)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const T=(c+1)/2,b=(f+1)/2,I=(m+1)/2,C=(h+d)/4,k=(u+v)/4,_=(g+p)/4;return T>b&&T>I?T<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(T),s=C/n,r=k/n):b>I?b<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),n=C/s,r=_/s):I<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(I),n=k/r,s=_/r),this.set(n,s,r,e),this}let x=Math.sqrt((p-g)*(p-g)+(u-v)*(u-v)+(d-h)*(d-h));return Math.abs(x)<.001&&(x=1),this.x=(p-g)/x,this.y=(u-v)/x,this.z=(d-h)/x,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this.z=oe(this.z,t.z,e.z),this.w=oe(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this.z=oe(this.z,t,e),this.w=oe(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Up extends Zs{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:sn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Fe(0,0,t,e),this.scissorTest=!1,this.viewport=new Fe(0,0,t,e),this.textures=[];const s={width:t,height:e,depth:n.depth},r=new rn(s),a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){const e={minFilter:sn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new dc(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Jn extends Up{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Sd extends rn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Je,this.minFilter=Je,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class kp extends rn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Je,this.minFilter=Je,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ce{constructor(t,e,n,s,r,a,o,l,c,h,u,d,f,g,v,p){Ce.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,u,d,f,g,v,p)}set(t,e,n,s,r,a,o,l,c,h,u,d,f,g,v,p){const m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=f,m[7]=g,m[11]=v,m[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ce().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinant()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinant()===0)return this.identity();const e=this.elements,n=t.elements,s=1/xs.setFromMatrixColumn(t,0).length(),r=1/xs.setFromMatrixColumn(t,1).length(),a=1/xs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const d=a*h,f=a*u,g=o*h,v=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+g*c,e[5]=d-v*c,e[9]=-o*l,e[2]=v-d*c,e[6]=g+f*c,e[10]=a*l}else if(t.order==="YXZ"){const d=l*h,f=l*u,g=c*h,v=c*u;e[0]=d+v*o,e[4]=g*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-g,e[6]=v+d*o,e[10]=a*l}else if(t.order==="ZXY"){const d=l*h,f=l*u,g=c*h,v=c*u;e[0]=d-v*o,e[4]=-a*u,e[8]=g+f*o,e[1]=f+g*o,e[5]=a*h,e[9]=v-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const d=a*h,f=a*u,g=o*h,v=o*u;e[0]=l*h,e[4]=g*c-f,e[8]=d*c+v,e[1]=l*u,e[5]=v*c+d,e[9]=f*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const d=a*l,f=a*c,g=o*l,v=o*c;e[0]=l*h,e[4]=v-d*u,e[8]=g*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+g,e[10]=d-v*u}else if(t.order==="XZY"){const d=a*l,f=a*c,g=o*l,v=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+v,e[5]=a*h,e[9]=f*u-g,e[2]=g*u-f,e[6]=o*h,e[10]=v*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Fp,t,Op)}lookAt(t,e,n){const s=this.elements;return pn.subVectors(t,e),pn.lengthSq()===0&&(pn.z=1),pn.normalize(),wi.crossVectors(n,pn),wi.lengthSq()===0&&(Math.abs(n.z)===1?pn.x+=1e-4:pn.z+=1e-4,pn.normalize(),wi.crossVectors(n,pn)),wi.normalize(),zr.crossVectors(pn,wi),s[0]=wi.x,s[4]=zr.x,s[8]=pn.x,s[1]=wi.y,s[5]=zr.y,s[9]=pn.y,s[2]=wi.z,s[6]=zr.z,s[10]=pn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],v=n[6],p=n[10],m=n[14],x=n[3],T=n[7],b=n[11],I=n[15],C=s[0],k=s[4],_=s[8],y=s[12],G=s[1],S=s[5],N=s[9],w=s[13],B=s[2],A=s[6],z=s[10],F=s[14],Q=s[3],L=s[7],R=s[11],D=s[15];return r[0]=a*C+o*G+l*B+c*Q,r[4]=a*k+o*S+l*A+c*L,r[8]=a*_+o*N+l*z+c*R,r[12]=a*y+o*w+l*F+c*D,r[1]=h*C+u*G+d*B+f*Q,r[5]=h*k+u*S+d*A+f*L,r[9]=h*_+u*N+d*z+f*R,r[13]=h*y+u*w+d*F+f*D,r[2]=g*C+v*G+p*B+m*Q,r[6]=g*k+v*S+p*A+m*L,r[10]=g*_+v*N+p*z+m*R,r[14]=g*y+v*w+p*F+m*D,r[3]=x*C+T*G+b*B+I*Q,r[7]=x*k+T*S+b*A+I*L,r[11]=x*_+T*N+b*z+I*R,r[15]=x*y+T*w+b*F+I*D,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],g=t[3],v=t[7],p=t[11],m=t[15],x=l*f-c*d,T=o*f-c*u,b=o*d-l*u,I=a*f-c*h,C=a*d-l*h,k=a*u-o*h;return e*(v*x-p*T+m*b)-n*(g*x-p*I+m*C)+s*(g*T-v*I+m*k)-r*(g*b-v*C+p*k)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],g=t[12],v=t[13],p=t[14],m=t[15],x=e*o-n*a,T=e*l-s*a,b=e*c-r*a,I=n*l-s*o,C=n*c-r*o,k=s*c-r*l,_=h*v-u*g,y=h*p-d*g,G=h*m-f*g,S=u*p-d*v,N=u*m-f*v,w=d*m-f*p,B=x*w-T*N+b*S+I*G-C*y+k*_;if(B===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/B;return t[0]=(o*w-l*N+c*S)*A,t[1]=(s*N-n*w-r*S)*A,t[2]=(v*k-p*C+m*I)*A,t[3]=(d*C-u*k-f*I)*A,t[4]=(l*G-a*w-c*y)*A,t[5]=(e*w-s*G+r*y)*A,t[6]=(p*b-g*k-m*T)*A,t[7]=(h*k-d*b+f*T)*A,t[8]=(a*N-o*G+c*_)*A,t[9]=(n*G-e*N-r*_)*A,t[10]=(g*C-v*b+m*x)*A,t[11]=(u*b-h*C-f*x)*A,t[12]=(o*y-a*S-l*_)*A,t[13]=(e*S-n*y+s*_)*A,t[14]=(v*T-g*I-p*x)*A,t[15]=(h*I-u*T+d*x)*A,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,g=r*u,v=a*h,p=a*u,m=o*u,x=l*c,T=l*h,b=l*u,I=n.x,C=n.y,k=n.z;return s[0]=(1-(v+m))*I,s[1]=(f+b)*I,s[2]=(g-T)*I,s[3]=0,s[4]=(f-b)*C,s[5]=(1-(d+m))*C,s[6]=(p+x)*C,s[7]=0,s[8]=(g+T)*k,s[9]=(p-x)*k,s[10]=(1-(d+v))*k,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];const r=this.determinant();if(r===0)return n.set(1,1,1),e.identity(),this;let a=xs.set(s[0],s[1],s[2]).length();const o=xs.set(s[4],s[5],s[6]).length(),l=xs.set(s[8],s[9],s[10]).length();r<0&&(a=-a),An.copy(this);const c=1/a,h=1/o,u=1/l;return An.elements[0]*=c,An.elements[1]*=c,An.elements[2]*=c,An.elements[4]*=h,An.elements[5]*=h,An.elements[6]*=h,An.elements[8]*=u,An.elements[9]*=u,An.elements[10]*=u,e.setFromRotationMatrix(An),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,s,r,a,o=Zn,l=!1){const c=this.elements,h=2*r/(e-t),u=2*r/(n-s),d=(e+t)/(e-t),f=(n+s)/(n-s);let g,v;if(l)g=r/(a-r),v=a*r/(a-r);else if(o===Zn)g=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===wr)g=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Zn,l=!1){const c=this.elements,h=2/(e-t),u=2/(n-s),d=-(e+t)/(e-t),f=-(n+s)/(n-s);let g,v;if(l)g=1/(a-r),v=a/(a-r);else if(o===Zn)g=-2/(a-r),v=-(a+r)/(a-r);else if(o===wr)g=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const xs=new q,An=new Ce,Fp=new q(0,0,0),Op=new q(1,1,1),wi=new q,zr=new q,pn=new q,Hc=new Ce,Gc=new Ks;class ti{constructor(t=0,e=0,n=0,s=ti.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(oe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-oe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(oe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-oe(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(oe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-oe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:qt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Hc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Hc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Gc.setFromEuler(this),this.setFromQuaternion(Gc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ti.DEFAULT_ORDER="XYZ";class wd{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Bp=0;const Vc=new q,vs=new Ks,ai=new Ce,Hr=new q,nr=new q,zp=new q,Hp=new Ks,Wc=new q(1,0,0),Xc=new q(0,1,0),jc=new q(0,0,1),qc={type:"added"},Gp={type:"removed"},_s={type:"childadded",child:null},so={type:"childremoved",child:null};class qe extends Zs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Bp++}),this.uuid=Ar(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=qe.DEFAULT_UP.clone();const t=new q,e=new ti,n=new Ks,s=new q(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ce},normalMatrix:{value:new te}}),this.matrix=new Ce,this.matrixWorld=new Ce,this.matrixAutoUpdate=qe.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=qe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new wd,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return vs.setFromAxisAngle(t,e),this.quaternion.multiply(vs),this}rotateOnWorldAxis(t,e){return vs.setFromAxisAngle(t,e),this.quaternion.premultiply(vs),this}rotateX(t){return this.rotateOnAxis(Wc,t)}rotateY(t){return this.rotateOnAxis(Xc,t)}rotateZ(t){return this.rotateOnAxis(jc,t)}translateOnAxis(t,e){return Vc.copy(t).applyQuaternion(this.quaternion),this.position.add(Vc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Wc,t)}translateY(t){return this.translateOnAxis(Xc,t)}translateZ(t){return this.translateOnAxis(jc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ai.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Hr.copy(t):Hr.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),nr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ai.lookAt(nr,Hr,this.up):ai.lookAt(Hr,nr,this.up),this.quaternion.setFromRotationMatrix(ai),s&&(ai.extractRotation(s.matrixWorld),vs.setFromRotationMatrix(ai),this.quaternion.premultiply(vs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(me("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(qc),_s.child=t,this.dispatchEvent(_s),_s.child=null):me("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Gp),so.child=t,this.dispatchEvent(so),so.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ai.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ai.multiply(t.parent.matrixWorld)),t.applyMatrix4(ai),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(qc),_s.child=t,this.dispatchEvent(_s),_s.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(nr,t,zp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(nr,Hp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),this.static!==!1&&(s.static=this.static),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),t.pivot!==null&&(this.pivot=t.pivot.clone()),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}qe.DEFAULT_UP=new q(0,1,0);qe.DEFAULT_MATRIX_AUTO_UPDATE=!0;qe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class Ns extends qe{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Vp={type:"move"};class ro{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ns,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ns,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new q,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new q),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ns,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new q,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new q),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const v of t.hand.values()){const p=e.getJointPose(v,n),m=this._getHandJoint(c,v);p!==null&&(m.matrix.fromArray(p.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=p.radius),m.visible=p!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Vp)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new Ns;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const Ed={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ei={h:0,s:0,l:0},Gr={h:0,s:0,l:0};function ao(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class se{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=en){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ue.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=ue.workingColorSpace){return this.r=t,this.g=e,this.b=n,ue.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=ue.workingColorSpace){if(t=Ip(t,1),e=oe(e,0,1),n=oe(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=ao(a,r,t+1/3),this.g=ao(a,r,t),this.b=ao(a,r,t-1/3)}return ue.colorSpaceToWorking(this,s),this}setStyle(t,e=en){function n(r){r!==void 0&&parseFloat(r)<1&&qt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:qt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);qt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=en){const n=Ed[t.toLowerCase()];return n!==void 0?this.setHex(n,e):qt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=xi(t.r),this.g=xi(t.g),this.b=xi(t.b),this}copyLinearToSRGB(t){return this.r=Os(t.r),this.g=Os(t.g),this.b=Os(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=en){return ue.workingToColorSpace(tn.copy(this),t),Math.round(oe(tn.r*255,0,255))*65536+Math.round(oe(tn.g*255,0,255))*256+Math.round(oe(tn.b*255,0,255))}getHexString(t=en){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ue.workingColorSpace){ue.workingToColorSpace(tn.copy(this),e);const n=tn.r,s=tn.g,r=tn.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ue.workingColorSpace){return ue.workingToColorSpace(tn.copy(this),e),t.r=tn.r,t.g=tn.g,t.b=tn.b,t}getStyle(t=en){ue.workingToColorSpace(tn.copy(this),t);const e=tn.r,n=tn.g,s=tn.b;return t!==en?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Ei),this.setHSL(Ei.h+t,Ei.s+e,Ei.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Ei),t.getHSL(Gr);const n=Qa(Ei.h,Gr.h,e),s=Qa(Ei.s,Gr.s,e),r=Qa(Ei.l,Gr.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const tn=new se;se.NAMES=Ed;class uc{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new se(t),this.density=e}clone(){return new uc(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class oo extends qe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ti,this.environmentIntensity=1,this.environmentRotation=new ti,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}const Rn=new q,oi=new q,lo=new q,li=new q,Ms=new q,ys=new q,Yc=new q,co=new q,ho=new q,uo=new q,fo=new Fe,po=new Fe,mo=new Fe;class Un{constructor(t=new q,e=new q,n=new q){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Rn.subVectors(t,e),s.cross(Rn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Rn.subVectors(s,e),oi.subVectors(n,e),lo.subVectors(t,e);const a=Rn.dot(Rn),o=Rn.dot(oi),l=Rn.dot(lo),c=oi.dot(oi),h=oi.dot(lo),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(c*l-o*h)*d,g=(a*h-o*l)*d;return r.set(1-f-g,g,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,li)===null?!1:li.x>=0&&li.y>=0&&li.x+li.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,li)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,li.x),l.addScaledVector(a,li.y),l.addScaledVector(o,li.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return fo.setScalar(0),po.setScalar(0),mo.setScalar(0),fo.fromBufferAttribute(t,e),po.fromBufferAttribute(t,n),mo.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(fo,r.x),a.addScaledVector(po,r.y),a.addScaledVector(mo,r.z),a}static isFrontFacing(t,e,n,s){return Rn.subVectors(n,e),oi.subVectors(t,e),Rn.cross(oi).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Rn.subVectors(this.c,this.b),oi.subVectors(this.a,this.b),Rn.cross(oi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Un.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Un.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return Un.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return Un.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Un.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let a,o;Ms.subVectors(s,n),ys.subVectors(r,n),co.subVectors(t,n);const l=Ms.dot(co),c=ys.dot(co);if(l<=0&&c<=0)return e.copy(n);ho.subVectors(t,s);const h=Ms.dot(ho),u=ys.dot(ho);if(h>=0&&u<=h)return e.copy(s);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(Ms,a);uo.subVectors(t,r);const f=Ms.dot(uo),g=ys.dot(uo);if(g>=0&&f<=g)return e.copy(r);const v=f*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(n).addScaledVector(ys,o);const p=h*g-f*u;if(p<=0&&u-h>=0&&f-g>=0)return Yc.subVectors(r,s),o=(u-h)/(u-h+(f-g)),e.copy(s).addScaledVector(Yc,o);const m=1/(p+v+d);return a=v*m,o=d*m,e.copy(n).addScaledVector(Ms,a).addScaledVector(ys,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class cs{constructor(t=new q(1/0,1/0,1/0),e=new q(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Cn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Cn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Cn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Cn):Cn.fromBufferAttribute(r,a),Cn.applyMatrix4(t.matrixWorld),this.expandByPoint(Cn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Vr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Vr.copy(n.boundingBox)),Vr.applyMatrix4(t.matrixWorld),this.union(Vr)}const s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Cn),Cn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ir),Wr.subVectors(this.max,ir),bs.subVectors(t.a,ir),Ss.subVectors(t.b,ir),ws.subVectors(t.c,ir),Ti.subVectors(Ss,bs),Ai.subVectors(ws,Ss),zi.subVectors(bs,ws);let e=[0,-Ti.z,Ti.y,0,-Ai.z,Ai.y,0,-zi.z,zi.y,Ti.z,0,-Ti.x,Ai.z,0,-Ai.x,zi.z,0,-zi.x,-Ti.y,Ti.x,0,-Ai.y,Ai.x,0,-zi.y,zi.x,0];return!go(e,bs,Ss,ws,Wr)||(e=[1,0,0,0,1,0,0,0,1],!go(e,bs,Ss,ws,Wr))?!1:(Xr.crossVectors(Ti,Ai),e=[Xr.x,Xr.y,Xr.z],go(e,bs,Ss,ws,Wr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Cn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Cn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ci[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ci[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ci[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ci[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ci[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ci[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ci[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ci[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ci),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const ci=[new q,new q,new q,new q,new q,new q,new q,new q],Cn=new q,Vr=new cs,bs=new q,Ss=new q,ws=new q,Ti=new q,Ai=new q,zi=new q,ir=new q,Wr=new q,Xr=new q,Hi=new q;function go(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Hi.fromArray(i,r);const o=s.x*Math.abs(Hi.x)+s.y*Math.abs(Hi.y)+s.z*Math.abs(Hi.z),l=t.dot(Hi),c=e.dot(Hi),h=n.dot(Hi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const Be=new q,jr=new Jt;let Wp=0;class zn{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Wp++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Nc,this.updateRanges=[],this.gpuType=On,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)jr.fromBufferAttribute(this,e),jr.applyMatrix3(t),this.setXY(e,jr.x,jr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Be.fromBufferAttribute(this,e),Be.applyMatrix3(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Be.fromBufferAttribute(this,e),Be.applyMatrix4(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Be.fromBufferAttribute(this,e),Be.applyNormalMatrix(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Be.fromBufferAttribute(this,e),Be.transformDirection(t),this.setXYZ(e,Be.x,Be.y,Be.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=er(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=fn(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=er(e,this.array)),e}setX(t,e){return this.normalized&&(e=fn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=er(e,this.array)),e}setY(t,e){return this.normalized&&(e=fn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=er(e,this.array)),e}setZ(t,e){return this.normalized&&(e=fn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=er(e,this.array)),e}setW(t,e){return this.normalized&&(e=fn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=fn(e,this.array),n=fn(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=fn(e,this.array),n=fn(n,this.array),s=fn(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=fn(e,this.array),n=fn(n,this.array),s=fn(s,this.array),r=fn(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Nc&&(t.usage=this.usage),t}}class Td extends zn{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Ad extends zn{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Ie extends zn{constructor(t,e,n){super(new Float32Array(t),e,n)}}const Xp=new cs,sr=new q,xo=new q;class Rr{constructor(t=new q,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Xp.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;sr.subVectors(t,this.center);const e=sr.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(sr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(xo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(sr.copy(t.center).add(xo)),this.expandByPoint(sr.copy(t.center).sub(xo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let jp=0;const Sn=new Ce,vo=new qe,Es=new q,mn=new cs,rr=new cs,Xe=new q;class an extends Zs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:jp++}),this.uuid=Ar(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Tp(t)?Ad:Td)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new te().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Sn.makeRotationFromQuaternion(t),this.applyMatrix4(Sn),this}rotateX(t){return Sn.makeRotationX(t),this.applyMatrix4(Sn),this}rotateY(t){return Sn.makeRotationY(t),this.applyMatrix4(Sn),this}rotateZ(t){return Sn.makeRotationZ(t),this.applyMatrix4(Sn),this}translate(t,e,n){return Sn.makeTranslation(t,e,n),this.applyMatrix4(Sn),this}scale(t,e,n){return Sn.makeScale(t,e,n),this.applyMatrix4(Sn),this}lookAt(t){return vo.lookAt(t),vo.updateMatrix(),this.applyMatrix4(vo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Es).negate(),this.translate(Es.x,Es.y,Es.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,r=t.length;s<r;s++){const a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ie(n,3))}else{const n=Math.min(t.length,e.count);for(let s=0;s<n;s++){const r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&qt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new cs);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){me("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new q(-1/0,-1/0,-1/0),new q(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];mn.setFromBufferAttribute(r),this.morphTargetsRelative?(Xe.addVectors(this.boundingBox.min,mn.min),this.boundingBox.expandByPoint(Xe),Xe.addVectors(this.boundingBox.max,mn.max),this.boundingBox.expandByPoint(Xe)):(this.boundingBox.expandByPoint(mn.min),this.boundingBox.expandByPoint(mn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&me('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Rr);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){me("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new q,1/0);return}if(t){const n=this.boundingSphere.center;if(mn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];rr.setFromBufferAttribute(o),this.morphTargetsRelative?(Xe.addVectors(mn.min,rr.min),mn.expandByPoint(Xe),Xe.addVectors(mn.max,rr.max),mn.expandByPoint(Xe)):(mn.expandByPoint(rr.min),mn.expandByPoint(rr.max))}mn.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Xe.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Xe));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Xe.fromBufferAttribute(o,c),l&&(Es.fromBufferAttribute(t,c),Xe.add(Es)),s=Math.max(s,n.distanceToSquared(Xe))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&me('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){me("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new zn(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let _=0;_<n.count;_++)o[_]=new q,l[_]=new q;const c=new q,h=new q,u=new q,d=new Jt,f=new Jt,g=new Jt,v=new q,p=new q;function m(_,y,G){c.fromBufferAttribute(n,_),h.fromBufferAttribute(n,y),u.fromBufferAttribute(n,G),d.fromBufferAttribute(r,_),f.fromBufferAttribute(r,y),g.fromBufferAttribute(r,G),h.sub(c),u.sub(c),f.sub(d),g.sub(d);const S=1/(f.x*g.y-g.x*f.y);isFinite(S)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(S),p.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(S),o[_].add(v),o[y].add(v),o[G].add(v),l[_].add(p),l[y].add(p),l[G].add(p))}let x=this.groups;x.length===0&&(x=[{start:0,count:t.count}]);for(let _=0,y=x.length;_<y;++_){const G=x[_],S=G.start,N=G.count;for(let w=S,B=S+N;w<B;w+=3)m(t.getX(w+0),t.getX(w+1),t.getX(w+2))}const T=new q,b=new q,I=new q,C=new q;function k(_){I.fromBufferAttribute(s,_),C.copy(I);const y=o[_];T.copy(y),T.sub(I.multiplyScalar(I.dot(y))).normalize(),b.crossVectors(C,y);const S=b.dot(l[_])<0?-1:1;a.setXYZW(_,T.x,T.y,T.z,S)}for(let _=0,y=x.length;_<y;++_){const G=x[_],S=G.start,N=G.count;for(let w=S,B=S+N;w<B;w+=3)k(t.getX(w+0)),k(t.getX(w+1)),k(t.getX(w+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new zn(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const s=new q,r=new q,a=new q,o=new q,l=new q,c=new q,h=new q,u=new q;if(t)for(let d=0,f=t.count;d<f;d+=3){const g=t.getX(d+0),v=t.getX(d+1),p=t.getX(d+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,p),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,p),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Xe.fromBufferAttribute(t,e),Xe.normalize(),t.setXYZ(e,Xe.x,Xe.y,Xe.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h);let f=0,g=0;for(let v=0,p=l.length;v<p;v++){o.isInterleavedBufferAttribute?f=l[v]*o.data.stride+o.offset:f=l[v]*h;for(let m=0;m<h;m++)d[g++]=c[f++]}return new zn(d,h,u)}if(this.index===null)return qt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new an,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const s=t.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}let qp=0;class Cr extends Zs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:qp++}),this.uuid=Ar(),this.name="",this.type="Material",this.blending=Fs,this.side=Fi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=jo,this.blendDst=qo,this.blendEquation=Ki,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new se(0,0,0),this.blendAlpha=0,this.depthFunc=Gs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Dc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ms,this.stencilZFail=ms,this.stencilZPass=ms,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){qt(`Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){qt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Fs&&(n.blending=this.blending),this.side!==Fi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==jo&&(n.blendSrc=this.blendSrc),this.blendDst!==qo&&(n.blendDst=this.blendDst),this.blendEquation!==Ki&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Gs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Dc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ms&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ms&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ms&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.allowOverride===!1&&(n.allowOverride=!1),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}const hi=new q,_o=new q,qr=new q,Ri=new q,Mo=new q,Yr=new q,yo=new q;class Yp{constructor(t=new q,e=new q(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,hi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=hi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(hi.copy(this.origin).addScaledVector(this.direction,e),hi.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){_o.copy(t).add(e).multiplyScalar(.5),qr.copy(e).sub(t).normalize(),Ri.copy(this.origin).sub(_o);const r=t.distanceTo(e)*.5,a=-this.direction.dot(qr),o=Ri.dot(this.direction),l=-Ri.dot(qr),c=Ri.lengthSq(),h=Math.abs(1-a*a);let u,d,f,g;if(h>0)if(u=a*l-o,d=a*o-l,g=r*h,u>=0)if(d>=-g)if(d<=g){const v=1/h;u*=v,d*=v,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(_o).addScaledVector(qr,d),f}intersectSphere(t,e){hi.subVectors(t.center,this.origin);const n=hi.dot(this.direction),s=hi.dot(hi)-n*n,r=t.radius*t.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,hi)!==null}intersectTriangle(t,e,n,s,r){Mo.subVectors(e,t),Yr.subVectors(n,t),yo.crossVectors(Mo,Yr);let a=this.direction.dot(yo),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Ri.subVectors(this.origin,t);const l=o*this.direction.dot(Yr.crossVectors(Ri,Yr));if(l<0)return null;const c=o*this.direction.dot(Mo.cross(Ri));if(c<0||l+c>a)return null;const h=-o*Ri.dot(yo);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Us extends Cr{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new se(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ti,this.combine=od,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Zc=new Ce,Gi=new Yp,Zr=new Rr,Kc=new q,Kr=new q,Jr=new q,$r=new q,bo=new q,Qr=new q,Jc=new q,ta=new q;class je extends qe{constructor(t=new an,e=new Us){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const o=this.morphTargetInfluences;if(r&&o){Qr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(bo.fromBufferAttribute(u,t),a?Qr.addScaledVector(bo,h):Qr.addScaledVector(bo.sub(e),h))}e.add(Qr)}return e}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Zr.copy(n.boundingSphere),Zr.applyMatrix4(r),Gi.copy(t.ray).recast(t.near),!(Zr.containsPoint(Gi.origin)===!1&&(Gi.intersectSphere(Zr,Kc)===null||Gi.origin.distanceToSquared(Kc)>(t.far-t.near)**2))&&(Zc.copy(r).invert(),Gi.copy(t.ray).applyMatrix4(Zc),!(n.boundingBox!==null&&Gi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Gi)))}_computeIntersections(t,e,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=d.length;g<v;g++){const p=d[g],m=a[p.materialIndex],x=Math.max(p.start,f.start),T=Math.min(o.count,Math.min(p.start+p.count,f.start+f.count));for(let b=x,I=T;b<I;b+=3){const C=o.getX(b),k=o.getX(b+1),_=o.getX(b+2);s=ea(this,m,t,n,c,h,u,C,k,_),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{const g=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let p=g,m=v;p<m;p+=3){const x=o.getX(p),T=o.getX(p+1),b=o.getX(p+2);s=ea(this,a,t,n,c,h,u,x,T,b),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=d.length;g<v;g++){const p=d[g],m=a[p.materialIndex],x=Math.max(p.start,f.start),T=Math.min(l.count,Math.min(p.start+p.count,f.start+f.count));for(let b=x,I=T;b<I;b+=3){const C=b,k=b+1,_=b+2;s=ea(this,m,t,n,c,h,u,C,k,_),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{const g=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let p=g,m=v;p<m;p+=3){const x=p,T=p+1,b=p+2;s=ea(this,a,t,n,c,h,u,x,T,b),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}}}function Zp(i,t,e,n,s,r,a,o){let l;if(t.side===hn?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===Fi,o),l===null)return null;ta.copy(o),ta.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(ta);return c<e.near||c>e.far?null:{distance:c,point:ta.clone(),object:i}}function ea(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,Kr),i.getVertexPosition(l,Jr),i.getVertexPosition(c,$r);const h=Zp(i,t,e,n,Kr,Jr,$r,Jc);if(h){const u=new q;Un.getBarycoord(Jc,Kr,Jr,$r,u),s&&(h.uv=Un.getInterpolatedAttribute(s,o,l,c,u,new Jt)),r&&(h.uv1=Un.getInterpolatedAttribute(r,o,l,c,u,new Jt)),a&&(h.normal=Un.getInterpolatedAttribute(a,o,l,c,u,new q),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new q,materialIndex:0};Un.getNormal(Kr,Jr,$r,d.normal),h.face=d,h.barycoord=u}return h}class Rd extends rn{constructor(t=null,e=1,n=1,s,r,a,o,l,c=Je,h=Je,u,d){super(null,a,o,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class $c extends zn{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Ts=new Ce,Qc=new Ce,na=[],th=new cs,Kp=new Ce,ar=new je,or=new Rr;class ia extends je{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new $c(new Float32Array(n*16),16),this.previousInstanceMatrix=null,this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Kp)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new cs),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ts),th.copy(t.boundingBox).applyMatrix4(Ts),this.boundingBox.union(th)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Rr),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ts),or.copy(t.boundingSphere).applyMatrix4(Ts),this.boundingSphere.union(or)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.previousInstanceMatrix!==null&&(this.previousInstanceMatrix=t.previousInstanceMatrix.clone()),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(t,e){const n=this.matrixWorld,s=this.count;if(ar.geometry=this.geometry,ar.material=this.material,ar.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),or.copy(this.boundingSphere),or.applyMatrix4(n),t.ray.intersectsSphere(or)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ts),Qc.multiplyMatrices(n,Ts),ar.matrixWorld=Qc,ar.raycast(t,na);for(let a=0,o=na.length;a<o;a++){const l=na[a];l.instanceId=r,l.object=this,e.push(l)}na.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new $c(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Rd(new Float32Array(s*this.count),s,this.count,rc,On));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const So=new q,Jp=new q,$p=new te;class Zi{constructor(t=new q(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=So.subVectors(n,e).cross(Jp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(So),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||$p.getNormalMatrix(t),s=this.coplanarPoint(So).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Vi=new Rr,Qp=new Jt(.5,.5),sa=new q;class fc{constructor(t=new Zi,e=new Zi,n=new Zi,s=new Zi,r=new Zi,a=new Zi){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Zn,n=!1){const s=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],g=r[8],v=r[9],p=r[10],m=r[11],x=r[12],T=r[13],b=r[14],I=r[15];if(s[0].setComponents(c-a,f-h,m-g,I-x).normalize(),s[1].setComponents(c+a,f+h,m+g,I+x).normalize(),s[2].setComponents(c+o,f+u,m+v,I+T).normalize(),s[3].setComponents(c-o,f-u,m-v,I-T).normalize(),n)s[4].setComponents(l,d,p,b).normalize(),s[5].setComponents(c-l,f-d,m-p,I-b).normalize();else if(s[4].setComponents(c-l,f-d,m-p,I-b).normalize(),e===Zn)s[5].setComponents(c+l,f+d,m+p,I+b).normalize();else if(e===wr)s[5].setComponents(l,d,p,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Vi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Vi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Vi)}intersectsSprite(t){Vi.center.set(0,0,0);const e=Qp.distanceTo(t.center);return Vi.radius=.7071067811865476+e,Vi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Vi)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(sa.x=s.normal.x>0?t.max.x:t.min.x,sa.y=s.normal.y>0?t.max.y:t.min.y,sa.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(sa)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Cd extends rn{constructor(t=[],e=ls,n,s,r,a,o,l,c,h){super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class ra extends rn{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Er extends rn{constructor(t,e,n=Qn,s,r,a,o=Je,l=Je,c,h=Mi,u=1){if(h!==Mi&&h!==ns)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:t,height:e,depth:u};super(d,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new dc(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class tm extends Er{constructor(t,e=Qn,n=ls,s,r,a=Je,o=Je,l,c=Mi){const h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,s,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class Id extends rn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class hs extends an{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let d=0,f=0;g("z","y","x",-1,-1,n,e,t,a,r,0),g("z","y","x",1,-1,n,e,-t,a,r,1),g("x","z","y",1,1,t,n,e,s,a,2),g("x","z","y",1,-1,t,n,-e,s,a,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Ie(c,3)),this.setAttribute("normal",new Ie(h,3)),this.setAttribute("uv",new Ie(u,2));function g(v,p,m,x,T,b,I,C,k,_,y){const G=b/k,S=I/_,N=b/2,w=I/2,B=C/2,A=k+1,z=_+1;let F=0,Q=0;const L=new q;for(let R=0;R<z;R++){const D=R*S-w;for(let U=0;U<A;U++){const nt=U*G-N;L[v]=nt*x,L[p]=D*T,L[m]=B,c.push(L.x,L.y,L.z),L[v]=0,L[p]=0,L[m]=C>0?1:-1,h.push(L.x,L.y,L.z),u.push(U/k),u.push(1-R/_),F+=1}}for(let R=0;R<_;R++)for(let D=0;D<k;D++){const U=d+D+A*R,nt=d+D+A*(R+1),ft=d+(D+1)+A*(R+1),Tt=d+(D+1)+A*R;l.push(U,nt,Tt),l.push(nt,ft,Tt),Q+=6}o.addGroup(f,Q,y),f+=Q,d+=F}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new hs(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class za extends an{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],u=[],d=[],f=[];let g=0;const v=[],p=n/2;let m=0;x(),a===!1&&(t>0&&T(!0),e>0&&T(!1)),this.setIndex(h),this.setAttribute("position",new Ie(u,3)),this.setAttribute("normal",new Ie(d,3)),this.setAttribute("uv",new Ie(f,2));function x(){const b=new q,I=new q;let C=0;const k=(e-t)/n;for(let _=0;_<=r;_++){const y=[],G=_/r,S=G*(e-t)+t;for(let N=0;N<=s;N++){const w=N/s,B=w*l+o,A=Math.sin(B),z=Math.cos(B);I.x=S*A,I.y=-G*n+p,I.z=S*z,u.push(I.x,I.y,I.z),b.set(A,k,z).normalize(),d.push(b.x,b.y,b.z),f.push(w,1-G),y.push(g++)}v.push(y)}for(let _=0;_<s;_++)for(let y=0;y<r;y++){const G=v[y][_],S=v[y+1][_],N=v[y+1][_+1],w=v[y][_+1];(t>0||y!==0)&&(h.push(G,S,w),C+=3),(e>0||y!==r-1)&&(h.push(S,N,w),C+=3)}c.addGroup(m,C,0),m+=C}function T(b){const I=g,C=new Jt,k=new q;let _=0;const y=b===!0?t:e,G=b===!0?1:-1;for(let N=1;N<=s;N++)u.push(0,p*G,0),d.push(0,G,0),f.push(.5,.5),g++;const S=g;for(let N=0;N<=s;N++){const B=N/s*l+o,A=Math.cos(B),z=Math.sin(B);k.x=y*z,k.y=p*G,k.z=y*A,u.push(k.x,k.y,k.z),d.push(0,G,0),C.x=A*.5+.5,C.y=z*.5*G+.5,f.push(C.x,C.y),g++}for(let N=0;N<s;N++){const w=I+N,B=S+N;b===!0?h.push(B,B+1,w):h.push(B+1,B,w),_+=3}c.addGroup(m,_,b===!0?1:2),m+=_}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new za(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class pc extends za{constructor(t=1,e=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new pc(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class mc extends an{constructor(t=[new Jt(0,-.5),new Jt(.5,0),new Jt(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=oe(s,0,Math.PI*2);const r=[],a=[],o=[],l=[],c=[],h=1/e,u=new q,d=new Jt,f=new q,g=new q,v=new q;let p=0,m=0;for(let x=0;x<=t.length-1;x++)switch(x){case 0:p=t[x+1].x-t[x].x,m=t[x+1].y-t[x].y,f.x=m*1,f.y=-p,f.z=m*0,v.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:l.push(v.x,v.y,v.z);break;default:p=t[x+1].x-t[x].x,m=t[x+1].y-t[x].y,f.x=m*1,f.y=-p,f.z=m*0,g.copy(f),f.x+=v.x,f.y+=v.y,f.z+=v.z,f.normalize(),l.push(f.x,f.y,f.z),v.copy(g)}for(let x=0;x<=e;x++){const T=n+x*h*s,b=Math.sin(T),I=Math.cos(T);for(let C=0;C<=t.length-1;C++){u.x=t[C].x*b,u.y=t[C].y,u.z=t[C].x*I,a.push(u.x,u.y,u.z),d.x=x/e,d.y=C/(t.length-1),o.push(d.x,d.y);const k=l[3*C+0]*b,_=l[3*C+1],y=l[3*C+0]*I;c.push(k,_,y)}}for(let x=0;x<e;x++)for(let T=0;T<t.length-1;T++){const b=T+x*t.length,I=b,C=b+t.length,k=b+t.length+1,_=b+1;r.push(I,C,_),r.push(k,_,C)}this.setIndex(r),this.setAttribute("position",new Ie(a,3)),this.setAttribute("uv",new Ie(o,2)),this.setAttribute("normal",new Ie(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new mc(t.points,t.segments,t.phiStart,t.phiLength)}}class Ir extends an{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=t/o,d=e/l,f=[],g=[],v=[],p=[];for(let m=0;m<h;m++){const x=m*d-a;for(let T=0;T<c;T++){const b=T*u-r;g.push(b,-x,0),v.push(0,0,1),p.push(T/o),p.push(1-m/l)}}for(let m=0;m<l;m++)for(let x=0;x<o;x++){const T=x+c*m,b=x+c*(m+1),I=x+1+c*(m+1),C=x+1+c*m;f.push(T,b,C),f.push(b,I,C)}this.setIndex(f),this.setAttribute("position",new Ie(g,3)),this.setAttribute("normal",new Ie(v,3)),this.setAttribute("uv",new Ie(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ir(t.width,t.height,t.widthSegments,t.heightSegments)}}class Ha extends an{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new q,d=new q,f=[],g=[],v=[],p=[];for(let m=0;m<=n;m++){const x=[],T=m/n;let b=0;m===0&&a===0?b=.5/e:m===n&&l===Math.PI&&(b=-.5/e);for(let I=0;I<=e;I++){const C=I/e;u.x=-t*Math.cos(s+C*r)*Math.sin(a+T*o),u.y=t*Math.cos(a+T*o),u.z=t*Math.sin(s+C*r)*Math.sin(a+T*o),g.push(u.x,u.y,u.z),d.copy(u).normalize(),v.push(d.x,d.y,d.z),p.push(C+b,1-T),x.push(c++)}h.push(x)}for(let m=0;m<n;m++)for(let x=0;x<e;x++){const T=h[m][x+1],b=h[m][x],I=h[m+1][x],C=h[m+1][x+1];(m!==0||a>0)&&f.push(T,b,C),(m!==n-1||l<Math.PI)&&f.push(b,I,C)}this.setIndex(f),this.setAttribute("position",new Ie(g,3)),this.setAttribute("normal",new Ie(v,3)),this.setAttribute("uv",new Ie(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ha(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class gc extends an{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);const l=[],c=[],h=[],u=[],d=new q,f=new q,g=new q;for(let v=0;v<=n;v++){const p=a+v/n*o;for(let m=0;m<=s;m++){const x=m/s*r;f.x=(t+e*Math.cos(p))*Math.cos(x),f.y=(t+e*Math.cos(p))*Math.sin(x),f.z=e*Math.sin(p),c.push(f.x,f.y,f.z),d.x=t*Math.cos(x),d.y=t*Math.sin(x),g.subVectors(f,d).normalize(),h.push(g.x,g.y,g.z),u.push(m/s),u.push(v/n)}}for(let v=1;v<=n;v++)for(let p=1;p<=s;p++){const m=(s+1)*v+p-1,x=(s+1)*(v-1)+p-1,T=(s+1)*(v-1)+p,b=(s+1)*v+p;l.push(m,x,b),l.push(x,T,b)}this.setIndex(l),this.setAttribute("position",new Ie(c,3)),this.setAttribute("normal",new Ie(h,3)),this.setAttribute("uv",new Ie(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new gc(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}function js(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(qt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function on(i){const t={};for(let e=0;e<i.length;e++){const n=js(i[e]);for(const s in n)t[s]=n[s]}return t}function em(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Pd(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ue.workingColorSpace}const nm={clone:js,merge:on};var im=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,sm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Hn extends Cr{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=im,this.fragmentShader=sm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=js(t.uniforms),this.uniformsGroups=em(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class rm extends Hn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Aa extends Cr{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new se(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new se(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=yd,this.normalScale=new Jt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ti,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class am extends Aa{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Jt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return oe(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new se(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new se(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new se(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class om extends Cr{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=xp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class lm extends Cr{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Ld extends qe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new se(t),this.intensity=e}dispose(){this.dispatchEvent({type:"dispose"})}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}}class cm extends Ld{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(qe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new se(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){const e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}}const wo=new Ce,eh=new q,nh=new q;class hm{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Jt(512,512),this.mapType=vn,this.map=null,this.mapPass=null,this.matrix=new Ce,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new fc,this._frameExtents=new Jt(1,1),this._viewportCount=1,this._viewports=[new Fe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;eh.setFromMatrixPosition(t.matrixWorld),e.position.copy(eh),nh.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(nh),e.updateMatrixWorld(),wo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(wo,e.coordinateSystem,e.reversedDepth),e.coordinateSystem===wr||e.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(wo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const aa=new q,oa=new Ks,Vn=new q;class Dd extends qe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ce,this.projectionMatrix=new Ce,this.projectionMatrixInverse=new Ce,this.coordinateSystem=Zn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(aa,oa,Vn),Vn.x===1&&Vn.y===1&&Vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(aa,oa,Vn.set(1,1,1)).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorld.decompose(aa,oa,Vn),Vn.x===1&&Vn.y===1&&Vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(aa,oa,Vn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const Ci=new q,ih=new Jt,sh=new Jt;class wn extends Dd{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Nl*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan($a*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Nl*2*Math.atan(Math.tan($a*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ci.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ci.x,Ci.y).multiplyScalar(-t/Ci.z),Ci.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ci.x,Ci.y).multiplyScalar(-t/Ci.z)}getViewSize(t,e){return this.getViewBounds(t,ih,sh),e.subVectors(sh,ih)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan($a*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class xc extends Dd{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class dm extends hm{constructor(){super(new xc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class um extends Ld{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(qe.DEFAULT_UP),this.updateMatrix(),this.target=new qe,this.shadow=new dm}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}}const As=-90,Rs=1;class fm extends qe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new wn(As,Rs,t,e);s.layers=this.layers,this.add(s);const r=new wn(As,Rs,t,e);r.layers=this.layers,this.add(r);const a=new wn(As,Rs,t,e);a.layers=this.layers,this.add(a);const o=new wn(As,Rs,t,e);o.layers=this.layers,this.add(o);const l=new wn(As,Rs,t,e);l.layers=this.layers,this.add(l);const c=new wn(As,Rs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===Zn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===wr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let p=!1;t.isWebGLRenderer===!0?p=t.state.buffers.depth.getReversed():p=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class pm extends wn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}}function rh(i,t,e,n){const s=mm(n);switch(e){case _d:return i*t;case rc:return i*t/s.components*s.byteLength;case ac:return i*t/s.components*s.byteLength;case Ws:return i*t*2/s.components*s.byteLength;case oc:return i*t*2/s.components*s.byteLength;case Md:return i*t*3/s.components*s.byteLength;case Bn:return i*t*4/s.components*s.byteLength;case lc:return i*t*4/s.components*s.byteLength;case Sa:case wa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Ea:case Ta:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case il:case rl:return Math.max(i,16)*Math.max(t,8)/4;case nl:case sl:return Math.max(i,8)*Math.max(t,8)/2;case al:case ol:case cl:case hl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case ll:case dl:case ul:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case fl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case pl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case ml:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case gl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case xl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case vl:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case _l:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Ml:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case yl:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case bl:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Sl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case wl:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case El:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Tl:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Al:case Rl:case Cl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Il:case Pl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Ll:case Dl:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function mm(i){switch(i){case vn:case md:return{byteLength:1,components:1};case br:case gd:case _i:return{byteLength:2,components:1};case ic:case sc:return{byteLength:2,components:4};case Qn:case nc:case On:return{byteLength:4,components:1};case xd:case vd:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:tc}}));typeof window<"u"&&(window.__THREE__?qt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=tc);function Nd(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function gm(i){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=i.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){const h=l.array,u=l.updateRanges;if(i.bindBuffer(c,o),u.length===0)i.bufferSubData(c,0,h);else{u.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<u.length;f++){const g=u[d],v=u[f];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++d,u[d]=v)}u.length=d+1;for(let f=0,g=u.length;f<g;f++){const v=u[f];i.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(i.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var xm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,vm=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,_m=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Mm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ym=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,bm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Sm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,wm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Em=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Tm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Am=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Rm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Cm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Im=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Pm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Lm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Dm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Nm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Um=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,km=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Fm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Om=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Bm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,zm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Hm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Gm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Vm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Wm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Xm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,jm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,qm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ym=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Zm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Km=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Jm=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,$m=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Qm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,t0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,e0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,n0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,i0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,s0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,r0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,a0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,o0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,l0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,c0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,h0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,d0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,u0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,f0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,p0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,m0=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return v;
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,g0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,x0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,v0=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,_0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,M0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,y0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,b0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,S0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,w0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,E0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,T0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,A0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,R0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,C0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,I0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,P0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,L0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,D0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,N0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,U0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,k0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,F0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,O0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,B0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,z0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,H0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,G0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,V0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,W0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,X0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,j0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,q0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Y0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Z0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,K0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,J0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,$0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Q0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,tg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,eg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,ng=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,ig=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,sg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,rg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,ag=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,og=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,lg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,cg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,hg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,dg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,ug=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,fg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,pg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,mg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const gg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,xg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,_g=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Mg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,yg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Sg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,wg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Eg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Tg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Ag=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Rg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Cg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ig=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Pg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Dg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ng=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Ug=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Fg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Og=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Bg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Hg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Vg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Xg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,jg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,qg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Yg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Zg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ne={alphahash_fragment:xm,alphahash_pars_fragment:vm,alphamap_fragment:_m,alphamap_pars_fragment:Mm,alphatest_fragment:ym,alphatest_pars_fragment:bm,aomap_fragment:Sm,aomap_pars_fragment:wm,batching_pars_vertex:Em,batching_vertex:Tm,begin_vertex:Am,beginnormal_vertex:Rm,bsdfs:Cm,iridescence_fragment:Im,bumpmap_pars_fragment:Pm,clipping_planes_fragment:Lm,clipping_planes_pars_fragment:Dm,clipping_planes_pars_vertex:Nm,clipping_planes_vertex:Um,color_fragment:km,color_pars_fragment:Fm,color_pars_vertex:Om,color_vertex:Bm,common:zm,cube_uv_reflection_fragment:Hm,defaultnormal_vertex:Gm,displacementmap_pars_vertex:Vm,displacementmap_vertex:Wm,emissivemap_fragment:Xm,emissivemap_pars_fragment:jm,colorspace_fragment:qm,colorspace_pars_fragment:Ym,envmap_fragment:Zm,envmap_common_pars_fragment:Km,envmap_pars_fragment:Jm,envmap_pars_vertex:$m,envmap_physical_pars_fragment:c0,envmap_vertex:Qm,fog_vertex:t0,fog_pars_vertex:e0,fog_fragment:n0,fog_pars_fragment:i0,gradientmap_pars_fragment:s0,lightmap_pars_fragment:r0,lights_lambert_fragment:a0,lights_lambert_pars_fragment:o0,lights_pars_begin:l0,lights_toon_fragment:h0,lights_toon_pars_fragment:d0,lights_phong_fragment:u0,lights_phong_pars_fragment:f0,lights_physical_fragment:p0,lights_physical_pars_fragment:m0,lights_fragment_begin:g0,lights_fragment_maps:x0,lights_fragment_end:v0,logdepthbuf_fragment:_0,logdepthbuf_pars_fragment:M0,logdepthbuf_pars_vertex:y0,logdepthbuf_vertex:b0,map_fragment:S0,map_pars_fragment:w0,map_particle_fragment:E0,map_particle_pars_fragment:T0,metalnessmap_fragment:A0,metalnessmap_pars_fragment:R0,morphinstance_vertex:C0,morphcolor_vertex:I0,morphnormal_vertex:P0,morphtarget_pars_vertex:L0,morphtarget_vertex:D0,normal_fragment_begin:N0,normal_fragment_maps:U0,normal_pars_fragment:k0,normal_pars_vertex:F0,normal_vertex:O0,normalmap_pars_fragment:B0,clearcoat_normal_fragment_begin:z0,clearcoat_normal_fragment_maps:H0,clearcoat_pars_fragment:G0,iridescence_pars_fragment:V0,opaque_fragment:W0,packing:X0,premultiplied_alpha_fragment:j0,project_vertex:q0,dithering_fragment:Y0,dithering_pars_fragment:Z0,roughnessmap_fragment:K0,roughnessmap_pars_fragment:J0,shadowmap_pars_fragment:$0,shadowmap_pars_vertex:Q0,shadowmap_vertex:tg,shadowmask_pars_fragment:eg,skinbase_vertex:ng,skinning_pars_vertex:ig,skinning_vertex:sg,skinnormal_vertex:rg,specularmap_fragment:ag,specularmap_pars_fragment:og,tonemapping_fragment:lg,tonemapping_pars_fragment:cg,transmission_fragment:hg,transmission_pars_fragment:dg,uv_pars_fragment:ug,uv_pars_vertex:fg,uv_vertex:pg,worldpos_vertex:mg,background_vert:gg,background_frag:xg,backgroundCube_vert:vg,backgroundCube_frag:_g,cube_vert:Mg,cube_frag:yg,depth_vert:bg,depth_frag:Sg,distance_vert:wg,distance_frag:Eg,equirect_vert:Tg,equirect_frag:Ag,linedashed_vert:Rg,linedashed_frag:Cg,meshbasic_vert:Ig,meshbasic_frag:Pg,meshlambert_vert:Lg,meshlambert_frag:Dg,meshmatcap_vert:Ng,meshmatcap_frag:Ug,meshnormal_vert:kg,meshnormal_frag:Fg,meshphong_vert:Og,meshphong_frag:Bg,meshphysical_vert:zg,meshphysical_frag:Hg,meshtoon_vert:Gg,meshtoon_frag:Vg,points_vert:Wg,points_frag:Xg,shadow_vert:jg,shadow_frag:qg,sprite_vert:Yg,sprite_frag:Zg},Et={common:{diffuse:{value:new se(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new te},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new te}},envmap:{envMap:{value:null},envMapRotation:{value:new te},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new te}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new te}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new te},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new te},normalScale:{value:new Jt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new te},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new te}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new te}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new te}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new se(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new se(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0},uvTransform:{value:new te}},sprite:{diffuse:{value:new se(16777215)},opacity:{value:1},center:{value:new Jt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new te},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0}}},qn={basic:{uniforms:on([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.fog]),vertexShader:ne.meshbasic_vert,fragmentShader:ne.meshbasic_frag},lambert:{uniforms:on([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new se(0)},envMapIntensity:{value:1}}]),vertexShader:ne.meshlambert_vert,fragmentShader:ne.meshlambert_frag},phong:{uniforms:on([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new se(0)},specular:{value:new se(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ne.meshphong_vert,fragmentShader:ne.meshphong_frag},standard:{uniforms:on([Et.common,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.roughnessmap,Et.metalnessmap,Et.fog,Et.lights,{emissive:{value:new se(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ne.meshphysical_vert,fragmentShader:ne.meshphysical_frag},toon:{uniforms:on([Et.common,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.gradientmap,Et.fog,Et.lights,{emissive:{value:new se(0)}}]),vertexShader:ne.meshtoon_vert,fragmentShader:ne.meshtoon_frag},matcap:{uniforms:on([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,{matcap:{value:null}}]),vertexShader:ne.meshmatcap_vert,fragmentShader:ne.meshmatcap_frag},points:{uniforms:on([Et.points,Et.fog]),vertexShader:ne.points_vert,fragmentShader:ne.points_frag},dashed:{uniforms:on([Et.common,Et.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ne.linedashed_vert,fragmentShader:ne.linedashed_frag},depth:{uniforms:on([Et.common,Et.displacementmap]),vertexShader:ne.depth_vert,fragmentShader:ne.depth_frag},normal:{uniforms:on([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,{opacity:{value:1}}]),vertexShader:ne.meshnormal_vert,fragmentShader:ne.meshnormal_frag},sprite:{uniforms:on([Et.sprite,Et.fog]),vertexShader:ne.sprite_vert,fragmentShader:ne.sprite_frag},background:{uniforms:{uvTransform:{value:new te},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ne.background_vert,fragmentShader:ne.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new te}},vertexShader:ne.backgroundCube_vert,fragmentShader:ne.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ne.cube_vert,fragmentShader:ne.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ne.equirect_vert,fragmentShader:ne.equirect_frag},distance:{uniforms:on([Et.common,Et.displacementmap,{referencePosition:{value:new q},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ne.distance_vert,fragmentShader:ne.distance_frag},shadow:{uniforms:on([Et.lights,Et.fog,{color:{value:new se(0)},opacity:{value:1}}]),vertexShader:ne.shadow_vert,fragmentShader:ne.shadow_frag}};qn.physical={uniforms:on([qn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new te},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new te},clearcoatNormalScale:{value:new Jt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new te},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new te},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new te},sheen:{value:0},sheenColor:{value:new se(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new te},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new te},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new te},transmissionSamplerSize:{value:new Jt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new te},attenuationDistance:{value:0},attenuationColor:{value:new se(0)},specularColor:{value:new se(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new te},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new te},anisotropyVector:{value:new Jt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new te}}]),vertexShader:ne.meshphysical_vert,fragmentShader:ne.meshphysical_frag};const la={r:0,b:0,g:0},Wi=new ti,Kg=new Ce;function Jg(i,t,e,n,s,r){const a=new se(0);let o=s===!0?0:1,l,c,h=null,u=0,d=null;function f(x){let T=x.isScene===!0?x.background:null;if(T&&T.isTexture){const b=x.backgroundBlurriness>0;T=t.get(T,b)}return T}function g(x){let T=!1;const b=f(x);b===null?p(a,o):b&&b.isColor&&(p(b,1),T=!0);const I=i.xr.getEnvironmentBlendMode();I==="additive"?e.buffers.color.setClear(0,0,0,1,r):I==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||T)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function v(x,T){const b=f(T);b&&(b.isCubeTexture||b.mapping===Ba)?(c===void 0&&(c=new je(new hs(1,1,1),new Hn({name:"BackgroundCubeMaterial",uniforms:js(qn.backgroundCube.uniforms),vertexShader:qn.backgroundCube.vertexShader,fragmentShader:qn.backgroundCube.fragmentShader,side:hn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(I,C,k){this.matrixWorld.copyPosition(k.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),Wi.copy(T.backgroundRotation),Wi.x*=-1,Wi.y*=-1,Wi.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Wi.y*=-1,Wi.z*=-1),c.material.uniforms.envMap.value=b,c.material.uniforms.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,c.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Kg.makeRotationFromEuler(Wi)),c.material.toneMapped=ue.getTransfer(b.colorSpace)!==be,(h!==b||u!==b.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=b,u=b.version,d=i.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null)):b&&b.isTexture&&(l===void 0&&(l=new je(new Ir(2,2),new Hn({name:"BackgroundMaterial",uniforms:js(qn.background.uniforms),vertexShader:qn.background.vertexShader,fragmentShader:qn.background.fragmentShader,side:Fi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=b,l.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,l.material.toneMapped=ue.getTransfer(b.colorSpace)!==be,b.matrixAutoUpdate===!0&&b.updateMatrix(),l.material.uniforms.uvTransform.value.copy(b.matrix),(h!==b||u!==b.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=b,u=b.version,d=i.toneMapping),l.layers.enableAll(),x.unshift(l,l.geometry,l.material,0,0,null))}function p(x,T){x.getRGB(la,Pd(i)),e.buffers.color.setClear(la.r,la.g,la.b,T,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(x,T=1){a.set(x),o=T,p(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(x){o=x,p(a,o)},render:g,addToRenderList:v,dispose:m}}function $g(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let r=s,a=!1;function o(S,N,w,B,A){let z=!1;const F=u(S,B,w,N);r!==F&&(r=F,c(r.object)),z=f(S,B,w,A),z&&g(S,B,w,A),A!==null&&t.update(A,i.ELEMENT_ARRAY_BUFFER),(z||a)&&(a=!1,b(S,N,w,B),A!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(A).buffer))}function l(){return i.createVertexArray()}function c(S){return i.bindVertexArray(S)}function h(S){return i.deleteVertexArray(S)}function u(S,N,w,B){const A=B.wireframe===!0;let z=n[N.id];z===void 0&&(z={},n[N.id]=z);const F=S.isInstancedMesh===!0?S.id:0;let Q=z[F];Q===void 0&&(Q={},z[F]=Q);let L=Q[w.id];L===void 0&&(L={},Q[w.id]=L);let R=L[A];return R===void 0&&(R=d(l()),L[A]=R),R}function d(S){const N=[],w=[],B=[];for(let A=0;A<e;A++)N[A]=0,w[A]=0,B[A]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:w,attributeDivisors:B,object:S,attributes:{},index:null}}function f(S,N,w,B){const A=r.attributes,z=N.attributes;let F=0;const Q=w.getAttributes();for(const L in Q)if(Q[L].location>=0){const D=A[L];let U=z[L];if(U===void 0&&(L==="instanceMatrix"&&S.instanceMatrix&&(U=S.instanceMatrix),L==="instanceColor"&&S.instanceColor&&(U=S.instanceColor)),D===void 0||D.attribute!==U||U&&D.data!==U.data)return!0;F++}return r.attributesNum!==F||r.index!==B}function g(S,N,w,B){const A={},z=N.attributes;let F=0;const Q=w.getAttributes();for(const L in Q)if(Q[L].location>=0){let D=z[L];D===void 0&&(L==="instanceMatrix"&&S.instanceMatrix&&(D=S.instanceMatrix),L==="instanceColor"&&S.instanceColor&&(D=S.instanceColor));const U={};U.attribute=D,D&&D.data&&(U.data=D.data),A[L]=U,F++}r.attributes=A,r.attributesNum=F,r.index=B}function v(){const S=r.newAttributes;for(let N=0,w=S.length;N<w;N++)S[N]=0}function p(S){m(S,0)}function m(S,N){const w=r.newAttributes,B=r.enabledAttributes,A=r.attributeDivisors;w[S]=1,B[S]===0&&(i.enableVertexAttribArray(S),B[S]=1),A[S]!==N&&(i.vertexAttribDivisor(S,N),A[S]=N)}function x(){const S=r.newAttributes,N=r.enabledAttributes;for(let w=0,B=N.length;w<B;w++)N[w]!==S[w]&&(i.disableVertexAttribArray(w),N[w]=0)}function T(S,N,w,B,A,z,F){F===!0?i.vertexAttribIPointer(S,N,w,A,z):i.vertexAttribPointer(S,N,w,B,A,z)}function b(S,N,w,B){v();const A=B.attributes,z=w.getAttributes(),F=N.defaultAttributeValues;for(const Q in z){const L=z[Q];if(L.location>=0){let R=A[Q];if(R===void 0&&(Q==="instanceMatrix"&&S.instanceMatrix&&(R=S.instanceMatrix),Q==="instanceColor"&&S.instanceColor&&(R=S.instanceColor)),R!==void 0){const D=R.normalized,U=R.itemSize,nt=t.get(R);if(nt===void 0)continue;const ft=nt.buffer,Tt=nt.type,K=nt.bytesPerElement,lt=Tt===i.INT||Tt===i.UNSIGNED_INT||R.gpuType===nc;if(R.isInterleavedBufferAttribute){const rt=R.data,xt=rt.stride,gt=R.offset;if(rt.isInstancedInterleavedBuffer){for(let Ct=0;Ct<L.locationSize;Ct++)m(L.location+Ct,rt.meshPerAttribute);S.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let Ct=0;Ct<L.locationSize;Ct++)p(L.location+Ct);i.bindBuffer(i.ARRAY_BUFFER,ft);for(let Ct=0;Ct<L.locationSize;Ct++)T(L.location+Ct,U/L.locationSize,Tt,D,xt*K,(gt+U/L.locationSize*Ct)*K,lt)}else{if(R.isInstancedBufferAttribute){for(let rt=0;rt<L.locationSize;rt++)m(L.location+rt,R.meshPerAttribute);S.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=R.meshPerAttribute*R.count)}else for(let rt=0;rt<L.locationSize;rt++)p(L.location+rt);i.bindBuffer(i.ARRAY_BUFFER,ft);for(let rt=0;rt<L.locationSize;rt++)T(L.location+rt,U/L.locationSize,Tt,D,U*K,U/L.locationSize*rt*K,lt)}}else if(F!==void 0){const D=F[Q];if(D!==void 0)switch(D.length){case 2:i.vertexAttrib2fv(L.location,D);break;case 3:i.vertexAttrib3fv(L.location,D);break;case 4:i.vertexAttrib4fv(L.location,D);break;default:i.vertexAttrib1fv(L.location,D)}}}}x()}function I(){y();for(const S in n){const N=n[S];for(const w in N){const B=N[w];for(const A in B){const z=B[A];for(const F in z)h(z[F].object),delete z[F];delete B[A]}}delete n[S]}}function C(S){if(n[S.id]===void 0)return;const N=n[S.id];for(const w in N){const B=N[w];for(const A in B){const z=B[A];for(const F in z)h(z[F].object),delete z[F];delete B[A]}}delete n[S.id]}function k(S){for(const N in n){const w=n[N];for(const B in w){const A=w[B];if(A[S.id]===void 0)continue;const z=A[S.id];for(const F in z)h(z[F].object),delete z[F];delete A[S.id]}}}function _(S){for(const N in n){const w=n[N],B=S.isInstancedMesh===!0?S.id:0,A=w[B];if(A!==void 0){for(const z in A){const F=A[z];for(const Q in F)h(F[Q].object),delete F[Q];delete A[z]}delete w[B],Object.keys(w).length===0&&delete n[N]}}}function y(){G(),a=!0,r!==s&&(r=s,c(r.object))}function G(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:y,resetDefaultState:G,dispose:I,releaseStatesOfGeometry:C,releaseStatesOfObject:_,releaseStatesOfProgram:k,initAttributes:v,enableAttribute:p,disableUnusedAttributes:x}}function Qg(i,t,e){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];e.update(f,n,1)}function l(c,h,u,d){if(u===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)a(c[g],h[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let g=0;for(let v=0;v<u;v++)g+=h[v]*d[v];e.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function tx(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const k=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(k.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(k){return!(k!==Bn&&n.convert(k)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(k){const _=k===_i&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(k!==vn&&n.convert(k)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&k!==On&&!_)}function l(k){if(k==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";k="mediump"}return k==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(qt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.logarithmicDepthBuffer===!0,d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),x=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),T=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),I=i.getParameter(i.MAX_SAMPLES),C=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:x,maxVaryings:T,maxFragmentUniforms:b,maxSamples:I,samples:C}}function ex(i){const t=this;let e=null,n=0,s=!1,r=!1;const a=new Zi,o=new te,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){const g=u.clippingPlanes,v=u.clipIntersection,p=u.clipShadows,m=i.get(u);if(!s||g===null||g.length===0||r&&!p)r?h(null):c();else{const x=r?0:n,T=x*4;let b=m.clippingState||null;l.value=b,b=h(g,d,T,f);for(let I=0;I!==T;++I)b[I]=e[I];m.clippingState=b,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,g){const v=u!==null?u.length:0;let p=null;if(v!==0){if(p=l.value,g!==!0||p===null){const m=f+v*4,x=d.matrixWorldInverse;o.getNormalMatrix(x),(p===null||p.length<m)&&(p=new Float32Array(m));for(let T=0,b=f;T!==v;++T,b+=4)a.copy(u[T]).applyMatrix4(x,o),a.normal.toArray(p,b),p[b+3]=a.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,p}}const Ni=4,ah=[.125,.215,.35,.446,.526,.582],Ji=20,nx=256,lr=new xc,oh=new se;let Eo=null,To=0,Ao=0,Ro=!1;const ix=new q;class Ul{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){const{size:a=256,position:o=ix}=r;Eo=this._renderer.getRenderTarget(),To=this._renderer.getActiveCubeFace(),Ao=this._renderer.getActiveMipmapLevel(),Ro=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,s,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=hh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ch(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(Eo,To,Ao),this._renderer.xr.enabled=Ro,t.scissorTest=!1,Cs(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ls||t.mapping===Vs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Eo=this._renderer.getRenderTarget(),To=this._renderer.getActiveCubeFace(),Ao=this._renderer.getActiveMipmapLevel(),Ro=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:sn,minFilter:sn,generateMipmaps:!1,type:_i,format:Bn,colorSpace:Xs,depthBuffer:!1},s=lh(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=lh(t,e,n);const{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=sx(r)),this._blurMaterial=ax(r,t,e),this._ggxMaterial=rx(r,t,e)}return s}_compileMaterial(t){const e=new je(new an,t);this._renderer.compile(e,lr)}_sceneToCubeUV(t,e,n,s,r){const l=new wn(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(oh),u.toneMapping=Kn,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new je(new hs,new Us({name:"PMREM.Background",side:hn,depthWrite:!1,depthTest:!1})));const v=this._backgroundBox,p=v.material;let m=!1;const x=t.background;x?x.isColor&&(p.color.copy(x),t.background=null,m=!0):(p.color.copy(oh),m=!0);for(let T=0;T<6;T++){const b=T%3;b===0?(l.up.set(0,c[T],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[T],r.y,r.z)):b===1?(l.up.set(0,0,c[T]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[T],r.z)):(l.up.set(0,c[T],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[T]));const I=this._cubeSize;Cs(s,b*I,T>2?I:0,I,I),u.setRenderTarget(s),m&&u.render(v,l),u.render(t,l)}u.toneMapping=f,u.autoClear=d,t.background=x}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===ls||t.mapping===Vs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=hh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ch());const r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;const o=r.uniforms;o.envMap.value=t;const l=this._cubeSize;Cs(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,lr)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=n}_applyGGXFilter(t,e,n){const s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;const l=a.uniforms,c=n/(this._lodMeshes.length-1),h=e/(this._lodMeshes.length-1),u=Math.sqrt(c*c-h*h),d=0+c*1.25,f=u*d,{_lodMax:g}=this,v=this._sizeLods[n],p=3*v*(n>g-Ni?n-g+Ni:0),m=4*(this._cubeSize-v);l.envMap.value=t.texture,l.roughness.value=f,l.mipInt.value=g-e,Cs(r,p,m,3*v,2*v),s.setRenderTarget(r),s.render(o,lr),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=g-n,Cs(t,p,m,3*v,2*v),s.setRenderTarget(t),s.render(o,lr)}_blur(t,e,n,s,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&me("blur direction must be either latitudinal or longitudinal!");const h=3,u=this._lodMeshes[s];u.material=c;const d=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Ji-1),v=r/g,p=isFinite(r)?1+Math.floor(h*v):Ji;p>Ji&&qt(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Ji}`);const m=[];let x=0;for(let k=0;k<Ji;++k){const _=k/v,y=Math.exp(-_*_/2);m.push(y),k===0?x+=y:k<p&&(x+=2*y)}for(let k=0;k<m.length;k++)m[k]=m[k]/x;d.envMap.value=t.texture,d.samples.value=p,d.weights.value=m,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:T}=this;d.dTheta.value=g,d.mipInt.value=T-n;const b=this._sizeLods[s],I=3*b*(s>T-Ni?s-T+Ni:0),C=4*(this._cubeSize-b);Cs(e,I,C,3*b,2*b),l.setRenderTarget(e),l.render(u,lr)}}function sx(i){const t=[],e=[],n=[];let s=i;const r=i-Ni+1+ah.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);t.push(o);let l=1/o;a>i-Ni?l=ah[a-i+Ni-1]:a===0&&(l=0),e.push(l);const c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,v=3,p=2,m=1,x=new Float32Array(v*g*f),T=new Float32Array(p*g*f),b=new Float32Array(m*g*f);for(let C=0;C<f;C++){const k=C%3*2/3-1,_=C>2?0:-1,y=[k,_,0,k+2/3,_,0,k+2/3,_+1,0,k,_,0,k+2/3,_+1,0,k,_+1,0];x.set(y,v*g*C),T.set(d,p*g*C);const G=[C,C,C,C,C,C];b.set(G,m*g*C)}const I=new an;I.setAttribute("position",new zn(x,v)),I.setAttribute("uv",new zn(T,p)),I.setAttribute("faceIndex",new zn(b,m)),n.push(new je(I,null)),s>Ni&&s--}return{lodMeshes:n,sizeLods:t,sigmas:e}}function lh(i,t,e){const n=new Jn(i,t,e);return n.texture.mapping=Ba,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Cs(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function rx(i,t,e){return new Hn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:nx,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Ga(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function ax(i,t,e){const n=new Float32Array(Ji),s=new q(0,1,0);return new Hn({name:"SphericalGaussianBlur",defines:{n:Ji,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Ga(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function ch(){return new Hn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ga(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function hh(){return new Hn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ga(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function Ga(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}class Ud extends Jn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Cd(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new hs(5,5,5),r=new Hn({name:"CubemapFromEquirect",uniforms:js(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:hn,blending:gi});r.uniforms.tEquirect.value=e;const a=new je(s,r),o=e.minFilter;return e.minFilter===es&&(e.minFilter=sn),new fm(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}}function ox(i){let t=new WeakMap,e=new WeakMap,n=null;function s(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){const f=d.mapping;if(f===Za||f===Ka)if(t.has(d)){const g=t.get(d).texture;return o(g,d.mapping)}else{const g=d.image;if(g&&g.height>0){const v=new Ud(g.height);return v.fromEquirectangularTexture(i,d),t.set(d,v),d.addEventListener("dispose",c),o(v.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture){const f=d.mapping,g=f===Za||f===Ka,v=f===ls||f===Vs;if(g||v){let p=e.get(d);const m=p!==void 0?p.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return n===null&&(n=new Ul(i)),p=g?n.fromEquirectangular(d,p):n.fromCubemap(d,p),p.texture.pmremVersion=d.pmremVersion,e.set(d,p),p.texture;if(p!==void 0)return p.texture;{const x=d.image;return g&&x&&x.height>0||v&&x&&l(x)?(n===null&&(n=new Ul(i)),p=g?n.fromEquirectangular(d):n.fromCubemap(d),p.texture.pmremVersion=d.pmremVersion,e.set(d,p),d.addEventListener("dispose",h),p.texture):null}}}return d}function o(d,f){return f===Za?d.mapping=ls:f===Ka&&(d.mapping=Vs),d}function l(d){let f=0;const g=6;for(let v=0;v<g;v++)d[v]!==void 0&&f++;return f===g}function c(d){const f=d.target;f.removeEventListener("dispose",c);const g=t.get(f);g!==void 0&&(t.delete(f),g.dispose())}function h(d){const f=d.target;f.removeEventListener("dispose",h);const g=e.get(f);g!==void 0&&(e.delete(f),g.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function lx(i){const t={};function e(n){if(t[n]!==void 0)return t[n];const s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&Oa("WebGLRenderer: "+n+" extension not supported."),s}}}function cx(i,t,e,n){const s={},r=new WeakMap;function a(u){const d=u.target;d.index!==null&&t.remove(d.index);for(const g in d.attributes)t.remove(d.attributes[g]);d.removeEventListener("dispose",a),delete s[d.id];const f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,e.memory.geometries++),d}function l(u){const d=u.attributes;for(const f in d)t.update(d[f],i.ARRAY_BUFFER)}function c(u){const d=[],f=u.index,g=u.attributes.position;let v=0;if(g===void 0)return;if(f!==null){const x=f.array;v=f.version;for(let T=0,b=x.length;T<b;T+=3){const I=x[T+0],C=x[T+1],k=x[T+2];d.push(I,C,C,k,k,I)}}else{const x=g.array;v=g.version;for(let T=0,b=x.length/3-1;T<b;T+=3){const I=T+0,C=T+1,k=T+2;d.push(I,C,C,k,k,I)}}const p=new(g.count>=65535?Ad:Td)(d,1);p.version=v;const m=r.get(u);m&&t.remove(m),r.set(u,p)}function h(u){const d=r.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function hx(i,t,e){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){i.drawElements(n,f,r,d*a),e.update(f,n,1)}function c(d,f,g){g!==0&&(i.drawElementsInstanced(n,f,r,d*a,g),e.update(f,n,g))}function h(d,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,g);let p=0;for(let m=0;m<g;m++)p+=f[m];e.update(p,n,1)}function u(d,f,g,v){if(g===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<d.length;m++)c(d[m]/a,f[m],v[m]);else{p.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,v,0,g);let m=0;for(let x=0;x<g;x++)m+=f[x]*v[x];e.update(m,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function dx(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:me("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function ux(i,t,e){const n=new WeakMap,s=new Fe;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(o);if(d===void 0||d.count!==u){let G=function(){_.dispose(),n.delete(o),o.removeEventListener("dispose",G)};var f=G;d!==void 0&&d.texture.dispose();const g=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,p=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],x=o.morphAttributes.normal||[],T=o.morphAttributes.color||[];let b=0;g===!0&&(b=1),v===!0&&(b=2),p===!0&&(b=3);let I=o.attributes.position.count*b,C=1;I>t.maxTextureSize&&(C=Math.ceil(I/t.maxTextureSize),I=t.maxTextureSize);const k=new Float32Array(I*C*4*u),_=new Sd(k,I,C,u);_.type=On,_.needsUpdate=!0;const y=b*4;for(let S=0;S<u;S++){const N=m[S],w=x[S],B=T[S],A=I*C*4*S;for(let z=0;z<N.count;z++){const F=z*y;g===!0&&(s.fromBufferAttribute(N,z),k[A+F+0]=s.x,k[A+F+1]=s.y,k[A+F+2]=s.z,k[A+F+3]=0),v===!0&&(s.fromBufferAttribute(w,z),k[A+F+4]=s.x,k[A+F+5]=s.y,k[A+F+6]=s.z,k[A+F+7]=0),p===!0&&(s.fromBufferAttribute(B,z),k[A+F+8]=s.x,k[A+F+9]=s.y,k[A+F+10]=s.z,k[A+F+11]=B.itemSize===4?s.w:1)}}d={count:u,texture:_,size:new Jt(I,C)},n.set(o,d),o.addEventListener("dispose",G)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let g=0;for(let p=0;p<c.length;p++)g+=c[p];const v=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(i,"morphTargetBaseInfluence",v),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function fx(i,t,e,n,s){let r=new WeakMap;function a(c){const h=s.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){const f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function l(c){const h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}const px={[ld]:"LINEAR_TONE_MAPPING",[cd]:"REINHARD_TONE_MAPPING",[hd]:"CINEON_TONE_MAPPING",[ec]:"ACES_FILMIC_TONE_MAPPING",[ud]:"AGX_TONE_MAPPING",[fd]:"NEUTRAL_TONE_MAPPING",[dd]:"CUSTOM_TONE_MAPPING"};function mx(i,t,e,n,s){const r=new Jn(t,e,{type:i,depthBuffer:n,stencilBuffer:s}),a=new Jn(t,e,{type:_i,depthBuffer:!1,stencilBuffer:!1}),o=new an;o.setAttribute("position",new Ie([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new Ie([0,2,0,0,2,0],2));const l=new rm({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),c=new je(o,l),h=new xc(-1,1,1,-1,0,1);let u=null,d=null,f=!1,g,v=null,p=[],m=!1;this.setSize=function(x,T){r.setSize(x,T),a.setSize(x,T);for(let b=0;b<p.length;b++){const I=p[b];I.setSize&&I.setSize(x,T)}},this.setEffects=function(x){p=x,m=p.length>0&&p[0].isRenderPass===!0;const T=r.width,b=r.height;for(let I=0;I<p.length;I++){const C=p[I];C.setSize&&C.setSize(T,b)}},this.begin=function(x,T){if(f||x.toneMapping===Kn&&p.length===0)return!1;if(v=T,T!==null){const b=T.width,I=T.height;(r.width!==b||r.height!==I)&&this.setSize(b,I)}return m===!1&&x.setRenderTarget(r),g=x.toneMapping,x.toneMapping=Kn,!0},this.hasRenderPass=function(){return m},this.end=function(x,T){x.toneMapping=g,f=!0;let b=r,I=a;for(let C=0;C<p.length;C++){const k=p[C];if(k.enabled!==!1&&(k.render(x,I,b,T),k.needsSwap!==!1)){const _=b;b=I,I=_}}if(u!==x.outputColorSpace||d!==x.toneMapping){u=x.outputColorSpace,d=x.toneMapping,l.defines={},ue.getTransfer(u)===be&&(l.defines.SRGB_TRANSFER="");const C=px[d];C&&(l.defines[C]=""),l.needsUpdate=!0}l.uniforms.tDiffuse.value=b.texture,x.setRenderTarget(v),x.render(c,h),v=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){r.dispose(),a.dispose(),o.dispose(),l.dispose()}}const kd=new rn,kl=new Er(1,1),Fd=new Sd,Od=new kp,Bd=new Cd,dh=[],uh=[],fh=new Float32Array(16),ph=new Float32Array(9),mh=new Float32Array(4);function Js(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=dh[s];if(r===void 0&&(r=new Float32Array(s),dh[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function Ve(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function We(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Va(i,t){let e=uh[t];e===void 0&&(e=new Int32Array(t),uh[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function gx(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function xx(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ve(e,t))return;i.uniform2fv(this.addr,t),We(e,t)}}function vx(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ve(e,t))return;i.uniform3fv(this.addr,t),We(e,t)}}function _x(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ve(e,t))return;i.uniform4fv(this.addr,t),We(e,t)}}function Mx(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ve(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),We(e,t)}else{if(Ve(e,n))return;mh.set(n),i.uniformMatrix2fv(this.addr,!1,mh),We(e,n)}}function yx(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ve(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),We(e,t)}else{if(Ve(e,n))return;ph.set(n),i.uniformMatrix3fv(this.addr,!1,ph),We(e,n)}}function bx(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ve(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),We(e,t)}else{if(Ve(e,n))return;fh.set(n),i.uniformMatrix4fv(this.addr,!1,fh),We(e,n)}}function Sx(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function wx(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ve(e,t))return;i.uniform2iv(this.addr,t),We(e,t)}}function Ex(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ve(e,t))return;i.uniform3iv(this.addr,t),We(e,t)}}function Tx(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ve(e,t))return;i.uniform4iv(this.addr,t),We(e,t)}}function Ax(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Rx(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ve(e,t))return;i.uniform2uiv(this.addr,t),We(e,t)}}function Cx(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ve(e,t))return;i.uniform3uiv(this.addr,t),We(e,t)}}function Ix(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ve(e,t))return;i.uniform4uiv(this.addr,t),We(e,t)}}function Px(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(kl.compareFunction=e.isReversedDepthBuffer()?hc:cc,r=kl):r=kd,e.setTexture2D(t||r,s)}function Lx(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Od,s)}function Dx(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Bd,s)}function Nx(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Fd,s)}function Ux(i){switch(i){case 5126:return gx;case 35664:return xx;case 35665:return vx;case 35666:return _x;case 35674:return Mx;case 35675:return yx;case 35676:return bx;case 5124:case 35670:return Sx;case 35667:case 35671:return wx;case 35668:case 35672:return Ex;case 35669:case 35673:return Tx;case 5125:return Ax;case 36294:return Rx;case 36295:return Cx;case 36296:return Ix;case 35678:case 36198:case 36298:case 36306:case 35682:return Px;case 35679:case 36299:case 36307:return Lx;case 35680:case 36300:case 36308:case 36293:return Dx;case 36289:case 36303:case 36311:case 36292:return Nx}}function kx(i,t){i.uniform1fv(this.addr,t)}function Fx(i,t){const e=Js(t,this.size,2);i.uniform2fv(this.addr,e)}function Ox(i,t){const e=Js(t,this.size,3);i.uniform3fv(this.addr,e)}function Bx(i,t){const e=Js(t,this.size,4);i.uniform4fv(this.addr,e)}function zx(i,t){const e=Js(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Hx(i,t){const e=Js(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Gx(i,t){const e=Js(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Vx(i,t){i.uniform1iv(this.addr,t)}function Wx(i,t){i.uniform2iv(this.addr,t)}function Xx(i,t){i.uniform3iv(this.addr,t)}function jx(i,t){i.uniform4iv(this.addr,t)}function qx(i,t){i.uniform1uiv(this.addr,t)}function Yx(i,t){i.uniform2uiv(this.addr,t)}function Zx(i,t){i.uniform3uiv(this.addr,t)}function Kx(i,t){i.uniform4uiv(this.addr,t)}function Jx(i,t,e){const n=this.cache,s=t.length,r=Va(e,s);Ve(n,r)||(i.uniform1iv(this.addr,r),We(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=kl:a=kd;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function $x(i,t,e){const n=this.cache,s=t.length,r=Va(e,s);Ve(n,r)||(i.uniform1iv(this.addr,r),We(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Od,r[a])}function Qx(i,t,e){const n=this.cache,s=t.length,r=Va(e,s);Ve(n,r)||(i.uniform1iv(this.addr,r),We(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||Bd,r[a])}function tv(i,t,e){const n=this.cache,s=t.length,r=Va(e,s);Ve(n,r)||(i.uniform1iv(this.addr,r),We(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Fd,r[a])}function ev(i){switch(i){case 5126:return kx;case 35664:return Fx;case 35665:return Ox;case 35666:return Bx;case 35674:return zx;case 35675:return Hx;case 35676:return Gx;case 5124:case 35670:return Vx;case 35667:case 35671:return Wx;case 35668:case 35672:return Xx;case 35669:case 35673:return jx;case 5125:return qx;case 36294:return Yx;case 36295:return Zx;case 36296:return Kx;case 35678:case 36198:case 36298:case 36306:case 35682:return Jx;case 35679:case 36299:case 36307:return $x;case 35680:case 36300:case 36308:case 36293:return Qx;case 36289:case 36303:case 36311:case 36292:return tv}}class nv{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Ux(e.type)}}class iv{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=ev(e.type)}}class sv{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(t,e[o.id],n)}}}const Co=/(\w+)(\])?(\[|\.)?/g;function gh(i,t){i.seq.push(t),i.map[t.id]=t}function rv(i,t,e){const n=i.name,s=n.length;for(Co.lastIndex=0;;){const r=Co.exec(n),a=Co.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){gh(e,c===void 0?new nv(o,i,t):new iv(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new sv(o),gh(e,u)),e=u}}}class Ra{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);rv(o,l,this)}const s=[],r=[];for(const a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const a=t[s];a.id in e&&n.push(a)}return n}}function xh(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const av=37297;let ov=0;function lv(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const vh=new te;function cv(i){ue._getMatrix(vh,ue.workingColorSpace,i);const t=`mat3( ${vh.elements.map(e=>e.toFixed(4))} )`;switch(ue.getTransfer(i)){case ka:return[t,"LinearTransferOETF"];case be:return[t,"sRGBTransferOETF"];default:return qt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function _h(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+lv(i.getShaderSource(t),o)}else return r}function hv(i,t){const e=cv(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}const dv={[ld]:"Linear",[cd]:"Reinhard",[hd]:"Cineon",[ec]:"ACESFilmic",[ud]:"AgX",[fd]:"Neutral",[dd]:"Custom"};function uv(i,t){const e=dv[t];return e===void 0?(qt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const ca=new q;function fv(){ue.getLuminanceCoefficients(ca);const i=ca.x.toFixed(4),t=ca.y.toFixed(4),e=ca.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function pv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(mr).join(`
`)}function mv(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function gv(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function mr(i){return i!==""}function Mh(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function yh(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const xv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Fl(i){return i.replace(xv,_v)}const vv=new Map;function _v(i,t){let e=ne[t];if(e===void 0){const n=vv.get(t);if(n!==void 0)e=ne[n],qt('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Fl(e)}const Mv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function bh(i){return i.replace(Mv,yv)}function yv(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Sh(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}const bv={[ba]:"SHADOWMAP_TYPE_PCF",[pr]:"SHADOWMAP_TYPE_VSM"};function Sv(i){return bv[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const wv={[ls]:"ENVMAP_TYPE_CUBE",[Vs]:"ENVMAP_TYPE_CUBE",[Ba]:"ENVMAP_TYPE_CUBE_UV"};function Ev(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":wv[i.envMapMode]||"ENVMAP_TYPE_CUBE"}const Tv={[Vs]:"ENVMAP_MODE_REFRACTION"};function Av(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Tv[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Rv={[od]:"ENVMAP_BLENDING_MULTIPLY",[pp]:"ENVMAP_BLENDING_MIX",[mp]:"ENVMAP_BLENDING_ADD"};function Cv(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Rv[i.combine]||"ENVMAP_BLENDING_NONE"}function Iv(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function Pv(i,t,e,n){const s=i.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=Sv(e),c=Ev(e),h=Av(e),u=Cv(e),d=Iv(e),f=pv(e),g=mv(r),v=s.createProgram();let p,m,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(mr).join(`
`),p.length>0&&(p+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(mr).join(`
`),m.length>0&&(m+=`
`)):(p=[Sh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(mr).join(`
`),m=[Sh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Kn?"#define TONE_MAPPING":"",e.toneMapping!==Kn?ne.tonemapping_pars_fragment:"",e.toneMapping!==Kn?uv("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ne.colorspace_pars_fragment,hv("linearToOutputTexel",e.outputColorSpace),fv(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(mr).join(`
`)),a=Fl(a),a=Mh(a,e),a=yh(a,e),o=Fl(o),o=Mh(o,e),o=yh(o,e),a=bh(a),o=bh(o),e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,p=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,m=["#define varying in",e.glslVersion===Uc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Uc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const T=x+p+a,b=x+m+o,I=xh(s,s.VERTEX_SHADER,T),C=xh(s,s.FRAGMENT_SHADER,b);s.attachShader(v,I),s.attachShader(v,C),e.index0AttributeName!==void 0?s.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function k(S){if(i.debug.checkShaderErrors){const N=s.getProgramInfoLog(v)||"",w=s.getShaderInfoLog(I)||"",B=s.getShaderInfoLog(C)||"",A=N.trim(),z=w.trim(),F=B.trim();let Q=!0,L=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(Q=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,v,I,C);else{const R=_h(s,I,"vertex"),D=_h(s,C,"fragment");me("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+S.name+`
Material Type: `+S.type+`

Program Info Log: `+A+`
`+R+`
`+D)}else A!==""?qt("WebGLProgram: Program Info Log:",A):(z===""||F==="")&&(L=!1);L&&(S.diagnostics={runnable:Q,programLog:A,vertexShader:{log:z,prefix:p},fragmentShader:{log:F,prefix:m}})}s.deleteShader(I),s.deleteShader(C),_=new Ra(s,v),y=gv(s,v)}let _;this.getUniforms=function(){return _===void 0&&k(this),_};let y;this.getAttributes=function(){return y===void 0&&k(this),y};let G=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return G===!1&&(G=s.getProgramParameter(v,av)),G},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=ov++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=I,this.fragmentShader=C,this}let Lv=0;class Dv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new Nv(t),e.set(t,n)),n}}class Nv{constructor(t){this.id=Lv++,this.code=t,this.usedTimes=0}}function Uv(i,t,e,n,s,r){const a=new wd,o=new Dv,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer;let d=n.precision;const f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(_){return l.add(_),_===0?"uv":`uv${_}`}function v(_,y,G,S,N){const w=S.fog,B=N.geometry,A=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?S.environment:null,z=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,F=t.get(_.envMap||A,z),Q=F&&F.mapping===Ba?F.image.height:null,L=f[_.type];_.precision!==null&&(d=n.getMaxPrecision(_.precision),d!==_.precision&&qt("WebGLProgram.getParameters:",_.precision,"not supported, using",d,"instead."));const R=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,D=R!==void 0?R.length:0;let U=0;B.morphAttributes.position!==void 0&&(U=1),B.morphAttributes.normal!==void 0&&(U=2),B.morphAttributes.color!==void 0&&(U=3);let nt,ft,Tt,K;if(L){const $t=qn[L];nt=$t.vertexShader,ft=$t.fragmentShader}else nt=_.vertexShader,ft=_.fragmentShader,o.update(_),Tt=o.getVertexShaderID(_),K=o.getFragmentShaderID(_);const lt=i.getRenderTarget(),rt=i.state.buffers.depth.getReversed(),xt=N.isInstancedMesh===!0,gt=N.isBatchedMesh===!0,Ct=!!_.map,le=!!_.matcap,Ot=!!F,Vt=!!_.aoMap,Mt=!!_.lightMap,At=!!_.bumpMap,zt=!!_.normalMap,O=!!_.displacementMap,re=!!_.emissiveMap,Yt=!!_.metalnessMap,Zt=!!_.roughnessMap,yt=_.anisotropy>0,P=_.clearcoat>0,M=_.dispersion>0,W=_.iridescence>0,it=_.sheen>0,at=_.transmission>0,$=yt&&!!_.anisotropyMap,Pt=P&&!!_.clearcoatMap,_t=P&&!!_.clearcoatNormalMap,Ht=P&&!!_.clearcoatRoughnessMap,Gt=W&&!!_.iridescenceMap,dt=W&&!!_.iridescenceThicknessMap,pt=it&&!!_.sheenColorMap,Dt=it&&!!_.sheenRoughnessMap,Nt=!!_.specularMap,Rt=!!_.specularColorMap,Kt=!!_.specularIntensityMap,V=at&&!!_.transmissionMap,vt=at&&!!_.thicknessMap,mt=!!_.gradientMap,St=!!_.alphaMap,ut=_.alphaTest>0,et=!!_.alphaHash,Lt=!!_.extensions;let Xt=Kn;_.toneMapped&&(lt===null||lt.isXRRenderTarget===!0)&&(Xt=i.toneMapping);const fe={shaderID:L,shaderType:_.type,shaderName:_.name,vertexShader:nt,fragmentShader:ft,defines:_.defines,customVertexShaderID:Tt,customFragmentShaderID:K,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:d,batching:gt,batchingColor:gt&&N._colorsTexture!==null,instancing:xt,instancingColor:xt&&N.instanceColor!==null,instancingMorph:xt&&N.morphTexture!==null,outputColorSpace:lt===null?i.outputColorSpace:lt.isXRRenderTarget===!0?lt.texture.colorSpace:Xs,alphaToCoverage:!!_.alphaToCoverage,map:Ct,matcap:le,envMap:Ot,envMapMode:Ot&&F.mapping,envMapCubeUVHeight:Q,aoMap:Vt,lightMap:Mt,bumpMap:At,normalMap:zt,displacementMap:O,emissiveMap:re,normalMapObjectSpace:zt&&_.normalMapType===vp,normalMapTangentSpace:zt&&_.normalMapType===yd,metalnessMap:Yt,roughnessMap:Zt,anisotropy:yt,anisotropyMap:$,clearcoat:P,clearcoatMap:Pt,clearcoatNormalMap:_t,clearcoatRoughnessMap:Ht,dispersion:M,iridescence:W,iridescenceMap:Gt,iridescenceThicknessMap:dt,sheen:it,sheenColorMap:pt,sheenRoughnessMap:Dt,specularMap:Nt,specularColorMap:Rt,specularIntensityMap:Kt,transmission:at,transmissionMap:V,thicknessMap:vt,gradientMap:mt,opaque:_.transparent===!1&&_.blending===Fs&&_.alphaToCoverage===!1,alphaMap:St,alphaTest:ut,alphaHash:et,combine:_.combine,mapUv:Ct&&g(_.map.channel),aoMapUv:Vt&&g(_.aoMap.channel),lightMapUv:Mt&&g(_.lightMap.channel),bumpMapUv:At&&g(_.bumpMap.channel),normalMapUv:zt&&g(_.normalMap.channel),displacementMapUv:O&&g(_.displacementMap.channel),emissiveMapUv:re&&g(_.emissiveMap.channel),metalnessMapUv:Yt&&g(_.metalnessMap.channel),roughnessMapUv:Zt&&g(_.roughnessMap.channel),anisotropyMapUv:$&&g(_.anisotropyMap.channel),clearcoatMapUv:Pt&&g(_.clearcoatMap.channel),clearcoatNormalMapUv:_t&&g(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ht&&g(_.clearcoatRoughnessMap.channel),iridescenceMapUv:Gt&&g(_.iridescenceMap.channel),iridescenceThicknessMapUv:dt&&g(_.iridescenceThicknessMap.channel),sheenColorMapUv:pt&&g(_.sheenColorMap.channel),sheenRoughnessMapUv:Dt&&g(_.sheenRoughnessMap.channel),specularMapUv:Nt&&g(_.specularMap.channel),specularColorMapUv:Rt&&g(_.specularColorMap.channel),specularIntensityMapUv:Kt&&g(_.specularIntensityMap.channel),transmissionMapUv:V&&g(_.transmissionMap.channel),thicknessMapUv:vt&&g(_.thicknessMap.channel),alphaMapUv:St&&g(_.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(zt||yt),vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!B.attributes.uv&&(Ct||St),fog:!!w,useFog:_.fog===!0,fogExp2:!!w&&w.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||B.attributes.normal===void 0&&zt===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:rt,skinning:N.isSkinnedMesh===!0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:D,morphTextureStride:U,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&G.length>0,shadowMapType:i.shadowMap.type,toneMapping:Xt,decodeVideoTexture:Ct&&_.map.isVideoTexture===!0&&ue.getTransfer(_.map.colorSpace)===be,decodeVideoTextureEmissive:re&&_.emissiveMap.isVideoTexture===!0&&ue.getTransfer(_.emissiveMap.colorSpace)===be,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Nn,flipSided:_.side===hn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Lt&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Lt&&_.extensions.multiDraw===!0||gt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return fe.vertexUv1s=l.has(1),fe.vertexUv2s=l.has(2),fe.vertexUv3s=l.has(3),l.clear(),fe}function p(_){const y=[];if(_.shaderID?y.push(_.shaderID):(y.push(_.customVertexShaderID),y.push(_.customFragmentShaderID)),_.defines!==void 0)for(const G in _.defines)y.push(G),y.push(_.defines[G]);return _.isRawShaderMaterial===!1&&(m(y,_),x(y,_),y.push(i.outputColorSpace)),y.push(_.customProgramCacheKey),y.join()}function m(_,y){_.push(y.precision),_.push(y.outputColorSpace),_.push(y.envMapMode),_.push(y.envMapCubeUVHeight),_.push(y.mapUv),_.push(y.alphaMapUv),_.push(y.lightMapUv),_.push(y.aoMapUv),_.push(y.bumpMapUv),_.push(y.normalMapUv),_.push(y.displacementMapUv),_.push(y.emissiveMapUv),_.push(y.metalnessMapUv),_.push(y.roughnessMapUv),_.push(y.anisotropyMapUv),_.push(y.clearcoatMapUv),_.push(y.clearcoatNormalMapUv),_.push(y.clearcoatRoughnessMapUv),_.push(y.iridescenceMapUv),_.push(y.iridescenceThicknessMapUv),_.push(y.sheenColorMapUv),_.push(y.sheenRoughnessMapUv),_.push(y.specularMapUv),_.push(y.specularColorMapUv),_.push(y.specularIntensityMapUv),_.push(y.transmissionMapUv),_.push(y.thicknessMapUv),_.push(y.combine),_.push(y.fogExp2),_.push(y.sizeAttenuation),_.push(y.morphTargetsCount),_.push(y.morphAttributeCount),_.push(y.numDirLights),_.push(y.numPointLights),_.push(y.numSpotLights),_.push(y.numSpotLightMaps),_.push(y.numHemiLights),_.push(y.numRectAreaLights),_.push(y.numDirLightShadows),_.push(y.numPointLightShadows),_.push(y.numSpotLightShadows),_.push(y.numSpotLightShadowsWithMaps),_.push(y.numLightProbes),_.push(y.shadowMapType),_.push(y.toneMapping),_.push(y.numClippingPlanes),_.push(y.numClipIntersection),_.push(y.depthPacking)}function x(_,y){a.disableAll(),y.instancing&&a.enable(0),y.instancingColor&&a.enable(1),y.instancingMorph&&a.enable(2),y.matcap&&a.enable(3),y.envMap&&a.enable(4),y.normalMapObjectSpace&&a.enable(5),y.normalMapTangentSpace&&a.enable(6),y.clearcoat&&a.enable(7),y.iridescence&&a.enable(8),y.alphaTest&&a.enable(9),y.vertexColors&&a.enable(10),y.vertexAlphas&&a.enable(11),y.vertexUv1s&&a.enable(12),y.vertexUv2s&&a.enable(13),y.vertexUv3s&&a.enable(14),y.vertexTangents&&a.enable(15),y.anisotropy&&a.enable(16),y.alphaHash&&a.enable(17),y.batching&&a.enable(18),y.dispersion&&a.enable(19),y.batchingColor&&a.enable(20),y.gradientMap&&a.enable(21),_.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.reversedDepthBuffer&&a.enable(4),y.skinning&&a.enable(5),y.morphTargets&&a.enable(6),y.morphNormals&&a.enable(7),y.morphColors&&a.enable(8),y.premultipliedAlpha&&a.enable(9),y.shadowMapEnabled&&a.enable(10),y.doubleSided&&a.enable(11),y.flipSided&&a.enable(12),y.useDepthPacking&&a.enable(13),y.dithering&&a.enable(14),y.transmission&&a.enable(15),y.sheen&&a.enable(16),y.opaque&&a.enable(17),y.pointsUvs&&a.enable(18),y.decodeVideoTexture&&a.enable(19),y.decodeVideoTextureEmissive&&a.enable(20),y.alphaToCoverage&&a.enable(21),_.push(a.mask)}function T(_){const y=f[_.type];let G;if(y){const S=qn[y];G=nm.clone(S.uniforms)}else G=_.uniforms;return G}function b(_,y){let G=h.get(y);return G!==void 0?++G.usedTimes:(G=new Pv(i,y,_,s),c.push(G),h.set(y,G)),G}function I(_){if(--_.usedTimes===0){const y=c.indexOf(_);c[y]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function C(_){o.remove(_)}function k(){o.dispose()}return{getParameters:v,getProgramCacheKey:p,getUniforms:T,acquireProgram:b,releaseProgram:I,releaseShaderCache:C,programs:c,dispose:k}}function kv(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Fv(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function wh(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Eh(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,g,v,p,m){let x=i[t];return x===void 0?(x={id:d.id,object:d,geometry:f,material:g,materialVariant:a(d),groupOrder:v,renderOrder:d.renderOrder,z:p,group:m},i[t]=x):(x.id=d.id,x.object=d,x.geometry=f,x.material=g,x.materialVariant=a(d),x.groupOrder=v,x.renderOrder=d.renderOrder,x.z=p,x.group=m),t++,x}function l(d,f,g,v,p,m){const x=o(d,f,g,v,p,m);g.transmission>0?n.push(x):g.transparent===!0?s.push(x):e.push(x)}function c(d,f,g,v,p,m){const x=o(d,f,g,v,p,m);g.transmission>0?n.unshift(x):g.transparent===!0?s.unshift(x):e.unshift(x)}function h(d,f){e.length>1&&e.sort(d||Fv),n.length>1&&n.sort(f||wh),s.length>1&&s.sort(f||wh)}function u(){for(let d=t,f=i.length;d<f;d++){const g=i[d];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function Ov(){let i=new WeakMap;function t(n,s){const r=i.get(n);let a;return r===void 0?(a=new Eh,i.set(n,[a])):s>=r.length?(a=new Eh,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function Bv(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new q,color:new se};break;case"SpotLight":e={position:new q,direction:new q,color:new se,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new q,color:new se,distance:0,decay:0};break;case"HemisphereLight":e={direction:new q,skyColor:new se,groundColor:new se};break;case"RectAreaLight":e={color:new se,position:new q,halfWidth:new q,halfHeight:new q};break}return i[t.id]=e,e}}}function zv(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Jt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Jt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Jt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let Hv=0;function Gv(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Vv(i){const t=new Bv,e=zv(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new q);const s=new q,r=new Ce,a=new Ce;function o(c){let h=0,u=0,d=0;for(let y=0;y<9;y++)n.probe[y].set(0,0,0);let f=0,g=0,v=0,p=0,m=0,x=0,T=0,b=0,I=0,C=0,k=0;c.sort(Gv);for(let y=0,G=c.length;y<G;y++){const S=c[y],N=S.color,w=S.intensity,B=S.distance;let A=null;if(S.shadow&&S.shadow.map&&(S.shadow.map.texture.format===Ws?A=S.shadow.map.texture:A=S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)h+=N.r*w,u+=N.g*w,d+=N.b*w;else if(S.isLightProbe){for(let z=0;z<9;z++)n.probe[z].addScaledVector(S.sh.coefficients[z],w);k++}else if(S.isDirectionalLight){const z=t.get(S);if(z.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){const F=S.shadow,Q=e.get(S);Q.shadowIntensity=F.intensity,Q.shadowBias=F.bias,Q.shadowNormalBias=F.normalBias,Q.shadowRadius=F.radius,Q.shadowMapSize=F.mapSize,n.directionalShadow[f]=Q,n.directionalShadowMap[f]=A,n.directionalShadowMatrix[f]=S.shadow.matrix,x++}n.directional[f]=z,f++}else if(S.isSpotLight){const z=t.get(S);z.position.setFromMatrixPosition(S.matrixWorld),z.color.copy(N).multiplyScalar(w),z.distance=B,z.coneCos=Math.cos(S.angle),z.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),z.decay=S.decay,n.spot[v]=z;const F=S.shadow;if(S.map&&(n.spotLightMap[I]=S.map,I++,F.updateMatrices(S),S.castShadow&&C++),n.spotLightMatrix[v]=F.matrix,S.castShadow){const Q=e.get(S);Q.shadowIntensity=F.intensity,Q.shadowBias=F.bias,Q.shadowNormalBias=F.normalBias,Q.shadowRadius=F.radius,Q.shadowMapSize=F.mapSize,n.spotShadow[v]=Q,n.spotShadowMap[v]=A,b++}v++}else if(S.isRectAreaLight){const z=t.get(S);z.color.copy(N).multiplyScalar(w),z.halfWidth.set(S.width*.5,0,0),z.halfHeight.set(0,S.height*.5,0),n.rectArea[p]=z,p++}else if(S.isPointLight){const z=t.get(S);if(z.color.copy(S.color).multiplyScalar(S.intensity),z.distance=S.distance,z.decay=S.decay,S.castShadow){const F=S.shadow,Q=e.get(S);Q.shadowIntensity=F.intensity,Q.shadowBias=F.bias,Q.shadowNormalBias=F.normalBias,Q.shadowRadius=F.radius,Q.shadowMapSize=F.mapSize,Q.shadowCameraNear=F.camera.near,Q.shadowCameraFar=F.camera.far,n.pointShadow[g]=Q,n.pointShadowMap[g]=A,n.pointShadowMatrix[g]=S.shadow.matrix,T++}n.point[g]=z,g++}else if(S.isHemisphereLight){const z=t.get(S);z.skyColor.copy(S.color).multiplyScalar(w),z.groundColor.copy(S.groundColor).multiplyScalar(w),n.hemi[m]=z,m++}}p>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Et.LTC_FLOAT_1,n.rectAreaLTC2=Et.LTC_FLOAT_2):(n.rectAreaLTC1=Et.LTC_HALF_1,n.rectAreaLTC2=Et.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const _=n.hash;(_.directionalLength!==f||_.pointLength!==g||_.spotLength!==v||_.rectAreaLength!==p||_.hemiLength!==m||_.numDirectionalShadows!==x||_.numPointShadows!==T||_.numSpotShadows!==b||_.numSpotMaps!==I||_.numLightProbes!==k)&&(n.directional.length=f,n.spot.length=v,n.rectArea.length=p,n.point.length=g,n.hemi.length=m,n.directionalShadow.length=x,n.directionalShadowMap.length=x,n.pointShadow.length=T,n.pointShadowMap.length=T,n.spotShadow.length=b,n.spotShadowMap.length=b,n.directionalShadowMatrix.length=x,n.pointShadowMatrix.length=T,n.spotLightMatrix.length=b+I-C,n.spotLightMap.length=I,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=k,_.directionalLength=f,_.pointLength=g,_.spotLength=v,_.rectAreaLength=p,_.hemiLength=m,_.numDirectionalShadows=x,_.numPointShadows=T,_.numSpotShadows=b,_.numSpotMaps=I,_.numLightProbes=k,n.version=Hv++)}function l(c,h){let u=0,d=0,f=0,g=0,v=0;const p=h.matrixWorldInverse;for(let m=0,x=c.length;m<x;m++){const T=c[m];if(T.isDirectionalLight){const b=n.directional[u];b.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(p),u++}else if(T.isSpotLight){const b=n.spot[f];b.position.setFromMatrixPosition(T.matrixWorld),b.position.applyMatrix4(p),b.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(p),f++}else if(T.isRectAreaLight){const b=n.rectArea[g];b.position.setFromMatrixPosition(T.matrixWorld),b.position.applyMatrix4(p),a.identity(),r.copy(T.matrixWorld),r.premultiply(p),a.extractRotation(r),b.halfWidth.set(T.width*.5,0,0),b.halfHeight.set(0,T.height*.5,0),b.halfWidth.applyMatrix4(a),b.halfHeight.applyMatrix4(a),g++}else if(T.isPointLight){const b=n.point[d];b.position.setFromMatrixPosition(T.matrixWorld),b.position.applyMatrix4(p),d++}else if(T.isHemisphereLight){const b=n.hemi[v];b.direction.setFromMatrixPosition(T.matrixWorld),b.direction.transformDirection(p),v++}}}return{setup:o,setupView:l,state:n}}function Th(i){const t=new Vv(i),e=[],n=[];function s(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Wv(i){let t=new WeakMap;function e(s,r=0){const a=t.get(s);let o;return a===void 0?(o=new Th(i),t.set(s,[o])):r>=a.length?(o=new Th(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}const Xv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,jv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,qv=[new q(1,0,0),new q(-1,0,0),new q(0,1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1)],Yv=[new q(0,-1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1),new q(0,-1,0),new q(0,-1,0)],Ah=new Ce,cr=new q,Io=new q;function Zv(i,t,e){let n=new fc;const s=new Jt,r=new Jt,a=new Fe,o=new om,l=new lm,c={},h=e.maxTextureSize,u={[Fi]:hn,[hn]:Fi,[Nn]:Nn},d=new Hn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Jt},radius:{value:4}},vertexShader:Xv,fragmentShader:jv}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const g=new an;g.setAttribute("position",new zn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new je(g,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ba;let m=this.type;this.render=function(C,k,_){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||C.length===0)return;this.type===ad&&(qt("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),this.type=ba);const y=i.getRenderTarget(),G=i.getActiveCubeFace(),S=i.getActiveMipmapLevel(),N=i.state;N.setBlending(gi),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const w=m!==this.type;w&&k.traverse(function(B){B.material&&(Array.isArray(B.material)?B.material.forEach(A=>A.needsUpdate=!0):B.material.needsUpdate=!0)});for(let B=0,A=C.length;B<A;B++){const z=C[B],F=z.shadow;if(F===void 0){qt("WebGLShadowMap:",z,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;s.copy(F.mapSize);const Q=F.getFrameExtents();s.multiply(Q),r.copy(F.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/Q.x),s.x=r.x*Q.x,F.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/Q.y),s.y=r.y*Q.y,F.mapSize.y=r.y));const L=i.state.buffers.depth.getReversed();if(F.camera._reversedDepth=L,F.map===null||w===!0){if(F.map!==null&&(F.map.depthTexture!==null&&(F.map.depthTexture.dispose(),F.map.depthTexture=null),F.map.dispose()),this.type===pr){if(z.isPointLight){qt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}F.map=new Jn(s.x,s.y,{format:Ws,type:_i,minFilter:sn,magFilter:sn,generateMipmaps:!1}),F.map.texture.name=z.name+".shadowMap",F.map.depthTexture=new Er(s.x,s.y,On),F.map.depthTexture.name=z.name+".shadowMapDepth",F.map.depthTexture.format=Mi,F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=Je,F.map.depthTexture.magFilter=Je}else z.isPointLight?(F.map=new Ud(s.x),F.map.depthTexture=new tm(s.x,Qn)):(F.map=new Jn(s.x,s.y),F.map.depthTexture=new Er(s.x,s.y,Qn)),F.map.depthTexture.name=z.name+".shadowMap",F.map.depthTexture.format=Mi,this.type===ba?(F.map.depthTexture.compareFunction=L?hc:cc,F.map.depthTexture.minFilter=sn,F.map.depthTexture.magFilter=sn):(F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=Je,F.map.depthTexture.magFilter=Je);F.camera.updateProjectionMatrix()}const R=F.map.isWebGLCubeRenderTarget?6:1;for(let D=0;D<R;D++){if(F.map.isWebGLCubeRenderTarget)i.setRenderTarget(F.map,D),i.clear();else{D===0&&(i.setRenderTarget(F.map),i.clear());const U=F.getViewport(D);a.set(r.x*U.x,r.y*U.y,r.x*U.z,r.y*U.w),N.viewport(a)}if(z.isPointLight){const U=F.camera,nt=F.matrix,ft=z.distance||U.far;ft!==U.far&&(U.far=ft,U.updateProjectionMatrix()),cr.setFromMatrixPosition(z.matrixWorld),U.position.copy(cr),Io.copy(U.position),Io.add(qv[D]),U.up.copy(Yv[D]),U.lookAt(Io),U.updateMatrixWorld(),nt.makeTranslation(-cr.x,-cr.y,-cr.z),Ah.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),F._frustum.setFromProjectionMatrix(Ah,U.coordinateSystem,U.reversedDepth)}else F.updateMatrices(z);n=F.getFrustum(),b(k,_,F.camera,z,this.type)}F.isPointLightShadow!==!0&&this.type===pr&&x(F,_),F.needsUpdate=!1}m=this.type,p.needsUpdate=!1,i.setRenderTarget(y,G,S)};function x(C,k){const _=t.update(v);d.defines.VSM_SAMPLES!==C.blurSamples&&(d.defines.VSM_SAMPLES=C.blurSamples,f.defines.VSM_SAMPLES=C.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new Jn(s.x,s.y,{format:Ws,type:_i})),d.uniforms.shadow_pass.value=C.map.depthTexture,d.uniforms.resolution.value=C.mapSize,d.uniforms.radius.value=C.radius,i.setRenderTarget(C.mapPass),i.clear(),i.renderBufferDirect(k,null,_,d,v,null),f.uniforms.shadow_pass.value=C.mapPass.texture,f.uniforms.resolution.value=C.mapSize,f.uniforms.radius.value=C.radius,i.setRenderTarget(C.map),i.clear(),i.renderBufferDirect(k,null,_,f,v,null)}function T(C,k,_,y){let G=null;const S=_.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(S!==void 0)G=S;else if(G=_.isPointLight===!0?l:o,i.localClippingEnabled&&k.clipShadows===!0&&Array.isArray(k.clippingPlanes)&&k.clippingPlanes.length!==0||k.displacementMap&&k.displacementScale!==0||k.alphaMap&&k.alphaTest>0||k.map&&k.alphaTest>0||k.alphaToCoverage===!0){const N=G.uuid,w=k.uuid;let B=c[N];B===void 0&&(B={},c[N]=B);let A=B[w];A===void 0&&(A=G.clone(),B[w]=A,k.addEventListener("dispose",I)),G=A}if(G.visible=k.visible,G.wireframe=k.wireframe,y===pr?G.side=k.shadowSide!==null?k.shadowSide:k.side:G.side=k.shadowSide!==null?k.shadowSide:u[k.side],G.alphaMap=k.alphaMap,G.alphaTest=k.alphaToCoverage===!0?.5:k.alphaTest,G.map=k.map,G.clipShadows=k.clipShadows,G.clippingPlanes=k.clippingPlanes,G.clipIntersection=k.clipIntersection,G.displacementMap=k.displacementMap,G.displacementScale=k.displacementScale,G.displacementBias=k.displacementBias,G.wireframeLinewidth=k.wireframeLinewidth,G.linewidth=k.linewidth,_.isPointLight===!0&&G.isMeshDistanceMaterial===!0){const N=i.properties.get(G);N.light=_}return G}function b(C,k,_,y,G){if(C.visible===!1)return;if(C.layers.test(k.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&G===pr)&&(!C.frustumCulled||n.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,C.matrixWorld);const w=t.update(C),B=C.material;if(Array.isArray(B)){const A=w.groups;for(let z=0,F=A.length;z<F;z++){const Q=A[z],L=B[Q.materialIndex];if(L&&L.visible){const R=T(C,L,y,G);C.onBeforeShadow(i,C,k,_,w,R,Q),i.renderBufferDirect(_,null,w,R,C,Q),C.onAfterShadow(i,C,k,_,w,R,Q)}}}else if(B.visible){const A=T(C,B,y,G);C.onBeforeShadow(i,C,k,_,w,A,null),i.renderBufferDirect(_,null,w,A,C,null),C.onAfterShadow(i,C,k,_,w,A,null)}}const N=C.children;for(let w=0,B=N.length;w<B;w++)b(N[w],k,_,y,G)}function I(C){C.target.removeEventListener("dispose",I);for(const _ in c){const y=c[_],G=C.target.uuid;G in y&&(y[G].dispose(),delete y[G])}}}function Kv(i,t){function e(){let V=!1;const vt=new Fe;let mt=null;const St=new Fe(0,0,0,0);return{setMask:function(ut){mt!==ut&&!V&&(i.colorMask(ut,ut,ut,ut),mt=ut)},setLocked:function(ut){V=ut},setClear:function(ut,et,Lt,Xt,fe){fe===!0&&(ut*=Xt,et*=Xt,Lt*=Xt),vt.set(ut,et,Lt,Xt),St.equals(vt)===!1&&(i.clearColor(ut,et,Lt,Xt),St.copy(vt))},reset:function(){V=!1,mt=null,St.set(-1,0,0,0)}}}function n(){let V=!1,vt=!1,mt=null,St=null,ut=null;return{setReversed:function(et){if(vt!==et){const Lt=t.get("EXT_clip_control");et?Lt.clipControlEXT(Lt.LOWER_LEFT_EXT,Lt.ZERO_TO_ONE_EXT):Lt.clipControlEXT(Lt.LOWER_LEFT_EXT,Lt.NEGATIVE_ONE_TO_ONE_EXT),vt=et;const Xt=ut;ut=null,this.setClear(Xt)}},getReversed:function(){return vt},setTest:function(et){et?lt(i.DEPTH_TEST):rt(i.DEPTH_TEST)},setMask:function(et){mt!==et&&!V&&(i.depthMask(et),mt=et)},setFunc:function(et){if(vt&&(et=Cp[et]),St!==et){switch(et){case Yo:i.depthFunc(i.NEVER);break;case Zo:i.depthFunc(i.ALWAYS);break;case Ko:i.depthFunc(i.LESS);break;case Gs:i.depthFunc(i.LEQUAL);break;case Jo:i.depthFunc(i.EQUAL);break;case $o:i.depthFunc(i.GEQUAL);break;case Qo:i.depthFunc(i.GREATER);break;case tl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}St=et}},setLocked:function(et){V=et},setClear:function(et){ut!==et&&(ut=et,vt&&(et=1-et),i.clearDepth(et))},reset:function(){V=!1,mt=null,St=null,ut=null,vt=!1}}}function s(){let V=!1,vt=null,mt=null,St=null,ut=null,et=null,Lt=null,Xt=null,fe=null;return{setTest:function($t){V||($t?lt(i.STENCIL_TEST):rt(i.STENCIL_TEST))},setMask:function($t){vt!==$t&&!V&&(i.stencilMask($t),vt=$t)},setFunc:function($t,Mn,Ye){(mt!==$t||St!==Mn||ut!==Ye)&&(i.stencilFunc($t,Mn,Ye),mt=$t,St=Mn,ut=Ye)},setOp:function($t,Mn,Ye){(et!==$t||Lt!==Mn||Xt!==Ye)&&(i.stencilOp($t,Mn,Ye),et=$t,Lt=Mn,Xt=Ye)},setLocked:function($t){V=$t},setClear:function($t){fe!==$t&&(i.clearStencil($t),fe=$t)},reset:function(){V=!1,vt=null,mt=null,St=null,ut=null,et=null,Lt=null,Xt=null,fe=null}}}const r=new e,a=new n,o=new s,l=new WeakMap,c=new WeakMap;let h={},u={},d=new WeakMap,f=[],g=null,v=!1,p=null,m=null,x=null,T=null,b=null,I=null,C=null,k=new se(0,0,0),_=0,y=!1,G=null,S=null,N=null,w=null,B=null;const A=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let z=!1,F=0;const Q=i.getParameter(i.VERSION);Q.indexOf("WebGL")!==-1?(F=parseFloat(/^WebGL (\d)/.exec(Q)[1]),z=F>=1):Q.indexOf("OpenGL ES")!==-1&&(F=parseFloat(/^OpenGL ES (\d)/.exec(Q)[1]),z=F>=2);let L=null,R={};const D=i.getParameter(i.SCISSOR_BOX),U=i.getParameter(i.VIEWPORT),nt=new Fe().fromArray(D),ft=new Fe().fromArray(U);function Tt(V,vt,mt,St){const ut=new Uint8Array(4),et=i.createTexture();i.bindTexture(V,et),i.texParameteri(V,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(V,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Lt=0;Lt<mt;Lt++)V===i.TEXTURE_3D||V===i.TEXTURE_2D_ARRAY?i.texImage3D(vt,0,i.RGBA,1,1,St,0,i.RGBA,i.UNSIGNED_BYTE,ut):i.texImage2D(vt+Lt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ut);return et}const K={};K[i.TEXTURE_2D]=Tt(i.TEXTURE_2D,i.TEXTURE_2D,1),K[i.TEXTURE_CUBE_MAP]=Tt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),K[i.TEXTURE_2D_ARRAY]=Tt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),K[i.TEXTURE_3D]=Tt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),lt(i.DEPTH_TEST),a.setFunc(Gs),At(!1),zt(Cc),lt(i.CULL_FACE),Vt(gi);function lt(V){h[V]!==!0&&(i.enable(V),h[V]=!0)}function rt(V){h[V]!==!1&&(i.disable(V),h[V]=!1)}function xt(V,vt){return u[V]!==vt?(i.bindFramebuffer(V,vt),u[V]=vt,V===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=vt),V===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=vt),!0):!1}function gt(V,vt){let mt=f,St=!1;if(V){mt=d.get(vt),mt===void 0&&(mt=[],d.set(vt,mt));const ut=V.textures;if(mt.length!==ut.length||mt[0]!==i.COLOR_ATTACHMENT0){for(let et=0,Lt=ut.length;et<Lt;et++)mt[et]=i.COLOR_ATTACHMENT0+et;mt.length=ut.length,St=!0}}else mt[0]!==i.BACK&&(mt[0]=i.BACK,St=!0);St&&i.drawBuffers(mt)}function Ct(V){return g!==V?(i.useProgram(V),g=V,!0):!1}const le={[Ki]:i.FUNC_ADD,[Jf]:i.FUNC_SUBTRACT,[$f]:i.FUNC_REVERSE_SUBTRACT};le[Qf]=i.MIN,le[tp]=i.MAX;const Ot={[ep]:i.ZERO,[np]:i.ONE,[ip]:i.SRC_COLOR,[jo]:i.SRC_ALPHA,[cp]:i.SRC_ALPHA_SATURATE,[op]:i.DST_COLOR,[rp]:i.DST_ALPHA,[sp]:i.ONE_MINUS_SRC_COLOR,[qo]:i.ONE_MINUS_SRC_ALPHA,[lp]:i.ONE_MINUS_DST_COLOR,[ap]:i.ONE_MINUS_DST_ALPHA,[hp]:i.CONSTANT_COLOR,[dp]:i.ONE_MINUS_CONSTANT_COLOR,[up]:i.CONSTANT_ALPHA,[fp]:i.ONE_MINUS_CONSTANT_ALPHA};function Vt(V,vt,mt,St,ut,et,Lt,Xt,fe,$t){if(V===gi){v===!0&&(rt(i.BLEND),v=!1);return}if(v===!1&&(lt(i.BLEND),v=!0),V!==Kf){if(V!==p||$t!==y){if((m!==Ki||b!==Ki)&&(i.blendEquation(i.FUNC_ADD),m=Ki,b=Ki),$t)switch(V){case Fs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ic:i.blendFunc(i.ONE,i.ONE);break;case Pc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Lc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:me("WebGLState: Invalid blending: ",V);break}else switch(V){case Fs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ic:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Pc:me("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Lc:me("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:me("WebGLState: Invalid blending: ",V);break}x=null,T=null,I=null,C=null,k.set(0,0,0),_=0,p=V,y=$t}return}ut=ut||vt,et=et||mt,Lt=Lt||St,(vt!==m||ut!==b)&&(i.blendEquationSeparate(le[vt],le[ut]),m=vt,b=ut),(mt!==x||St!==T||et!==I||Lt!==C)&&(i.blendFuncSeparate(Ot[mt],Ot[St],Ot[et],Ot[Lt]),x=mt,T=St,I=et,C=Lt),(Xt.equals(k)===!1||fe!==_)&&(i.blendColor(Xt.r,Xt.g,Xt.b,fe),k.copy(Xt),_=fe),p=V,y=!1}function Mt(V,vt){V.side===Nn?rt(i.CULL_FACE):lt(i.CULL_FACE);let mt=V.side===hn;vt&&(mt=!mt),At(mt),V.blending===Fs&&V.transparent===!1?Vt(gi):Vt(V.blending,V.blendEquation,V.blendSrc,V.blendDst,V.blendEquationAlpha,V.blendSrcAlpha,V.blendDstAlpha,V.blendColor,V.blendAlpha,V.premultipliedAlpha),a.setFunc(V.depthFunc),a.setTest(V.depthTest),a.setMask(V.depthWrite),r.setMask(V.colorWrite);const St=V.stencilWrite;o.setTest(St),St&&(o.setMask(V.stencilWriteMask),o.setFunc(V.stencilFunc,V.stencilRef,V.stencilFuncMask),o.setOp(V.stencilFail,V.stencilZFail,V.stencilZPass)),re(V.polygonOffset,V.polygonOffsetFactor,V.polygonOffsetUnits),V.alphaToCoverage===!0?lt(i.SAMPLE_ALPHA_TO_COVERAGE):rt(i.SAMPLE_ALPHA_TO_COVERAGE)}function At(V){G!==V&&(V?i.frontFace(i.CW):i.frontFace(i.CCW),G=V)}function zt(V){V!==Yf?(lt(i.CULL_FACE),V!==S&&(V===Cc?i.cullFace(i.BACK):V===Zf?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):rt(i.CULL_FACE),S=V}function O(V){V!==N&&(z&&i.lineWidth(V),N=V)}function re(V,vt,mt){V?(lt(i.POLYGON_OFFSET_FILL),(w!==vt||B!==mt)&&(w=vt,B=mt,a.getReversed()&&(vt=-vt),i.polygonOffset(vt,mt))):rt(i.POLYGON_OFFSET_FILL)}function Yt(V){V?lt(i.SCISSOR_TEST):rt(i.SCISSOR_TEST)}function Zt(V){V===void 0&&(V=i.TEXTURE0+A-1),L!==V&&(i.activeTexture(V),L=V)}function yt(V,vt,mt){mt===void 0&&(L===null?mt=i.TEXTURE0+A-1:mt=L);let St=R[mt];St===void 0&&(St={type:void 0,texture:void 0},R[mt]=St),(St.type!==V||St.texture!==vt)&&(L!==mt&&(i.activeTexture(mt),L=mt),i.bindTexture(V,vt||K[V]),St.type=V,St.texture=vt)}function P(){const V=R[L];V!==void 0&&V.type!==void 0&&(i.bindTexture(V.type,null),V.type=void 0,V.texture=void 0)}function M(){try{i.compressedTexImage2D(...arguments)}catch(V){me("WebGLState:",V)}}function W(){try{i.compressedTexImage3D(...arguments)}catch(V){me("WebGLState:",V)}}function it(){try{i.texSubImage2D(...arguments)}catch(V){me("WebGLState:",V)}}function at(){try{i.texSubImage3D(...arguments)}catch(V){me("WebGLState:",V)}}function $(){try{i.compressedTexSubImage2D(...arguments)}catch(V){me("WebGLState:",V)}}function Pt(){try{i.compressedTexSubImage3D(...arguments)}catch(V){me("WebGLState:",V)}}function _t(){try{i.texStorage2D(...arguments)}catch(V){me("WebGLState:",V)}}function Ht(){try{i.texStorage3D(...arguments)}catch(V){me("WebGLState:",V)}}function Gt(){try{i.texImage2D(...arguments)}catch(V){me("WebGLState:",V)}}function dt(){try{i.texImage3D(...arguments)}catch(V){me("WebGLState:",V)}}function pt(V){nt.equals(V)===!1&&(i.scissor(V.x,V.y,V.z,V.w),nt.copy(V))}function Dt(V){ft.equals(V)===!1&&(i.viewport(V.x,V.y,V.z,V.w),ft.copy(V))}function Nt(V,vt){let mt=c.get(vt);mt===void 0&&(mt=new WeakMap,c.set(vt,mt));let St=mt.get(V);St===void 0&&(St=i.getUniformBlockIndex(vt,V.name),mt.set(V,St))}function Rt(V,vt){const St=c.get(vt).get(V);l.get(vt)!==St&&(i.uniformBlockBinding(vt,St,V.__bindingPointIndex),l.set(vt,St))}function Kt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},L=null,R={},u={},d=new WeakMap,f=[],g=null,v=!1,p=null,m=null,x=null,T=null,b=null,I=null,C=null,k=new se(0,0,0),_=0,y=!1,G=null,S=null,N=null,w=null,B=null,nt.set(0,0,i.canvas.width,i.canvas.height),ft.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:lt,disable:rt,bindFramebuffer:xt,drawBuffers:gt,useProgram:Ct,setBlending:Vt,setMaterial:Mt,setFlipSided:At,setCullFace:zt,setLineWidth:O,setPolygonOffset:re,setScissorTest:Yt,activeTexture:Zt,bindTexture:yt,unbindTexture:P,compressedTexImage2D:M,compressedTexImage3D:W,texImage2D:Gt,texImage3D:dt,updateUBOMapping:Nt,uniformBlockBinding:Rt,texStorage2D:_t,texStorage3D:Ht,texSubImage2D:it,texSubImage3D:at,compressedTexSubImage2D:$,compressedTexSubImage3D:Pt,scissor:pt,viewport:Dt,reset:Kt}}function Jv(i,t,e,n,s,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Jt,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,M){return f?new OffscreenCanvas(P,M):Fa("canvas")}function v(P,M,W){let it=1;const at=yt(P);if((at.width>W||at.height>W)&&(it=W/Math.max(at.width,at.height)),it<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){const $=Math.floor(it*at.width),Pt=Math.floor(it*at.height);u===void 0&&(u=g($,Pt));const _t=M?g($,Pt):u;return _t.width=$,_t.height=Pt,_t.getContext("2d").drawImage(P,0,0,$,Pt),qt("WebGLRenderer: Texture has been resized from ("+at.width+"x"+at.height+") to ("+$+"x"+Pt+")."),_t}else return"data"in P&&qt("WebGLRenderer: Image in DataTexture is too big ("+at.width+"x"+at.height+")."),P;return P}function p(P){return P.generateMipmaps}function m(P){i.generateMipmap(P)}function x(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function T(P,M,W,it,at=!1){if(P!==null){if(i[P]!==void 0)return i[P];qt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let $=M;if(M===i.RED&&(W===i.FLOAT&&($=i.R32F),W===i.HALF_FLOAT&&($=i.R16F),W===i.UNSIGNED_BYTE&&($=i.R8)),M===i.RED_INTEGER&&(W===i.UNSIGNED_BYTE&&($=i.R8UI),W===i.UNSIGNED_SHORT&&($=i.R16UI),W===i.UNSIGNED_INT&&($=i.R32UI),W===i.BYTE&&($=i.R8I),W===i.SHORT&&($=i.R16I),W===i.INT&&($=i.R32I)),M===i.RG&&(W===i.FLOAT&&($=i.RG32F),W===i.HALF_FLOAT&&($=i.RG16F),W===i.UNSIGNED_BYTE&&($=i.RG8)),M===i.RG_INTEGER&&(W===i.UNSIGNED_BYTE&&($=i.RG8UI),W===i.UNSIGNED_SHORT&&($=i.RG16UI),W===i.UNSIGNED_INT&&($=i.RG32UI),W===i.BYTE&&($=i.RG8I),W===i.SHORT&&($=i.RG16I),W===i.INT&&($=i.RG32I)),M===i.RGB_INTEGER&&(W===i.UNSIGNED_BYTE&&($=i.RGB8UI),W===i.UNSIGNED_SHORT&&($=i.RGB16UI),W===i.UNSIGNED_INT&&($=i.RGB32UI),W===i.BYTE&&($=i.RGB8I),W===i.SHORT&&($=i.RGB16I),W===i.INT&&($=i.RGB32I)),M===i.RGBA_INTEGER&&(W===i.UNSIGNED_BYTE&&($=i.RGBA8UI),W===i.UNSIGNED_SHORT&&($=i.RGBA16UI),W===i.UNSIGNED_INT&&($=i.RGBA32UI),W===i.BYTE&&($=i.RGBA8I),W===i.SHORT&&($=i.RGBA16I),W===i.INT&&($=i.RGBA32I)),M===i.RGB&&(W===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),W===i.UNSIGNED_INT_10F_11F_11F_REV&&($=i.R11F_G11F_B10F)),M===i.RGBA){const Pt=at?ka:ue.getTransfer(it);W===i.FLOAT&&($=i.RGBA32F),W===i.HALF_FLOAT&&($=i.RGBA16F),W===i.UNSIGNED_BYTE&&($=Pt===be?i.SRGB8_ALPHA8:i.RGBA8),W===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),W===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function b(P,M){let W;return P?M===null||M===Qn||M===Sr?W=i.DEPTH24_STENCIL8:M===On?W=i.DEPTH32F_STENCIL8:M===br&&(W=i.DEPTH24_STENCIL8,qt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===Qn||M===Sr?W=i.DEPTH_COMPONENT24:M===On?W=i.DEPTH_COMPONENT32F:M===br&&(W=i.DEPTH_COMPONENT16),W}function I(P,M){return p(P)===!0||P.isFramebufferTexture&&P.minFilter!==Je&&P.minFilter!==sn?Math.log2(Math.max(M.width,M.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?M.mipmaps.length:1}function C(P){const M=P.target;M.removeEventListener("dispose",C),_(M),M.isVideoTexture&&h.delete(M)}function k(P){const M=P.target;M.removeEventListener("dispose",k),G(M)}function _(P){const M=n.get(P);if(M.__webglInit===void 0)return;const W=P.source,it=d.get(W);if(it){const at=it[M.__cacheKey];at.usedTimes--,at.usedTimes===0&&y(P),Object.keys(it).length===0&&d.delete(W)}n.remove(P)}function y(P){const M=n.get(P);i.deleteTexture(M.__webglTexture);const W=P.source,it=d.get(W);delete it[M.__cacheKey],a.memory.textures--}function G(P){const M=n.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),n.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let it=0;it<6;it++){if(Array.isArray(M.__webglFramebuffer[it]))for(let at=0;at<M.__webglFramebuffer[it].length;at++)i.deleteFramebuffer(M.__webglFramebuffer[it][at]);else i.deleteFramebuffer(M.__webglFramebuffer[it]);M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer[it])}else{if(Array.isArray(M.__webglFramebuffer))for(let it=0;it<M.__webglFramebuffer.length;it++)i.deleteFramebuffer(M.__webglFramebuffer[it]);else i.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&i.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let it=0;it<M.__webglColorRenderbuffer.length;it++)M.__webglColorRenderbuffer[it]&&i.deleteRenderbuffer(M.__webglColorRenderbuffer[it]);M.__webglDepthRenderbuffer&&i.deleteRenderbuffer(M.__webglDepthRenderbuffer)}const W=P.textures;for(let it=0,at=W.length;it<at;it++){const $=n.get(W[it]);$.__webglTexture&&(i.deleteTexture($.__webglTexture),a.memory.textures--),n.remove(W[it])}n.remove(P)}let S=0;function N(){S=0}function w(){const P=S;return P>=s.maxTextures&&qt("WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),S+=1,P}function B(P){const M=[];return M.push(P.wrapS),M.push(P.wrapT),M.push(P.wrapR||0),M.push(P.magFilter),M.push(P.minFilter),M.push(P.anisotropy),M.push(P.internalFormat),M.push(P.format),M.push(P.type),M.push(P.generateMipmaps),M.push(P.premultiplyAlpha),M.push(P.flipY),M.push(P.unpackAlignment),M.push(P.colorSpace),M.join()}function A(P,M){const W=n.get(P);if(P.isVideoTexture&&Yt(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&W.__version!==P.version){const it=P.image;if(it===null)qt("WebGLRenderer: Texture marked for update but no image data found.");else if(it.complete===!1)qt("WebGLRenderer: Texture marked for update but image is incomplete");else{K(W,P,M);return}}else P.isExternalTexture&&(W.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,W.__webglTexture,i.TEXTURE0+M)}function z(P,M){const W=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&W.__version!==P.version){K(W,P,M);return}else P.isExternalTexture&&(W.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,W.__webglTexture,i.TEXTURE0+M)}function F(P,M){const W=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&W.__version!==P.version){K(W,P,M);return}e.bindTexture(i.TEXTURE_3D,W.__webglTexture,i.TEXTURE0+M)}function Q(P,M){const W=n.get(P);if(P.isCubeDepthTexture!==!0&&P.version>0&&W.__version!==P.version){lt(W,P,M);return}e.bindTexture(i.TEXTURE_CUBE_MAP,W.__webglTexture,i.TEXTURE0+M)}const L={[Ua]:i.REPEAT,[pi]:i.CLAMP_TO_EDGE,[el]:i.MIRRORED_REPEAT},R={[Je]:i.NEAREST,[gp]:i.NEAREST_MIPMAP_NEAREST,[Br]:i.NEAREST_MIPMAP_LINEAR,[sn]:i.LINEAR,[Ja]:i.LINEAR_MIPMAP_NEAREST,[es]:i.LINEAR_MIPMAP_LINEAR},D={[_p]:i.NEVER,[wp]:i.ALWAYS,[Mp]:i.LESS,[cc]:i.LEQUAL,[yp]:i.EQUAL,[hc]:i.GEQUAL,[bp]:i.GREATER,[Sp]:i.NOTEQUAL};function U(P,M){if(M.type===On&&t.has("OES_texture_float_linear")===!1&&(M.magFilter===sn||M.magFilter===Ja||M.magFilter===Br||M.magFilter===es||M.minFilter===sn||M.minFilter===Ja||M.minFilter===Br||M.minFilter===es)&&qt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(P,i.TEXTURE_WRAP_S,L[M.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,L[M.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,L[M.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,R[M.magFilter]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,R[M.minFilter]),M.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,D[M.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===Je||M.minFilter!==Br&&M.minFilter!==es||M.type===On&&t.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){const W=t.get("EXT_texture_filter_anisotropic");i.texParameterf(P,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function nt(P,M){let W=!1;P.__webglInit===void 0&&(P.__webglInit=!0,M.addEventListener("dispose",C));const it=M.source;let at=d.get(it);at===void 0&&(at={},d.set(it,at));const $=B(M);if($!==P.__cacheKey){at[$]===void 0&&(at[$]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,W=!0),at[$].usedTimes++;const Pt=at[P.__cacheKey];Pt!==void 0&&(at[P.__cacheKey].usedTimes--,Pt.usedTimes===0&&y(M)),P.__cacheKey=$,P.__webglTexture=at[$].texture}return W}function ft(P,M,W){return Math.floor(Math.floor(P/W)/M)}function Tt(P,M,W,it){const $=P.updateRanges;if($.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,M.width,M.height,W,it,M.data);else{$.sort((dt,pt)=>dt.start-pt.start);let Pt=0;for(let dt=1;dt<$.length;dt++){const pt=$[Pt],Dt=$[dt],Nt=pt.start+pt.count,Rt=ft(Dt.start,M.width,4),Kt=ft(pt.start,M.width,4);Dt.start<=Nt+1&&Rt===Kt&&ft(Dt.start+Dt.count-1,M.width,4)===Rt?pt.count=Math.max(pt.count,Dt.start+Dt.count-pt.start):(++Pt,$[Pt]=Dt)}$.length=Pt+1;const _t=i.getParameter(i.UNPACK_ROW_LENGTH),Ht=i.getParameter(i.UNPACK_SKIP_PIXELS),Gt=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,M.width);for(let dt=0,pt=$.length;dt<pt;dt++){const Dt=$[dt],Nt=Math.floor(Dt.start/4),Rt=Math.ceil(Dt.count/4),Kt=Nt%M.width,V=Math.floor(Nt/M.width),vt=Rt,mt=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Kt),i.pixelStorei(i.UNPACK_SKIP_ROWS,V),e.texSubImage2D(i.TEXTURE_2D,0,Kt,V,vt,mt,W,it,M.data)}P.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,_t),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ht),i.pixelStorei(i.UNPACK_SKIP_ROWS,Gt)}}function K(P,M,W){let it=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(it=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(it=i.TEXTURE_3D);const at=nt(P,M),$=M.source;e.bindTexture(it,P.__webglTexture,i.TEXTURE0+W);const Pt=n.get($);if($.version!==Pt.__version||at===!0){e.activeTexture(i.TEXTURE0+W);const _t=ue.getPrimaries(ue.workingColorSpace),Ht=M.colorSpace===Di?null:ue.getPrimaries(M.colorSpace),Gt=M.colorSpace===Di||_t===Ht?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Gt);let dt=v(M.image,!1,s.maxTextureSize);dt=Zt(M,dt);const pt=r.convert(M.format,M.colorSpace),Dt=r.convert(M.type);let Nt=T(M.internalFormat,pt,Dt,M.colorSpace,M.isVideoTexture);U(it,M);let Rt;const Kt=M.mipmaps,V=M.isVideoTexture!==!0,vt=Pt.__version===void 0||at===!0,mt=$.dataReady,St=I(M,dt);if(M.isDepthTexture)Nt=b(M.format===ns,M.type),vt&&(V?e.texStorage2D(i.TEXTURE_2D,1,Nt,dt.width,dt.height):e.texImage2D(i.TEXTURE_2D,0,Nt,dt.width,dt.height,0,pt,Dt,null));else if(M.isDataTexture)if(Kt.length>0){V&&vt&&e.texStorage2D(i.TEXTURE_2D,St,Nt,Kt[0].width,Kt[0].height);for(let ut=0,et=Kt.length;ut<et;ut++)Rt=Kt[ut],V?mt&&e.texSubImage2D(i.TEXTURE_2D,ut,0,0,Rt.width,Rt.height,pt,Dt,Rt.data):e.texImage2D(i.TEXTURE_2D,ut,Nt,Rt.width,Rt.height,0,pt,Dt,Rt.data);M.generateMipmaps=!1}else V?(vt&&e.texStorage2D(i.TEXTURE_2D,St,Nt,dt.width,dt.height),mt&&Tt(M,dt,pt,Dt)):e.texImage2D(i.TEXTURE_2D,0,Nt,dt.width,dt.height,0,pt,Dt,dt.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){V&&vt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,St,Nt,Kt[0].width,Kt[0].height,dt.depth);for(let ut=0,et=Kt.length;ut<et;ut++)if(Rt=Kt[ut],M.format!==Bn)if(pt!==null)if(V){if(mt)if(M.layerUpdates.size>0){const Lt=rh(Rt.width,Rt.height,M.format,M.type);for(const Xt of M.layerUpdates){const fe=Rt.data.subarray(Xt*Lt/Rt.data.BYTES_PER_ELEMENT,(Xt+1)*Lt/Rt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,Xt,Rt.width,Rt.height,1,pt,fe)}M.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,Rt.width,Rt.height,dt.depth,pt,Rt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ut,Nt,Rt.width,Rt.height,dt.depth,0,Rt.data,0,0);else qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else V?mt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,Rt.width,Rt.height,dt.depth,pt,Dt,Rt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,ut,Nt,Rt.width,Rt.height,dt.depth,0,pt,Dt,Rt.data)}else{V&&vt&&e.texStorage2D(i.TEXTURE_2D,St,Nt,Kt[0].width,Kt[0].height);for(let ut=0,et=Kt.length;ut<et;ut++)Rt=Kt[ut],M.format!==Bn?pt!==null?V?mt&&e.compressedTexSubImage2D(i.TEXTURE_2D,ut,0,0,Rt.width,Rt.height,pt,Rt.data):e.compressedTexImage2D(i.TEXTURE_2D,ut,Nt,Rt.width,Rt.height,0,Rt.data):qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):V?mt&&e.texSubImage2D(i.TEXTURE_2D,ut,0,0,Rt.width,Rt.height,pt,Dt,Rt.data):e.texImage2D(i.TEXTURE_2D,ut,Nt,Rt.width,Rt.height,0,pt,Dt,Rt.data)}else if(M.isDataArrayTexture)if(V){if(vt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,St,Nt,dt.width,dt.height,dt.depth),mt)if(M.layerUpdates.size>0){const ut=rh(dt.width,dt.height,M.format,M.type);for(const et of M.layerUpdates){const Lt=dt.data.subarray(et*ut/dt.data.BYTES_PER_ELEMENT,(et+1)*ut/dt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,et,dt.width,dt.height,1,pt,Dt,Lt)}M.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,dt.width,dt.height,dt.depth,pt,Dt,dt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Nt,dt.width,dt.height,dt.depth,0,pt,Dt,dt.data);else if(M.isData3DTexture)V?(vt&&e.texStorage3D(i.TEXTURE_3D,St,Nt,dt.width,dt.height,dt.depth),mt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,dt.width,dt.height,dt.depth,pt,Dt,dt.data)):e.texImage3D(i.TEXTURE_3D,0,Nt,dt.width,dt.height,dt.depth,0,pt,Dt,dt.data);else if(M.isFramebufferTexture){if(vt)if(V)e.texStorage2D(i.TEXTURE_2D,St,Nt,dt.width,dt.height);else{let ut=dt.width,et=dt.height;for(let Lt=0;Lt<St;Lt++)e.texImage2D(i.TEXTURE_2D,Lt,Nt,ut,et,0,pt,Dt,null),ut>>=1,et>>=1}}else if(Kt.length>0){if(V&&vt){const ut=yt(Kt[0]);e.texStorage2D(i.TEXTURE_2D,St,Nt,ut.width,ut.height)}for(let ut=0,et=Kt.length;ut<et;ut++)Rt=Kt[ut],V?mt&&e.texSubImage2D(i.TEXTURE_2D,ut,0,0,pt,Dt,Rt):e.texImage2D(i.TEXTURE_2D,ut,Nt,pt,Dt,Rt);M.generateMipmaps=!1}else if(V){if(vt){const ut=yt(dt);e.texStorage2D(i.TEXTURE_2D,St,Nt,ut.width,ut.height)}mt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,pt,Dt,dt)}else e.texImage2D(i.TEXTURE_2D,0,Nt,pt,Dt,dt);p(M)&&m(it),Pt.__version=$.version,M.onUpdate&&M.onUpdate(M)}P.__version=M.version}function lt(P,M,W){if(M.image.length!==6)return;const it=nt(P,M),at=M.source;e.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+W);const $=n.get(at);if(at.version!==$.__version||it===!0){e.activeTexture(i.TEXTURE0+W);const Pt=ue.getPrimaries(ue.workingColorSpace),_t=M.colorSpace===Di?null:ue.getPrimaries(M.colorSpace),Ht=M.colorSpace===Di||Pt===_t?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ht);const Gt=M.isCompressedTexture||M.image[0].isCompressedTexture,dt=M.image[0]&&M.image[0].isDataTexture,pt=[];for(let et=0;et<6;et++)!Gt&&!dt?pt[et]=v(M.image[et],!0,s.maxCubemapSize):pt[et]=dt?M.image[et].image:M.image[et],pt[et]=Zt(M,pt[et]);const Dt=pt[0],Nt=r.convert(M.format,M.colorSpace),Rt=r.convert(M.type),Kt=T(M.internalFormat,Nt,Rt,M.colorSpace),V=M.isVideoTexture!==!0,vt=$.__version===void 0||it===!0,mt=at.dataReady;let St=I(M,Dt);U(i.TEXTURE_CUBE_MAP,M);let ut;if(Gt){V&&vt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,St,Kt,Dt.width,Dt.height);for(let et=0;et<6;et++){ut=pt[et].mipmaps;for(let Lt=0;Lt<ut.length;Lt++){const Xt=ut[Lt];M.format!==Bn?Nt!==null?V?mt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Lt,0,0,Xt.width,Xt.height,Nt,Xt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Lt,Kt,Xt.width,Xt.height,0,Xt.data):qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):V?mt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Lt,0,0,Xt.width,Xt.height,Nt,Rt,Xt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Lt,Kt,Xt.width,Xt.height,0,Nt,Rt,Xt.data)}}}else{if(ut=M.mipmaps,V&&vt){ut.length>0&&St++;const et=yt(pt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,St,Kt,et.width,et.height)}for(let et=0;et<6;et++)if(dt){V?mt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,pt[et].width,pt[et].height,Nt,Rt,pt[et].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,Kt,pt[et].width,pt[et].height,0,Nt,Rt,pt[et].data);for(let Lt=0;Lt<ut.length;Lt++){const fe=ut[Lt].image[et].image;V?mt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Lt+1,0,0,fe.width,fe.height,Nt,Rt,fe.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Lt+1,Kt,fe.width,fe.height,0,Nt,Rt,fe.data)}}else{V?mt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,Nt,Rt,pt[et]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,Kt,Nt,Rt,pt[et]);for(let Lt=0;Lt<ut.length;Lt++){const Xt=ut[Lt];V?mt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Lt+1,0,0,Nt,Rt,Xt.image[et]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Lt+1,Kt,Nt,Rt,Xt.image[et])}}}p(M)&&m(i.TEXTURE_CUBE_MAP),$.__version=at.version,M.onUpdate&&M.onUpdate(M)}P.__version=M.version}function rt(P,M,W,it,at,$){const Pt=r.convert(W.format,W.colorSpace),_t=r.convert(W.type),Ht=T(W.internalFormat,Pt,_t,W.colorSpace),Gt=n.get(M),dt=n.get(W);if(dt.__renderTarget=M,!Gt.__hasExternalTextures){const pt=Math.max(1,M.width>>$),Dt=Math.max(1,M.height>>$);at===i.TEXTURE_3D||at===i.TEXTURE_2D_ARRAY?e.texImage3D(at,$,Ht,pt,Dt,M.depth,0,Pt,_t,null):e.texImage2D(at,$,Ht,pt,Dt,0,Pt,_t,null)}e.bindFramebuffer(i.FRAMEBUFFER,P),re(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,it,at,dt.__webglTexture,0,O(M)):(at===i.TEXTURE_2D||at>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&at<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,it,at,dt.__webglTexture,$),e.bindFramebuffer(i.FRAMEBUFFER,null)}function xt(P,M,W){if(i.bindRenderbuffer(i.RENDERBUFFER,P),M.depthBuffer){const it=M.depthTexture,at=it&&it.isDepthTexture?it.type:null,$=b(M.stencilBuffer,at),Pt=M.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;re(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,O(M),$,M.width,M.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,O(M),$,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,$,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Pt,i.RENDERBUFFER,P)}else{const it=M.textures;for(let at=0;at<it.length;at++){const $=it[at],Pt=r.convert($.format,$.colorSpace),_t=r.convert($.type),Ht=T($.internalFormat,Pt,_t,$.colorSpace);re(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,O(M),Ht,M.width,M.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,O(M),Ht,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,Ht,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function gt(P,M,W){const it=M.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,P),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const at=n.get(M.depthTexture);if(at.__renderTarget=M,(!at.__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),it){if(at.__webglInit===void 0&&(at.__webglInit=!0,M.depthTexture.addEventListener("dispose",C)),at.__webglTexture===void 0){at.__webglTexture=i.createTexture(),e.bindTexture(i.TEXTURE_CUBE_MAP,at.__webglTexture),U(i.TEXTURE_CUBE_MAP,M.depthTexture);const Gt=r.convert(M.depthTexture.format),dt=r.convert(M.depthTexture.type);let pt;M.depthTexture.format===Mi?pt=i.DEPTH_COMPONENT24:M.depthTexture.format===ns&&(pt=i.DEPTH24_STENCIL8);for(let Dt=0;Dt<6;Dt++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,0,pt,M.width,M.height,0,Gt,dt,null)}}else A(M.depthTexture,0);const $=at.__webglTexture,Pt=O(M),_t=it?i.TEXTURE_CUBE_MAP_POSITIVE_X+W:i.TEXTURE_2D,Ht=M.depthTexture.format===ns?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(M.depthTexture.format===Mi)re(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Ht,_t,$,0,Pt):i.framebufferTexture2D(i.FRAMEBUFFER,Ht,_t,$,0);else if(M.depthTexture.format===ns)re(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Ht,_t,$,0,Pt):i.framebufferTexture2D(i.FRAMEBUFFER,Ht,_t,$,0);else throw new Error("Unknown depthTexture format")}function Ct(P){const M=n.get(P),W=P.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==P.depthTexture){const it=P.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),it){const at=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,it.removeEventListener("dispose",at)};it.addEventListener("dispose",at),M.__depthDisposeCallback=at}M.__boundDepthTexture=it}if(P.depthTexture&&!M.__autoAllocateDepthBuffer)if(W)for(let it=0;it<6;it++)gt(M.__webglFramebuffer[it],P,it);else{const it=P.texture.mipmaps;it&&it.length>0?gt(M.__webglFramebuffer[0],P,0):gt(M.__webglFramebuffer,P,0)}else if(W){M.__webglDepthbuffer=[];for(let it=0;it<6;it++)if(e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[it]),M.__webglDepthbuffer[it]===void 0)M.__webglDepthbuffer[it]=i.createRenderbuffer(),xt(M.__webglDepthbuffer[it],P,!1);else{const at=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=M.__webglDepthbuffer[it];i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,at,i.RENDERBUFFER,$)}}else{const it=P.texture.mipmaps;if(it&&it.length>0?e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=i.createRenderbuffer(),xt(M.__webglDepthbuffer,P,!1);else{const at=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=M.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,at,i.RENDERBUFFER,$)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function le(P,M,W){const it=n.get(P);M!==void 0&&rt(it.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),W!==void 0&&Ct(P)}function Ot(P){const M=P.texture,W=n.get(P),it=n.get(M);P.addEventListener("dispose",k);const at=P.textures,$=P.isWebGLCubeRenderTarget===!0,Pt=at.length>1;if(Pt||(it.__webglTexture===void 0&&(it.__webglTexture=i.createTexture()),it.__version=M.version,a.memory.textures++),$){W.__webglFramebuffer=[];for(let _t=0;_t<6;_t++)if(M.mipmaps&&M.mipmaps.length>0){W.__webglFramebuffer[_t]=[];for(let Ht=0;Ht<M.mipmaps.length;Ht++)W.__webglFramebuffer[_t][Ht]=i.createFramebuffer()}else W.__webglFramebuffer[_t]=i.createFramebuffer()}else{if(M.mipmaps&&M.mipmaps.length>0){W.__webglFramebuffer=[];for(let _t=0;_t<M.mipmaps.length;_t++)W.__webglFramebuffer[_t]=i.createFramebuffer()}else W.__webglFramebuffer=i.createFramebuffer();if(Pt)for(let _t=0,Ht=at.length;_t<Ht;_t++){const Gt=n.get(at[_t]);Gt.__webglTexture===void 0&&(Gt.__webglTexture=i.createTexture(),a.memory.textures++)}if(P.samples>0&&re(P)===!1){W.__webglMultisampledFramebuffer=i.createFramebuffer(),W.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let _t=0;_t<at.length;_t++){const Ht=at[_t];W.__webglColorRenderbuffer[_t]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,W.__webglColorRenderbuffer[_t]);const Gt=r.convert(Ht.format,Ht.colorSpace),dt=r.convert(Ht.type),pt=T(Ht.internalFormat,Gt,dt,Ht.colorSpace,P.isXRRenderTarget===!0),Dt=O(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,Dt,pt,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.RENDERBUFFER,W.__webglColorRenderbuffer[_t])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(W.__webglDepthRenderbuffer=i.createRenderbuffer(),xt(W.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if($){e.bindTexture(i.TEXTURE_CUBE_MAP,it.__webglTexture),U(i.TEXTURE_CUBE_MAP,M);for(let _t=0;_t<6;_t++)if(M.mipmaps&&M.mipmaps.length>0)for(let Ht=0;Ht<M.mipmaps.length;Ht++)rt(W.__webglFramebuffer[_t][Ht],P,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,Ht);else rt(W.__webglFramebuffer[_t],P,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0);p(M)&&m(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Pt){for(let _t=0,Ht=at.length;_t<Ht;_t++){const Gt=at[_t],dt=n.get(Gt);let pt=i.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(pt=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(pt,dt.__webglTexture),U(pt,Gt),rt(W.__webglFramebuffer,P,Gt,i.COLOR_ATTACHMENT0+_t,pt,0),p(Gt)&&m(pt)}e.unbindTexture()}else{let _t=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(_t=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(_t,it.__webglTexture),U(_t,M),M.mipmaps&&M.mipmaps.length>0)for(let Ht=0;Ht<M.mipmaps.length;Ht++)rt(W.__webglFramebuffer[Ht],P,M,i.COLOR_ATTACHMENT0,_t,Ht);else rt(W.__webglFramebuffer,P,M,i.COLOR_ATTACHMENT0,_t,0);p(M)&&m(_t),e.unbindTexture()}P.depthBuffer&&Ct(P)}function Vt(P){const M=P.textures;for(let W=0,it=M.length;W<it;W++){const at=M[W];if(p(at)){const $=x(P),Pt=n.get(at).__webglTexture;e.bindTexture($,Pt),m($),e.unbindTexture()}}}const Mt=[],At=[];function zt(P){if(P.samples>0){if(re(P)===!1){const M=P.textures,W=P.width,it=P.height;let at=i.COLOR_BUFFER_BIT;const $=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Pt=n.get(P),_t=M.length>1;if(_t)for(let Gt=0;Gt<M.length;Gt++)e.bindFramebuffer(i.FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Gt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Pt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Gt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Pt.__webglMultisampledFramebuffer);const Ht=P.texture.mipmaps;Ht&&Ht.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Pt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Pt.__webglFramebuffer);for(let Gt=0;Gt<M.length;Gt++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(at|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(at|=i.STENCIL_BUFFER_BIT)),_t){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Pt.__webglColorRenderbuffer[Gt]);const dt=n.get(M[Gt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,dt,0)}i.blitFramebuffer(0,0,W,it,0,0,W,it,at,i.NEAREST),l===!0&&(Mt.length=0,At.length=0,Mt.push(i.COLOR_ATTACHMENT0+Gt),P.depthBuffer&&P.resolveDepthBuffer===!1&&(Mt.push($),At.push($),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,At)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Mt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),_t)for(let Gt=0;Gt<M.length;Gt++){e.bindFramebuffer(i.FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Gt,i.RENDERBUFFER,Pt.__webglColorRenderbuffer[Gt]);const dt=n.get(M[Gt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Pt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Gt,i.TEXTURE_2D,dt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Pt.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&l){const M=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[M])}}}function O(P){return Math.min(s.maxSamples,P.samples)}function re(P){const M=n.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function Yt(P){const M=a.render.frame;h.get(P)!==M&&(h.set(P,M),P.update())}function Zt(P,M){const W=P.colorSpace,it=P.format,at=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||W!==Xs&&W!==Di&&(ue.getTransfer(W)===be?(it!==Bn||at!==vn)&&qt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):me("WebGLTextures: Unsupported texture color space:",W)),M}function yt(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=w,this.resetTextureUnits=N,this.setTexture2D=A,this.setTexture2DArray=z,this.setTexture3D=F,this.setTextureCube=Q,this.rebindTextures=le,this.setupRenderTarget=Ot,this.updateRenderTargetMipmap=Vt,this.updateMultisampleRenderTarget=zt,this.setupDepthRenderbuffer=Ct,this.setupFrameBufferTexture=rt,this.useMultisampledRTT=re,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function $v(i,t){function e(n,s=Di){let r;const a=ue.getTransfer(s);if(n===vn)return i.UNSIGNED_BYTE;if(n===ic)return i.UNSIGNED_SHORT_4_4_4_4;if(n===sc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===xd)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===vd)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===md)return i.BYTE;if(n===gd)return i.SHORT;if(n===br)return i.UNSIGNED_SHORT;if(n===nc)return i.INT;if(n===Qn)return i.UNSIGNED_INT;if(n===On)return i.FLOAT;if(n===_i)return i.HALF_FLOAT;if(n===_d)return i.ALPHA;if(n===Md)return i.RGB;if(n===Bn)return i.RGBA;if(n===Mi)return i.DEPTH_COMPONENT;if(n===ns)return i.DEPTH_STENCIL;if(n===rc)return i.RED;if(n===ac)return i.RED_INTEGER;if(n===Ws)return i.RG;if(n===oc)return i.RG_INTEGER;if(n===lc)return i.RGBA_INTEGER;if(n===Sa||n===wa||n===Ea||n===Ta)if(a===be)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Sa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===wa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ea)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ta)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Sa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===wa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ea)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ta)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===nl||n===il||n===sl||n===rl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===nl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===il)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===sl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===rl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===al||n===ol||n===ll||n===cl||n===hl||n===dl||n===ul)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===al||n===ol)return a===be?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ll)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===cl)return r.COMPRESSED_R11_EAC;if(n===hl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===dl)return r.COMPRESSED_RG11_EAC;if(n===ul)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===fl||n===pl||n===ml||n===gl||n===xl||n===vl||n===_l||n===Ml||n===yl||n===bl||n===Sl||n===wl||n===El||n===Tl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===fl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===pl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ml)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===gl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===xl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===vl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===_l)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ml)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===yl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===bl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Sl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===wl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===El)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Tl)return a===be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Al||n===Rl||n===Cl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Al)return a===be?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Rl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Cl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Il||n===Pl||n===Ll||n===Dl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Il)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Pl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ll)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Dl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Sr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const Qv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,t1=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class e1{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new Id(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Hn({vertexShader:Qv,fragmentShader:t1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new je(new Ir(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class n1 extends Zs{constructor(t,e){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null;const v=typeof XRWebGLBinding<"u",p=new e1,m={},x=e.getContextAttributes();let T=null,b=null;const I=[],C=[],k=new Jt;let _=null;const y=new wn;y.viewport=new Fe;const G=new wn;G.viewport=new Fe;const S=[y,G],N=new pm;let w=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let lt=I[K];return lt===void 0&&(lt=new ro,I[K]=lt),lt.getTargetRaySpace()},this.getControllerGrip=function(K){let lt=I[K];return lt===void 0&&(lt=new ro,I[K]=lt),lt.getGripSpace()},this.getHand=function(K){let lt=I[K];return lt===void 0&&(lt=new ro,I[K]=lt),lt.getHandSpace()};function A(K){const lt=C.indexOf(K.inputSource);if(lt===-1)return;const rt=I[lt];rt!==void 0&&(rt.update(K.inputSource,K.frame,c||a),rt.dispatchEvent({type:K.type,data:K.inputSource}))}function z(){s.removeEventListener("select",A),s.removeEventListener("selectstart",A),s.removeEventListener("selectend",A),s.removeEventListener("squeeze",A),s.removeEventListener("squeezestart",A),s.removeEventListener("squeezeend",A),s.removeEventListener("end",z),s.removeEventListener("inputsourceschange",F);for(let K=0;K<I.length;K++){const lt=C[K];lt!==null&&(C[K]=null,I[K].disconnect(lt))}w=null,B=null,p.reset();for(const K in m)delete m[K];t.setRenderTarget(T),f=null,d=null,u=null,s=null,b=null,Tt.stop(),n.isPresenting=!1,t.setPixelRatio(_),t.setSize(k.width,k.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,n.isPresenting===!0&&qt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,n.isPresenting===!0&&qt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&v&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(T=t.getRenderTarget(),s.addEventListener("select",A),s.addEventListener("selectstart",A),s.addEventListener("selectend",A),s.addEventListener("squeeze",A),s.addEventListener("squeezestart",A),s.addEventListener("squeezeend",A),s.addEventListener("end",z),s.addEventListener("inputsourceschange",F),x.xrCompatible!==!0&&await e.makeXRCompatible(),_=t.getPixelRatio(),t.getSize(k),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let rt=null,xt=null,gt=null;x.depth&&(gt=x.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,rt=x.stencil?ns:Mi,xt=x.stencil?Sr:Qn);const Ct={colorFormat:e.RGBA8,depthFormat:gt,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Ct),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),b=new Jn(d.textureWidth,d.textureHeight,{format:Bn,type:vn,depthTexture:new Er(d.textureWidth,d.textureHeight,xt,void 0,void 0,void 0,void 0,void 0,void 0,rt),stencilBuffer:x.stencil,colorSpace:t.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const rt={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,rt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new Jn(f.framebufferWidth,f.framebufferHeight,{format:Bn,type:vn,colorSpace:t.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Tt.setContext(s),Tt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function F(K){for(let lt=0;lt<K.removed.length;lt++){const rt=K.removed[lt],xt=C.indexOf(rt);xt>=0&&(C[xt]=null,I[xt].disconnect(rt))}for(let lt=0;lt<K.added.length;lt++){const rt=K.added[lt];let xt=C.indexOf(rt);if(xt===-1){for(let Ct=0;Ct<I.length;Ct++)if(Ct>=C.length){C.push(rt),xt=Ct;break}else if(C[Ct]===null){C[Ct]=rt,xt=Ct;break}if(xt===-1)break}const gt=I[xt];gt&&gt.connect(rt)}}const Q=new q,L=new q;function R(K,lt,rt){Q.setFromMatrixPosition(lt.matrixWorld),L.setFromMatrixPosition(rt.matrixWorld);const xt=Q.distanceTo(L),gt=lt.projectionMatrix.elements,Ct=rt.projectionMatrix.elements,le=gt[14]/(gt[10]-1),Ot=gt[14]/(gt[10]+1),Vt=(gt[9]+1)/gt[5],Mt=(gt[9]-1)/gt[5],At=(gt[8]-1)/gt[0],zt=(Ct[8]+1)/Ct[0],O=le*At,re=le*zt,Yt=xt/(-At+zt),Zt=Yt*-At;if(lt.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(Zt),K.translateZ(Yt),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),gt[10]===-1)K.projectionMatrix.copy(lt.projectionMatrix),K.projectionMatrixInverse.copy(lt.projectionMatrixInverse);else{const yt=le+Yt,P=Ot+Yt,M=O-Zt,W=re+(xt-Zt),it=Vt*Ot/P*yt,at=Mt*Ot/P*yt;K.projectionMatrix.makePerspective(M,W,it,at,yt,P),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function D(K,lt){lt===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(lt.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let lt=K.near,rt=K.far;p.texture!==null&&(p.depthNear>0&&(lt=p.depthNear),p.depthFar>0&&(rt=p.depthFar)),N.near=G.near=y.near=lt,N.far=G.far=y.far=rt,(w!==N.near||B!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),w=N.near,B=N.far),N.layers.mask=K.layers.mask|6,y.layers.mask=N.layers.mask&-5,G.layers.mask=N.layers.mask&-3;const xt=K.parent,gt=N.cameras;D(N,xt);for(let Ct=0;Ct<gt.length;Ct++)D(gt[Ct],xt);gt.length===2?R(N,y,G):N.projectionMatrix.copy(y.projectionMatrix),U(K,N,xt)};function U(K,lt,rt){rt===null?K.matrix.copy(lt.matrixWorld):(K.matrix.copy(rt.matrixWorld),K.matrix.invert(),K.matrix.multiply(lt.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(lt.projectionMatrix),K.projectionMatrixInverse.copy(lt.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=Nl*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(K){l=K,d!==null&&(d.fixedFoveation=K),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=K)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(N)},this.getCameraTexture=function(K){return m[K]};let nt=null;function ft(K,lt){if(h=lt.getViewerPose(c||a),g=lt,h!==null){const rt=h.views;f!==null&&(t.setRenderTargetFramebuffer(b,f.framebuffer),t.setRenderTarget(b));let xt=!1;rt.length!==N.cameras.length&&(N.cameras.length=0,xt=!0);for(let Ot=0;Ot<rt.length;Ot++){const Vt=rt[Ot];let Mt=null;if(f!==null)Mt=f.getViewport(Vt);else{const zt=u.getViewSubImage(d,Vt);Mt=zt.viewport,Ot===0&&(t.setRenderTargetTextures(b,zt.colorTexture,zt.depthStencilTexture),t.setRenderTarget(b))}let At=S[Ot];At===void 0&&(At=new wn,At.layers.enable(Ot),At.viewport=new Fe,S[Ot]=At),At.matrix.fromArray(Vt.transform.matrix),At.matrix.decompose(At.position,At.quaternion,At.scale),At.projectionMatrix.fromArray(Vt.projectionMatrix),At.projectionMatrixInverse.copy(At.projectionMatrix).invert(),At.viewport.set(Mt.x,Mt.y,Mt.width,Mt.height),Ot===0&&(N.matrix.copy(At.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),xt===!0&&N.cameras.push(At)}const gt=s.enabledFeatures;if(gt&&gt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){u=n.getBinding();const Ot=u.getDepthInformation(rt[0]);Ot&&Ot.isValid&&Ot.texture&&p.init(Ot,s.renderState)}if(gt&&gt.includes("camera-access")&&v){t.state.unbindTexture(),u=n.getBinding();for(let Ot=0;Ot<rt.length;Ot++){const Vt=rt[Ot].camera;if(Vt){let Mt=m[Vt];Mt||(Mt=new Id,m[Vt]=Mt);const At=u.getCameraImage(Vt);Mt.sourceTexture=At}}}}for(let rt=0;rt<I.length;rt++){const xt=C[rt],gt=I[rt];xt!==null&&gt!==void 0&&gt.update(xt,lt,c||a)}nt&&nt(K,lt),lt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:lt}),g=null}const Tt=new Nd;Tt.setAnimationLoop(ft),this.setAnimationLoop=function(K){nt=K},this.dispose=function(){}}}const Xi=new ti,i1=new Ce;function s1(i,t){function e(p,m){p.matrixAutoUpdate===!0&&p.updateMatrix(),m.value.copy(p.matrix)}function n(p,m){m.color.getRGB(p.fogColor.value,Pd(i)),m.isFog?(p.fogNear.value=m.near,p.fogFar.value=m.far):m.isFogExp2&&(p.fogDensity.value=m.density)}function s(p,m,x,T,b){m.isMeshBasicMaterial?r(p,m):m.isMeshLambertMaterial?(r(p,m),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(p,m),u(p,m)):m.isMeshPhongMaterial?(r(p,m),h(p,m),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(p,m),d(p,m),m.isMeshPhysicalMaterial&&f(p,m,b)):m.isMeshMatcapMaterial?(r(p,m),g(p,m)):m.isMeshDepthMaterial?r(p,m):m.isMeshDistanceMaterial?(r(p,m),v(p,m)):m.isMeshNormalMaterial?r(p,m):m.isLineBasicMaterial?(a(p,m),m.isLineDashedMaterial&&o(p,m)):m.isPointsMaterial?l(p,m,x,T):m.isSpriteMaterial?c(p,m):m.isShadowMaterial?(p.color.value.copy(m.color),p.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(p,m){p.opacity.value=m.opacity,m.color&&p.diffuse.value.copy(m.color),m.emissive&&p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(p.map.value=m.map,e(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.bumpMap&&(p.bumpMap.value=m.bumpMap,e(m.bumpMap,p.bumpMapTransform),p.bumpScale.value=m.bumpScale,m.side===hn&&(p.bumpScale.value*=-1)),m.normalMap&&(p.normalMap.value=m.normalMap,e(m.normalMap,p.normalMapTransform),p.normalScale.value.copy(m.normalScale),m.side===hn&&p.normalScale.value.negate()),m.displacementMap&&(p.displacementMap.value=m.displacementMap,e(m.displacementMap,p.displacementMapTransform),p.displacementScale.value=m.displacementScale,p.displacementBias.value=m.displacementBias),m.emissiveMap&&(p.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,p.emissiveMapTransform)),m.specularMap&&(p.specularMap.value=m.specularMap,e(m.specularMap,p.specularMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest);const x=t.get(m),T=x.envMap,b=x.envMapRotation;T&&(p.envMap.value=T,Xi.copy(b),Xi.x*=-1,Xi.y*=-1,Xi.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(Xi.y*=-1,Xi.z*=-1),p.envMapRotation.value.setFromMatrix4(i1.makeRotationFromEuler(Xi)),p.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=m.reflectivity,p.ior.value=m.ior,p.refractionRatio.value=m.refractionRatio),m.lightMap&&(p.lightMap.value=m.lightMap,p.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,p.lightMapTransform)),m.aoMap&&(p.aoMap.value=m.aoMap,p.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,p.aoMapTransform))}function a(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,m.map&&(p.map.value=m.map,e(m.map,p.mapTransform))}function o(p,m){p.dashSize.value=m.dashSize,p.totalSize.value=m.dashSize+m.gapSize,p.scale.value=m.scale}function l(p,m,x,T){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.size.value=m.size*x,p.scale.value=T*.5,m.map&&(p.map.value=m.map,e(m.map,p.uvTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function c(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.rotation.value=m.rotation,m.map&&(p.map.value=m.map,e(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function h(p,m){p.specular.value.copy(m.specular),p.shininess.value=Math.max(m.shininess,1e-4)}function u(p,m){m.gradientMap&&(p.gradientMap.value=m.gradientMap)}function d(p,m){p.metalness.value=m.metalness,m.metalnessMap&&(p.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,p.metalnessMapTransform)),p.roughness.value=m.roughness,m.roughnessMap&&(p.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,p.roughnessMapTransform)),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)}function f(p,m,x){p.ior.value=m.ior,m.sheen>0&&(p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),p.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(p.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,p.sheenColorMapTransform)),m.sheenRoughnessMap&&(p.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,p.sheenRoughnessMapTransform))),m.clearcoat>0&&(p.clearcoat.value=m.clearcoat,p.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(p.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,p.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(p.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===hn&&p.clearcoatNormalScale.value.negate())),m.dispersion>0&&(p.dispersion.value=m.dispersion),m.iridescence>0&&(p.iridescence.value=m.iridescence,p.iridescenceIOR.value=m.iridescenceIOR,p.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(p.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,p.iridescenceMapTransform)),m.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),m.transmission>0&&(p.transmission.value=m.transmission,p.transmissionSamplerMap.value=x.texture,p.transmissionSamplerSize.value.set(x.width,x.height),m.transmissionMap&&(p.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,p.transmissionMapTransform)),p.thickness.value=m.thickness,m.thicknessMap&&(p.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=m.attenuationDistance,p.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(p.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(p.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=m.specularIntensity,p.specularColor.value.copy(m.specularColor),m.specularColorMap&&(p.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,p.specularColorMapTransform)),m.specularIntensityMap&&(p.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,m){m.matcap&&(p.matcap.value=m.matcap)}function v(p,m){const x=t.get(m).light;p.referencePosition.value.setFromMatrixPosition(x.matrixWorld),p.nearDistance.value=x.shadow.camera.near,p.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function r1(i,t,e,n){let s={},r={},a=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(x,T){const b=T.program;n.uniformBlockBinding(x,b)}function c(x,T){let b=s[x.id];b===void 0&&(g(x),b=h(x),s[x.id]=b,x.addEventListener("dispose",p));const I=T.program;n.updateUBOMapping(x,I);const C=t.render.frame;r[x.id]!==C&&(d(x),r[x.id]=C)}function h(x){const T=u();x.__bindingPointIndex=T;const b=i.createBuffer(),I=x.__size,C=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,b),i.bufferData(i.UNIFORM_BUFFER,I,C),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,T,b),b}function u(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return me("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(x){const T=s[x.id],b=x.uniforms,I=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,T);for(let C=0,k=b.length;C<k;C++){const _=Array.isArray(b[C])?b[C]:[b[C]];for(let y=0,G=_.length;y<G;y++){const S=_[y];if(f(S,C,y,I)===!0){const N=S.__offset,w=Array.isArray(S.value)?S.value:[S.value];let B=0;for(let A=0;A<w.length;A++){const z=w[A],F=v(z);typeof z=="number"||typeof z=="boolean"?(S.__data[0]=z,i.bufferSubData(i.UNIFORM_BUFFER,N+B,S.__data)):z.isMatrix3?(S.__data[0]=z.elements[0],S.__data[1]=z.elements[1],S.__data[2]=z.elements[2],S.__data[3]=0,S.__data[4]=z.elements[3],S.__data[5]=z.elements[4],S.__data[6]=z.elements[5],S.__data[7]=0,S.__data[8]=z.elements[6],S.__data[9]=z.elements[7],S.__data[10]=z.elements[8],S.__data[11]=0):(z.toArray(S.__data,B),B+=F.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,N,S.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(x,T,b,I){const C=x.value,k=T+"_"+b;if(I[k]===void 0)return typeof C=="number"||typeof C=="boolean"?I[k]=C:I[k]=C.clone(),!0;{const _=I[k];if(typeof C=="number"||typeof C=="boolean"){if(_!==C)return I[k]=C,!0}else if(_.equals(C)===!1)return _.copy(C),!0}return!1}function g(x){const T=x.uniforms;let b=0;const I=16;for(let k=0,_=T.length;k<_;k++){const y=Array.isArray(T[k])?T[k]:[T[k]];for(let G=0,S=y.length;G<S;G++){const N=y[G],w=Array.isArray(N.value)?N.value:[N.value];for(let B=0,A=w.length;B<A;B++){const z=w[B],F=v(z),Q=b%I,L=Q%F.boundary,R=Q+L;b+=L,R!==0&&I-R<F.storage&&(b+=I-R),N.__data=new Float32Array(F.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=b,b+=F.storage}}}const C=b%I;return C>0&&(b+=I-C),x.__size=b,x.__cache={},this}function v(x){const T={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(T.boundary=4,T.storage=4):x.isVector2?(T.boundary=8,T.storage=8):x.isVector3||x.isColor?(T.boundary=16,T.storage=12):x.isVector4?(T.boundary=16,T.storage=16):x.isMatrix3?(T.boundary=48,T.storage=48):x.isMatrix4?(T.boundary=64,T.storage=64):x.isTexture?qt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):qt("WebGLRenderer: Unsupported uniform value type.",x),T}function p(x){const T=x.target;T.removeEventListener("dispose",p);const b=a.indexOf(T.__bindingPointIndex);a.splice(b,1),i.deleteBuffer(s[T.id]),delete s[T.id],delete r[T.id]}function m(){for(const x in s)i.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:l,update:c,dispose:m}}const a1=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Wn=null;function o1(){return Wn===null&&(Wn=new Rd(a1,16,16,Ws,_i),Wn.name="DFG_LUT",Wn.minFilter=sn,Wn.magFilter=sn,Wn.wrapS=pi,Wn.wrapT=pi,Wn.generateMipmaps=!1,Wn.needsUpdate=!0),Wn}class l1{constructor(t={}){const{canvas:e=Ap(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=vn}=t;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=n.getContextAttributes().alpha}else g=a;const v=f,p=new Set([lc,oc,ac]),m=new Set([vn,Qn,br,Sr,ic,sc]),x=new Uint32Array(4),T=new Int32Array(4);let b=null,I=null;const C=[],k=[];let _=null;this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Kn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const y=this;let G=!1;this._outputColorSpace=en;let S=0,N=0,w=null,B=-1,A=null;const z=new Fe,F=new Fe;let Q=null;const L=new se(0);let R=0,D=e.width,U=e.height,nt=1,ft=null,Tt=null;const K=new Fe(0,0,D,U),lt=new Fe(0,0,D,U);let rt=!1;const xt=new fc;let gt=!1,Ct=!1;const le=new Ce,Ot=new q,Vt=new Fe,Mt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let At=!1;function zt(){return w===null?nt:1}let O=n;function re(E,j){return e.getContext(E,j)}try{const E={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${tc}`),e.addEventListener("webglcontextlost",Lt,!1),e.addEventListener("webglcontextrestored",Xt,!1),e.addEventListener("webglcontextcreationerror",fe,!1),O===null){const j="webgl2";if(O=re(j,E),O===null)throw re(j)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw me("WebGLRenderer: "+E.message),E}let Yt,Zt,yt,P,M,W,it,at,$,Pt,_t,Ht,Gt,dt,pt,Dt,Nt,Rt,Kt,V,vt,mt,St;function ut(){Yt=new lx(O),Yt.init(),vt=new $v(O,Yt),Zt=new tx(O,Yt,t,vt),yt=new Kv(O,Yt),Zt.reversedDepthBuffer&&d&&yt.buffers.depth.setReversed(!0),P=new dx(O),M=new kv,W=new Jv(O,Yt,yt,M,Zt,vt,P),it=new ox(y),at=new gm(O),mt=new $g(O,at),$=new cx(O,at,P,mt),Pt=new fx(O,$,at,mt,P),Rt=new ux(O,Zt,W),pt=new ex(M),_t=new Uv(y,it,Yt,Zt,mt,pt),Ht=new s1(y,M),Gt=new Ov,dt=new Wv(Yt),Nt=new Jg(y,it,yt,Pt,g,l),Dt=new Zv(y,Pt,Zt),St=new r1(O,P,Zt,yt),Kt=new Qg(O,Yt,P),V=new hx(O,Yt,P),P.programs=_t.programs,y.capabilities=Zt,y.extensions=Yt,y.properties=M,y.renderLists=Gt,y.shadowMap=Dt,y.state=yt,y.info=P}ut(),v!==vn&&(_=new mx(v,e.width,e.height,s,r));const et=new n1(y,O);this.xr=et,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){const E=Yt.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){const E=Yt.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return nt},this.setPixelRatio=function(E){E!==void 0&&(nt=E,this.setSize(D,U,!1))},this.getSize=function(E){return E.set(D,U)},this.setSize=function(E,j,tt=!0){if(et.isPresenting){qt("WebGLRenderer: Can't change size while VR device is presenting.");return}D=E,U=j,e.width=Math.floor(E*nt),e.height=Math.floor(j*nt),tt===!0&&(e.style.width=E+"px",e.style.height=j+"px"),_!==null&&_.setSize(e.width,e.height),this.setViewport(0,0,E,j)},this.getDrawingBufferSize=function(E){return E.set(D*nt,U*nt).floor()},this.setDrawingBufferSize=function(E,j,tt){D=E,U=j,nt=tt,e.width=Math.floor(E*tt),e.height=Math.floor(j*tt),this.setViewport(0,0,E,j)},this.setEffects=function(E){if(v===vn){console.error("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let j=0;j<E.length;j++)if(E[j].isOutputPass===!0){console.warn("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}_.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(z)},this.getViewport=function(E){return E.copy(K)},this.setViewport=function(E,j,tt,J){E.isVector4?K.set(E.x,E.y,E.z,E.w):K.set(E,j,tt,J),yt.viewport(z.copy(K).multiplyScalar(nt).round())},this.getScissor=function(E){return E.copy(lt)},this.setScissor=function(E,j,tt,J){E.isVector4?lt.set(E.x,E.y,E.z,E.w):lt.set(E,j,tt,J),yt.scissor(F.copy(lt).multiplyScalar(nt).round())},this.getScissorTest=function(){return rt},this.setScissorTest=function(E){yt.setScissorTest(rt=E)},this.setOpaqueSort=function(E){ft=E},this.setTransparentSort=function(E){Tt=E},this.getClearColor=function(E){return E.copy(Nt.getClearColor())},this.setClearColor=function(){Nt.setClearColor(...arguments)},this.getClearAlpha=function(){return Nt.getClearAlpha()},this.setClearAlpha=function(){Nt.setClearAlpha(...arguments)},this.clear=function(E=!0,j=!0,tt=!0){let J=0;if(E){let Z=!1;if(w!==null){const wt=w.texture.format;Z=p.has(wt)}if(Z){const wt=w.texture.type,It=m.has(wt),bt=Nt.getClearColor(),Ut=Nt.getClearAlpha(),Ft=bt.r,jt=bt.g,Qt=bt.b;It?(x[0]=Ft,x[1]=jt,x[2]=Qt,x[3]=Ut,O.clearBufferuiv(O.COLOR,0,x)):(T[0]=Ft,T[1]=jt,T[2]=Qt,T[3]=Ut,O.clearBufferiv(O.COLOR,0,T))}else J|=O.COLOR_BUFFER_BIT}j&&(J|=O.DEPTH_BUFFER_BIT),tt&&(J|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),J!==0&&O.clear(J)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",Lt,!1),e.removeEventListener("webglcontextrestored",Xt,!1),e.removeEventListener("webglcontextcreationerror",fe,!1),Nt.dispose(),Gt.dispose(),dt.dispose(),M.dispose(),it.dispose(),Pt.dispose(),mt.dispose(),St.dispose(),_t.dispose(),et.dispose(),et.removeEventListener("sessionstart",Lr),et.removeEventListener("sessionend",ds),ni.stop()};function Lt(E){E.preventDefault(),Fc("WebGLRenderer: Context Lost."),G=!0}function Xt(){Fc("WebGLRenderer: Context Restored."),G=!1;const E=P.autoReset,j=Dt.enabled,tt=Dt.autoUpdate,J=Dt.needsUpdate,Z=Dt.type;ut(),P.autoReset=E,Dt.enabled=j,Dt.autoUpdate=tt,Dt.needsUpdate=J,Dt.type=Z}function fe(E){me("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function $t(E){const j=E.target;j.removeEventListener("dispose",$t),Mn(j)}function Mn(E){Ye(E),M.remove(E)}function Ye(E){const j=M.get(E).programs;j!==void 0&&(j.forEach(function(tt){_t.releaseProgram(tt)}),E.isShaderMaterial&&_t.releaseShaderCache(E))}this.renderBufferDirect=function(E,j,tt,J,Z,wt){j===null&&(j=Mt);const It=Z.isMesh&&Z.matrixWorld.determinant()<0,bt=Ur(E,j,tt,J,Z);yt.setMaterial(J,It);let Ut=tt.index,Ft=1;if(J.wireframe===!0){if(Ut=$.getWireframeAttribute(tt),Ut===void 0)return;Ft=2}const jt=tt.drawRange,Qt=tt.attributes.position;let Bt=jt.start*Ft,xe=(jt.start+jt.count)*Ft;wt!==null&&(Bt=Math.max(Bt,wt.start*Ft),xe=Math.min(xe,(wt.start+wt.count)*Ft)),Ut!==null?(Bt=Math.max(Bt,0),xe=Math.min(xe,Ut.count)):Qt!=null&&(Bt=Math.max(Bt,0),xe=Math.min(xe,Qt.count));const Pe=xe-Bt;if(Pe<0||Pe===1/0)return;mt.setup(Z,J,bt,tt,Ut);let Re,ve=Kt;if(Ut!==null&&(Re=at.get(Ut),ve=V,ve.setIndex(Re)),Z.isMesh)J.wireframe===!0?(yt.setLineWidth(J.wireframeLinewidth*zt()),ve.setMode(O.LINES)):ve.setMode(O.TRIANGLES);else if(Z.isLine){let He=J.linewidth;He===void 0&&(He=1),yt.setLineWidth(He*zt()),Z.isLineSegments?ve.setMode(O.LINES):Z.isLineLoop?ve.setMode(O.LINE_LOOP):ve.setMode(O.LINE_STRIP)}else Z.isPoints?ve.setMode(O.POINTS):Z.isSprite&&ve.setMode(O.TRIANGLES);if(Z.isBatchedMesh)if(Z._multiDrawInstances!==null)Oa("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ve.renderMultiDrawInstances(Z._multiDrawStarts,Z._multiDrawCounts,Z._multiDrawCount,Z._multiDrawInstances);else if(Yt.get("WEBGL_multi_draw"))ve.renderMultiDraw(Z._multiDrawStarts,Z._multiDrawCounts,Z._multiDrawCount);else{const He=Z._multiDrawStarts,kt=Z._multiDrawCounts,$e=Z._multiDrawCount,he=Ut?at.get(Ut).bytesPerElement:1,dn=M.get(J).currentProgram.getUniforms();for(let un=0;un<$e;un++)dn.setValue(O,"_gl_DrawID",un),ve.render(He[un]/he,kt[un])}else if(Z.isInstancedMesh)ve.renderInstances(Bt,Pe,Z.count);else if(tt.isInstancedBufferGeometry){const He=tt._maxInstanceCount!==void 0?tt._maxInstanceCount:1/0,kt=Math.min(tt.instanceCount,He);ve.renderInstances(Bt,Pe,kt)}else ve.render(Bt,Pe)};function Pr(E,j,tt){E.transparent===!0&&E.side===Nn&&E.forceSinglePass===!1?(E.side=hn,E.needsUpdate=!0,us(E,j,tt),E.side=Fi,E.needsUpdate=!0,us(E,j,tt),E.side=Nn):us(E,j,tt)}this.compile=function(E,j,tt=null){tt===null&&(tt=E),I=dt.get(tt),I.init(j),k.push(I),tt.traverseVisible(function(Z){Z.isLight&&Z.layers.test(j.layers)&&(I.pushLight(Z),Z.castShadow&&I.pushShadow(Z))}),E!==tt&&E.traverseVisible(function(Z){Z.isLight&&Z.layers.test(j.layers)&&(I.pushLight(Z),Z.castShadow&&I.pushShadow(Z))}),I.setupLights();const J=new Set;return E.traverse(function(Z){if(!(Z.isMesh||Z.isPoints||Z.isLine||Z.isSprite))return;const wt=Z.material;if(wt)if(Array.isArray(wt))for(let It=0;It<wt.length;It++){const bt=wt[It];Pr(bt,tt,Z),J.add(bt)}else Pr(wt,tt,Z),J.add(wt)}),I=k.pop(),J},this.compileAsync=function(E,j,tt=null){const J=this.compile(E,j,tt);return new Promise(Z=>{function wt(){if(J.forEach(function(It){M.get(It).currentProgram.isReady()&&J.delete(It)}),J.size===0){Z(E);return}setTimeout(wt,10)}Yt.get("KHR_parallel_shader_compile")!==null?wt():setTimeout(wt,10)})};let ei=null;function $s(E){ei&&ei(E)}function Lr(){ni.stop()}function ds(){ni.start()}const ni=new Nd;ni.setAnimationLoop($s),typeof self<"u"&&ni.setContext(self),this.setAnimationLoop=function(E){ei=E,et.setAnimationLoop(E),E===null?ni.stop():ni.start()},et.addEventListener("sessionstart",Lr),et.addEventListener("sessionend",ds),this.render=function(E,j){if(j!==void 0&&j.isCamera!==!0){me("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(G===!0)return;const tt=et.enabled===!0&&et.isPresenting===!0,J=_!==null&&(w===null||tt)&&_.begin(y,w);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),j.parent===null&&j.matrixWorldAutoUpdate===!0&&j.updateMatrixWorld(),et.enabled===!0&&et.isPresenting===!0&&(_===null||_.isCompositing()===!1)&&(et.cameraAutoUpdate===!0&&et.updateCamera(j),j=et.getCamera()),E.isScene===!0&&E.onBeforeRender(y,E,j,w),I=dt.get(E,k.length),I.init(j),k.push(I),le.multiplyMatrices(j.projectionMatrix,j.matrixWorldInverse),xt.setFromProjectionMatrix(le,Zn,j.reversedDepth),Ct=this.localClippingEnabled,gt=pt.init(this.clippingPlanes,Ct),b=Gt.get(E,C.length),b.init(),C.push(b),et.enabled===!0&&et.isPresenting===!0){const It=y.xr.getDepthSensingMesh();It!==null&&ii(It,j,-1/0,y.sortObjects)}ii(E,j,0,y.sortObjects),b.finish(),y.sortObjects===!0&&b.sort(ft,Tt),At=et.enabled===!1||et.isPresenting===!1||et.hasDepthSensing()===!1,At&&Nt.addToRenderList(b,E),this.info.render.frame++,gt===!0&&pt.beginShadows();const Z=I.state.shadowsArray;if(Dt.render(Z,E,j),gt===!0&&pt.endShadows(),this.info.autoReset===!0&&this.info.reset(),(J&&_.hasRenderPass())===!1){const It=b.opaque,bt=b.transmissive;if(I.setupLights(),j.isArrayCamera){const Ut=j.cameras;if(bt.length>0)for(let Ft=0,jt=Ut.length;Ft<jt;Ft++){const Qt=Ut[Ft];Nr(It,bt,E,Qt)}At&&Nt.render(E);for(let Ft=0,jt=Ut.length;Ft<jt;Ft++){const Qt=Ut[Ft];Dr(b,E,Qt,Qt.viewport)}}else bt.length>0&&Nr(It,bt,E,j),At&&Nt.render(E),Dr(b,E,j)}w!==null&&N===0&&(W.updateMultisampleRenderTarget(w),W.updateRenderTargetMipmap(w)),J&&_.end(y),E.isScene===!0&&E.onAfterRender(y,E,j),mt.resetDefaultState(),B=-1,A=null,k.pop(),k.length>0?(I=k[k.length-1],gt===!0&&pt.setGlobalState(y.clippingPlanes,I.state.camera)):I=null,C.pop(),C.length>0?b=C[C.length-1]:b=null};function ii(E,j,tt,J){if(E.visible===!1)return;if(E.layers.test(j.layers)){if(E.isGroup)tt=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(j);else if(E.isLight)I.pushLight(E),E.castShadow&&I.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||xt.intersectsSprite(E)){J&&Vt.setFromMatrixPosition(E.matrixWorld).applyMatrix4(le);const It=Pt.update(E),bt=E.material;bt.visible&&b.push(E,It,bt,tt,Vt.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||xt.intersectsObject(E))){const It=Pt.update(E),bt=E.material;if(J&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Vt.copy(E.boundingSphere.center)):(It.boundingSphere===null&&It.computeBoundingSphere(),Vt.copy(It.boundingSphere.center)),Vt.applyMatrix4(E.matrixWorld).applyMatrix4(le)),Array.isArray(bt)){const Ut=It.groups;for(let Ft=0,jt=Ut.length;Ft<jt;Ft++){const Qt=Ut[Ft],Bt=bt[Qt.materialIndex];Bt&&Bt.visible&&b.push(E,It,Bt,tt,Vt.z,Qt)}}else bt.visible&&b.push(E,It,bt,tt,Vt.z,null)}}const wt=E.children;for(let It=0,bt=wt.length;It<bt;It++)ii(wt[It],j,tt,J)}function Dr(E,j,tt,J){const{opaque:Z,transmissive:wt,transparent:It}=E;I.setupLightsView(tt),gt===!0&&pt.setGlobalState(y.clippingPlanes,tt),J&&yt.viewport(z.copy(J)),Z.length>0&&yi(Z,j,tt),wt.length>0&&yi(wt,j,tt),It.length>0&&yi(It,j,tt),yt.buffers.depth.setTest(!0),yt.buffers.depth.setMask(!0),yt.buffers.color.setMask(!0),yt.setPolygonOffset(!1)}function Nr(E,j,tt,J){if((tt.isScene===!0?tt.overrideMaterial:null)!==null)return;if(I.state.transmissionRenderTarget[J.id]===void 0){const Bt=Yt.has("EXT_color_buffer_half_float")||Yt.has("EXT_color_buffer_float");I.state.transmissionRenderTarget[J.id]=new Jn(1,1,{generateMipmaps:!0,type:Bt?_i:vn,minFilter:es,samples:Math.max(4,Zt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ue.workingColorSpace})}const wt=I.state.transmissionRenderTarget[J.id],It=J.viewport||z;wt.setSize(It.z*y.transmissionResolutionScale,It.w*y.transmissionResolutionScale);const bt=y.getRenderTarget(),Ut=y.getActiveCubeFace(),Ft=y.getActiveMipmapLevel();y.setRenderTarget(wt),y.getClearColor(L),R=y.getClearAlpha(),R<1&&y.setClearColor(16777215,.5),y.clear(),At&&Nt.render(tt);const jt=y.toneMapping;y.toneMapping=Kn;const Qt=J.viewport;if(J.viewport!==void 0&&(J.viewport=void 0),I.setupLightsView(J),gt===!0&&pt.setGlobalState(y.clippingPlanes,J),yi(E,tt,J),W.updateMultisampleRenderTarget(wt),W.updateRenderTargetMipmap(wt),Yt.has("WEBGL_multisampled_render_to_texture")===!1){let Bt=!1;for(let xe=0,Pe=j.length;xe<Pe;xe++){const Re=j[xe],{object:ve,geometry:He,material:kt,group:$e}=Re;if(kt.side===Nn&&ve.layers.test(J.layers)){const he=kt.side;kt.side=hn,kt.needsUpdate=!0,Qs(ve,tt,J,He,kt,$e),kt.side=he,kt.needsUpdate=!0,Bt=!0}}Bt===!0&&(W.updateMultisampleRenderTarget(wt),W.updateRenderTargetMipmap(wt))}y.setRenderTarget(bt,Ut,Ft),y.setClearColor(L,R),Qt!==void 0&&(J.viewport=Qt),y.toneMapping=jt}function yi(E,j,tt){const J=j.isScene===!0?j.overrideMaterial:null;for(let Z=0,wt=E.length;Z<wt;Z++){const It=E[Z],{object:bt,geometry:Ut,group:Ft}=It;let jt=It.material;jt.allowOverride===!0&&J!==null&&(jt=J),bt.layers.test(tt.layers)&&Qs(bt,j,tt,Ut,jt,Ft)}}function Qs(E,j,tt,J,Z,wt){E.onBeforeRender(y,j,tt,J,Z,wt),E.modelViewMatrix.multiplyMatrices(tt.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),Z.onBeforeRender(y,j,tt,J,E,wt),Z.transparent===!0&&Z.side===Nn&&Z.forceSinglePass===!1?(Z.side=hn,Z.needsUpdate=!0,y.renderBufferDirect(tt,j,J,Z,E,wt),Z.side=Fi,Z.needsUpdate=!0,y.renderBufferDirect(tt,j,J,Z,E,wt),Z.side=Nn):y.renderBufferDirect(tt,j,J,Z,E,wt),E.onAfterRender(y,j,tt,J,Z,wt)}function us(E,j,tt){j.isScene!==!0&&(j=Mt);const J=M.get(E),Z=I.state.lights,wt=I.state.shadowsArray,It=Z.state.version,bt=_t.getParameters(E,Z.state,wt,j,tt),Ut=_t.getProgramCacheKey(bt);let Ft=J.programs;J.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?j.environment:null,J.fog=j.fog;const jt=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;J.envMap=it.get(E.envMap||J.environment,jt),J.envMapRotation=J.environment!==null&&E.envMap===null?j.environmentRotation:E.envMapRotation,Ft===void 0&&(E.addEventListener("dispose",$t),Ft=new Map,J.programs=Ft);let Qt=Ft.get(Ut);if(Qt!==void 0){if(J.currentProgram===Qt&&J.lightsStateVersion===It)return Oi(E,bt),Qt}else bt.uniforms=_t.getUniforms(E),E.onBeforeCompile(bt,y),Qt=_t.acquireProgram(bt,Ut),Ft.set(Ut,Qt),J.uniforms=bt.uniforms;const Bt=J.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Bt.clippingPlanes=pt.uniform),Oi(E,bt),J.needsLights=fs(E),J.lightsStateVersion=It,J.needsLights&&(Bt.ambientLightColor.value=Z.state.ambient,Bt.lightProbe.value=Z.state.probe,Bt.directionalLights.value=Z.state.directional,Bt.directionalLightShadows.value=Z.state.directionalShadow,Bt.spotLights.value=Z.state.spot,Bt.spotLightShadows.value=Z.state.spotShadow,Bt.rectAreaLights.value=Z.state.rectArea,Bt.ltc_1.value=Z.state.rectAreaLTC1,Bt.ltc_2.value=Z.state.rectAreaLTC2,Bt.pointLights.value=Z.state.point,Bt.pointLightShadows.value=Z.state.pointShadow,Bt.hemisphereLights.value=Z.state.hemi,Bt.directionalShadowMatrix.value=Z.state.directionalShadowMatrix,Bt.spotLightMatrix.value=Z.state.spotLightMatrix,Bt.spotLightMap.value=Z.state.spotLightMap,Bt.pointShadowMatrix.value=Z.state.pointShadowMatrix),J.currentProgram=Qt,J.uniformsList=null,Qt}function bi(E){if(E.uniformsList===null){const j=E.currentProgram.getUniforms();E.uniformsList=Ra.seqWithValue(j.seq,E.uniforms)}return E.uniformsList}function Oi(E,j){const tt=M.get(E);tt.outputColorSpace=j.outputColorSpace,tt.batching=j.batching,tt.batchingColor=j.batchingColor,tt.instancing=j.instancing,tt.instancingColor=j.instancingColor,tt.instancingMorph=j.instancingMorph,tt.skinning=j.skinning,tt.morphTargets=j.morphTargets,tt.morphNormals=j.morphNormals,tt.morphColors=j.morphColors,tt.morphTargetsCount=j.morphTargetsCount,tt.numClippingPlanes=j.numClippingPlanes,tt.numIntersection=j.numClipIntersection,tt.vertexAlphas=j.vertexAlphas,tt.vertexTangents=j.vertexTangents,tt.toneMapping=j.toneMapping}function Ur(E,j,tt,J,Z){j.isScene!==!0&&(j=Mt),W.resetTextureUnits();const wt=j.fog,It=J.isMeshStandardMaterial||J.isMeshLambertMaterial||J.isMeshPhongMaterial?j.environment:null,bt=w===null?y.outputColorSpace:w.isXRRenderTarget===!0?w.texture.colorSpace:Xs,Ut=J.isMeshStandardMaterial||J.isMeshLambertMaterial&&!J.envMap||J.isMeshPhongMaterial&&!J.envMap,Ft=it.get(J.envMap||It,Ut),jt=J.vertexColors===!0&&!!tt.attributes.color&&tt.attributes.color.itemSize===4,Qt=!!tt.attributes.tangent&&(!!J.normalMap||J.anisotropy>0),Bt=!!tt.morphAttributes.position,xe=!!tt.morphAttributes.normal,Pe=!!tt.morphAttributes.color;let Re=Kn;J.toneMapped&&(w===null||w.isXRRenderTarget===!0)&&(Re=y.toneMapping);const ve=tt.morphAttributes.position||tt.morphAttributes.normal||tt.morphAttributes.color,He=ve!==void 0?ve.length:0,kt=M.get(J),$e=I.state.lights;if(gt===!0&&(Ct===!0||E!==A)){const X=E===A&&J.id===B;pt.setState(J,E,X)}let he=!1;J.version===kt.__version?(kt.needsLights&&kt.lightsStateVersion!==$e.state.version||kt.outputColorSpace!==bt||Z.isBatchedMesh&&kt.batching===!1||!Z.isBatchedMesh&&kt.batching===!0||Z.isBatchedMesh&&kt.batchingColor===!0&&Z.colorTexture===null||Z.isBatchedMesh&&kt.batchingColor===!1&&Z.colorTexture!==null||Z.isInstancedMesh&&kt.instancing===!1||!Z.isInstancedMesh&&kt.instancing===!0||Z.isSkinnedMesh&&kt.skinning===!1||!Z.isSkinnedMesh&&kt.skinning===!0||Z.isInstancedMesh&&kt.instancingColor===!0&&Z.instanceColor===null||Z.isInstancedMesh&&kt.instancingColor===!1&&Z.instanceColor!==null||Z.isInstancedMesh&&kt.instancingMorph===!0&&Z.morphTexture===null||Z.isInstancedMesh&&kt.instancingMorph===!1&&Z.morphTexture!==null||kt.envMap!==Ft||J.fog===!0&&kt.fog!==wt||kt.numClippingPlanes!==void 0&&(kt.numClippingPlanes!==pt.numPlanes||kt.numIntersection!==pt.numIntersection)||kt.vertexAlphas!==jt||kt.vertexTangents!==Qt||kt.morphTargets!==Bt||kt.morphNormals!==xe||kt.morphColors!==Pe||kt.toneMapping!==Re||kt.morphTargetsCount!==He)&&(he=!0):(he=!0,kt.__version=J.version);let dn=kt.currentProgram;he===!0&&(dn=us(J,j,Z));let un=!1,Gn=!1,si=!1;const ye=dn.getUniforms(),H=kt.uniforms;if(yt.useProgram(dn.program)&&(un=!0,Gn=!0,si=!0),J.id!==B&&(B=J.id,Gn=!0),un||A!==E){yt.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),ye.setValue(O,"projectionMatrix",E.projectionMatrix),ye.setValue(O,"viewMatrix",E.matrixWorldInverse);const ot=ye.map.cameraPosition;ot!==void 0&&ot.setValue(O,Ot.setFromMatrixPosition(E.matrixWorld)),Zt.logarithmicDepthBuffer&&ye.setValue(O,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(J.isMeshPhongMaterial||J.isMeshToonMaterial||J.isMeshLambertMaterial||J.isMeshBasicMaterial||J.isMeshStandardMaterial||J.isShaderMaterial)&&ye.setValue(O,"isOrthographic",E.isOrthographicCamera===!0),A!==E&&(A=E,Gn=!0,si=!0)}if(kt.needsLights&&($e.state.directionalShadowMap.length>0&&ye.setValue(O,"directionalShadowMap",$e.state.directionalShadowMap,W),$e.state.spotShadowMap.length>0&&ye.setValue(O,"spotShadowMap",$e.state.spotShadowMap,W),$e.state.pointShadowMap.length>0&&ye.setValue(O,"pointShadowMap",$e.state.pointShadowMap,W)),Z.isSkinnedMesh){ye.setOptional(O,Z,"bindMatrix"),ye.setOptional(O,Z,"bindMatrixInverse");const X=Z.skeleton;X&&(X.boneTexture===null&&X.computeBoneTexture(),ye.setValue(O,"boneTexture",X.boneTexture,W))}Z.isBatchedMesh&&(ye.setOptional(O,Z,"batchingTexture"),ye.setValue(O,"batchingTexture",Z._matricesTexture,W),ye.setOptional(O,Z,"batchingIdTexture"),ye.setValue(O,"batchingIdTexture",Z._indirectTexture,W),ye.setOptional(O,Z,"batchingColorTexture"),Z._colorsTexture!==null&&ye.setValue(O,"batchingColorTexture",Z._colorsTexture,W));const Y=tt.morphAttributes;if((Y.position!==void 0||Y.normal!==void 0||Y.color!==void 0)&&Rt.update(Z,tt,dn),(Gn||kt.receiveShadow!==Z.receiveShadow)&&(kt.receiveShadow=Z.receiveShadow,ye.setValue(O,"receiveShadow",Z.receiveShadow)),(J.isMeshStandardMaterial||J.isMeshLambertMaterial||J.isMeshPhongMaterial)&&J.envMap===null&&j.environment!==null&&(H.envMapIntensity.value=j.environmentIntensity),H.dfgLUT!==void 0&&(H.dfgLUT.value=o1()),Gn&&(ye.setValue(O,"toneMappingExposure",y.toneMappingExposure),kt.needsLights&&kr(H,si),wt&&J.fog===!0&&Ht.refreshFogUniforms(H,wt),Ht.refreshMaterialUniforms(H,J,nt,U,I.state.transmissionRenderTarget[E.id]),Ra.upload(O,bi(kt),H,W)),J.isShaderMaterial&&J.uniformsNeedUpdate===!0&&(Ra.upload(O,bi(kt),H,W),J.uniformsNeedUpdate=!1),J.isSpriteMaterial&&ye.setValue(O,"center",Z.center),ye.setValue(O,"modelViewMatrix",Z.modelViewMatrix),ye.setValue(O,"normalMatrix",Z.normalMatrix),ye.setValue(O,"modelMatrix",Z.matrixWorld),J.isShaderMaterial||J.isRawShaderMaterial){const X=J.uniformsGroups;for(let ot=0,ct=X.length;ot<ct;ot++){const _e=X[ot];St.update(_e,dn),St.bind(_e,dn)}}return dn}function kr(E,j){E.ambientLightColor.needsUpdate=j,E.lightProbe.needsUpdate=j,E.directionalLights.needsUpdate=j,E.directionalLightShadows.needsUpdate=j,E.pointLights.needsUpdate=j,E.pointLightShadows.needsUpdate=j,E.spotLights.needsUpdate=j,E.spotLightShadows.needsUpdate=j,E.rectAreaLights.needsUpdate=j,E.hemisphereLights.needsUpdate=j}function fs(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return S},this.getActiveMipmapLevel=function(){return N},this.getRenderTarget=function(){return w},this.setRenderTargetTextures=function(E,j,tt){const J=M.get(E);J.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,J.__autoAllocateDepthBuffer===!1&&(J.__useRenderToTexture=!1),M.get(E.texture).__webglTexture=j,M.get(E.depthTexture).__webglTexture=J.__autoAllocateDepthBuffer?void 0:tt,J.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,j){const tt=M.get(E);tt.__webglFramebuffer=j,tt.__useDefaultFramebuffer=j===void 0};const yn=O.createFramebuffer();this.setRenderTarget=function(E,j=0,tt=0){w=E,S=j,N=tt;let J=null,Z=!1,wt=!1;if(E){const bt=M.get(E);if(bt.__useDefaultFramebuffer!==void 0){yt.bindFramebuffer(O.FRAMEBUFFER,bt.__webglFramebuffer),z.copy(E.viewport),F.copy(E.scissor),Q=E.scissorTest,yt.viewport(z),yt.scissor(F),yt.setScissorTest(Q),B=-1;return}else if(bt.__webglFramebuffer===void 0)W.setupRenderTarget(E);else if(bt.__hasExternalTextures)W.rebindTextures(E,M.get(E.texture).__webglTexture,M.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){const jt=E.depthTexture;if(bt.__boundDepthTexture!==jt){if(jt!==null&&M.has(jt)&&(E.width!==jt.image.width||E.height!==jt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");W.setupDepthRenderbuffer(E)}}const Ut=E.texture;(Ut.isData3DTexture||Ut.isDataArrayTexture||Ut.isCompressedArrayTexture)&&(wt=!0);const Ft=M.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Ft[j])?J=Ft[j][tt]:J=Ft[j],Z=!0):E.samples>0&&W.useMultisampledRTT(E)===!1?J=M.get(E).__webglMultisampledFramebuffer:Array.isArray(Ft)?J=Ft[tt]:J=Ft,z.copy(E.viewport),F.copy(E.scissor),Q=E.scissorTest}else z.copy(K).multiplyScalar(nt).floor(),F.copy(lt).multiplyScalar(nt).floor(),Q=rt;if(tt!==0&&(J=yn),yt.bindFramebuffer(O.FRAMEBUFFER,J)&&yt.drawBuffers(E,J),yt.viewport(z),yt.scissor(F),yt.setScissorTest(Q),Z){const bt=M.get(E.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+j,bt.__webglTexture,tt)}else if(wt){const bt=j;for(let Ut=0;Ut<E.textures.length;Ut++){const Ft=M.get(E.textures[Ut]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+Ut,Ft.__webglTexture,tt,bt)}}else if(E!==null&&tt!==0){const bt=M.get(E.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,bt.__webglTexture,tt)}B=-1},this.readRenderTargetPixels=function(E,j,tt,J,Z,wt,It,bt=0){if(!(E&&E.isWebGLRenderTarget)){me("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ut=M.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&It!==void 0&&(Ut=Ut[It]),Ut){yt.bindFramebuffer(O.FRAMEBUFFER,Ut);try{const Ft=E.textures[bt],jt=Ft.format,Qt=Ft.type;if(E.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+bt),!Zt.textureFormatReadable(jt)){me("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Zt.textureTypeReadable(Qt)){me("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}j>=0&&j<=E.width-J&&tt>=0&&tt<=E.height-Z&&O.readPixels(j,tt,J,Z,vt.convert(jt),vt.convert(Qt),wt)}finally{const Ft=w!==null?M.get(w).__webglFramebuffer:null;yt.bindFramebuffer(O.FRAMEBUFFER,Ft)}}},this.readRenderTargetPixelsAsync=async function(E,j,tt,J,Z,wt,It,bt=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ut=M.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&It!==void 0&&(Ut=Ut[It]),Ut)if(j>=0&&j<=E.width-J&&tt>=0&&tt<=E.height-Z){yt.bindFramebuffer(O.FRAMEBUFFER,Ut);const Ft=E.textures[bt],jt=Ft.format,Qt=Ft.type;if(E.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+bt),!Zt.textureFormatReadable(jt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Zt.textureTypeReadable(Qt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Bt=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,Bt),O.bufferData(O.PIXEL_PACK_BUFFER,wt.byteLength,O.STREAM_READ),O.readPixels(j,tt,J,Z,vt.convert(jt),vt.convert(Qt),0);const xe=w!==null?M.get(w).__webglFramebuffer:null;yt.bindFramebuffer(O.FRAMEBUFFER,xe);const Pe=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await Rp(O,Pe,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,Bt),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,wt),O.deleteBuffer(Bt),O.deleteSync(Pe),wt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,j=null,tt=0){const J=Math.pow(2,-tt),Z=Math.floor(E.image.width*J),wt=Math.floor(E.image.height*J),It=j!==null?j.x:0,bt=j!==null?j.y:0;W.setTexture2D(E,0),O.copyTexSubImage2D(O.TEXTURE_2D,tt,0,0,It,bt,Z,wt),yt.unbindTexture()};const Bi=O.createFramebuffer(),Fr=O.createFramebuffer();this.copyTextureToTexture=function(E,j,tt=null,J=null,Z=0,wt=0){let It,bt,Ut,Ft,jt,Qt,Bt,xe,Pe;const Re=E.isCompressedTexture?E.mipmaps[wt]:E.image;if(tt!==null)It=tt.max.x-tt.min.x,bt=tt.max.y-tt.min.y,Ut=tt.isBox3?tt.max.z-tt.min.z:1,Ft=tt.min.x,jt=tt.min.y,Qt=tt.isBox3?tt.min.z:0;else{const H=Math.pow(2,-Z);It=Math.floor(Re.width*H),bt=Math.floor(Re.height*H),E.isDataArrayTexture?Ut=Re.depth:E.isData3DTexture?Ut=Math.floor(Re.depth*H):Ut=1,Ft=0,jt=0,Qt=0}J!==null?(Bt=J.x,xe=J.y,Pe=J.z):(Bt=0,xe=0,Pe=0);const ve=vt.convert(j.format),He=vt.convert(j.type);let kt;j.isData3DTexture?(W.setTexture3D(j,0),kt=O.TEXTURE_3D):j.isDataArrayTexture||j.isCompressedArrayTexture?(W.setTexture2DArray(j,0),kt=O.TEXTURE_2D_ARRAY):(W.setTexture2D(j,0),kt=O.TEXTURE_2D),O.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,j.flipY),O.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,j.premultiplyAlpha),O.pixelStorei(O.UNPACK_ALIGNMENT,j.unpackAlignment);const $e=O.getParameter(O.UNPACK_ROW_LENGTH),he=O.getParameter(O.UNPACK_IMAGE_HEIGHT),dn=O.getParameter(O.UNPACK_SKIP_PIXELS),un=O.getParameter(O.UNPACK_SKIP_ROWS),Gn=O.getParameter(O.UNPACK_SKIP_IMAGES);O.pixelStorei(O.UNPACK_ROW_LENGTH,Re.width),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Re.height),O.pixelStorei(O.UNPACK_SKIP_PIXELS,Ft),O.pixelStorei(O.UNPACK_SKIP_ROWS,jt),O.pixelStorei(O.UNPACK_SKIP_IMAGES,Qt);const si=E.isDataArrayTexture||E.isData3DTexture,ye=j.isDataArrayTexture||j.isData3DTexture;if(E.isDepthTexture){const H=M.get(E),Y=M.get(j),X=M.get(H.__renderTarget),ot=M.get(Y.__renderTarget);yt.bindFramebuffer(O.READ_FRAMEBUFFER,X.__webglFramebuffer),yt.bindFramebuffer(O.DRAW_FRAMEBUFFER,ot.__webglFramebuffer);for(let ct=0;ct<Ut;ct++)si&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,M.get(E).__webglTexture,Z,Qt+ct),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,M.get(j).__webglTexture,wt,Pe+ct)),O.blitFramebuffer(Ft,jt,It,bt,Bt,xe,It,bt,O.DEPTH_BUFFER_BIT,O.NEAREST);yt.bindFramebuffer(O.READ_FRAMEBUFFER,null),yt.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(Z!==0||E.isRenderTargetTexture||M.has(E)){const H=M.get(E),Y=M.get(j);yt.bindFramebuffer(O.READ_FRAMEBUFFER,Bi),yt.bindFramebuffer(O.DRAW_FRAMEBUFFER,Fr);for(let X=0;X<Ut;X++)si?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,H.__webglTexture,Z,Qt+X):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,H.__webglTexture,Z),ye?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Y.__webglTexture,wt,Pe+X):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Y.__webglTexture,wt),Z!==0?O.blitFramebuffer(Ft,jt,It,bt,Bt,xe,It,bt,O.COLOR_BUFFER_BIT,O.NEAREST):ye?O.copyTexSubImage3D(kt,wt,Bt,xe,Pe+X,Ft,jt,It,bt):O.copyTexSubImage2D(kt,wt,Bt,xe,Ft,jt,It,bt);yt.bindFramebuffer(O.READ_FRAMEBUFFER,null),yt.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else ye?E.isDataTexture||E.isData3DTexture?O.texSubImage3D(kt,wt,Bt,xe,Pe,It,bt,Ut,ve,He,Re.data):j.isCompressedArrayTexture?O.compressedTexSubImage3D(kt,wt,Bt,xe,Pe,It,bt,Ut,ve,Re.data):O.texSubImage3D(kt,wt,Bt,xe,Pe,It,bt,Ut,ve,He,Re):E.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,wt,Bt,xe,It,bt,ve,He,Re.data):E.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,wt,Bt,xe,Re.width,Re.height,ve,Re.data):O.texSubImage2D(O.TEXTURE_2D,wt,Bt,xe,It,bt,ve,He,Re);O.pixelStorei(O.UNPACK_ROW_LENGTH,$e),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,he),O.pixelStorei(O.UNPACK_SKIP_PIXELS,dn),O.pixelStorei(O.UNPACK_SKIP_ROWS,un),O.pixelStorei(O.UNPACK_SKIP_IMAGES,Gn),wt===0&&j.generateMipmaps&&O.generateMipmap(kt),yt.unbindTexture()},this.initRenderTarget=function(E){M.get(E).__webglFramebuffer===void 0&&W.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?W.setTextureCube(E,0):E.isData3DTexture?W.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?W.setTexture2DArray(E,0):W.setTexture2D(E,0),yt.unbindTexture()},this.resetState=function(){S=0,N=0,w=null,yt.reset(),mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Zn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=ue._getDrawingBufferColorSpace(t),e.unpackColorSpace=ue._getUnpackColorSpace()}}function zd(i){const t=document.createElement("canvas");t.width=512,t.height=i.sub?256:70;const e=t.getContext("2d");return e.fillStyle="#"+i.paper.toString(16).padStart(6,"0"),e.fillRect(0,0,t.width,t.height),e.fillStyle="#"+i.ink.toString(16).padStart(6,"0"),e.textAlign="center",e.textBaseline="middle",e.font="900 "+(i.sub?133:55)+"px system-ui,sans-serif",e.fillText(i.text,t.width/2,i.sub?101:35,475),i.sub&&(e.font="800 31px system-ui,sans-serif",e.fillText(i.sub,256,196,460),e.fillRect(55,168,402,3)),t}const Ol=["brick","plate","slope","wedge","round","tile","stud"],Ca=96,Hd=["none","bolt","star","flame","checkered","number7","rocket","duck","skull"];function vc(i,t,e){if(t==="none")return;i.save(),i.scale(e/100,e/100);const n=(r,a,o="#14243f",l=3)=>{i.beginPath(),r.forEach(([c,h],u)=>u?i.lineTo(c,h):i.moveTo(c,h)),i.closePath(),i.fillStyle=a,i.fill(),i.strokeStyle=o,i.lineWidth=l,i.lineJoin="round",i.stroke()},s=(r,a,o,l)=>{i.beginPath(),i.arc(r,a,o,0,2*Math.PI),i.fillStyle=l,i.fill(),i.strokeStyle="#152943",i.lineWidth=3,i.stroke()};if(t==="bolt"&&n([[53,5],[19,53],[43,53],[32,95],[86,39],[59,39],[70,5]],"#ffe253"),t==="star"){const r=Array.from({length:10},(a,o)=>[50+Math.cos(-Math.PI/2+o*Math.PI/5)*(o%2?19:43),50+Math.sin(-Math.PI/2+o*Math.PI/5)*(o%2?19:43)]);n(r,"#ffb85a")}if(t==="flame"&&(n([[50,4],[70,24],[64,41],[86,33],[91,62],[76,86],[53,97],[20,84],[12,64],[27,42],[32,61],[42,43]],"#ff543f"),n([[48,42],[63,60],[57,73],[70,72],[58,92],[43,91],[32,72]],"#ffe663","#ec8925",1)),t==="checkered"){n([[10,19],[88,5],[88,72],[10,87]],"#f8f8e5");for(let r=0;r<4;r++)for(let a=0;a<5;a++)if((a+r)%2===0){const o=10+a*15.6,l=19+r*15.8-a*2.8;n([[o,l],[o+15.6,l-2.8],[o+15.6,l+13],[o,l+15.8]],"#19283f","#19283f",.25)}}if(t==="number7"&&(s(50,50,45,"#f1eee5"),i.fillStyle="#13253f",i.font="900 72px system-ui",i.textAlign="center",i.textBaseline="middle",i.fillText("7",50,50)),t==="rocket"&&(n([[36,60],[24,87],[46,74],[58,74],[77,88],[66,61],[59,31],[51,5],[40,29]],"#ef6656"),n([[38,61],[31,36],[49,7],[66,37],[61,61]],"#fbf4db"),s(50,41,10,"#55cfd2"),n([[40,73],[50,96],[60,73]],"#fddd5f")),t==="duck"&&(s(47,68,29,"#ffdf49"),s(61,31,21,"#ffdf49"),n([[73,25],[94,33],[74,42]],"#ff893b"),s(65,26,3,"#14243f")),t==="skull"){s(50,43,36,"#f5ead7"),n([[28,63],[72,63],[67,87],[33,87]],"#f5ead7"),s(37,41,9,"#16253b"),s(63,41,9,"#16253b"),n([[50,51],[43,65],[57,65]],"#16253b");for(const r of[44,55])i.fillStyle="#16253b",i.fillRect(r,74,4,13)}i.restore()}const Rh=["brick","tile","stud","tube","ball","cone","ring","wedge"],c1=i=>new q(i.x,i.y,i.z);function h1(i=.092){const t=[],e=[-1,1],n=.5,s=n-i;function r(l,c,h,u){const d=mi(ze(c,l),ze(h,l)),f=Wt(Wt(l,c),h);ui(d,f)<0?(t.push(l.x,l.y,l.z,h.x,h.y,h.z,c.x,c.y,c.z),u&&t.push(l.x,l.y,l.z,u.x,u.y,u.z,h.x,h.y,h.z)):(t.push(l.x,l.y,l.z,c.x,c.y,c.z,h.x,h.y,h.z),u&&t.push(l.x,l.y,l.z,h.x,h.y,h.z,u.x,u.y,u.z))}function a(l,c,h,u,d,f){const g=[0,0,0];return g[l]=c,g[h]=u,g[d]=f,st(g[0],g[1],g[2])}for(let l=0;l<3;l++){const c=(l+1)%3,h=(l+2)%3;for(const u of e)r(a(l,u*n,c,-s,h,-s),a(l,u*n,c,s,h,-s),a(l,u*n,c,s,h,s),a(l,u*n,c,-s,h,s));for(const u of e)for(const d of e)r(a(l,-s,c,u*n,h,d*s),a(l,s,c,u*n,h,d*s),a(l,s,c,u*s,h,d*n),a(l,-s,c,u*s,h,d*n))}for(const l of e)for(const c of e)for(const h of e)r(st(l*n,c*s,h*s),st(l*s,c*n,h*s),st(l*s,c*s,h*n));const o=new an;return o.setAttribute("position",new Ie(t,3)),o.computeVertexNormals(),o}function d1(){const i=[st(-.5,-.5,-.5),st(.5,-.5,-.5),st(-.5,-.5,.5),st(.5,-.5,.5),st(-.5,.5,.5),st(.5,.5,.5)],t=[0,3,2,0,1,3,0,4,5,0,5,1,0,2,4,1,5,3,2,3,5,2,5,4],e=new an().setAttribute("position",new Ie(t.flatMap(n=>[i[n].x,i[n].y,i[n].z]),3));return e.computeVertexNormals(),e}function u1(i){switch(i){case"brick":return h1();case"tile":return new hs(1,1,1);case"ball":return new Ha(.5,12,7);case"tube":return new za(.49,.49,1,14,1);case"cone":return new pc(.5,1,12);case"stud":{const t=[new Jt(0,-.47),new Jt(.47,-.47),new Jt(.49,-.3),new Jt(.49,.28),new Jt(.44,.5),new Jt(0,.5)];return new mc(t,10)}case"ring":{const t=new gc(.399,.1,6,20);return t.rotateX(Math.PI/2),t.scale(1,5,1),t}case"wedge":return d1()}}const hr=new qe,Gd=new se;function Ch(i,t,e){hr.position.set(e.p.x,e.p.y,e.p.z),hr.scale.set(e.size.x,e.size.y,e.size.z),hr.quaternion.set(e.q.x,e.q.y,e.q.z,e.q.w),hr.updateMatrix(),i.setMatrixAt(t,hr.matrix),i.setColorAt(t,Gd.setHex(e.color))}const f1="varying vec3 vDir;void main(){vec4 w=modelMatrix*vec4(position,1.);vDir=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z=gl_Position.w;}",p1=`uniform vec3 hi,lo;uniform float night;varying vec3 vDir;void main(){vec3 d=normalize(vDir);float k=smoothstep(-.03,.75,d.y);vec3 c=mix(lo,hi,k);float s=max(0.,dot(d,normalize(vec3(-.58,.46,.67))));c+=vec3(1.,.69,.35)*(.15*pow(s,8.)+.24*pow(s,155.)+.40*smoothstep(.994,.996,s))*(1.-night*.6);float wav=sin(d.x*18.+d.z*31.+sin(d.y*35.));float cloud=smoothstep(.70,.95,wav)*smoothstep(.06,.27,d.y)*(1.-smoothstep(.26,.53,d.y));c=mix(c,vec3(.95,.93,.82),cloud*.18*(1.-night));float stars=step(.9988,fract(sin(dot(floor(d.xz*800./max(.25,d.y)),vec2(12.9898,78.233)))*43758.5453))*smoothstep(.05,.4,d.y);c+=stars*night*.48;gl_FragColor=vec4(c,1.);#include <tonemapping_fragment>
#include <colorspace_fragment>
}`.replace(";#include",`;
#include`);class m1{constructor(t,e){this.canvas=t,this.gl=new l1({canvas:t,context:e,antialias:!0,alpha:!1,powerPreference:"high-performance"}),this.gl.outputColorSpace=en,this.gl.toneMapping=ec,this.gl.toneMappingExposure=1.08,this.gl.autoClear=!1,this.gl.info.autoReset=!1;for(const h of Rh)this.geometries.set(h,u1(h));this.space.scale.x=-1,this.scene.add(this.space,this.hemi,this.dir,this.dir.target),this.space.add(this.world),this.scene.fog=new uc(15979963,.0058);const n=new oo;n.background=new se(10598077);const s=new hs(1,1,1),r=[];for(const[h,u,d,f,g]of[[-3,4,2,2.4,16772046],[4,3,-4,2.8,14479871],[0,6,-1,2,16777215],[-1,-3,1,2,9994860]]){const v=new Us({color:g});r.push(v);const p=new je(s,v);p.position.set(h,u,d),p.scale.set(f*1.8,f*.32,f),n.add(p)}const a=new Ul(this.gl);this.env=a.fromScene(n,.04,.1,25,{size:64}),this.scene.environment=this.env.texture,a.dispose(),s.dispose(),r.forEach(h=>h.dispose()),this.sky=new je(new Ha(380,18,12),new Hn({uniforms:{hi:{value:new se},lo:{value:new se},night:{value:0}},side:hn,depthWrite:!1,depthTest:!1,vertexShader:f1,fragmentShader:p1})),this.sky.frustumCulled=!1,this.skyscene.add(this.sky);const o=document.createElement("canvas");o.width=o.height=128;const l=o.getContext("2d"),c=l.createRadialGradient(64,64,7,64,64,60);c.addColorStop(0,"rgba(12,18,29,.78)"),c.addColorStop(.48,"rgba(12,18,29,.52)"),c.addColorStop(1,"rgba(12,18,29,0)"),l.fillStyle=c,l.fillRect(0,0,128,128),this.shadowTexture=new ra(o),this.shadowMat=new Us({map:this.shadowTexture,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2}),this.shadow=new je(this.plane,this.shadowMat),this.shadow.renderOrder=1,this.space.add(this.shadow),this.floorMat=new Aa({roughness:.71,metalness:.03}),this.floor=new je(this.plane,this.floorMat),this.floor.rotation.x=-Math.PI/2,this.floor.scale.set(4e3,4e3,1),this.floor.receiveShadow=!0,this.space.add(this.floor),this.dir.position.set(-30,65,28),this.dir.shadow.camera.left=-32,this.dir.shadow.camera.right=32,this.dir.shadow.camera.top=32,this.dir.shadow.camera.bottom=-32,this.dir.shadow.camera.far=150,this.dir.shadow.mapSize.set(1024,1024),this.dir.shadow.bias=-55e-5,this.dir.shadow.normalBias=.085}canvas;kind="WebGL2";gl;scene=new oo;skyscene=new oo;camera=new wn(70,1,.07,680);geometries=new Map;paint=new am({color:16777215,roughness:.34,metalness:.045,clearcoat:.76,clearcoatRoughness:.18,envMapIntensity:.62});ghostMat=new Aa({color:16777215,roughness:.22,transparent:!0,opacity:.36,depthWrite:!1,emissive:800065,emissiveIntensity:.6});roadM=new Aa({vertexColors:!0,side:Nn,roughness:.57,metalness:.03,envMapIntensity:.3});world=new Ns;space=new Ns;live=new Map;staticMeshes=[];dir=new um(16771261,2.55);hemi=new cm(16774098,11717076,1.6);env;sky;floorMat;floor;plane=new Ir(1,1);decalM=new Map;decalMeshes=[];shadow;shadowMat;shadowTexture;extras=[];ratio=1;dmax=330;res=0;lastSettings="";tri=0;calls=0;count=0;clearStage(){this.world.clear();for(const t of this.staticMeshes)t.m instanceof ia&&t.m.dispose();this.staticMeshes=[],this.extras.forEach(t=>t.dispose()),this.extras=[],this.floorMat.map=null}stage(t,e,n){this.clearStage();const s=zs[e.meta.world],r=e.meta.world,a=this.sky.material.uniforms;a.hi.value.setHex(s.top),a.lo.value.setHex(s.sky),a.night.value=r==="attic"?1:0,this.scene.fog.color.setHex(s.fog),this.dir.color.setHex(r==="attic"?16304639:16772297),this.hemi.color.setHex(r==="attic"?11782911:15399935),this.hemi.groundColor.setHex(r==="bath"?9354947:r==="attic"?8809365:13481110);const o=document.createElement("canvas");o.width=o.height=128;const l=o.getContext("2d");if(l.fillStyle=ya(s.floor),l.fillRect(0,0,128,128),l.strokeStyle=r==="bath"?"rgba(242,255,245,.54)":"rgba(17,50,51,.13)",l.lineWidth=3,l.strokeRect(1,1,126,126),r!=="bath")for(let h=0;h<4;h++)for(let u=0;u<4;u++){const d=16+u*32,f=16+h*32;l.fillStyle="rgba(25,43,49,.15)",l.beginPath(),l.ellipse(d+1.3,f+2,6,5,0,0,2*Math.PI),l.fill(),l.fillStyle="rgba(241,246,207,.12)",l.beginPath(),l.ellipse(d,f,6,4.4,0,0,2*Math.PI),l.fill()}const c=new ra(o);c.wrapS=c.wrapT=Ua,c.repeat.set(4e3/16,4e3/16),c.colorSpace=en,c.anisotropy=Math.min(4,this.gl.capabilities.getMaxAnisotropy()),this.floorMat.map=c,this.floorMat.needsUpdate=!0,this.extras.push(c),this.floor.position.set((t.extent.minX+t.extent.maxX)/2,t.floor,(t.extent.minZ+t.extent.maxZ)/2);for(const h of t.chunks){if(h.tris.length){const d=[],f=[];for(const p of h.tris){const m=Gd.setHex(p.color);for(const x of[p.a,p.b,p.c])d.push(x.x,x.y,x.z),f.push(m.r,m.g,m.b)}const g=new an;g.setAttribute("position",new Ie(d,3)),g.setAttribute("color",new Ie(f,3)),g.computeVertexNormals();const v=new je(g,this.roadM);v.receiveShadow=!0,this.world.add(v),this.extras.push(g),this.staticMeshes.push({m:v,pos:h.center,r:h.radius,detail:0})}const u=new Map;for(const d of h.parts){const f=d.shape+":"+(d.detail>0?1:0),g=u.get(f)||[];g.length||u.set(f,g),g.push(d)}for(const d of u.values()){const f=new ia(this.geometries.get(d[0].shape),this.paint,d.length);d.forEach((g,v)=>Ch(f,v,g)),f.instanceMatrix.needsUpdate=!0,f.instanceColor&&(f.instanceColor.needsUpdate=!0),f.computeBoundingSphere(),f.castShadow=d[0].detail===0,f.receiveShadow=!0,this.world.add(f),this.staticMeshes.push({m:f,pos:h.center,r:h.radius,detail:d[0].detail})}}for(const h of t.labels){const u=new ra(zd(h));u.colorSpace=en;const d=new Us({map:u,side:Nn,toneMapped:!1}),f=new je(this.plane,d);f.position.set(h.p.x,h.p.y,h.p.z),f.quaternion.set(h.q.x,h.q.y,h.q.z,h.q.w),f.scale.set(-h.w,h.h,1),this.world.add(f),this.staticMeshes.push({m:f,pos:h.p,r:h.w,detail:0}),this.extras.push(u,d)}this.lastSettings="",this.resize(n,!1)}resize(t,e){const n=Math.max(1,this.canvas.clientWidth),s=Math.max(1,this.canvas.clientHeight),r=t.quality==="low"||t.quality==="auto"&&e,a=Math.min(window.devicePixelRatio||1,r?.95:1.6),o=[n,s,a,r,t.quality].join(":");o!==this.lastSettings&&(this.lastSettings=o,this.ratio=a,this.gl.setPixelRatio(a),this.gl.setSize(n,s,!1),this.camera.aspect=n/s,this.camera.updateProjectionMatrix(),this.dmax=r?205:335,this.gl.shadowMap.enabled=!r,this.gl.shadowMap.type=ad,this.dir.castShadow=!r,this.res=r?1:0)}dynamic(t,e=!1){const n=new Map,s=e?"g:":"p:";for(const r of t){if(r.size.x<.002||r.size.y<.002||r.size.z<.002)continue;const a=n.get(r.shape);a?a.push(r):n.set(r.shape,[r])}for(const r of Rh){const a=s+r,o=n.get(r)||[];let l=this.live.get(a);if(!o.length){l&&(l.visible=!1);continue}(!l||l.instanceMatrix.count<o.length)&&(l&&(this.space.remove(l),l.dispose()),l=new ia(this.geometries.get(r),e?this.ghostMat:this.paint,2**Math.ceil(Math.log2(Math.max(32,o.length)))),l.instanceMatrix.setUsage(Ep),l.frustumCulled=!1,l.castShadow=!e,l.receiveShadow=!e,l.renderOrder=e?3:0,this.live.set(a,l),this.space.add(l)),l.visible=!0,l.count=o.length,o.forEach((c,h)=>Ch(l,h,c)),l.instanceMatrix.needsUpdate=!0,l.instanceColor&&(l.instanceColor.needsUpdate=!0)}}decal(t){let e=this.decalM.get(t);if(!e){const n=document.createElement("canvas");n.width=n.height=128,vc(n.getContext("2d"),t,128);const s=new ra(n);s.colorSpace=en,e=new Us({map:s,transparent:!0,alphaTest:.04,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2}),this.decalM.set(t,e)}return e}frame(t,e){this.resize(e,t.low),this.camera.position.set(-t.camera.eye.x,t.camera.eye.y,t.camera.eye.z),this.camera.up.set(-t.camera.up.x,t.camera.up.y,t.camera.up.z),this.camera.lookAt(-t.camera.look.x,t.camera.look.y,t.camera.look.z),Math.abs(this.camera.fov-t.camera.fov)>.04&&(this.camera.fov=t.camera.fov,this.camera.updateProjectionMatrix()),this.world.visible=!t.studio,this.floor.visible=!t.studio,this.sky.position.copy(this.camera.position);const n=this.scene.fog;n.density=this.res?.011:.0067,this.dir.target.position.copy(this.camera.position),this.dir.position.copy(this.camera.position).add(new q(-30,65,28));const s=t.camera.eye;let r=0;for(const a of this.staticMeshes){const o=Math.hypot(s.x-a.pos.x,s.y-a.pos.y,s.z-a.pos.z)-a.r;a.m.visible=o<(a.detail>0?this.res?35:85:this.dmax),a.m.visible&&(a.m.castShadow=!this.res&&a.detail===0&&o<40,a.m instanceof ia&&(r+=a.m.count))}this.dynamic(t.parts),this.dynamic(t.ghosts,!0);for(let a=0;a<Math.max(t.decals.length,this.decalMeshes.length);a++){const o=t.decals[a];let l=this.decalMeshes[a];if(!o){l&&(l.visible=!1);continue}l||(l=new je(this.plane,this.decal(o.id)),l.renderOrder=2,this.space.add(l),this.decalMeshes[a]=l),l.visible=!0,l.material=this.decal(o.id),l.position.set(o.p.x,o.p.y,o.p.z),l.quaternion.set(o.q.x,o.q.y,o.q.z,o.q.w),l.scale.set(-o.w,o.h,1)}if(t.shadow){const a=t.shadow;this.shadow.visible=!0,this.shadow.position.copy(c1(a.p)),this.shadow.quaternion.set(a.q.x,a.q.y,a.q.z,a.q.w),this.shadow.rotateX(-Math.PI/2),this.shadow.scale.set(3.6*a.r,5.8*a.r,1),this.shadowMat.opacity=a.a}else this.shadow.visible=!1;this.gl.info.reset(),this.gl.clear(!0,!0,!0),t.studio?(this.gl.setClearColor(5400960,1),this.gl.clearColor()):this.gl.render(this.skyscene,this.camera),this.gl.render(this.scene,this.camera),this.tri=this.gl.info.render.triangles,this.calls=this.gl.info.render.calls,this.count=r+t.parts.length+t.ghosts.length}stats(){return{kind:this.kind,drawCalls:this.calls,triangles:this.tri,pixelRatio:this.ratio,instances:this.count}}dispose(){this.clearStage();for(const t of this.geometries.values())t.dispose();for(const t of this.live.values())t.dispose();for(const t of this.decalM.values())t.map?.dispose(),t.dispose();this.paint.dispose(),this.roadM.dispose(),this.ghostMat.dispose(),this.shadowMat.dispose(),this.shadowTexture.dispose(),this.floorMat.dispose(),this.env.dispose(),this.plane.dispose(),this.sky.geometry.dispose(),this.sky.material.dispose(),this.dir.shadow.dispose(),this.gl.dispose()}}const g1=i=>4278190080|(i&255)<<16|i&65280|i>>>16;function Ih(i,t,e){if(e>=.997)return(4278190080|i&16777215)>>>0;const n=(t>>>24)/255,s=e+n*(1-e);if(s<=0)return 0;const r=e/s,a=n*(1-e)/s;return 255*s+.5<<24|(i>>>16&255)*r+(t>>>16&255)*a<<16|(i>>>8&255)*r+(t>>>8&255)*a<<8|(i&255)*r+(t&255)*a}class x1{z=new Float32Array(0);color=new Uint32Array(0);image=null;surface;g;textures=new WeakMap;W=0;H=0;constructor(){this.surface=document.createElement("canvas"),this.g=this.surface.getContext("2d")}fit(t,e){t!==this.W||e!==this.H||!this.image?(this.W=this.surface.width=t,this.H=this.surface.height=e,this.image=this.g.createImageData(t,e),this.color=new Uint32Array(this.image.data.buffer),this.z=new Float32Array(t*e)):(this.color.fill(0),this.z.fill(0))}sample(t){let e=this.textures.get(t);if(e)return e;const n=t.getContext("2d").getImageData(0,0,t.width,t.height);return e={w:t.width,h:t.height,rgba:new Uint32Array(n.data.buffer)},this.textures.set(t,e),e}tri(t,e,n,s,r,a){if(e.y<t.y){const N=e;e=t,t=N}if(n.y<e.y){const N=e;e=n,n=N}if(e.y<t.y){const N=e;e=t,t=N}const o=n.y-t.y,l=e.y-t.y,c=n.y-e.y;if(o<1e-6)return;const h=(e.x-t.x)*o-(n.x-t.x)*l;if(Math.abs(h)<.002)return;const u=1/h,d=(N,w)=>(N*o-w*l)*u,f=(N,w)=>((e.x-t.x)*w-(n.x-t.x)*N)*u,g=d(e.z-t.z,n.z-t.z),v=f(e.z-t.z,n.z-t.z),p=a?d(e.uz-t.uz,n.uz-t.uz):0,m=a?f(e.uz-t.uz,n.uz-t.uz):0,x=a?d(e.vz-t.vz,n.vz-t.vz):0,T=a?f(e.vz-t.vz,n.vz-t.vz):0,b=Math.max(0,Math.ceil(t.y-.5)),I=Math.min(this.H,Math.ceil(n.y-.5)),C=this.W,k=this.z,_=this.color,y=(n.x-t.x)/o,G=(e.x-t.x)/(l||1),S=(n.x-e.x)/(c||1);for(let N=b;N<I;N++){const w=N+.5-t.y,B=t.x+y*w,A=N+.5<e.y?t.x+G*w:e.x+S*(N+.5-e.y),z=Math.max(0,Math.ceil(Math.min(B,A)-.5)),F=Math.min(C,Math.ceil(Math.max(B,A)-.5));if(z>=F)continue;let Q=N*C+z,L=N*C+F,R=t.z+g*(z+.5-t.x)+v*w;if(a){let D=t.uz+p*(z+.5-t.x)+m*w,U=t.vz+x*(z+.5-t.x)+T*w;const{w:nt,h:ft,rgba:Tt}=a;for(;Q<L;Q++,R+=g,D+=p,U+=x){if(R<k[Q]||R<=0)continue;const K=Math.min(nt-1,Math.max(0,Math.floor(D*nt/R))),lt=Math.min(ft-1,Math.max(0,Math.floor(U*ft/R))),rt=Tt[lt*nt+K],xt=(rt>>>24)/255*r;xt>.008&&(_[Q]=Ih(rt,_[Q],xt),xt>.96&&(k[Q]=R))}}else if(r>.997)for(;Q<L;Q++,R+=g)R>=k[Q]&&(k[Q]=R,_[Q]=s);else for(;Q<L;Q++,R+=g)R>=k[Q]&&(_[Q]=Ih(s,_[Q],r))}}draw(t,e,n,s){this.fit(e,n);let r=0;const a=l=>{const c=g1(l.co),h=l.img?this.sample(l.img):void 0,u=l.alpha??1,d=l.pts.map((f,g)=>{const v=1/f.z;return{x:f.x,y:f.y,z:v,uz:h&&(g===1||g===2)?v:0,vz:h&&g>=2?v:0}});for(let f=2;f<d.length;f++)this.tri(d[0],d[f-1],d[f],c,u,h),r++},o=[];for(const l of s)(l.alpha??1)<.997||l.img?o.push(l):a(l);o.sort((l,c)=>c.d-l.d);for(const l of o)a(l);return this.g.putImageData(this.image,0,0),t.globalAlpha=1,t.drawImage(this.surface,0,0),r}dispose(){this.z=new Float32Array(0),this.color=new Uint32Array(0),this.image=null,this.surface.width=this.surface.height=1,this.textures=new WeakMap}}const Po=Oe(st(-.45,.88,-.3)),Lo=new Map;function v1(i){if(Lo.has(i))return Lo.get(i);const t=[];function e(s){const r=Oe(mi(ze(s[1],s[0]),ze(s[2],s[0]))),a=ie(s.reduce(Wt,st()),1/s.length);ui(r,a)<0?t.push({v:s.slice().reverse(),n:ie(r,-1)}):t.push({v:s,n:r})}const n=(s,r,a)=>st(s/2,r/2,a/2);if(i==="brick"){const a=[-1,1],o=(l,c,h,u,d,f)=>{const g=[0,0,0];return g[l]=c,g[h]=u,g[d]=f,st(g[0],g[1],g[2])};for(let l=0;l<3;l++){const c=(l+1)%3,h=(l+2)%3;for(const u of a)e([o(l,u*.5,c,-.45,h,-.45),o(l,u*.5,c,.45,h,-.45),o(l,u*.5,c,.45,h,.45),o(l,u*.5,c,-.45,h,.45)]);for(const u of a)for(const d of a)e([o(l,-.45,c,u*.5,h,d*.45),o(l,.45,c,u*.5,h,d*.45),o(l,.45,c,u*.45,h,d*.5),o(l,-.45,c,u*.45,h,d*.5)])}for(const l of a)for(const c of a)for(const h of a)e([st(l*.5,c*.45,h*.45),st(l*.45,c*.5,h*.45),st(l*.45,c*.45,h*.5)])}else if(i==="tile"||i==="wedge"){const s=[n(-1,-1,-1),n(1,-1,-1),n(-1,-1,1),n(1,-1,1),n(-1,1,-1),n(1,1,-1),n(-1,1,1),n(1,1,1)];for(const r of i==="wedge"?[[0,1,3,2],[0,1,7,6],[0,2,6],[1,3,7],[2,3,7,6]]:[[0,1,3,2],[4,5,7,6],[0,2,6,4],[1,3,7,5],[0,1,5,4],[2,3,7,6]])e(r.map(a=>s[a]))}else if(i==="ball")for(let a=0;a<5;a++)for(let o=0;o<12;o++){const l=[];for(const[c,h]of[[0,0],[1,0],[1,1],[0,1]]){const u=(o+c)/12*Math.PI*2,d=((a+h)/5-.5)*Math.PI;l.push(st(Math.cos(u)*Math.cos(d)*.5,Math.sin(d)*.5,Math.sin(u)*Math.cos(d)*.5))}a===0&&l.shift(),a===4&&l.pop(),e(l)}else if(i==="ring")for(let r=0;r<12;r++){const a=r/12*Math.PI*2,o=(r+1)/12*Math.PI*2;for(const[l,c,h,u]of[[.5,.5,-.35,.35],[.5,.32,.35,.35],[.32,.32,.35,-.35],[.32,.5,-.35,-.35]]){const d=(f,g,v)=>st(Math.cos(f)*g,v,Math.sin(f)*g);e([d(a,l,h),d(o,l,h),d(o,c,u),d(a,c,u)])}}else{const s=i==="stud"?9:14,r=[],a=[];for(let o=0;o<s;o++){const l=o/s*Math.PI*2;r.push(st(Math.cos(l)*(i==="cone"?.015:.5),.5,Math.sin(l)*(i==="cone"?.015:.5))),a.push(st(Math.cos(l)*.5,-.5,Math.sin(l)*.5))}e(r),e(a);for(let o=0;o<s;o++)e([a[o],a[(o+1)%s],r[(o+1)%s],r[o]])}return Lo.set(i,t),t}class Ph{constructor(t){this.canvas=t;const e=t.getContext("2d",{alpha:!1});if(!e)throw Error("A 2D canvas is required");this.ctx=e}canvas;kind="Canvas perspective";ctx;world=null;track=null;W=0;H=0;f=500;eye=st();rt=st(1);up=st(0,1);fw=st(0,0,1);sorted=[];fog=16777215;low=!1;calls=0;tris=0;instances=0;labels=[];stickers=new Map;projectionRatio=1;depth=new x1;stage(t,e,n){this.world=t,this.track=e,this.labels=t.labels.map(zd),this.fog=zs[e.meta.world].fog}camera(t){this.eye=t.eye,this.fw=Oe(ze(t.look,t.eye)),this.rt=Oe(mi(t.up,this.fw)),this.up=Oe(mi(this.fw,this.rt)),this.f=this.H/(2*Math.tan(t.fov*Math.PI/360))}view(t){const e=t.x-this.eye.x,n=t.y-this.eye.y,s=t.z-this.eye.z;return st(e*this.rt.x+n*this.rt.y+s*this.rt.z,e*this.up.x+n*this.up.y+s*this.up.z,e*this.fw.x+n*this.fw.y+s*this.fw.z)}proj(t){return{x:this.W*.5+t.x*this.f/t.z,y:this.H*.5-t.y*this.f/t.z,z:t.z}}polygon(t,e,n=1,s,r){let a=t.map(c=>this.view(c));if(a.every(c=>c.z<=.13)||a.every(c=>c.z>225))return;if(a.some(c=>c.z<=.13)){if(s)return;const c=[];for(let h=0;h<a.length;h++){const u=a[h],d=a[(h+1)%a.length],f=u.z>.13,g=d.z>.13;f&&c.push(u),f!==g&&c.push(Wt(u,ie(ze(d,u),(.14-u.z)/(d.z-u.z))))}if(a=c,a.length<3)return}const o=a.map(c=>this.proj(c));if(o.every(c=>c.x<-.5)||o.every(c=>c.x>this.W+.5)||o.every(c=>c.y<-.5)||o.every(c=>c.y>this.H+.5))return;const l=a.reduce((c,h)=>c+h.z,0)/a.length;this.sorted.push({d:l,pts:o,co:fi(e,this.fog,.6*Ze((l-45)/160,0,1)),alpha:n,img:s,edge:r})}parts(t,e=!1){let n=0;for(const s of t){const r=this.view(s.p),a=Math.max(s.size.x,s.size.y,s.size.z)*.76;if(r.z+a<.3||r.z-a>(this.low?113:165)||Math.abs(r.x)-a>(r.z+a)*this.W/(2*this.f)||Math.abs(r.y)-a>(r.z+a)*this.H/(2*this.f))continue;let o=a*this.f/Math.max(.15,r.z);if(o<(s.detail?1.6:.65)||s.detail>=1&&r.z>(this.low?38:64))continue;if(n++,o<2.5){const u=this.proj(r);this.sorted.push({d:r.z,pts:[{x:u.x-o*.4,y:u.y-o*.45,z:r.z},{x:u.x+o*.5,y:u.y-o*.45,z:r.z},{x:u.x+o*.5,y:u.y+o*.5,z:r.z},{x:u.x-o*.4,y:u.y+o*.5,z:r.z}],co:fi(s.color,this.fog,.27),alpha:e?.35:1});continue}const l=Oe(ze(this.eye,s.p)),c=r.z>(this.low?30:60)||o<11,h=v1(c&&(s.shape==="stud"||s.shape==="brick")?"tile":s.shape);for(const u of h){const d=Oe(Fn(s.q,st(u.n.x/(s.size.x||1),u.n.y/(s.size.y||1),u.n.z/(s.size.z||1))));if(ui(d,l)<-.015)continue;const f=ui(d,Po),g=Oe(Wt(l,Po)),v=Math.pow(Math.max(0,ui(d,g)),24)*.47,p=1-Math.abs(ui(d,l)),m=fi(Dn(s.color,.67+.33*Math.max(0,f)+.13*Math.max(0,d.y)),16774098,Math.min(.58,v+.08*p**3));this.polygon(u.v.map(x=>Wt(s.p,Fn(s.q,st(x.x*s.size.x,x.y*s.size.y,x.z*s.size.z)))),m,e?.36:1,void 0,s.shape==="brick"&&o>10?1:0)}}this.instances+=n}plate(t,e,n,s,r){this.polygon([st(n/2,s/2,0),st(-n/2,s/2,0),st(-n/2,-s/2,0),st(n/2,-s/2,0)].map(a=>Wt(t,Fn(e,a))),16777215,1,r)}frame(t,e){if(!this.world||!this.track)return;this.low=t.low||e.quality==="low";const n=t.studio?82e4:this.low?43e4:62e4,s=Math.min(Math.sqrt(n/Math.max(1,this.canvas.clientWidth*this.canvas.clientHeight)),this.low?.9:1.2,devicePixelRatio||1),r=Math.max(1,Math.round(this.canvas.clientWidth*s)),a=Math.max(1,Math.round(this.canvas.clientHeight*s));this.projectionRatio=s,(this.canvas.width!==r||this.canvas.height!==a)&&(this.canvas.width=r,this.canvas.height=a),this.W=r,this.H=a,this.camera(t.camera),this.sorted=[],this.instances=0;const o=this.ctx,l=zs[this.track.meta.world];o.globalAlpha=1;const c=Ze(a*.5+this.f*this.fw.y/Math.max(.2,Math.hypot(this.fw.x,this.fw.z)),0,a),h=o.createLinearGradient(0,0,0,Math.max(c,1));if(h.addColorStop(0,t.studio?"#263b54":ya(l.top)),h.addColorStop(1,t.studio?"#74899b":ya(l.sky)),o.fillStyle=h,o.fillRect(0,0,r,a),t.studio){const u=o.createRadialGradient(r*.56,a*.45,a*.04,r*.56,a*.45,a*.79);u.addColorStop(0,"rgba(202,216,222,.36)"),u.addColorStop(.63,"rgba(24,44,65,.12)"),u.addColorStop(1,"rgba(10,20,37,.62)"),o.fillStyle=u,o.fillRect(0,0,r,a)}else{const u=this.proj(this.view(Wt(this.eye,ie(Oe(st(-.5,.39,.74)),170))));if(u.z>1){const x=o.createRadialGradient(u.x,u.y,0,u.x,u.y,Math.max(1,a*.22));x.addColorStop(0,"#fff3c6"),x.addColorStop(.16,"#ffe9af"),x.addColorStop(.19,"rgba(255,220,144,.55)"),x.addColorStop(1,"rgba(255,220,144,0)"),o.fillStyle=x,o.fillRect(u.x-a*.22,u.y-a*.22,a*.44,a*.44)}const d=this.world.floor,f=this.low?120:176,g=16,v=Math.floor(this.eye.x/g),p=Math.floor(this.eye.z/g);if(this.polygon([st(this.eye.x-2e3,d-.31,this.eye.z-2e3),st(this.eye.x-2e3,d-.31,this.eye.z+2e3),st(this.eye.x+2e3,d-.31,this.eye.z+2e3),st(this.eye.x+2e3,d-.31,this.eye.z-2e3)],l.floor),this.sorted.length){const x=this.sorted.pop();o.fillStyle=ya(l.floor),o.beginPath(),x.pts.forEach((T,b)=>b?o.lineTo(T.x,T.y):o.moveTo(T.x,T.y)),o.closePath(),o.fill()}const m=Math.ceil(f/g);for(let x=-m;x<=m;x++)for(let T=-m;T<=m;T++){const b=(v+x)*g,I=(p+T)*g,C=this.view(st(b+8,d,I+8));C.z<-12||C.z>f||Math.abs(C.x)>(C.z+20)*r/(this.f*2)||this.polygon([st(b,d,I),st(b,d,I+15.91),st(b+15.91,d,I+15.91),st(b+15.91,d,I)],Dn(l.floor,(v+x+p+T)%2===0?.96:1.015))}for(const x of this.world.chunks){const T=this.view(x.center),b=x.radius;if(!(T.z+b<0||T.z-b>(this.low?120:175)||Math.abs(T.x)-b>(T.z+b)*r/(2*this.f))){for(let I=0;I<x.tris.length;I++){const C=x.tris[I],k=x.tris[I+1],_=Oe(mi(ze(C.b,C.a),ze(C.c,C.a))),y=Dn(C.color,.84+.2*Math.abs(ui(_,Po)));k&&C.a===k.a&&C.c===k.b&&C.color===k.color?(this.polygon([C.a,C.b,C.c,k.c],y),I++):this.polygon([C.a,C.b,C.c],y)}this.parts(x.parts)}}this.world.labels.forEach((x,T)=>{ks(ze(x.p,this.eye))<145&&this.plate(x.p,x.q,x.w,x.h,this.labels[T])})}if(t.shadow){const u=t.shadow;this.polygon(Array.from({length:12},(d,f)=>Wt(u.p,Fn(u.q,st(Math.cos(f*Math.PI/6)*1.65*u.r,.012,Math.sin(f*Math.PI/6)*2.55*u.r)))),1256503,u.a*.4)}this.parts(t.parts),this.parts(t.ghosts,!0);for(const u of t.decals){let d=this.stickers.get(u.id);d||(d=document.createElement("canvas"),d.width=d.height=96,vc(d.getContext("2d"),u.id,96),this.stickers.set(u.id,d)),this.plate(u.p,u.q,u.w,u.h,d)}this.calls=this.sorted.length,this.tris=this.depth.draw(o,r,a,this.sorted)}stats(){return{kind:this.kind,drawCalls:this.calls,triangles:this.tris,instances:this.instances,pixelRatio:this.projectionRatio}}dispose(){this.depth.dispose(),this.world=null,this.labels=[],this.sorted=[],this.stickers.clear()}}const _1=st(0,1),Lh=16770746,Bl=15818564,Dh=[5500874,15049983],Nh=[2212863,16757308],zl=(i,t=Bl)=>i?/^#?[0-9a-f]{6}$/i.test(i)?parseInt(i.replace("#",""),16):/^#?[0-9a-f]{3}$/i.test(i)?parseInt(i.replace("#","").split("").map(e=>e+e).join(""),16):t:t,Do=(i,t,e)=>({...i,p:Wt(t,Fn(e,i.p)),q:Ee(e,i.q)});function Uh(i,t,e=1.25){const n=[],s=[];for(const r of i.slice(0,96)){if(![r.x,r.y,r.z,r.w,r.h,r.d].every(Number.isFinite)||Math.min(r.w,r.h,r.d)<=0)continue;const a=Ue(r.rotation*Math.PI/180),o=t?st(0,e,.05):st(),l=Wt(o,st(r.x,r.y,r.z)),c=zl(r.color),h=new ln(l,a),u=t?"customDriver":"custom";switch(r.shape){case"stud":h.shape("stud",0,0,0,r.w,r.h,r.d,c);break;case"round":h.cyl(0,0,0,r.w,r.h,r.d,c);break;case"tile":h.box(0,0,0,r.w,r.h,r.d,c);break;case"wedge":h.shape("wedge",0,0,0,r.d,r.h,r.w,c,Ue(Math.PI/2));break;case"slope":h.shape("wedge",0,0,0,r.w,r.h,r.d,c);break;default:{const d=Ze(Math.round(r.w/.38),1,5),f=Ze(Math.round(r.d/.38),1,6);h.block(0,0,0,r.w,r.h,r.d,c,d,f)}}for(const d of h.parts)d.tag=u,n.push(d);if(r.sticker&&r.sticker!=="none"){const d=Math.min(r.w,r.d)*.78,f=r.shape==="slope"||r.shape==="wedge",g=Ee(a,r.shape==="wedge"?Ue(Math.PI/2):Ke),v=[{p:h.at(0,(f?0:r.h/2)+.012,0),q:Ee(g,we(-Math.PI/2-(f?Math.atan2(r.h,r.shape==="wedge"?r.w:r.d):0))),w:d,h:d,id:r.sticker}],p=Math.min(r.h,r.d)*.82,m=Math.min(r.w,r.h)*.82;if(!f)for(const x of[-1,1])v.push({p:h.at(x*(r.w/2+.009),0,0),q:Ee(a,Ue(x*Math.PI/2)),w:p,h:p,id:r.sticker});for(const x of[-1,1])(!f||x===1)&&v.push({p:h.at(0,0,x*(r.d/2+.008)),q:Ee(a,Ue(x>0?0:Math.PI)),w:m,h:m,id:r.sticker});s.push(...v.filter(x=>x.w>.045))}}return{parts:n,decals:s}}const M1=()=>[{p:st(.001,1.553,-1.5),q:we(-Math.PI/2),w:.41,h:.41,id:"number7"},{p:st(.02,1.225,1.38),q:we(-Math.PI/2),w:.54,h:.54,id:"bolt"},...[-1,1].map(i=>({p:st(i*1.126,.79,-.1),q:Ue(i*Math.PI/2),w:.48,h:.39,id:"flame"}))];function Vd(i){if(!i?.car.length)return 1.25;let t=.46;for(const e of i.car){const n=e.rotation%180!==0,s=n?e.d:e.w,r=n?e.w:e.d;if(!(Math.abs(e.x)>.5*s+.002||Math.abs(e.z-.05)>.5*r+.002))if(e.shape==="slope"||e.shape==="wedge"){const a=(e.rotation+(e.shape==="wedge"?90:0))*Math.PI/180,o=-e.x*Math.sin(a)+(.05-e.z)*Math.cos(a),l=e.shape==="wedge"?e.w:e.d;t=Math.max(t,e.y+Ze(o/l,-.5,.5)*e.h)}else t=Math.max(t,e.y+e.h/2+(["plate","brick"].includes(e.shape)?Math.min(e.w,e.d)*.022:0))}return t}const No=new Set(["driver","head","hair","armL","armR"]);function Uo(i,t,e){let n=Xf(i,t),s=M1();const r=Vd(e);if(e?.car.length){n=n.filter((o,l)=>l===0||o.tag==="wheel"||o.tag==="hub"||Math.abs(o.p.x)>=1.18&&o.p.y<.95||o.tag&&No.has(o.tag)).map((o,l)=>l===0?{...o,p:st(0,.38,0),size:st(1.74,.16,3.66)}:o.tag&&No.has(o.tag)?{...o,p:Wt(o.p,st(0,r-.98,0))}:o);const a=Uh(e.car,!1);n.push(...a.parts),s=a.decals}if(e?.driver.length){n=n.filter(o=>!o.tag||!No.has(o.tag));const a=Uh(e.driver,!0,r);n.push(...a.parts),s.push(...a.decals)}return{parts:n,decals:s}}const y1={Spark:[16757054,16765270,16214080],"Mint fizz":[8585188,2550205,12779506],"Party studs":[16148408,5892322,16768612,9139455],"Gold dust":[16764212,16771716,14982456]},b1=[xn("brick",st(0,.71,-.04),st(1.82,.41,3.59),16777215),xn("wedge",st(0,.98,.64),st(1.6,.48,1.83),16777215,Ue(Math.PI)),xn("ball",st(0,1.28,-.29),st(1.14,.78,1.11),16777215),xn("brick",st(0,1.39,-1.6),st(2.05,.16,.39),16777215),...[-1,1].flatMap(i=>[-1.22,1.18].map(t=>xn("tube",st(i*.98,.45,t),st(.9,.38,.9),16777215,Ne(Math.PI/2))))];class S1{constructor(t){this.host=t;const e=()=>{const s=document.createElement("canvas");return s.style.cssText="width:100%;height:100%;display:block;touch-action:none;position:absolute;inset:0;",s.setAttribute("aria-label","Legomania driving view"),s};getComputedStyle(t).position==="static"&&(t.style.position="relative"),this.canvas=e(),t.append(this.canvas);let n;try{const s=this.canvas.getContext("webgl2",{alpha:!1,antialias:!0,powerPreference:"high-performance"});s&&(n=new m1(this.canvas,s))}catch(s){console.warn("Toy brick GPU renderer unavailable; switching to Canvas perspective.",s)}n||(this.canvas.remove(),this.canvas=e(),t.append(this.canvas),n=new Ph(this.canvas)),this.backend=n,this.canvas.dataset.renderer=this.backend.kind,this.fxLayer=e(),this.fxLayer.style.pointerEvents="none",this.fxLayer.setAttribute("aria-hidden","true"),t.append(this.fxLayer),this.fx2=this.fxLayer.getContext("2d"),this.canvas.addEventListener("webglcontextlost",this.contextLost)}host;canvas;backend;stageData=null;track=null;clock=0;lastTime=-1;mode="race";modeTime=0;presentationT=0;cam=null;second=null;body=0;paint=Bl;trail="classic";custom=null;stock=Uo(0,Bl,null);visibleDecals=0;particles=[];marks=[];serial=1;broken=new Set;shake=0;squash=0;snap=0;sparks=0;skid=0;cpFlare=0;lastCP=-1;lastTicks=-1;low=!1;elapsedFrame=0;frameLimit=0;controlDt=0;worldReset=!0;dead=!1;fxLayer;fx2;contextLost=t=>{if(t.preventDefault(),this.dead)return;this.canvas.removeEventListener("webglcontextlost",this.contextLost),this.backend.dispose();const e=document.createElement("canvas");e.style.cssText=this.canvas.style.cssText,e.setAttribute("aria-label","Legomania driving view"),this.canvas.replaceWith(e),this.canvas=e,this.backend=new Ph(e),e.dataset.renderer=this.backend.kind,this.worldReset=!0};setTrack(t,e){t.samples.length&&((this.track!==t||this.worldReset)&&(this.stageData=jf(t),this.backend.stage(this.stageData,t,e)),this.worldReset=!1,this.track=t,this.cam=null,this.lastTime=-1,this.lastTicks=-1,this.resetFx(),this.second=null)}resetFx(){this.particles.length=0,this.marks.length=0,this.broken.clear(),this.shake=0,this.squash=0,this.snap=0,this.cpFlare=0,this.sparks=0,this.skid=0,this.lastCP=-1}setAppearance(t,e,n){const s=Ze(Math.floor(Number(t)||0),0,5),r=zl(e);this.trail=n||"classic",(s!==this.body||r!==this.paint)&&(this.body=s,this.paint=r,this.stock=Uo(this.body,this.paint,this.custom))}setCustomBuild(t){this.custom=t,this.stock=Uo(this.body,this.paint,t)}setPresentation(t,e){this.mode!==t&&(this.mode=t,this.modeTime=0,(t==="garage"||t==="title")&&(this.cam=null)),e!==void 0&&(this.presentationT=e)}setSecondaryGhost(t){this.second=t}diagnostics(){return{...this.backend.stats(),adaptiveLow:this.low,bodyPieces:this.stock.parts.length,world:this.track?.meta.world,track:this.track?.meta.id,customCarParts:this.custom?.car.length||0,customDriverParts:this.custom?.driver.length||0,driverSeatHeight:Vd(this.custom),decalCount:this.stock.decals.length,visibleDecals:this.visibleDecals,stickerIds:[...new Set(this.stock.decals.map(t=>t.id))]}}spawn(t,e,n,s,r,a,o=!1,l=!1,c=.23){for(let h=0;h<n;h++){const u=this.serial++,d=Se(u)*Math.PI*2,f=(.24+Se(u+21)*.9)*r,g=Se(u+103),v=st(Math.cos(d)*f,(.2+Se(u+77))*r,Math.sin(d)*f),p=a*(.65+Se(u+54)*.64);this.particles.push({p:{...t},v:Wt(e,v),life:p,ttl:p,size:c*(.6+g*.9),color:s[u%s.length],spin:(g-.5)*14,shape:o?"ball":u%5===1?"stud":"brick",soft:o,flat:l})}this.particles.length>320&&this.particles.splice(0,this.particles.length-320)}eventFX(t,e,n){const s=zs[this.track.meta.world],r=t.pos;if(t.tick!==this.lastTicks||t.events.some(a=>a.time>this.lastTime))for(const a of t.events){const o=e.reducedMotion?.28:1;if(a.type==="crash"&&(this.spawn(Wt(r,t.up),st(),Math.round(56*o),[this.paint,2766661,s.secondary,Lh],6.5,.67),this.shake=.32),a.type==="respawn"&&(this.snap=.4,this.marks=this.marks.slice(-18),this.broken.clear()),a.type==="brick"&&(this.broken.add(a.block),this.spawn(Wt(r,t.forward),ie(t.forward,4),Math.round(200*o),[14249026,15574350,14897983],8.4,.96,!1,!1,.45)),a.type==="checkpoint"){this.cpFlare=1.05,this.lastCP=a.block;for(const l of[-1,1])this.spawn(Wt(r,ie(t.right,l*6.1)),st(0,3),Math.round(27*o),[s.secondary,8646332,15924445],5.9,.9)}(a.type==="landing"||a.type==="perfect")&&(this.squash=.15,this.shake=a.type==="perfect"?.1:.18,this.spawn(r,st(),Math.round((a.type==="perfect"?34:15)*o),a.type==="perfect"?[16766566,16758068,Lh]:[13224896,11710887],a.type==="perfect"?4:2.5,.65,a.type!=="perfect")),a.type==="finish"&&this.spawn(Wt(r,ie(t.up,3)),st(0,3),Math.round(100*o),[s.accent,s.secondary,3652032,16097989],8,2.3,!1,!0,.37),(a.type==="cannon"||a.type==="spring")&&(this.spawn(r,ie(t.forward,-1.5),Math.round(31*o),[15852989,13351843],4,.72,!0),this.shake=.15)}if(this.lastTicks=t.tick,n>0&&this.mode==="race"){this.sparks-=n,this.skid-=n;const a=zl(this.trail,16756027);if(this.sparks<=0&&(t.boost>0||t.drift>.14)&&!t.crashed){this.sparks=this.low?.083:.055;const o=t.boost>0?y1[this.trail]||[a,16765270,16279617]:t.drift<.6?[12635851]:t.drift<1.2?[6016511]:t.drift<2?[16755274]:[16743848,11141011,7527935];for(const l of[-1,1])this.spawn(Wt(Wt(r,ie(t.forward,-1.67)),ie(t.right,l*.85)),ie(t.forward,-2),e.reducedMotion?1:3,o,1.45,.37,!1,!1,t.boost>0?.24:.12)}if(this.skid<=0&&!t.airborne&&t.drift>.17&&t.speed>13){this.skid=.045;const o=gn(t.forward,t.up);for(const l of[-1,1])this.marks.push({p:Wt(Wt(Wt(r,ie(t.up,.022)),ie(t.forward,-1.37)),ie(t.right,l*.98)),q:o,age:0});this.marks.length>88&&this.marks.splice(0,this.marks.length-88)}}}addActors(t,e,n,s){for(const r of this.stageData.actors){if(ks(ze(r.p,n))>(this.low?76:128)||r.mode==="BRK"&&this.broken.has(r.block))continue;let a=r.p,o=r.q,l=st(1,1,1);const c=this.clock,h=r.phase,u=Math.sin(c*2+h),d=(f,g,v)=>Wt(r.p,Fn(r.q,st(f,g,v)));if(r.block!=null){const f=Jl(r.mode,e.time,r.block,this.track.width);switch(r.mode){case"FAN":o=Ee(o,we(e.time*8+h));break;case"LOG":a=d(f.lateral,0,0),o=Ee(o,we(e.time*2));break;case"HAMMER":a=d(f.lateral,f.active?0:3.1,0),o=Ee(o,Ne(Math.sin(f.phase*Math.PI*2)*.13));break;case"CHOMP":a=d(0,f.active?-.15:3.15,0),o=Ee(o,we(f.active?.12:-.22));break;case"DUCK":a=d(f.lateral,.08,0),o=Ee(o,Ne(Math.sin(f.phase*4*Math.PI)*.09));break;case"SPRING":e.block===r.block&&(l.y=1+.48*Math.sin(e.time*22));break;case"TOAST":e.block===r.block&&(a=d(0,.7+Math.abs(Math.sin(e.time*7.1))*.92,0));break}}else if(!s.reducedMotion)switch(r.mode){case"steam":a=d(Math.sin(c*.9+h)*.5,(c*.95+h)%2.3,0),l=st(.9,1+u*.08,.9);break;case"bubble":{const f=(c*.5+h*.17)%1;a=d(Math.sin(c+h),f*4,0);const g=.4+Math.sin(f*Math.PI)*.73;l=st(g,g,g);break}case"butterfly":a=d(Math.sin(c*1.4+h)*1.7,Math.sin(c*1.2+h)*.7,Math.cos(c*1.4+h)*1.2),o=Ee(o,Ne(Math.sin(c*13+h)*.35));break;case"blink":{const f=u>0?1:.29;l=st(f,f,f);break}case"boat":a=d(0,.18+u*.18,0),o=Ee(o,Ne(u*.041));break;case"dino":a=d(0,Math.max(0,u)*.27,0),o=Ee(o,we(u*.025));break;case"cat":o=Ee(o,Ne(u*.14));break}for(const f of r.parts){if(f.detail>=2&&this.low)continue;const g=Do(f,a,o);(l.x!==1||l.y!==1)&&(g.size=st(f.size.x*l.x,f.size.y*l.y,f.size.z*l.z),g.p=Wt(a,Fn(o,st(f.p.x*l.x,f.p.y*l.y,f.p.z*l.z)))),t.push(g)}}}camera(t,e,n){const s=De(this.track,t.s),r=Oe(t.up),a=s.magnet||Math.abs(s.up.y)<.62?s.up:Oe(ps(_1,s.up,.48)),o=t.airborne?s.forward:Oe(ps(s.forward,t.forward,.4));let l,c,h=a,u=e.reducedMotion?70:70+Ze(t.boost/.7,0,1)*20,d=e.camera==="far"?12.8:7.15;const f=e.camera==="far"?6.1:3.7,g=this.mode==="garage"||this.mode==="title";if(g||this.mode==="finish"){const m=this.mode==="finish",x=(g?this.modeTime*.2:this.modeTime*.37)+(this.mode==="garage"?2.55:m?.42:2.26),T=this.mode==="title"?7.5:6.1;l=Wt(Wt(t.pos,ie(t.right,Math.sin(x)*T)),Wt(ie(t.forward,-Math.cos(x)*T),ie(r,m?2.7:2.6))),c=Wt(t.pos,ie(r,1.05)),u=this.mode==="title"?54:48;const b=this.host.clientWidth/Math.max(1,this.host.clientHeight);if(g&&b>1.15){const I=Oe(mi(r,ze(c,l))),C=ie(I,-2*T*Math.tan(u*Math.PI/360)*b*(this.mode==="garage"?.198:.184));l=Wt(l,C),c=Wt(c,C)}}else if(e.camera==="hood"&&this.mode!=="countdown")l=Wt(Wt(t.pos,ie(r,1.35)),ie(t.forward,.44)),c=Wt(Wt(t.pos,ie(r,1.31)),ie(t.forward,17)),h=r,u+=6;else{this.mode==="countdown"&&!e.reducedMotion&&(d+=Ze(this.presentationT,0,3)*.72),l=Wt(ze(t.pos,ie(o,d)),ie(h,f));const m=De(this.track,Math.min(this.track.length,t.s+10));c=Wt(ps(Wt(t.pos,ie(o,10)),Wt(m.pos,ie(m.right,t.lateral)),.38),ie(h,.81)),l.y=Math.max(this.stageData.floor+.35,l.y)}this.shake>.001&&!e.reducedMotion&&!g&&(l=Wt(l,ie(h,Math.sin(this.clock*67)*this.shake*.55)));const v={eye:l,look:c,up:h,fov:u};if(this.cam===null||n>.21||ks(ze(this.cam.eye,l))>18||this.mode==="countdown"&&this.modeTime<.03||e.camera==="hood"||!this.cam)this.cam=v;else{const m=1-Math.exp(-Math.max(.001,n)*(g||this.mode==="finish"?8:21));this.cam={eye:ps(this.cam.eye,l,m),look:ps(this.cam.look,c,m),up:Oe(ps(this.cam.up,h,1-Math.exp(-Math.max(.001,n)*19))),fov:this.cam.fov+(u-this.cam.fov)*m}}return this.cam}car(t,e,n,s,r){const a=gn(n.forward,n.up),o=Ze(n.sideSpeed*.04+n.heading*.18,-.13,.13),l=r.reducedMotion?0:1,c=Ee(a,Ne(-o*l)),h=(Math.sin(this.clock*7)*.013+Math.sin(n.s*3.2)*Math.min(.03,n.speed*5e-4))*l,u=n.airborne?.45:0,d=Wt(n.pos,ie(n.up,Math.max(0,h))),f=r.camera==="hood"&&this.mode==="race",g=Math.max(0,n.crashed?Ze(1-n.respawnTimer/.4,0,1):this.snap/.4),v=this.mode==="finish"&&!r.reducedMotion?Math.sin(this.modeTime*7)*.1:0;for(let p=0;p<this.stock.parts.length;p++){const m=this.stock.parts[p];if(f&&(m.p.z<.76||m.p.y>1.19))continue;let x=m;const T=m.tag==="armL"||m.tag==="armR",b=T||m.tag==="head"||m.tag==="hair"||m.tag==="driver"||m.tag==="customDriver";if(b||g||this.squash>0){if(x={...m,p:{...m.p},size:{...m.size}},T){const I=u+Math.abs(v)*.95;x.p.y+=I,x.q=Ee(x.q,we(-I*2.4))}if((m.tag==="head"||m.tag==="hair")&&(x.q=Ee(Ue(Ze(n.heading*.6,-.24,.24)),x.q),m.tag==="hair"&&(x.q=Ee(x.q,we(Math.sin(this.clock*13)*.12*l)))),x.p.y+=b?v:0,this.squash>0&&x.p.y>.65){const I=this.squash/.15*l;x.p.y*=1-I*.12,x.size.y*=1-I*.1}if(g&&l){const I=g*(n.crashed?1:.9);x.p=Wt(x.p,ie(st((Se(p*7+3)-.5)*4.4,Se(p+32)*3.8,(Se(p*5)-.5)*4.8),I)),x.q=Ee(Ue(Se(p+61)*I*5.2),x.q)}}t.push(Do(x,d,c))}if(!n.crashed&&!f)for(const p of this.stock.decals){const m=Wt(d,Fn(c,p.p)),x=Ee(c,p.q);ui(Fn(x,st(0,0,1)),ze(s.eye,m))<=0||e.push({...p,p:m,q:x})}}ghost(t,e,n,s,r){if(!e||Math.abs(e.s-n.s)>210||ks(ze(e.pos,n.pos))<1.6)return;const a=gn(e.forward,e.up);for(const o of b1)t.push(Do({...o,color:o.shape==="tube"?Dn(s,.7):s},e.pos,a));if(r.colorblind){const o=new ln(e.pos,a);for(const l of[-1,1])o.box(l*.83,1.04,0,.09,.09,3.5,16710911);t.push(...o.parts)}}render(t,e,n,s){if(this.dead||!this.track||!this.stageData||!this.host.clientWidth||!this.host.clientHeight)return;this.worldReset&&(this.backend.stage(this.stageData,this.track,n),this.worldReset=!1),s=Ze(Number.isFinite(s)?s:0,0,.25),(t.time<this.lastTime-.001||t.tick<this.lastTicks)&&(this.resetFx(),this.cam=null),this.clock+=s,this.modeTime+=s,this.shake=Math.max(0,this.shake-s),this.squash=Math.max(0,this.squash-s),this.snap=Math.max(0,this.snap-s),this.cpFlare=Math.max(0,this.cpFlare-s),this.eventFX(t,n,s),this.lastTime=t.time;const r=this.camera(t,n,s),a=[],o=[],l=[],c=this.mode==="garage";if(!c)this.addActors(a,t,r.eye,n);else{const v=new ln(t.pos,gn(t.forward,t.up));v.cyl(0,-.36,0,6.36,.5,6.36,2571856),v.cyl(0,-.14,0,6.24,.14,6.24,15571782),v.cyl(0,-.055,0,6.16,.105,6.16,10794430),v.cyl(0,-.105,0,24,.05,24,5598080);for(let p=0;p<28;p++){const m=p*2*Math.PI/28;v.box(Math.sin(m)*2.91,.004,Math.cos(m)*2.91,.037,.012,p%7===0?.27:.13,p%7===0?14054211:5534595,Ue(m))}a.push(...v.parts)}this.car(a,l,t,r,n),this.visibleDecals=l.length,this.ghost(o,e,t,n.colorblind?Nh[0]:Dh[0],n),this.ghost(o,this.second,t,n.colorblind?Nh[1]:Dh[1],n);const h=12;for(let v=this.particles.length-1;v>=0;v--){const p=this.particles[v];if(p.life-=s,p.life<=0){this.particles.splice(v,1);continue}p.v.y-=h*s*(p.soft?.18:1),p.p=Wt(p.p,ie(p.v,s)),p.p.y<this.stageData.floor+.1&&(p.p.y=this.stageData.floor+.1,p.v.y=Math.abs(p.v.y)*.26);const m=Ze(p.life/p.ttl*3,0,1),x=p.size*(p.soft?2-p.life/p.ttl:1)*m;a.push(xn(p.shape,p.p,st(x,x*(p.flat?.18:p.soft?.8:.74),x*(p.flat?1.4:1)),p.color,Ee(we(p.spin*(p.ttl-p.life)),Ue(p.spin*this.clock))))}this.marks=this.marks.filter(v=>(v.age+=s,v.age<4));for(const v of this.marks)a.push(xn("tile",v.p,st(.19,.019,1.16),fi(2503747,zs[this.track.meta.world].road,v.age/4),v.q));if(this.cpFlare>0&&this.lastCP>=0&&!n.reducedMotion){const v=this.track.blocks[this.lastCP];if(v){const p=De(this.track,(v.start+v.end)/2);for(let m=0;m<7;m++){const x=1+Math.sin(this.clock*8+m)*.2;a.push(xn("stud",Wt(Wt(p.pos,ie(p.up,8.68)),ie(p.right,(m-3)*1.73)),st(x,.2,x),11009986,gn(p.forward,p.up)))}}}const u=De(this.track,t.s),d=Math.max(0,ui(ze(t.pos,u.pos),u.up)),f=u.ground?{p:Wt(Wt(u.pos,ie(u.right,t.lateral)),ie(u.up,.04)),q:gn(u.forward,u.up),r:1+d*.025,a:Ze(1-d*.09,.05,.94)}:null;this.controlDt=this.controlDt===0?s:this.controlDt*.96+s*.04,this.elapsedFrame+=s,this.elapsedFrame>2&&n.quality==="auto"&&(this.controlDt>.028||this.backend.stats().triangles>475e3||this.backend.kind!=="WebGL2"?this.low=!0:this.controlDt<.017&&this.backend.stats().triangles<22e4&&(this.low=!1),this.elapsedFrame=0);const g={studio:c,camera:r,parts:a,ghosts:o,decals:l,shadow:c?{p:Wt(t.pos,ie(t.up,.012)),q:gn(t.forward,t.up),r:.88,a:.85}:f,clock:this.clock,boost:t.boost,shake:this.shake,zoom:r.fov,low:n.quality==="low"||n.quality==="auto"&&this.low};this.backend.frame(g,n),this.fx(t,n)}fx(t,e){if(!this.fx2)return;const n=this.fxLayer.clientWidth,s=this.fxLayer.clientHeight,r=this.fx2;if((this.fxLayer.width!==n||this.fxLayer.height!==s)&&(this.fxLayer.width=n,this.fxLayer.height=s),!e.reducedMotion&&t.boost>0&&this.mode==="race"){r.clearRect(0,0,n,s),this.frameLimit=1,r.save(),r.strokeStyle="rgba(255,241,192,.34)",r.lineCap="round",r.lineWidth=1.4;const a=Math.min(n,s);for(let o=0;o<21;o++){let l=o*.769+Se(o);const c=(this.clock*1.9+Se(o*3))%1,h=Math.cos(l),u=Math.sin(l),d=n*.5,f=s*.52,g=a*(.48+c*.3);r.beginPath(),r.moveTo(d+h*g*1.6,f+u*g),r.lineTo(d+h*(g+11+17*c)*1.6,f+u*(g+11+17*c)),r.stroke()}r.restore()}else this.frameLimit&&(r.clearRect(0,0,n,s),this.frameLimit=0)}dispose(){this.dead||(this.dead=!0,this.canvas.removeEventListener("webglcontextlost",this.contextLost),this.backend.dispose(),this.canvas.remove(),this.fxLayer.remove(),this.resetFx(),this.track=null,this.stageData=null)}}const Hl={kitchen:{bpm:144,key:60,mode:[0,2,4,5,7,9,11],roots:[0,3,4,0],lead:"triangle",bass:"triangle",brightness:3100,swing:.1,hook:[4,-1,-1,2,4,-1,6,-1,7,-1,4,-1,2,-1,1,-1]},yard:{bpm:134,key:57,mode:[0,2,4,5,7,9,10],roots:[0,4,3,4],lead:"sawtooth",bass:"sine",brightness:1550,swing:.18,hook:[-1,2,-1,4,-1,-1,6,-1,-1,4,-1,2,-1,1,-1,3]},attic:{bpm:158,key:54,mode:[0,2,3,5,7,8,10],roots:[0,5,2,4],lead:"sine",bass:"triangle",brightness:4600,swing:0,hook:[0,-1,7,4,2,-1,6,-1,4,-1,9,6,2,4,-1,1]},bath:{bpm:140,key:62,mode:[0,2,4,6,7,9,11],roots:[0,1,4,0],lead:"triangle",bass:"sine",brightness:2400,swing:.13,hook:[7,-1,-1,4,-1,2,-1,1,-1,4,-1,-1,2,-1,0,-1]}},ko=i=>440*2**((i-69)/12),Fo=(i,t)=>i[(t%7+7)%7]+Math.floor(t/7)*12;function w1(i,t,e){const n=Hl[i],s=60/n.bpm,r=(t%64+64)%64,a=r>>4,o=r&15,l=n.roots[a],c=o%2?n.swing*s/4:0,h=[];function u(f,g,v,p,m=0,x=0){h.push({part:f,hz:g,length:v,volume:p,pan:m,offset:c+x})}if(o===0||o===6||o===8||o===14){const f=l+(o===6?4:o===14&&a===3?-1:0);u("bass",ko(n.key-24+Fo(n.mode,f)),s*(o===0?.84:.37),o===0?.2:.145)}(i==="yard"&&(o===2||o===6||o===10||o===14)||i!=="yard"&&(o===2||o===10))&&[0,2,4].forEach((f,g)=>u("chord",ko(n.key+Fo(n.mode,l+f)),s*.24,.046,g===0?-.42:g===2?.42:0,g*.006));const d=n.hook[o];if(d>=0){const f=ko(n.key+12+Fo(n.mode,l+d+(a===3&&o>=12?-2:0)));u("lead",f,s*(o%4===0?.64:.31),o%4===0?.14:.115,i==="attic"?o%4?.32:-.32:.08),(i==="attic"&&o%4===0||i==="bath"&&o===0)&&u("echo",f*2,s*.15,.037,-.38,s*.18)}return(o===2||o===10)&&u("tick",i==="bath"?1550:1250,.021,.044,-.35),e&&((o===0||o===8||o===14&&a%2===1)&&u("kick",125,.12,.29),(o===4||o===12)&&u("snare",175,.1,.16,.1),(o%2===0||o===15)&&u("hat",6350,.035,o%4===0?.065:.043,o%4===0?-.44:.45)),h}const dr=[0,14,28,43,59,100];function E1(i,t=-1){const e=Math.max(0,Math.min(110,Number.isFinite(i)?i:0));let n=dr.slice(1,-1).filter(a=>e>=a).length;t>=0&&t<=4&&n<t&&e>dr[t]-1.9&&(n=t);const s=Math.max(0,Math.min(1,(e-dr[n])/(dr[n+1]-dr[n]))),r=(n===0?940:3520)+(n===0?6120:3540)*s;return{gear:n,rpm:r,hz:r/60*1.5}}const ji=(i,t=0,e=1)=>Math.max(t,Math.min(e,Number.isFinite(i)?i:0));function In(i,t,e,n=.027){i.setTargetAtTime(t,e,n)}class T1{constructor(t){this.provided=t,typeof document<"u"&&document.addEventListener("visibilitychange",this.visibility),typeof window<"u"&&window.addEventListener("pagehide",this.pageHide)}provided;ctx=null;owned=!1;master;fx;music;motor;motorTone;motorLow;motorHigh;road;roadTone;tire;tireTone;bed=null;buffer;world="kitchen";next=0;step=0;active=!1;disposed=!1;eGain=.8;mGain=.45;lastTick=-1;gear=-1;notes=new Map;scheduleOffset=0;priorSpeed=0;seen=new Set;lastUnlockError=null;visibility=()=>{document.hidden&&this.stop()};pageHide=()=>this.stop();async unlock(){if(!this.disposed)try{if(!this.ctx){const t=globalThis,e=t.AudioContext??t.webkitAudioContext;if(!this.provided&&!e){this.lastUnlockError="Web Audio is unavailable on this browser";return}this.ctx=this.provided??new e({latencyHint:"interactive"}),this.owned=!this.provided,this.build(this.ctx)}"close"in this.ctx&&this.ctx.state!=="running"&&this.ctx.state!=="closed"&&await this.ctx.resume(),this.lastUnlockError=null}catch(t){this.lastUnlockError=t instanceof Error?t.message:String(t)}}build(t){this.master=t.createGain(),this.master.gain.value=.76;const e=t.createDynamicsCompressor();e.threshold.value=-10,e.knee.value=10,e.ratio.value=6,e.attack.value=.004,e.release.value=.1,this.master.connect(e).connect(t.destination),this.fx=t.createGain(),this.music=t.createGain(),this.fx.gain.value=this.eGain,this.music.gain.value=this.mGain,this.fx.connect(this.master),this.music.connect(this.master),this.motor=t.createGain(),this.motor.gain.value=0,this.motorTone=t.createBiquadFilter(),this.motorTone.type="lowpass",this.motorTone.Q.value=.62,this.motorTone.frequency.value=800,this.motorTone.connect(this.motor).connect(this.fx),this.motorLow=t.createOscillator(),this.motorHigh=t.createOscillator();const n=new Float32Array(18),s=new Float32Array(18);[1,.27,.32,.11,.14,.08,.1,.038,.061,.032,.032,.024,.014,.019,.01,.008,.006].forEach((h,u)=>{s[u+1]=h}),this.motorLow.setPeriodicWave(t.createPeriodicWave(n,s)),this.motorHigh.type="triangle",this.motorLow.frequency.value=24,this.motorHigh.frequency.value=49,this.motorHigh.detune.value=7;const r=t.createGain();r.gain.value=.19,this.motorHigh.connect(r).connect(this.motorTone),this.motorLow.connect(this.motorTone),this.motorLow.start(),this.motorHigh.start();const a=Math.round(t.sampleRate*1.8);this.buffer=t.createBuffer(1,a,t.sampleRate);const o=this.buffer.getChannelData(0);let l=856226;for(let h=0;h<a;h++)l=Math.imul(1664525,l)+1013904223>>>0,o[h]=(l/2147483648-1)*.82;const c=Math.min(a>>3,Math.round(t.sampleRate*.025));for(let h=0;h<c;h++)o[h]*=h/c,o[a-1-h]*=h/c;this.bed=t.createBufferSource(),this.bed.buffer=this.buffer,this.bed.loop=!0,this.roadTone=t.createBiquadFilter(),this.roadTone.type="bandpass",this.roadTone.frequency.value=450,this.roadTone.Q.value=.55,this.road=t.createGain(),this.road.gain.value=0,this.bed.connect(this.roadTone).connect(this.road).connect(this.fx),this.tireTone=t.createBiquadFilter(),this.tireTone.type="bandpass",this.tireTone.frequency.value=1480,this.tireTone.Q.value=4.2,this.tire=t.createGain(),this.tire.gain.value=0,this.bed.connect(this.tireTone).connect(this.tire).connect(this.fx),this.bed.start()}setTrack(t){this.world=t,this.resetRace()}resetRace(){this.stop(),this.gear=-1,this.priorSpeed=0,this.lastTick=-1,this.seen.clear(),this.step=0,this.next=0}setVolumes(t,e){const n=ji(t),s=ji(e);if(this.ctx){const r=this.ctx.currentTime;n!==this.mGain&&In(this.music.gain,n,r),s!==this.eGain&&In(this.fx.gain,s,r)}this.mGain=n,this.eGain=s}update(t,e,n){this.setVolumes(e.music,e.effects);const s=this.ctx;if(!s||this.disposed)return;t.tick<this.lastTick&&this.resetRace(),this.lastTick=t.tick;const r=s.currentTime;this.active||(this.active=!0,this.next=r+.02);const a=ji(t.speed,0,110),o=ji((a-this.priorSpeed)/Math.max(.005,n),-35,30);this.priorSpeed=a;const l=E1(a,this.gear),c=this.gear>=0&&l.gear!==this.gear;this.gear=l.gear;const h=l.hz*(t.airborne?1.048:1);In(this.motorLow.frequency,h,r,.025),In(this.motorHigh.frequency,h*(2.012+a*2e-4),r,.028);const u=t.finished||t.crashed?0:.115+.105*a/80+.024*ji(o/18);In(this.motor.gain,u,r,c?.035:.024),In(this.motorTone.frequency,Math.min(3100,610+a*17+Math.max(0,o)*16+(t.boost>0?400:0)),r,.03),In(this.roadTone.frequency,200+a*12,r,.055),In(this.road.gain,t.finished||t.crashed?0:.025+.105*a/90+(t.boost>0?.07:0),r,.035),In(this.tireTone.frequency,1080+a*11+Math.sin(r*23)*120,r,.055),In(this.tire.gain,t.airborne||t.finished||t.crashed?0:(t.drift>0?.19:.004)*ji(a/30),r,.045),c&&a>5&&this.eGain>.001&&this.noise(this.fx,r,.033,.07,950,"bandpass"),this.playEvents(t.events);const d=60/Hl[this.world].bpm/4;for(this.next<r-.1&&(this.next=r+.014);this.next<r+.14;){if(this.mGain>.001)for(const f of w1(this.world,this.step,a>50))this.perform(f,this.next);this.step=(this.step+1)%64,this.next+=d}}cleanup(t,e,n,s){n&&this.notes.set(t,s),t.onended=()=>{t.disconnect();for(const r of e)r.disconnect();this.notes.delete(t)}}stereo(t,e,n,s){const r=this.ctx;if(n&&"createStereoPanner"in r){const a=r.createStereoPanner();a.pan.value=ji(n,-1,1),t.connect(a).connect(e),s.push(a)}else t.connect(e)}note(t,e,n,s,r,a="sine",o=n,l=0,c=0,h=!1){const u=this.ctx;if(!u)return;const d=u.createOscillator(),f=u.createGain(),g=[f];d.type=a,d.frequency.setValueAtTime(Math.max(14,n),e),o!==n&&d.frequency.exponentialRampToValueAtTime(Math.max(12,o),e+s*.84);const v=Math.min(.009,s*.2);if(f.gain.setValueAtTime(1e-5,e),f.gain.exponentialRampToValueAtTime(Math.max(2e-5,r),e+v),f.gain.exponentialRampToValueAtTime(1e-5,e+s),f.gain.setValueAtTime(0,e+s+.002),l){const p=u.createBiquadFilter();p.type="lowpass",p.frequency.value=l,p.Q.value=.5,d.connect(p).connect(f),g.push(p)}else d.connect(f);this.stereo(f,t,c,g),this.cleanup(d,g,h,f),d.start(e),d.stop(e+s+.004)}noise(t,e,n,s,r,a="highpass",o=0,l=!1){const c=this.ctx;if(!c)return;const h=c.createBufferSource();h.buffer=this.buffer;const u=c.createBiquadFilter();u.type=a,u.Q.value=a==="bandpass"?.95:.7,u.frequency.value=r;const d=c.createGain();d.gain.setValueAtTime(1e-5,e),d.gain.linearRampToValueAtTime(s,e+Math.min(.008,n*.2)),d.gain.exponentialRampToValueAtTime(1e-5,e+n),d.gain.setValueAtTime(0,e+n+.002),h.connect(u).connect(d);const f=[u,d];this.stereo(d,t,o,f),this.cleanup(h,f,l,d),this.scheduleOffset=(this.scheduleOffset+.137)%(this.buffer.duration*.65),h.start(e,this.scheduleOffset),h.stop(e+n+.004)}perform(t,e){const n=this.music,s=e+t.offset,r=Hl[this.world],a=t.volume;switch(t.part){case"kick":this.note(n,s,t.hz,t.length,a,"sine",42,0,0,!0);break;case"snare":this.noise(n,s,t.length,a*1.4,1250,"bandpass",t.pan,!0),this.note(n,s,185,.055,a*.45,"triangle",97,0,0,!0);break;case"hat":this.noise(n,s,t.length,a,t.hz,"highpass",t.pan,!0);break;case"tick":this.note(n,s,t.hz,t.length,a,"triangle",t.hz*.8,0,t.pan,!0);break;case"bass":this.note(n,s,t.hz,t.length,a,r.bass,t.hz,820,0,!0);break;case"chord":this.note(n,s,t.hz,t.length,a,"triangle",t.hz,1650,t.pan,!0);break;default:this.note(n,s,t.hz,t.length,a,r.lead,t.hz,r.brightness,t.pan,!0),t.part==="lead"&&(this.world==="kitchen"||this.world==="bath")&&this.note(n,s+.002,t.hz*2.006,t.length*.31,a*.25,"sine",t.hz*2,0,-.12,!0)}}playEvents(t){if(!this.ctx||!t.length)return;const e=this.ctx.currentTime+.001,n=this.fx;for(const s of t){const r=s.type+"|"+s.block+"|"+s.time+"|"+(s.detail??"");if(!this.seen.has(r)&&(this.seen.size>1200&&this.seen.delete(this.seen.values().next().value),this.seen.add(r),!(this.eGain<.001)))switch(s.type){case"start":this.cue("go");break;case"checkpoint":this.fanfare([71,78],.072,.12);break;case"trick":this.fanfare([76,80,83],.05,.1);break;case"boost":this.noise(n,e,.35,.34,1270,"bandpass"),this.note(n,e,115,.27,.28,"triangle",430);break;case"drift":this.note(n,e,580+(s.value??0)*160,.075,.085,"triangle",1080);break;case"jump":this.noise(n,e,.19,.25,2120,"bandpass");break;case"landing":this.note(n,e,113,.105,.37,"sine",37),this.noise(n,e,.068,.23,680,"bandpass");break;case"perfect":this.fanfare([79,86,91],.042,.13);break;case"crash":this.clatter(e,11),this.noise(n,e,.24,.35,460,"lowpass");break;case"respawn":this.fanfare([63,67,70,75],.046,.105);break;case"finish":this.cue("finish");break;case"hazard":{const a=(s.detail??"").toUpperCase();a.includes("DUCK")||a.includes("SOAP")?(this.note(n,e,480,.12,.19,"triangle",1230,1650),this.note(n,e+.095,1070,.085,.16,"sawtooth",430,1320)):a.includes("TOAST")?(this.note(n,e,230,.13,.19,"triangle",880),this.clatter(e+.09,2)):(this.clatter(e,4),this.note(n,e,150,.11,.18,"sine",61));break}case"brick":this.clatter(e,7);break;case"cannon":this.note(n,e,220,.28,.43,"sine",36),this.noise(n,e,.34,.42,1100,"lowpass");break;case"spring":this.note(n,e,180,.15,.24,"triangle",710),this.note(n,e+.11,550,.18,.14,"triangle",285);break}}}clatter(t,e){for(let n=0;n<e;n++){const s=t+n*.021+n%3*.004,r=Math.sin(n*2.4)*.38,a=540+n*383%1450;this.note(this.fx,s,a,.036+n*.002,.15/(1+n*.11),"triangle",a*.74,3700,r),this.noise(this.fx,s,.026,.19/(1+n*.16),a*1.6,"bandpass",r)}}fanfare(t,e,n){const s=this.ctx.currentTime+.004;for(let r=0;r<t.length;r++){const a=440*2**((t[r]-69)/12),o=r===t.length-1;this.note(this.fx,s+r*e,a,o?.4:.15,n,"triangle",a,3200,(r%3-1)*.15),this.note(this.fx,s+r*e+.003,a*2,.09,n*.22,"sine")}}cue(t){if(!this.ctx||this.eGain<.001)return;const e=this.ctx.currentTime+.003;t==="go"?this.fanfare([69,76],.044,.18):t==="countdown"?this.note(this.fx,e,523.25,.115,.14,"triangle",520):t==="finish"?this.fanfare([60,64,67,72,76],.095,.16):t==="medal"?this.fanfare([72,76,79,84,88],.078,.13):(this.note(this.fx,e,900,.032,.105,"triangle",630),this.noise(this.fx,e,.023,.12,1900,"bandpass"))}horn(t){if(!this.ctx||this.eGain<.001)return;const e=this.ctx.currentTime+.004,n=Math.abs(t|0)%6,s=[315,415,555,275,730,390][n];this.note(this.fx,e,s,.22,.2,n%2?"triangle":"sawtooth",s*(n%2?1.36:.9),1650),this.note(this.fx,e+.028,s*1.26,.18,.11,"triangle",s*1.2,1320)}stop(){if(!this.ctx)return;const t=this.ctx.currentTime;for(const e of[this.motor.gain,this.tire.gain,this.road.gain])e.cancelScheduledValues(t),In(e,0,t,.012);for(const[e,n]of this.notes)try{const s=n.gain;if(typeof s.cancelAndHoldAtTime=="function")s.cancelAndHoldAtTime(t);else{const r=s.value;s.cancelScheduledValues(t),s.setValueAtTime(r,t)}s.linearRampToValueAtTime(0,t+.011),e.stop(t+.012)}catch{}this.notes.clear(),this.active=!1,this.next=0}dispose(){this.stop(),this.disposed=!0,typeof document<"u"&&document.removeEventListener("visibilitychange",this.visibility),typeof window<"u"&&window.removeEventListener("pagehide",this.pageHide),this.ctx&&(this.motorLow.stop(),this.motorHigh.stop(),this.bed?.stop(),this.master.disconnect(),this.owned&&"close"in this.ctx&&this.ctx.state!=="closed"&&this.ctx.close().catch(()=>{})),this.ctx=null}}function A1(i,t,e){if(!Number.isFinite(i)||!Number.isFinite(t))return 0;const n=Math.PI/180,s=e*n,r=Math.cos(i*n)*Math.sin(t*n),a=Math.sin(i*n);return Math.asin(Math.min(1,Math.max(-1,r*Math.cos(s)+a*Math.sin(s))))/n}function Ia(i,t=.125){if(!Number.isFinite(i))return 0;const e=Math.abs(i);return e<=t?0:Math.sign(i)*Math.min(1,(e-t)/(1-t))}function R1(i,t,e){const n=(i-t)/29*Math.max(.2,Math.min(4,e||1));return Ia(Math.max(-1,Math.min(1,n)),.055)}const kh={left:["KeyA"],right:["KeyD"],gas:["KeyW"],brake:["KeyS"],restart:["Backspace"],respawn:[],camera:[],pause:[],pitchup:["KeyI"],pitchdown:["KeyK"],rollleft:["KeyQ"],rollright:["KeyE"]},Fh=i=>!!i?.closest?.('input,textarea,select,[contenteditable="true"]'),C1=`
.lm-drive-input{--lm-foam:#fff9e7;position:absolute;inset:0;z-index:5;pointer-events:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;overflow:hidden}
.lm-drive-input[hidden],.lm-drive-input [hidden]{display:none!important}
.lm-drive-input .lm-wheelgroup,.lm-drive-input .lm-pedals{position:absolute;bottom:max(15px,env(safe-area-inset-bottom));display:flex;align-items:flex-end;gap:8px}
.lm-drive-input .lm-wheelgroup{left:max(17px,env(safe-area-inset-left))}.lm-drive-input .lm-pedals{right:max(17px,env(safe-area-inset-right))}
.lm-drive-input button{display:grid;place-items:center;width:clamp(52px,8vw,76px);height:clamp(48px,9vh,64px);padding:0;border-radius:13px;border:1px solid #fff9d877;border-bottom:4px solid #071b30a6;
background:#183349ac;color:var(--lm-foam);font:800 12px/1 system-ui,sans-serif;letter-spacing:.055em;box-shadow:inset 0 1px 0 #ffffff38;pointer-events:auto;touch-action:none}
.lm-drive-input button.lm-brake{background:#b93743d9;width:clamp(68px,11vw,90px)}.lm-drive-input button.lm-gas{background:#0e856bd9}
.lm-drive-input button[aria-pressed=true]{background:#fff0bc;color:#162b40;transform:translateY(2px);border-bottom-width:2px}
.lm-drive-input .lm-arr{border:solid currentColor;border-width:0 4px 4px 0;width:13px;height:13px;display:block;transform:rotate(135deg);margin-left:5px}.lm-drive-input .lm-arr.right{transform:rotate(-45deg);margin-left:-5px}
.lm-drive-input .lm-air{position:absolute;bottom:max(15px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:clamp(76px,18vw,145px);height:clamp(45px,9.5vh,70px);border-radius:100px;letter-spacing:.05em;font-size:11px;background:#17294191;border:1px dashed #fff9e777}
.lm-drive-input .lm-air[aria-pressed=true]{transform:translateX(-50%);background:#213c56d9;color:white}
.lm-drive-input .lm-air small{font-size:9px;font-weight:650;opacity:.76;letter-spacing:.05em}
@media(max-width:420px){.lm-drive-input .lm-wheelgroup,.lm-drive-input .lm-pedals{gap:4px}.lm-drive-input button{width:45px}.lm-drive-input .lm-brake{width:54px!important}.lm-drive-input .lm-air{width:62px}}
`;class I1{constructor(t,e){this.host=t,this.callbacks=e,this.touchScreen=!!navigator.maxTouchPoints||!!window.matchMedia?.("(pointer:coarse)").matches,this.modality=this.touchScreen?"touch":"keyboard",this.css=document.createElement("style"),this.css.textContent=C1,t.append(this.css),this.layer=document.createElement("div"),this.layer.className="lm-drive-input",this.layer.hidden=!0,this.group=document.createElement("div"),this.group.className="lm-wheelgroup",this.layer.append(this.group);const n=document.createElement("div");n.className="lm-pedals",this.layer.append(n);for(const s of["left","right","gas","brake","air"]){const r=document.createElement("button");if(r.type="button",r.tabIndex=-1,r.dataset.drive=s,r.className="lm-"+s,r.setAttribute("aria-label",{left:"Steer left",right:"Steer right",gas:"Accelerate",brake:"Brake / drift / air brake",air:"Drag for aerial tricks"}[s]),r.setAttribute("aria-pressed","false"),s==="left"||s==="right"){const a=document.createElement("span");a.className="lm-arr "+s,r.append(a),this.group.append(r)}else s==="air"?(r.innerHTML="<span>STUNT</span><small>SWIPE</small>",this.layer.append(r)):(r.textContent=s==="gas"?"GAS":"BRAKE",n.append(r));this.buttons.set(s,r)}this.host.append(this.layer),this.layer.addEventListener("pointerdown",this.pointerDown),this.layer.addEventListener("pointermove",this.pointerMove),this.layer.addEventListener("pointerup",this.pointerEnd),this.layer.addEventListener("pointercancel",this.pointerEnd),this.layer.addEventListener("lostpointercapture",this.pointerEnd),this.layer.addEventListener("contextmenu",this.contextMenu),this.win.addEventListener("keydown",this.keyDown),this.win.addEventListener("keyup",this.keyUp),this.win.addEventListener("blur",this.reset),this.win.addEventListener("pagehide",this.reset),document.addEventListener("visibilitychange",this.visibility),this.win.addEventListener("gamepaddisconnected",this.padDisconnect)}host;callbacks;layer;touch=new Map;keys=new Set;padButtons=new Set;settings=Mr;active=!1;modality;lastPad=-1;skipPadEdges=!0;sensorLive=!1;gotSensor=!1;calibrationPending=!0;neutral=0;sensor=0;sensorAt=-1e6;orientAngle=0;air=!1;touchScreen;mapKey="";buttons=new Map;group;css;win=window;visibility=()=>{document.hidden&&this.reset()};contextMenu=t=>t.preventDefault();reset=()=>{this.keys.clear(),this.touch.clear(),this.padButtons.clear(),this.skipPadEdges=!0,this.paintTouches()};padDisconnect=t=>{t.gamepad.index===this.lastPad&&(this.lastPad=-1,this.padButtons.clear(),this.skipPadEdges=!0,this.modality=this.touchScreen?"touch":"keyboard")};setActive(t){this.active!==t&&(this.active=t,this.reset(),this.updateUI())}setAirborne(t){if(t!==this.air){if(this.air=t,!t)for(const[e,n]of this.touch)n.role==="air"&&this.touch.delete(e);this.updateUI()}}fits(t,e){const n=this.settings.keys?.[t];return n===e?!0:n!==void 0&&n!==Mr.keys[t]?!1:kh[t]?.includes(e)??!1}relevant(t){return Object.keys(kh).some(e=>this.fits(e,t))}keyDown=t=>{if(!this.active||t.defaultPrevented||Fh(t.target)||t.altKey||t.ctrlKey||t.metaKey||!this.relevant(t.code))return;t.preventDefault(),this.modality="keyboard";const e=this.keys.has(t.code);if(this.keys.add(t.code),!e&&!t.repeat){for(const n of["restart","respawn","camera","pause"])if(this.fits(n,t.code)){this.callbacks[n]();break}}};keyUp=t=>{this.active&&this.keys.has(t.code)&&!Fh(t.target)&&t.preventDefault(),this.keys.delete(t.code)};pointerDown=t=>{if(!this.active)return;const e=t.target?.closest("button[data-drive]");if(!e)return;t.preventDefault(),t.stopPropagation(),this.modality="touch";const n=e.dataset.drive;this.touch.set(t.pointerId,{role:n,x:t.clientX,y:t.clientY,nowX:t.clientX,nowY:t.clientY});try{this.layer.setPointerCapture(t.pointerId)}catch{}this.paintTouches()};pointerMove=t=>{const e=this.touch.get(t.pointerId);if(e){if(t.preventDefault(),e.nowX=t.clientX,e.nowY=t.clientY,e.role==="left"||e.role==="right"){const n=document.elementFromPoint?.(t.clientX,t.clientY)?.closest("button[data-drive]")?.dataset.drive;(n==="left"||n==="right")&&(e.role=n)}this.paintTouches()}};pointerEnd=t=>{this.touch.delete(t.pointerId)&&(t.preventDefault(),this.paintTouches())};paintTouches(){for(const[t,e]of this.buttons)e.setAttribute("aria-pressed",String(Array.from(this.touch.values()).some(n=>n.role===t)))}screenAngle(){const t=window;return Number(screen.orientation?.angle??t.orientation??0)}orientation=t=>{if(t.beta==null||t.gamma==null||!Number.isFinite(t.beta)||!Number.isFinite(t.gamma))return;const e=this.screenAngle();this.sensor=A1(t.beta,t.gamma,e),this.sensorAt=performance.now();const n=!this.gotSensor||e!==this.orientAngle;(this.calibrationPending||n)&&(this.neutral=this.sensor,this.calibrationPending=!1),this.gotSensor=!0,this.orientAngle=e,n&&this.updateUI()};async requestTilt(){if(typeof window.DeviceOrientationEvent>"u")return!1;const t=window.DeviceOrientationEvent;try{return t.requestPermission&&await t.requestPermission()!=="granted"?!1:(this.sensorLive||(this.win.addEventListener("deviceorientation",this.orientation,{passive:!0}),this.sensorLive=!0),this.calibrate(),!0)}catch{return!1}}calibrate(){this.calibrationPending=!0,this.gotSensor&&performance.now()-this.sensorAt<1e3&&(this.neutral=this.sensor,this.calibrationPending=!1)}hasTilt(){return this.settings.tilt&&this.gotSensor&&performance.now()-this.sensorAt<1500}updateUI(){const t=this.active&&this.touchScreen,e=this.hasTilt(),n=!this.settings.autoThrottle,s=[t,e,n,this.air].join(":");s!==this.mapKey&&(this.mapKey=s,this.layer.hidden=!t,this.group.hidden=e,this.buttons.get("gas").hidden=!n,this.buttons.get("air").hidden=!this.air)}action(t){for(const e of this.keys)if(this.fits(t,e))return!0;return!1}getPad(){try{const t=Array.from(navigator.getGamepads?.()??[]).filter(n=>!!n&&n.connected!==!1);return t.find(n=>n.buttons.some(s=>s.value>.12||s.pressed)||n.axes.some(s=>Math.abs(s)>.2))??t.find(n=>n.index===this.lastPad)??t[0]??null}catch{return null}}read(t){if(this.settings=t,this.updateUI(),!this.active)return{...Sc};const e=this.getPad();let n=0,s=0,r=0,a=0,o=0;if(e){e.index!==this.lastPad&&(this.lastPad=e.index,this.skipPadEdges=!0,this.padButtons.clear());const x=_=>!!e.buttons[_]?.pressed||(e.buttons[_]?.value??0)>.52,T=_=>{const y=e.buttons[_];return y?Math.min(1,Math.max(0,y.value||(y.pressed?1:0))):0};n=Ia(e.axes[0]??0),s=T(7),r=T(6),a=-Ia(e.axes[3]??0,.16),o=Ia(e.axes[2]??0,.16);const b=new Set;for(let _=0;_<e.buttons.length;_++)x(_)&&b.add(_);const I=[[3,"restart"],[1,"respawn"],[11,"camera"],[9,"pause"]],C=this.padButtons,k=this.skipPadEdges;if(this.padButtons=b,this.skipPadEdges=!1,(n||s>.04||r>.04||a||o||b.size)&&(this.modality="gamepad"),!k){for(const[_,y]of I)if(b.has(_)&&!C.has(_)&&(this.callbacks[y](),!this.active))return{...Sc}}}else this.padButtons.clear(),this.skipPadEdges=!0;const l=Array.from(this.touch.values()),c=x=>l.some(T=>T.role===x),h=Number(this.action("right"))-Number(this.action("left")),u=Number(c("right"))-Number(c("left")),d=Math.max(this.action("brake")?1:0,c("brake")?1:0,r),f=this.touchScreen&&t.autoThrottle&&this.modality==="touch",g=Math.max(this.action("gas")?1:0,c("gas")?1:0,s,f&&d<.12?1:0),v=this.modality==="touch"&&this.hasTilt()?R1(this.sensor,this.neutral,t.sensitivity):0,p=l.find(x=>x.role==="air"),m=x=>Math.max(-1,Math.min(1,x));return{steer:m(h||u||n||v),throttle:g,brake:d,pitch:m(Number(this.action("pitchup"))-Number(this.action("pitchdown"))||a||(p?(p.y-p.nowY)/42:0)),roll:m(Number(this.action("rollright"))-Number(this.action("rollleft"))||o||(p?(p.nowX-p.x)/42:0))}}dispose(){this.setActive(!1),this.win.removeEventListener("keydown",this.keyDown),this.win.removeEventListener("keyup",this.keyUp),this.win.removeEventListener("blur",this.reset),this.win.removeEventListener("pagehide",this.reset),this.win.removeEventListener("gamepaddisconnected",this.padDisconnect),this.win.removeEventListener("deviceorientation",this.orientation),document.removeEventListener("visibilitychange",this.visibility),this.layer.remove(),this.css.remove()}}const qs=[["ST","Start gate","Road","Start of the lap"],["S","Straight","Road","16 m of open road"],["L","Left turn","Road","Flat 90° left"],["R","Right turn","Road","Flat 90° right"],["BL","Banked left","Road","Full-speed 90° left"],["BR","Banked right","Road","Full-speed 90° right"],["RU","Rise","Road","Climb one 6 m level"],["RD","Descent","Road","Drop one 6 m level"],["CK","Checkpoint","Road","Sets the respawn gate"],["FN","Finish gate","Road","Ends the timed lap"],["BOOST","Boost pad","Stunts","Kicks the car up to speed"],["J1","Short jump","Stunts","Hop a one-tile gap"],["J2","Double jump","Stunts","Clear a two-tile gap"],["J3","Triple jump","Stunts","Fly over three tiles"],["SPRING","Springboard","Stunts","Launches the car upward"],["LOOP","Loop-the-loop","Stunts","Vertical magnet loop"],["CORK","Corkscrew","Stunts","Full roll through a twist"],["WALL","Wall ride","Stunts","Ride a magnetic wall"],["CAN","Cannon","Stunts","Shoot across a seven-tile gap"],["TOAST","Toaster","Stunts","A popping toast ramp"],["FAN","Crosswind","Hazards","A fan pushes sideways"],["SOAP","Soap slick","Hazards","Drops tyre grip"],["JAM","Jam splash","Hazards","Sticky syrup slows the car"],["LOG","Rolling log","Hazards","A sweeping timber obstacle"],["HAMMER","Mallet","Hazards","A swinging hammer"],["CHOMP","Dino bite","Hazards","A timed jaw trap"],["DUCK","Rubber duck","Hazards","A sliding bath toy"],["BRK","Breakwall","Hazards","Smash through at speed"]],Wa=i=>qs.findIndex(t=>t[0]===i),gr=i=>qs[Wa(i)]?.[1]??i,ha=i=>qs[Wa(i)]?.[2]??"Road",Ys=["kitchen","yard","attic","bath"],ki=192,P1=100,L1=()=>({name:"Mint Switchback",world:"kitchen",rotation:0,blocks:["ST","S","S","S","S","CK","R","S","S","FN"]}),D1=()=>({name:"Untitled circuit",world:"kitchen",rotation:0,blocks:["ST"]}),Wd=i=>({...i,blocks:[...i.blocks]});function _c(i){return[...i.trim()].slice(0,40).join("")||"Untitled circuit"}function os(i){return i.world+"|"+i.rotation+"|"+i.blocks.join(",")}function Oh(i,t){const e=[];let n=0;for(;n<i.blocks.length;){const r=i.blocks[n++];if(r==="S"){let a=1;for(;n<i.blocks.length&&i.blocks[n]==="S"&&a<16;)a++,n++;e.push(a===1?"S":"S"+a)}else e.push(r)}let s=2166136261;for(const r of os(i))s=Math.imul(s^r.charCodeAt(0),16777619)>>>0;return{id:"workshop-"+s.toString(36),name:i.name,world:i.world,description:"A custom creation from the Legomania Workshop.",layout:(i.rotation?"@"+i.rotation*90+" ":"")+e.join(" "),...t?{authorTime:t}:{}}}function da(i){return{draft:Wd(i.draft),selected:i.selected}}class Bh{state;past=[];future=[];certificate=null;imported=null;constructor(t=L1()){this.state={draft:Wd(t),selected:Math.max(0,t.blocks.length-2)}}get d(){return this.state.draft}get selected(){return this.state.selected}get author(){return this.certificate?.key===os(this.d)?this.certificate.time:null}get target(){return this.imported?.key===os(this.d)?this.imported.time:null}select(t){this.state.selected=this.d.blocks.length?Math.max(0,Math.min(this.d.blocks.length-1,Math.floor(t))):-1}replace(t){this.past.push(da(this.state)),this.past.length>P1&&this.past.shift(),this.future=[],this.state=da(t),this.select(this.state.selected)}set(t,e=0){this.replace({draft:t,selected:e})}undo(){const t=this.past.pop();return t?(this.future.push(da(this.state)),this.state=t,!0):!1}redo(){const t=this.future.pop();return t?(this.past.push(da(this.state)),this.state=t,!0):!1}insert(t){if(this.d.blocks.length>=ki)return"A circuit can contain up to "+ki+" blocks.";if((t==="ST"||t==="FN")&&this.d.blocks.includes(t))return"A circuit has only one "+gr(t).toLowerCase()+".";const e=[...this.d.blocks],n=e.indexOf("FN"),s=t==="ST"?0:t==="FN"?e.length:Math.max(0,Math.min(this.selected+1,n<0?e.length:n));return e.splice(s,0,t),this.set({...this.d,blocks:e},s),""}remove(){if(!this.d.blocks.length)return!1;const t=[...this.d.blocks];return t.splice(this.selected,1),this.set({...this.d,blocks:t},Math.min(this.selected,t.length-1)),!0}quay(t=1){this.set({...this.d,rotation:(this.d.rotation+t+4)%4},this.selected)}bend(t){if(this.selected<0)return"Snap in a piece first.";if(this.selected===0)return this.quay(t),"";if(this.d.blocks.length>=ki)return"No space for a connecting turn.";const e=[...this.d.blocks];return e.splice(this.selected,0,t<0?"L":"R"),this.set({...this.d,blocks:e},this.selected+1),""}flip(){const t=this.d.blocks[this.selected],n={L:"R",R:"L",BL:"BR",BR:"BL",RU:"RD",RD:"RU"}[t];if(!n)return!1;const s=[...this.d.blocks];return s[this.selected]=n,this.set({...this.d,blocks:s},this.selected),!0}certify(t,e,n){return!e||!Number.isFinite(t)||t<=0||t>86400||os(this.d)!==n?!1:(this.certificate={key:n,time:Math.min(t,this.author??1/0)},!0)}}const Gl="LM1.";function Xd(i){let t=2166136261;for(const e of i)t=Math.imul(t^e,16777619)>>>0;return t}function N1(i){const t=atob(i.replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(t,e=>e.charCodeAt(0))}function jd(i){return btoa(String.fromCharCode(...i)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")}function U1(i){return[...i].length<=40&&i===_c(i)&&!/[\u0000-\u001f\u007f]/.test(i)}function qd(i){if(i.blocks.length<2||i.blocks.length>ki)throw new Error("Track length is outside the supported limits.");if(i.blocks[0]!=="ST"||i.blocks.at(-1)!=="FN"||i.blocks.filter(t=>t==="ST").length!==1||i.blocks.filter(t=>t==="FN").length!==1)throw new Error("Share tracks need one start gate first and one finish gate last.");if(!U1(i.name)||!Ys.includes(i.world)||![0,1,2,3].includes(i.rotation))throw new Error("The course title, world or orientation is not valid.")}function k1(i,t){if(qd(i),!Number.isFinite(t)||t<=0||t>86400)throw new Error("Finish a full run from the start to set an author time.");const e=new TextEncoder().encode(i.name),n=Math.max(1,Math.round(t*1e3)),s=[76,1,i.rotation<<2|Ys.indexOf(i.world),i.blocks.length,n>>>24,n>>>16&255,n>>>8&255,n&255,e.length,...e];for(let a=0;a<i.blocks.length;){const o=Wa(i.blocks[a]);if(o<0)throw new Error("Unknown block in course.");let l=1;for(;l<8&&a+l<i.blocks.length&&i.blocks[a+l]===i.blocks[a];)l++;s.push(l-1<<5|o),a+=l}const r=Xd(Uint8Array.from(s));return s.push(r>>>24,r>>>16&255,r>>>8&255,r&255),Gl+jd(Uint8Array.from(s))}function F1(i){const t=i.trim();if(!t.startsWith(Gl))throw new Error(/^LM\d+\./.test(t)?"This share code uses an unsupported version.":"A Legomania share code starts with LM1.");if(t.length>680)throw new Error("The share code is too long.");const e=t.slice(Gl.length);if(!/^[A-Za-z0-9_-]+$/.test(e)||e.length%4===1)throw new Error("The share code contains invalid characters.");let n;try{n=N1(e)}catch{throw new Error("The share code could not be decoded.")}if(jd(n)!==e||n.length<16)throw new Error("The share code is incomplete or malformed.");const s=new DataView(n.buffer,n.byteOffset,n.byteLength),r=n.length-4;if(Xd(n.subarray(0,r))!==s.getUint32(r))throw new Error("The share code was cut off or changed. Copy the whole code.");if(n[0]!==76||n[1]!==1)throw new Error("Unsupported Legomania share format.");const a=n[2],o=n[3],l=n[8],c=s.getUint32(4)/1e3;if(a>15||o<2||o>ki||c<=0||c>86400||l<1||9+l>=r)throw new Error("The track header is invalid.");let h="";try{h=new TextDecoder("utf-8",{fatal:!0}).decode(n.subarray(9,9+l))}catch{throw new Error("Invalid course name.")}const u=[];for(let f=9+l;f<r;f++){const g=n[f]&31,v=(n[f]>>>5)+1;if(g>=qs.length||u.length+v>o)throw new Error("The compressed track includes invalid blocks.");for(let p=0;p<v;p++)u.push(qs[g][0])}if(u.length!==o)throw new Error("The track is missing blocks.");const d={name:h,world:Ys[a&3],rotation:a>>>2,blocks:u};return qd(d),{draft:d,authorTime:c}}const Yd={ST:"M4 20V4h12l-2 4 2 3H4",FN:"M4 20V4h14v8H4m4-8v8m5-8v8M4 8h14",S:"M8 21V3m8 18V3m-4 0v4m0 3v4m0 3v4",L:"M8 21v-6a6 6 0 0 0-6-6m14 12v-6A14 14 0 0 0 2 1",R:"M8 21v-6A14 14 0 0 1 22 1m-6 20v-6a6 6 0 0 1 6-6",BL:"M9 21v-6a7 7 0 0 0-7-7m15 13v-6A15 15 0 0 0 2 0m17 11 2-3m-5-3 2-2",BR:"M7 21v-6A15 15 0 0 1 22 0m-7 21v-6a7 7 0 0 1 7-7M5 11L3 8m5-3L6 3",RU:"M2 18h5L21 5v13Zm12-8 5 0V5",RD:"M2 5l14 13h5M2 5v13h12m2-6v6h-6",CK:"M3 20V5h18v15M6 9h12M8 5v4m7-4v4",BOOST:"M3 18l6-6-6-6m6 12 6-6-6-6m6 12 6-6-6-6",J1:"M1 18h3l5-7m6 7h7M8 9q4-5 8-1",J2:"M1 18h3l5-7m8 7h5M7 9q6-8 12-1",J3:"M1 18h3l5-7m11 7h3M6 9q7-10 15-1",SPRING:"M5 21h14M7 19l10-4-10-3 10-4M5 6h14m-7-1V1",LOOP:"M1 20h11a8 8 0 1 0-8-8q0 8 11 8h8",CORK:"M1 17c2-18 11-18 11-6s-9 12-6 4S20 0 23 8",WALL:"M2 19h8q11 0 11-13V2m-4 0v4q0 9-8 9H2",CAN:"M3 12l12-9 5 6-12 10Zm3 8a2 2 0 1 0 0 .01M18 3l3-2",FAN:"M12 13c-9-1-10-7-6-7s6 4 6 7c-1-9 4-12 7-9s-1 8-7 9c8-2 11 3 7 6s-8-1-7-6Zm0 1v6",SOAP:"M2 17q4-10 10-5l7 3q2 4-2 5H5Zm14-10a2 2 0 1 0 0-.1M10 5h1",JAM:"M5 7h14v13H5Zm0-4h14v4H5Zm3 11q2-3 4 0t4 0",LOG:"M4 12l12-7q3-1 5 3t-1 6L8 21M3 13q3-4 6 1t-1 7q-3 2-5-2t0-6Zm9-2 6-3",HAMMER:"M10 13l-7 8m5-13 7-6 7 8-7 6Z",CHOMP:"M2 5l15 2 5 5-5 1-3-2-3 2-7-1Zm1 15 14-1 4-4-5 1-3-2-4 2-6-1",DUCK:"M2 14q4 2 8 0-2-8 4-9 5 0 5 5l4 2-5 1q1 6-5 7-9 2-11-6Z",TOAST:"M3 13h17v8H3Zm4-2V7q-4-4 0-5h9q4 1 0 5v4m4 3h3",BRK:"M2 5h20v15H2Zm0 7h20M9 5v7m6 0v8"},O1=i=>Yd[i],B1=i=>'<svg class="lm-glyph" aria-hidden="true" viewBox="0 0 24 24"><path d="'+Yd[i]+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',ua=(i,t,e)=>i+(t-i)*e,Ii=(i,t,e)=>({x:i.x+t.x*e,y:i.y+t.y*e,z:i.z+t.z*e}),z1={Road:["#58727f","#284557","#8fa8ac"],Stunts:["#e6a744","#9b6635","#ffe7a1"],Hazards:["#db765e","#8e483c","#ffcbb4"]},H1=(i,t,e)=>{const n=e.x-t.x,s=e.y-t.y,r=Math.max(0,Math.min(1,((i.x-t.x)*n+(i.y-t.y)*s)/(n*n+s*s||1)));return Math.hypot(i.x-t.x-n*r,i.y-t.y-s*r)};class G1{constructor(t,e,n){this.canvas=t,this.pick=e,this.next=n,this.ctx=t.getContext("2d"),t.style.touchAction="none",typeof ResizeObserver<"u"&&(this.obs=new ResizeObserver(()=>this.request()),this.obs.observe(t));const s={signal:this.abort.signal},r=o=>({x:o.clientX-t.getBoundingClientRect().left,y:o.clientY-t.getBoundingClientRect().top});t.addEventListener("pointerdown",o=>{this.pointer.set(o.pointerId,r(o)),t.setPointerCapture(o.pointerId),this.pointer.size===1?(this.prev=r(o),this.moved=!1):(this.moved=!0,this.pinch=0)},{...s}),t.addEventListener("pointermove",o=>{const l=this.pointer.get(o.pointerId);if(!l)return;const c=r(o);if(this.pointer.set(o.pointerId,c),this.pointer.size>=2){const[d,f]=[...this.pointer.values()],g=Math.hypot(d.x-f.x,d.y-f.y);this.pinch>3&&(this.zoom=Math.min(8,Math.max(.35,this.zoom*g/this.pinch)),this.pan.x+=(c.x-l.x)*.5,this.pan.y+=(c.y-l.y)*.5),this.pinch=g,this.request();return}if(!this.moved&&this.prev&&Math.hypot(c.x-this.prev.x,c.y-this.prev.y)>4&&(this.moved=!0),!this.moved)return;const h=c.x-l.x,u=c.y-l.y;o.shiftKey||(o.buttons&2)!==0?(this.pan.x+=h,this.pan.y+=u):(this.az+=h*.009,this.alt=Math.max(.14,Math.min(1.48,this.alt+u*.008))),this.request()},s);const a=(o,l=!1)=>{if(!this.pointer.has(o.pointerId))return;const c=r(o);if(this.pointer.delete(o.pointerId),this.pinch=0,!l&&!this.moved&&!this.pointer.size){if(this.plus&&Math.hypot(this.plus.x-c.x,this.plus.y-c.y)<18){this.next();return}let h=-1,u=22;for(const d of this.hits){const f=H1(c,d.a,d.b);f<u&&(u=f,h=d.i)}h>=0&&this.pick(h)}};t.addEventListener("pointerup",o=>a(o),s),t.addEventListener("pointercancel",o=>a(o,!0),s),t.addEventListener("contextmenu",o=>o.preventDefault(),s),t.addEventListener("wheel",o=>{o.preventDefault(),this.scale(o.deltaY<0?1.12:1/1.12)},{...s,passive:!1})}canvas;pick;next;ctx;frame=0;track=null;selected=-1;errors=new Set;pointer=new Map;moved=!1;prev=null;pinch=0;hits=[];plus=null;obs=null;abort=new AbortController;az=-.67;alt=.63;zoom=1;pan={x:0,y:0};setTrack(t,e,n){this.track=t,this.selected=e,this.errors=n,this.request()}scale(t){this.zoom=Math.max(.35,Math.min(8,this.zoom*t)),this.request()}orbit(t){this.az+=t,this.request()}fit(){this.pan={x:0,y:0},this.zoom=1,this.alt=.63,this.az=-.67,this.request()}request(){this.frame||(this.frame=requestAnimationFrame(()=>{this.frame=0,this.draw()}))}draw(){const t=this.ctx,e=this.track;if(!t||!e)return;const n=this.canvas.clientWidth,s=this.canvas.clientHeight;if(n<5||s<5)return;const r=Math.min(2,devicePixelRatio||1);(this.canvas.width!==Math.round(n*r)||this.canvas.height!==Math.round(s*r))&&(this.canvas.width=Math.round(n*r),this.canvas.height=Math.round(s*r)),t.setTransform(r,0,0,r,0,0),t.clearRect(0,0,n,s),this.hits=[],this.plus=null;const a=w=>{const B=w.x*Math.cos(this.az)+w.z*Math.sin(this.az),A=-w.x*Math.sin(this.az)+w.z*Math.cos(this.az);return{x:B,y:A*Math.sin(this.alt)-w.y*Math.cos(this.alt),d:A*Math.cos(this.alt)+w.y*Math.sin(this.alt)}};let o=1/0,l=-1/0,c=1/0,h=-1/0;for(const w of e.samples){const B=a(w.pos);o=Math.min(o,B.x),l=Math.max(l,B.x),c=Math.min(c,B.y),h=Math.max(h,B.y)}e.samples.length||(o=c=-20,l=h=20);const u=Math.max(.001,Math.min((n-55)/(l-o+29),(s-60)/(h-c+24),5.2))*this.zoom,d=w=>{const B=a(w);return{x:(B.x-(o+l)/2)*u+n/2+this.pan.x,y:(B.y-(c+h)/2)*u+s/2+this.pan.y,d:B.d}};function f(w,B,A,z){t.beginPath(),t.moveTo(w.x,w.y),t.lineTo(B.x,B.y),t.strokeStyle=A,t.lineWidth=z,t.stroke()}function g(w,B,A){t.beginPath(),t.moveTo(w[0].x,w[0].y);for(const z of w.slice(1))t.lineTo(z.x,z.y);t.closePath(),t.fillStyle=B,t.fill(),A&&(t.strokeStyle=A,t.lineWidth=.55,t.stroke())}let v=0,p=0,m=0,x=0;for(const w of e.samples)v=Math.min(v,w.pos.x),p=Math.max(p,w.pos.x),m=Math.min(m,w.pos.z),x=Math.max(x,w.pos.z);const T=Math.max(p-v,x-m,100),b=16*Math.max(1,2**Math.ceil(Math.log2(T/600))),I=Math.floor(v/b)*b-5*b,C=Math.ceil(p/b)*b+5*b,k=Math.floor(m/b)*b-5*b,_=Math.ceil(x/b)*b+5*b;for(let w=I;w<=C;w+=b)f(d({x:w,y:-4,z:k}),d({x:w,y:-4,z:_}),"#314450",.65);for(let w=k;w<=_;w+=b)f(d({x:I,y:-4,z:w}),d({x:C,y:-4,z:w}),"#314450",.65);if(!e.samples.length){t.textAlign="center",t.fillStyle="#e9f3ee",t.font="600 15px system-ui",t.fillText("Snap in a start gate to begin.",n/2,s/2);return}const y=[];let G=0;for(;G<e.samples.length-1;){const w=e.samples[G];let B=G+1;const A=Math.max(1.2,Math.min(7,3.8/u));for(;B<e.samples.length-1&&e.samples[B+1].block===w.block&&e.samples[B+1].ground===w.ground&&e.samples[B+1].s-w.s<=A;)B++;const z=e.samples[B];y.push({a:w,b:z,lo:d(Ii(w.pos,w.right,-e.width*.47)),hi:d(Ii(w.pos,w.right,e.width*.47)),lo2:d(Ii(z.pos,z.right,-e.width*.47)),hi2:d(Ii(z.pos,z.right,e.width*.47)),cen:d(w.pos),end:d(z.pos)}),G=B}y.sort((w,B)=>w.cen.d-B.cen.d),t.globalAlpha=.23;for(const w of y){const B=d({...w.a.pos,y:-2}),A=d({...w.b.pos,y:-2});f(B,A,"#071923",Math.max(1,e.width*u*.67))}t.globalAlpha=1;for(const w of y){const B=w.a,A=this.selected===B.block,z=this.errors.has(B.block),F=z1[ha(B.code)],Q=z?"#dd695e":A?"#64dbca":B.code==="ST"?"#66ae94":B.code==="FN"?"#d3e2cd":B.code==="CK"?"#ac98e5":F[0],L=z?"#86423d":A?"#257d77":F[1],R=z?"#ffd1bc":A?"#c5ffea":F[2];if(this.hits.push({a:w.cen,b:w.end,i:B.block}),!B.ground&&!w.b.ground){t.save(),t.setLineDash([3,3]),f(w.cen,w.end,A?"#a7f0dc":"#b8b9ab",1.4),t.restore();continue}const D=Math.max(1,Math.min(8,2.4*u));if(g([w.lo,w.lo2,{x:w.lo2.x,y:w.lo2.y+D},{x:w.lo.x,y:w.lo.y+D}],L),g([w.hi,w.hi2,{x:w.hi2.x,y:w.hi2.y+D},{x:w.hi.x,y:w.hi.y+D}],L),g([w.lo,w.hi,w.hi2,w.lo2],Q,Q),f(w.lo,w.lo2,R,Math.max(.7,Math.min(2,.55*u))),f(w.hi,w.hi2,R,Math.max(.7,Math.min(2,.55*u))),B.code==="BOOST"&&Math.floor(B.s/4)!==Math.floor(w.b.s/4)){const U={x:ua(w.lo.x,w.hi.x,.25),y:ua(w.lo.y,w.hi.y,.25)},nt={x:ua(w.lo.x,w.hi.x,.75),y:ua(w.lo.y,w.hi.y,.75)};f(U,w.end,"#fff4c9",1.4),f(nt,w.end,"#fff4c9",1.4)}if(u>1.1&&Math.floor(B.s/4)!==Math.floor(w.b.s/4)){t.fillStyle=R;for(const U of[w.lo,w.hi])t.beginPath(),t.ellipse(U.x,U.y-.7*u,Math.min(2.2,u*.56),Math.min(1.35,u*.35),0,0,Math.PI*2),t.fill()}}const S=[];for(const w of e.blocks){if(ha(w.code)==="Road"||this.errors.has(w.index)||w.index===this.selected)continue;const B=d(w.origin),A=d(w.exit),z={x:(B.x+A.x)*.5,y:Math.min(B.y,A.y)-10};z.x<12||z.x>n-12||z.y<15||z.y>s-14||S.some(F=>Math.hypot(F.x-z.x,F.y-z.y)<26)||(S.push(z),t.save(),t.beginPath(),t.arc(z.x,z.y,8.2,0,Math.PI*2),t.fillStyle=ha(w.code)==="Stunts"?"#53442a":"#663b37",t.fill(),t.strokeStyle=ha(w.code)==="Stunts"?"#ffdd83":"#ffc3a2",t.lineWidth=1,t.stroke(),typeof Path2D<"u"&&(t.translate(z.x-5.8,z.y-5.8),t.scale(.49,.49),t.strokeStyle="#fff9df",t.lineWidth=2.1,t.lineCap="round",t.lineJoin="round",t.stroke(new Path2D(O1(w.code)))),t.restore())}for(const w of e.blocks){const B=d(w.origin);if(!(B.x<0||B.x>n||B.y<0||B.y>s)){if(w.code==="ST"||w.code==="FN"||w.code==="CK"){const A=e.samples;let z=0,F=A.length-1;for(;z<F;){const ft=z+F>>>1;A[ft].s<w.start?z=ft+1:F=ft+0}const Q=A[z];if(!Q)continue;const L=Ii(Q.pos,Q.right,-e.width*.53),R=Ii(Q.pos,Q.right,e.width*.53),D=d(Ii(L,Q.up,5.3)),U=d(Ii(R,Q.up,5.3)),nt=w.code==="CK"?"#c7b1ff":w.code==="ST"?"#a5efbd":"#fff3d2";f(d(L),D,nt,Math.max(2,u)),f(d(R),U,nt,Math.max(2,u)),f(D,U,nt,Math.max(2.5,u*1.6))}if(w.index===this.selected||this.errors.has(w.index)){const A=d({x:(w.origin.x+w.exit.x)/2,y:(w.origin.y+w.exit.y)/2,z:(w.origin.z+w.exit.z)/2}),z=this.errors.has(w.index),F=(z?"! ":"")+(w.index+1)+" · "+w.code;t.font="bold 11px ui-monospace, monospace";const Q=t.measureText(F).width+12,L=A.y-16;t.fillStyle=z?"#9c403d":"#155d5b",t.fillRect(A.x-Q/2,L-12,Q,17),t.fillStyle="#f4fff0",t.textAlign="center",t.fillText(F,A.x,L),f({x:A.x,y:L+5},A,z?"#ff9791":"#66e9d2",1)}}}const N=e.blocks[this.selected]??e.blocks.at(-1);if(N){const w=d(N.code==="FN"?N.origin:N.exit);this.plus=w,t.beginPath(),t.arc(w.x,w.y,8,0,Math.PI*2),t.fillStyle="#092a2e",t.fill(),t.strokeStyle="#78f4d2",t.lineWidth=1.7,t.stroke(),f({x:w.x-3,y:w.y},{x:w.x+3,y:w.y},"#aaffdf",1.6),f({x:w.x,y:w.y-3},{x:w.x,y:w.y+3},"#aaffdf",1.6)}}dispose(){this.obs?.disconnect(),this.frame&&cancelAnimationFrame(this.frame),this.abort.abort()}}const Zd="legomania.workshop.v1",Is=i=>Math.floor(i/60)+":"+(i%60).toFixed(3).padStart(6,"0"),zh=i=>!!i&&typeof i=="object"&&typeof i.key=="string"&&Number.isFinite(i.time)&&i.time>0&&i.time<=86400;function V1(){const i=new Bh;try{const t=localStorage.getItem(Zd);if(!t)return{model:i,warning:""};if(t.length>16e3)throw new Error("Too large");const e=JSON.parse(t);if(e.version!==1||!e.d||typeof e.d.name!="string"||!Ys.includes(e.d.world)||![0,1,2,3].includes(e.d.rotation)||!Array.isArray(e.d.blocks)||e.d.blocks.length>ki||e.d.blocks.some(s=>Wa(s)<0))throw new Error("Invalid workshop file");const n=new Bh({name:_c(e.d.name),world:e.d.world,rotation:e.d.rotation,blocks:e.d.blocks});return Number.isSafeInteger(e.selected)&&n.select(e.selected),zh(e.certificate)&&(n.certificate=e.certificate),zh(e.imported)&&(n.imported=e.imported),{model:n,warning:""}}catch{return{model:i,warning:"Saved draft unavailable. Starting on a fresh workbench."}}}function Hh(i){try{return localStorage.setItem(Zd,JSON.stringify({version:1,d:i.d,selected:i.selected,certificate:i.certificate,imported:i.imported})),!0}catch{return!1}}function W1(i,t){const e=new Set,n=i.matchAll(/\b(?:block|piece)\s*#?\s*(\d+)/gi);for(const s of n){const r=Number(s[1])-1;r>=0&&r<t&&e.add(r)}return[...e]}const X1='<div class="lm-modal-inner"><span class="lm-work-brand">CREATOR EXCHANGE</span><h2>Share a circuit</h2><p data-certified></p><div class="lm-flex"><button type="button" data-make-code>Get share code</button><button type="button" data-copy-code>Copy code</button></div><label class="lm-label" for="lm-workshop-code">Course code</label><textarea id="lm-workshop-code" data-code-box rows="3" spellcheck="false" autocomplete="off" placeholder="LM1."></textarea><p class="lm-feedback" role="status" data-code-msg></p><div class="lm-flex"><button type="button" data-import-code>Load course</button><button type="button" data-close-code>Close</button></div></div>';function j1(i,t){const{model:e,warning:n}=V1();let s="Road",r,a=!1,o=!1,l=n,c=!1,h="";const u=document.createElement("section");u.className="lm-editor",u.setAttribute("aria-label","Legomania track workshop"),u.tabIndex=-1,u.innerHTML=`<header class="lm-build-header"><div class="lm-build-headgroup"><button class="lm-work-back" data-action="back" aria-label="Back to main menu" title="Back to menu">‹</button><div><span class="lm-work-brand">LEGOMANIA</span><h1>Track Workshop</h1></div></div><div class="lm-build-acts"><button data-action="new" title="Start a blank blueprint (undoable)">New</button><button data-action="share" title="Share or import course">Share / Import</button><button class="lm-test" data-action="drive" title="Drive full course (Shift+T)">Test from start</button></div></header>
 <div class="lm-build-body"><div class="lm-work-layout"><div class="lm-board"><canvas aria-label="Orbitable track blueprint. Choose pieces using the strip below." role="img"></canvas><div class="lm-telemetry"><i class="lm-live"></i><span data-gauge></span></div><div class="lm-map-controls" role="group" aria-label="Map view"><button data-action="spin" title="Orbit camera" aria-label="Orbit camera">⟳</button><button data-action="out" title="Zoom out" aria-label="Zoom out">−</button><button data-action="in" title="Zoom in" aria-label="Zoom in">+</button><button data-action="fit">Fit</button></div></div><div class="lm-strip" data-strip role="group" aria-label="Course sequence"></div></div>
 <aside class="lm-shelf" aria-label="Block palette"><div class="lm-settings-line"><label class="lm-label">Track name<input data-name maxlength="60" aria-label="Track name"/></label><label class="lm-label">World<select data-world aria-label="Workshop world"></select></label></div><span class="lm-label">Snap a piece</span><div class="lm-work-tabs" role="group" aria-label="Piece category"></div><div class="lm-part-label" data-insert-where></div><div class="lm-pieces"></div><div class="lm-selected"><span class="lm-sel-name" data-selected></span><div class="lm-flex"><button data-action="try" title="Test from selected block (T)">Drive here</button><button data-action="flip" title="Mirror curve or switch slope">Flip</button><button data-action="remove" title="Delete selection (Delete)">Delete</button></div><div class="lm-flex lm-bend"><button data-action="bend-l" title="Add a connecting left bend before the selected piece">Bend entry left</button><button data-action="bend-r" title="Add a connecting right bend before the selected piece">Bend entry right</button></div></div><div class="lm-flex"><button data-action="rot" title="Rotate entire snapped course 90° (R)">Rotate 90°</button></div><div class="lm-warn-list" data-errors></div><p class="lm-help">Tap a piece to insert at the mint socket. Drag to orbit, pinch to zoom. Shift-drag pans. T drives from the selected piece.</p></aside></div>
 <footer class="lm-build-foot"><p class="lm-note" data-note aria-live="polite"></p><div class="lm-ledger"><button data-action="undo" title="Undo (Ctrl+Z)">Undo</button><button data-action="redo" title="Redo (Ctrl+Shift+Z)">Redo</button></div></footer><dialog class="lm-modal" aria-label="Share or import custom circuit">${X1}</dialog>`,i.append(u);const d=L=>u.querySelector(L),f=L=>d('[data-action="'+L+'"]'),g=d("[data-name]"),v=d("[data-world]"),p=d(".lm-pieces"),m=d("[data-strip]"),x=d(".lm-work-tabs"),T=d("dialog"),b=d("[data-code-box]"),I=new G1(d("canvas"),L=>B(L),()=>{const L=p.querySelector("button:not(:disabled)");L?.focus(),L?.scrollIntoView({block:"nearest"}),y("Choose a piece to snap into this socket.")}),C=new AbortController,k={signal:C.signal},_=L=>d(L);for(const L of Ys){const R=new Option(va[L],L);v.add(R)}for(const L of["Road","Stunts","Hazards"]){const R=document.createElement("button");R.type="button",R.textContent=L,R.dataset.family=L,x.append(R)}function y(L,R=!1){l=L;const D=d("[data-note]");D.textContent=L,D.classList.toggle("bad",R)}function G(){c=!Hh(e)}function S(){const L=e.d.blocks[e.selected],R=r.blocks.length>1&&!r.errors.length;f("undo").disabled=!e.past.length,f("redo").disabled=!e.future.length,f("drive").disabled=!R,f("try").disabled=!R||L==="FN",f("flip").disabled=!["L","R","BL","BR","RU","RD"].includes(L),f("remove").disabled=!e.d.blocks.length,f("bend-l").disabled=f("bend-r").disabled=!e.d.blocks.length||e.d.blocks.length>=ki,d("[data-gauge]").textContent=(r.length>=1e3?(r.length/1e3).toFixed(2)+" KM":Math.round(r.length)+" M")+"   /   "+e.d.blocks.length+" PIECES",d("[data-selected]").textContent=L?String(e.selected+1).padStart(2,"0")+"  ·  "+gr(L):"No piece selected",d("[data-insert-where]").textContent=L?L==="FN"?"Insert before finish":"Insert after "+(e.selected+1)+" · "+gr(L):"Insert the first piece",l||y(c?"Storage unavailable. Your draft stays in this session.":r.errors.length?r.errors[0]:e.author?"Certified · "+Is(e.author):e.target?"Imported author time · "+Is(e.target):"Course connected. Finish a run from the start to share.",r.errors.length>0||c)}function N(){for(const L of x.querySelectorAll("button"))L.setAttribute("aria-pressed",String(L.dataset.family===s));p.replaceChildren();for(const[L,R,D,U]of qs){if(D!==s||!Qh.includes(L))continue;const nt=document.createElement("button");nt.type="button",nt.className="lm-piece",nt.dataset.insert=L,nt.dataset.family=D,nt.setAttribute("aria-label","Add "+R+" ("+L+")"),nt.title=U,nt.innerHTML=B1(L)+"<span>"+R+'<small class="lm-code">'+L+"</small></span>",nt.disabled=(L==="ST"||L==="FN")&&e.d.blocks.includes(L)||e.d.blocks.length>=ki,p.append(nt)}}function w(L=!0){const R=e.target??e.author??void 0,D=JSON.stringify([e.d.name,os(e.d),R??0]);D!==h&&(r=Da(Oh(e.d,R)),R&&Object.assign(r.meta,{authorTime:R}),h=D);const U=document.activeElement,nt=U?.dataset.insert,ft=U?.dataset.block!==void 0,Tt=m.scrollLeft;g!==document.activeElement&&(g.value=e.d.name),v.value=e.d.world,m.replaceChildren();const K=new Set,lt=d("[data-errors]");lt.replaceChildren();for(const rt of r.errors){const xt=W1(rt,e.d.blocks.length);xt.forEach(Ct=>K.add(Ct));const gt=document.createElement("button");gt.type="button",gt.textContent=rt,xt.length?gt.dataset.jump=""+xt[0]:gt.disabled=!0,lt.append(gt)}e.d.blocks.forEach((rt,xt)=>{const gt=document.createElement("button");gt.type="button",gt.dataset.block=""+xt,gt.title=xt+1+". "+gr(rt),gt.setAttribute("aria-label","Select piece "+(xt+1)+": "+gr(rt)),gt.setAttribute("aria-current",String(e.selected===xt)),gt.classList.toggle("lm-err",K.has(xt));const Ct=document.createElement("small");Ct.textContent=String(xt+1).padStart(2,"0"),gt.append(Ct,document.createTextNode(rt)),m.append(gt)}),N(),m.scrollLeft=Tt,nt&&p.querySelector('[data-insert="'+nt+'"]:not(:disabled)')?.focus({preventScroll:!0}),ft&&m.querySelector("[aria-current=true]")?.focus({preventScroll:!0}),L&&G(),S(),I.setTrack(r,e.selected,K)}function B(L){e.select(L),l="",w(!1);const R=m.querySelector("[aria-current=true]");if(R){const D=R.offsetLeft-m.offsetLeft;(D<m.scrollLeft||D+R.offsetWidth>m.scrollLeft+m.clientWidth)&&(m.scrollLeft=Math.max(0,D-m.clientWidth/2))}}function A(L){l="",w(),L&&y(L)}function z(L){if(o||a||r.errors.length||!r.blocks.length)return;const R=r,D=os(e.d),U=Math.max(0,Math.min(L,R.blocks.length-1));if(R.blocks[U].code==="FN"){y("Choose a piece before the finish gate.",!0);return}o=!0,u.hidden=!0;let nt=!1;const ft=Tt=>{nt||a||(nt=!0,o=!1,u.hidden=!1,Tt!==null&&e.certify(Tt,U===0,D)?(l="",w(),y("Creator run certified · "+Is(e.author)+" · ready to share.")):(y(Tt!==null?"Practice finished. Drive from the start to certify this course.":"Back at the same socket."),I.request()),u.focus({preventScroll:!0}))};try{t.onTest(R,U,ft)}catch(Tt){ft(null),y("Test drive could not start: "+(Tt instanceof Error?Tt.message:"unknown error"),!0)}}function F(){const L=e.author,R=e.target,D=d("[data-certified]");D.textContent=L?"Your full start-to-finish run set the author medal at "+Is(L)+".":R?"Imported author medal: "+Is(R)+". Finish it yourself before re-sharing.":"Finish this connected course from the start gate to set its author medal and unlock sharing. You can import a code at any time.",_("[data-make-code]").disabled=!L||!!r.errors.length,_("[data-copy-code]").disabled=!0,b.value="",d("[data-code-msg]").textContent="",typeof T.showModal=="function"?T.showModal():T.setAttribute("open","")}function Q(){typeof T.close=="function"?T.close():T.removeAttribute("open"),f("share").focus()}return u.addEventListener("click",L=>{const R=L.target.closest("button");if(!(!R||R.disabled)){if(L.stopPropagation(),R.dataset.family&&!R.dataset.insert){s=R.dataset.family,N();return}if(R.dataset.insert){const D=e.insert(R.dataset.insert);D?y(D,!0):A();return}if(R.dataset.block!==void 0||R.dataset.jump!==void 0){B(+(R.dataset.block??R.dataset.jump));return}if(R.hasAttribute("data-close-code")){Q();return}if(R.hasAttribute("data-make-code")){try{b.value=k1(e.d,e.author??0),b.select(),d("[data-code-msg]").textContent="Code ready. Copy it to share your track.",_("[data-copy-code]").disabled=!1}catch(D){d("[data-code-msg]").textContent=String(D)}return}if(R.hasAttribute("data-copy-code")){b.select(),navigator.clipboard?.writeText?navigator.clipboard.writeText(b.value).then(()=>{d("[data-code-msg]").textContent="Copied to clipboard."},()=>{d("[data-code-msg]").textContent="Code selected. Use Copy on your device."}):d("[data-code-msg]").textContent="Code selected. Use Copy on your device.";return}if(R.hasAttribute("data-import-code")){try{const D=F1(b.value),U=Da(Oh(D.draft));if(U.errors.length)throw new Error(U.errors[0]);e.set(D.draft,0),e.certificate=null,e.imported={key:os(D.draft),time:D.authorTime},Q(),I.fit(),A("Imported "+D.draft.name+" · author "+Is(D.authorTime))}catch(D){d("[data-code-msg]").textContent=D instanceof Error?D.message:"Unable to import code."}return}switch(R.dataset.action){case"back":t.onBack();break;case"drive":z(0);break;case"try":z(Math.max(0,e.selected));break;case"new":e.set(D1(),0),s="Road",I.fit(),A("Fresh blueprint. Snap in a straight or a turn. Undo restores the old course.");break;case"share":F();break;case"remove":e.remove()&&A();break;case"flip":e.flip()&&A("Piece flipped. The rest of the track remains connected.");break;case"bend-l":case"bend-r":{const D=R.dataset.action==="bend-l"?-1:1,U=e.selected,nt=e.bend(D);nt?y(nt,!0):A(U===0?"Start gate and track rotated by 90°.":"Entry turned 90° with a snapped bend.");break}case"rot":e.quay(),A("Entire connected blueprint rotated to "+e.d.rotation*90+"°.");break;case"undo":e.undo()&&A();break;case"redo":e.redo()&&A();break;case"spin":I.orbit(Math.PI/4);break;case"fit":I.fit();break;case"in":I.scale(1.24);break;case"out":I.scale(1/1.24);break}}},k),g.addEventListener("change",()=>{const L=_c(g.value);g.value=L,L!==e.d.name&&(e.set({...e.d,name:L},e.selected),A())},k),v.addEventListener("change",()=>{Ys.includes(v.value)&&(e.set({...e.d,world:v.value},e.selected),A())},k),window.addEventListener("keydown",L=>{if(a||o||u.hidden||T.open||L.target instanceof Element&&L.target.closest("input,textarea,select,[contenteditable=true]"))return;const R=L.key.toLowerCase();if((L.ctrlKey||L.metaKey)&&R==="z"){L.preventDefault(),(L.shiftKey?e.redo():e.undo())&&A();return}if((L.ctrlKey||L.metaKey)&&R==="y"){L.preventDefault(),e.redo()&&A();return}L.ctrlKey||L.altKey||L.metaKey||L.repeat||(R==="t"?(L.preventDefault(),z(L.shiftKey?0:Math.max(0,e.selected))):R==="delete"||R==="backspace"?(L.preventDefault(),e.remove()&&A()):R==="r"?(L.preventDefault(),e.quay(),A("Blueprint rotated "+e.d.rotation*90+"°.")):R==="["||R==="]"?(L.preventDefault(),B(e.selected+(R==="["?-1:1))):R==="escape"&&(L.preventDefault(),t.onBack()))},k),g.value=e.d.name,w(!1),u.focus({preventScroll:!0}),n&&y(n,!0),()=>{a||(a=!0,Hh(e),C.abort(),I.dispose(),T.open&&Q(),u.remove())}}const Vl="legomania.customBuild.v1",q1=/^#[0-9a-f]{6}$/i;let Wl=null;const is=i=>({car:i.car.map(t=>({...t})),driver:i.driver.map(t=>({...t}))}),Y1={car:{x:1.2,z:2.15,y:1.65},driver:{x:.55,z:.5,y:1.05}},Bs=["#ef4b45","#faca45","#26a3d4","#31cca2","#7a5ce0","#f7f1d9","#1d2c47","#ff8b42","#ed73b9","#8ea8c2","#ffffff","#1c9b60"],ge=(i,t,e,n,s,r,a,o,l,c="none")=>({id:i,shape:t,x:e,y:n,z:s,w:r,h:a,d:o,color:l,rotation:0,sticker:c}),Z1=["Sprint","Baja Buggy","Rocket GT","Delivery Brick","Minimal frame"],K1=["Ace Racer","Space Ranger","Dino Tamer","Pool Pirate","Minimal figure"];function Oo(i,t){if(i==="car"){const r=Bs[[0,1,2,3,6][t]??0],a=Bs[[5,6,9,1,7][t]??5],o=[ge("c1","plate",0,.28,0,2,.23,3.5,r),ge("c2","brick",0,.55,-1.2,1.8,.32,.9,r,"number7"),ge("c3","slope",0,.55,1.4,1.9,.32,.9,r,"bolt"),ge("c4","plate",0,.78,-.95,1.8,.12,.55,a),ge("c5","plate",0,.78,.95,1.8,.12,.55,a),ge("c6","brick",-.88,.62,0,.32,.45,1.6,r,"checkered"),ge("c7","brick",.88,.62,0,.32,.45,1.6,r,"checkered"),ge("c8","tile",0,.66,.25,.78,.12,.75,"#263e51")];return t===4?o.slice(0,1):(t===0&&o.push(ge("c9","slope",0,.98,.65,1.2,.35,.65,"#537b9c"),ge("c10","plate",0,.92,-1.68,2.05,.14,.46,a,"star")),t===1&&o.push(ge("c9","round",-.75,.87,-1.2,.46,.45,.46,"#263e51"),ge("c10","round",.75,.87,-1.2,.46,.45,.46,"#263e51"),ge("c11","brick",0,.92,-1.55,1.65,.25,.42,a)),t===2&&o.push(ge("c9","wedge",0,.92,1.25,1.8,.36,.8,a,"flame"),ge("c10","plate",0,1.2,-1.5,2.05,.1,.42,r,"number7"),ge("c11","brick",0,.95,-1.5,.34,.45,.3,r)),t===3&&o.push(ge("c9","brick",0,.98,-1.05,1.65,.65,1.05,a,"rocket"),ge("c10","plate",0,1.39,-1.05,1.73,.12,1.15,r),ge("c11","tile",0,.8,1.1,1,.12,.85,a,"star")),o)}const e=Bs[[0,2,3,4,6][t]??0],s=[ge("d1","brick",0,.08,.03,.48,.18,.38,"#283551"),ge("d2","brick",0,.32,0,.52,.34,.4,e,t===1?"rocket":t===2?"flame":t===3?"skull":"bolt"),ge("d3","round",0,.65,0,.45,.4,.43,"#f6bf6e"),ge("d4","round",0,.88,0,.51,.14,.48,e),ge("d5","round",-.39,.34,.1,.2,.34,.2,e),ge("d6","round",.39,.34,.1,.2,.34,.2,e),ge("d7","stud",-.097,.67,.218,.065,.065,.027,"#172943"),ge("d8","stud",.097,.67,.218,.065,.065,.027,"#172943"),ge("d9","tile",0,.57,.222,.15,.038,.022,"#713e39")];return t===4?s.slice(0,3):(t===1&&s.push(ge("d10","tile",0,.75,.22,.35,.1,.09,"#497f98","star")),t===2&&s.push(ge("d10","slope",0,.98,-.06,.12,.15,.25,"#266b42")),t===3&&s.push(ge("d10","tile",0,.78,.23,.18,.1,.06,"#202e47","skull")),s)}function Xl(i,t){const e=Y1[t],n=(o,l,c)=>Math.min(c,Math.max(l,o)),s={...i};s.w=n(s.w,.025,t==="car"?2.1:1),s.h=n(s.h,.025,t==="car"?1:.75),s.d=n(s.d,.025,t==="car"?3.8:1);const r=(s.rotation%180?s.d:s.w)/2,a=(s.rotation%180?s.w:s.d)/2;return s.x=n(s.x,-e.x+Math.min(r,e.x),e.x-Math.min(r,e.x)),s.z=n(s.z,-e.z+Math.min(a,e.z),e.z-Math.min(a,e.z)),s.y=n(s.y,s.h/2,e.y-s.h/2),s}function J1(i){if(!i||typeof i!="object")return null;const t=i,e={car:[],driver:[]};for(const n of["car","driver"]){if(!Array.isArray(t[n])||t[n].length>Ca)return null;const s=new Set;for(const r of t[n]){if(!r||typeof r!="object")return null;const a=r;if(typeof a.id!="string"||a.id.length>50||s.has(a.id)||!Ol.includes(a.shape)||!q1.test(a.color)||![0,90,180,270].includes(a.rotation)||!["x","y","z","w","h","d"].every(l=>typeof a[l]=="number"&&Number.isFinite(a[l]))||a.w<=0||a.h<=0||a.d<=0||a.sticker!==void 0&&!Hd.includes(a.sticker))return null;s.add(a.id);const o=Xl({id:a.id,shape:a.shape,x:a.x,y:a.y,z:a.z,w:a.w,h:a.h,d:a.d,color:a.color,rotation:a.rotation,sticker:a.sticker??"none"},n);e[n].push(o)}}return e}function Kd(){try{const i=localStorage.getItem(Vl);if(i){const t=J1(JSON.parse(i));if(t)return is(t)}}catch{}return Wl?is(Wl):null}function Gh(i){Wl=i?is(i):null;try{return i?localStorage.setItem(Vl,JSON.stringify(i)):localStorage.removeItem(Vl),!0}catch{return!1}}class $1{constructor(t){this.state=t}state;past=[];future=[];change(t){this.past.push(is(this.state)),this.past.length>100&&this.past.shift(),this.future=[];const e=is(this.state);t(e),this.state=e}undo(){const t=this.past.pop();t&&(this.future.push(is(this.state)),this.state=t)}redo(){const t=this.future.pop();t&&(this.past.push(is(this.state)),this.state=t)}get canUndo(){return this.past.length>0}get canRedo(){return this.future.length>0}}const fa=(i,t)=>"#"+[1,3,5].map(e=>Math.max(0,Math.min(255,Math.round(parseInt(i.slice(e,e+2),16)*t))).toString(16).padStart(2,"0")).join(""),Q1=i=>Number(i.toFixed(2));let t_=0;const Vh=()=>"part-"+Date.now().toString(36)+"-"+(++t_).toString(36);function e_(i,t){const e=new $1(Kd()??{car:Oo("car",0),driver:Oo("driver",0)});let n="car",s=e.state.car[0]?.id??null,r=.9,a=.48,o=1,l=!1,c=null;const h=document.createElement("section");h.className="lm-studio",h.dataset.testid="customization",h.innerHTML=`<header class="lm-st-head"><button data-act="back" class="lm-st-small" aria-label="Back to garage">BACK</button><div><strong>BRICK LAB</strong><span>Design your race machine.</span></div><button data-act="save" class="lm-st-save" data-testid="custom-save">SAVE BUILD</button></header>
 <nav class="lm-st-tabs" aria-label="Build target"><button data-target="car" aria-pressed="true" data-testid="custom-car">CAR</button><button data-target="driver" aria-pressed="false" data-testid="custom-driver">DRIVER</button></nav>
 <div class="lm-st-layout"><div class="lm-st-stage"><canvas aria-label="Orbit and tap the model to select bricks" tabindex="0"></canvas><div class="lm-st-view-tools"><button data-act="rotleft" aria-label="Orbit left">↶</button><button data-act="rotright" aria-label="Orbit right">↷</button><button data-act="zoomout" aria-label="Zoom out">−</button><button data-act="zoomin" aria-label="Zoom in">+</button><button data-act="viewreset">RESET VIEW</button></div><p class="lm-st-view-hint">Drag to orbit · Tap a brick to select · Scroll to zoom</p></div>
 <aside class="lm-st-tools"><label>STARTING TEMPLATE <select data-select="template" aria-label="Starting template" data-testid="custom-template"></select></label><button data-act="loadtemplate" data-testid="custom-load-template">LOAD TEMPLATE</button>
 <div class="lm-st-history"><button data-act="undo">UNDO</button><button data-act="redo">REDO</button></div>
 <div class="lm-st-part-title"><strong>BRICKS <span data-count></span></strong><label><span>Shape</span><select data-select="newshape" aria-label="New brick shape">${Ol.map(R=>"<option>"+R+"</option>").join("")}</select></label><button data-act="add" data-testid="custom-add">+ ADD BRICK</button></div>
 <div class="lm-st-list" data-list aria-label="Parts"></div>
 <div data-inspector></div><p data-status role="status" aria-live="polite" class="lm-st-status"></p><button data-act="factory">USE FACTORY CAR & DRIVER</button></aside></div>`,i.replaceChildren(h);const u=R=>h.querySelector(R),d=u("canvas"),f=d.getContext("2d"),g=u("[data-list]"),v=u("[data-inspector]"),p=u("[data-select=template]"),m=u("[data-status]");let x=[];const T=()=>e.state[n].find(R=>R.id===s),b=()=>e.state[n],I=R=>{m.textContent=R},C=()=>{p.replaceChildren(...(n==="car"?Z1:K1).map((R,D)=>{const U=document.createElement("option");return U.value=String(D),U.textContent=R,U}))},k=R=>{e.change(R),l=!0,y()},_=R=>{const D=s;D&&k(U=>{const nt=U[n].find(ft=>ft.id===D);nt&&(R(nt),Object.assign(nt,Xl(nt,n)))})};function y(){T()||(s=b()[0]?.id??null),u("[data-count]").textContent=`${b().length}/${Ca}`,u("[data-act=undo]").disabled=!e.canUndo,u("[data-act=redo]").disabled=!e.canRedo,u("[data-act=add]").disabled=b().length>=Ca,g.replaceChildren(...b().map((U,nt)=>{const ft=document.createElement("button");ft.type="button",ft.dataset.part=U.id,ft.setAttribute("aria-pressed",String(U.id===s)),ft.className="lm-st-pick";const Tt=document.createElement("i");Tt.style.background=U.color;const K=document.createElement("span");return K.textContent=`${String(nt+1).padStart(2,"0")} ${U.shape}`,ft.append(Tt,K),ft}));const R=T();if(!R){v.innerHTML="<p>Select or add a brick to edit.</p>",S();return}const D=["x","y","z","w","h","d"].map(U=>`<label>${{x:"Right / left",y:"Height",z:"Front / back",w:"Width",h:"Thickness",d:"Depth"}[U]}<input type="number" step="${n==="car"?".25":".05"}" min="${["w","h","d"].includes(U)?".025":"-4"}" max="4" value="${Q1(R[U])}" data-num="${U}" aria-label="${U}"></label>`).join("");v.innerHTML=`<section class="lm-st-inspector"><strong>SELECTED BRICK</strong><div class="lm-st-row"><label>Shape<select data-prop="shape" data-testid="custom-shape">${Ol.map(U=>`<option ${U===R.shape?"selected":""}>${U}</option>`).join("")}</select></label><label>Sticker<select data-prop="sticker" data-testid="custom-sticker">${Hd.map(U=>`<option ${U===(R.sticker??"none")?"selected":""}>${U}</option>`).join("")}</select></label></div>
  <div class="lm-st-colors" aria-label="Brick colors">${Bs.map(U=>`<button data-color="${U}" aria-label="Color ${U}" aria-pressed="${U===R.color}" style="--color:${U}"></button>`).join("")}<input type="color" data-prop="color" value="${R.color}" aria-label="Custom color"></div>
  <div class="lm-st-fields">${D}</div><div class="lm-st-history"><button data-act="rotate" data-testid="custom-rotate">ROTATE ${R.rotation}°</button><button data-act="duplicate">DUPLICATE</button><button data-act="delete">DELETE</button></div></section>`,S()}function G(R,D={x:0,y:0,z:0}){const U=R.rotation*Math.PI/180,nt=Math.cos(U),ft=Math.sin(U),Tt=R.w/2,K=R.h/2,lt=R.d/2,rt=(le,Ot,Vt)=>({x:D.x+R.x+le*nt+Vt*ft,y:D.y+R.y+Ot,z:D.z+R.z-le*ft+Vt*nt}),xt=[rt(-Tt,-K,-lt),rt(Tt,-K,-lt),rt(Tt,-K,lt),rt(-Tt,-K,lt),rt(-Tt,K,-lt),rt(Tt,K,-lt),rt(Tt,K,lt),rt(-Tt,K,lt)];R.shape==="slope"&&(xt[6]=rt(Tt,-K,lt),xt[7]=rt(-Tt,-K,lt)),R.shape==="wedge"&&(xt[7]=rt(0,K,lt),xt[3]=rt(0,-K,lt));let gt=[];const Ct=(le,Ot,Vt=!1)=>gt.push({points:le.map(Mt=>xt[Mt]),color:fa(R.color,Ot),part:R,sticker:Vt?R.sticker:void 0});if(R.shape==="round"||R.shape==="stud"){const le=Mt=>Array.from({length:16},(At,zt)=>rt(Math.cos(zt*Math.PI/8)*Tt,Mt,Math.sin(zt*Math.PI/8)*lt)),Ot=le(-K),Vt=le(K);gt.push({points:Vt,color:fa(R.color,1.18),part:R,sticker:R.sticker});for(let Mt=0;Mt<16;Mt++)gt.push({points:[Ot[Mt],Ot[(Mt+1)%16],Vt[(Mt+1)%16],Vt[Mt]],color:fa(R.color,.67+.28*Math.sin(Mt*Math.PI/8+U)),part:R})}else if(Ct([0,1,5,4],.66,!0),Ct([1,2,6,5],.82,!0),Ct([2,3,7,6],.92,!0),Ct([3,0,4,7],.73,!0),Ct([4,5,6,7],1.16,!0),Ct([0,1,2,3],.55),R.shape==="brick"||R.shape==="plate"){const le=Math.max(1,Math.min(6,Math.round(R.w/(n==="car"?.5:.16)))),Ot=Math.max(1,Math.min(8,Math.round(R.d/(n==="car"?.5:.16))));for(let Vt=0;Vt<le;Vt++)for(let Mt=0;Mt<Ot;Mt++){const At=-Tt+(Vt+.5)*R.w/le,zt=-lt+(Mt+.5)*R.d/Ot,O=Math.min(R.w/le,R.d/Ot)*.22,re=Array.from({length:10},(Yt,Zt)=>rt(At+Math.cos(Zt*2*Math.PI/10)*O,K+O*.38,zt+Math.sin(Zt*2*Math.PI/10)*O));gt.push({points:re,color:fa(R.color,1.27),part:R})}}return gt}function S(){if(!f)return;const R=Math.min(window.devicePixelRatio||1,2),D=d.getBoundingClientRect();if(!D.width||!D.height)return;const U=D.width,nt=D.height;d.width=Math.round(U*R),d.height=Math.round(nt*R),f.scale(R,R);const ft=f.createRadialGradient(U*.5,nt*.38,12,U*.5,nt*.46,Math.max(U,nt)*.7);ft.addColorStop(0,"#3c5870"),ft.addColorStop(1,"#12233f"),f.fillStyle=ft,f.fillRect(0,0,U,nt);const Tt=Math.min(U,nt)*(n==="car"?.18:.45)*o,K=n==="car"?.48:.46,lt=Math.cos(r),rt=Math.sin(r),xt=Math.sin(a),gt=Math.cos(a),Ct=Mt=>{const At=lt*Mt.x-rt*Mt.z,zt=rt*Mt.x+lt*Mt.z;return{x:U/2+At*Tt,y:nt*.54-(Mt.y-K)*gt*Tt+zt*xt*Tt,depth:zt*gt+(Mt.y-K)*xt}},le=n==="car"?.5:.15,Ot=n==="car"?3:1.2;f.strokeStyle="#a0c2ce2c",f.lineWidth=1;for(let Mt=-Ot;Mt<=Ot+.001;Mt+=le){const At=Ct({x:Mt,y:0,z:-Ot}),zt=Ct({x:Mt,y:0,z:Ot}),O=Ct({x:-Ot,y:0,z:Mt}),re=Ct({x:Ot,y:0,z:Mt});f.beginPath(),f.moveTo(At.x,At.y),f.lineTo(zt.x,zt.y),f.moveTo(O.x,O.y),f.lineTo(re.x,re.y),f.stroke()}let Vt=b().flatMap(Mt=>G(Mt));if(n==="car"){const Mt=(zt,O,re,Yt,Zt,yt,P,M,W,it=0)=>({id:zt,shape:O,x:re,y:Yt,z:Zt,w:yt,h:P,d:M,color:W,rotation:it}),At=[Mt("chassis","brick",0,.12,0,1.72,.22,3.1,"#173249")];for(const zt of[-1.08,1.08])for(const O of[-1.27,1.27]){const re=Mt("tire","round",zt,.28,O,.75,.31,.75,"#192638",0),Yt=yt=>({x:zt-(yt.y-.28),y:.28+(yt.x-zt),z:yt.z}),Zt=G(re);for(const yt of Zt)yt.points=yt.points.map(Yt),yt.part=void 0;Vt.push(...Zt)}for(const zt of At){const O=G(zt);for(const re of O)re.part=void 0;Vt.push(...O)}}Vt.sort((Mt,At)=>Mt.points.reduce((zt,O)=>zt+Ct(O).depth,0)/Mt.points.length-At.points.reduce((zt,O)=>zt+Ct(O).depth,0)/At.points.length),x=[];for(const Mt of Vt){const At=Mt.points.map(Ct),zt=new Path2D;if(At.forEach((O,re)=>re?zt.lineTo(O.x,O.y):zt.moveTo(O.x,O.y)),zt.closePath(),f.fillStyle=Mt.color,f.fill(zt),f.strokeStyle=Mt.part?.id===s?"#fff7ab":"#0e243e66",f.lineWidth=Mt.part?.id===s?1.6:.7,f.stroke(zt),Mt.part&&x.push({path:zt,id:Mt.part.id}),Mt.sticker&&Mt.sticker!=="none"&&At.length>=4){const O=At.reduce((P,M)=>P+M.x,0)/At.length,re=At.reduce((P,M)=>P+M.y,0)/At.length,Yt=Math.hypot(At[1].x-At[0].x,At[1].y-At[0].y),Zt=Math.hypot(At[2].x-At[1].x,At[2].y-At[1].y),yt=Math.min(Yt,Zt)*.58;yt>=9&&(f.save(),f.clip(zt),f.translate(O-yt/2,re-yt/2),vc(f,Mt.sticker,yt),f.restore())}}f.font="700 12px system-ui",f.fillStyle="#ddf2dc88",f.fillText(n==="car"?"FUNCTIONAL CHASSIS · COSMETIC BRICKS":"ORIGINAL DRIVER · COSMETIC BRICKS",12,18)}function N(R){if(R==="back"){if(l){I("Unsaved changes. Save build to keep them, or tap Back again to discard."),l=!1;return}t.onBack();return}if(R==="save"){const D=Gh(e.state);I(D?"Build saved.":"Build available this session; storage unavailable."),l=!1,t.onSave();return}if(R==="factory"){Gh(null),l=!1,t.onSave();return}if(R==="undo"){e.undo(),l=!0,y();return}if(R==="redo"){e.redo(),l=!0,y();return}if(R==="loadtemplate"){k(D=>D[n]=Oo(n,Number(p.value))),I("Template loaded. Undo restores your previous model.");return}if(R==="rotleft"){r-=.35,S();return}if(R==="rotright"){r+=.35,S();return}if(R==="zoomout"){o=Math.max(.6,o-.16),S();return}if(R==="zoomin"){o=Math.min(2.2,o+.16),S();return}if(R==="viewreset"){r=.9,a=.48,o=1,S();return}if(R==="add"||R==="duplicate"){if(b().length>=Ca){I("Part limit reached.");return}const D=T(),U=u("[data-select=newshape]").value,nt=n==="car",ft=R==="duplicate"&&D?{...D,id:Vh(),y:D.y+D.h}:{id:Vh(),shape:U,x:0,y:nt?1:.9,z:0,w:nt?.5:.2,h:nt?U==="plate"||U==="tile"?.12:.25:U==="plate"||U==="tile"?.05:.15,d:nt?.5:.2,rotation:0,color:Bs[b().length%Bs.length],sticker:"none"};s=ft.id,k(Tt=>Tt[n].push(Xl(ft,n))),I("Part added. Move with position controls.");return}if(R==="delete"&&s){const D=s;k(U=>U[n]=U[n].filter(nt=>nt.id!==D));return}R==="rotate"&&_(D=>D.rotation=(D.rotation+90)%360)}const w=R=>{const D=R.target.closest("button");if(D){if(D.dataset.target){n=D.dataset.target,s=b()[0]?.id??null,h.querySelectorAll("[data-target]").forEach(U=>U.setAttribute("aria-pressed",String(U.dataset.target===n))),C(),y();return}if(D.dataset.part){s=D.dataset.part,y();return}if(D.dataset.color){_(U=>U.color=D.dataset.color);return}D.dataset.act&&N(D.dataset.act)}},B=R=>{const D=R.target;if(D.dataset.num&&Number.isFinite(D.valueAsNumber)){const U=D.dataset.num,nt=D.valueAsNumber;_(ft=>ft[U]=nt)}D.dataset.prop==="shape"&&_(U=>U.shape=D.value),D.dataset.prop==="sticker"&&_(U=>U.sticker=D.value),D.dataset.prop==="color"&&_(U=>U.color=D.value)};h.addEventListener("click",w),h.addEventListener("change",B);const A=R=>{c={x:R.clientX,y:R.clientY,id:R.pointerId,moved:!1},d.setPointerCapture(R.pointerId)},z=R=>{if(!c||c.id!==R.pointerId)return;const D=R.clientX-c.x,U=R.clientY-c.y;(Math.abs(D)+Math.abs(U)>3||c.moved)&&(r+=D*.012,a=Math.max(.12,Math.min(1.35,a+U*.007)),c.moved=!0,c.x=R.clientX,c.y=R.clientY,S())},F=R=>{if(c){if(!c.moved){const D=d.getBoundingClientRect(),U=(R.clientX-D.left)*(d.width/D.width),nt=(R.clientY-D.top)*(d.height/D.height);for(let ft=x.length-1;ft>=0;ft--)if(f.isPointInPath(x[ft].path,U,nt)){s=x[ft].id,y();break}}c=null}},Q=R=>{R.preventDefault(),o=Math.max(.6,Math.min(2.2,o-R.deltaY*.001)),S()};d.addEventListener("pointerdown",A),d.addEventListener("pointermove",z),d.addEventListener("pointerup",F),d.addEventListener("pointercancel",()=>c=null),d.addEventListener("wheel",Q,{passive:!1});const L=new ResizeObserver(S);return L.observe(d),C(),y(),()=>{L.disconnect(),h.removeEventListener("click",w),h.removeEventListener("change",B),h.remove()}}const ce=i=>String(i??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),Wh={race:'<path d="M5 21V4m0 0c6-4 8 4 14 0v9c-6 4-8-4-14 0"/>',map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',garage:'<path d="M3 20V8l9-5 9 5v12M6 20v-9h12v9M6 14h12M6 17h12"/>',edit:'<path d="M4 20h6L21 9l-6-6L4 14zM12 6l6 6"/>',daily:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18m-14 5h3m4 0h3"/>',party:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m3 3q3 2 2 6"/>',settings:'<path d="M4 6h7m5 0h4M4 12h2m5 0h9M4 18h9m5 0h2"/><circle cx="13.5" cy="6" r="2.5"/><circle cx="8.5" cy="12" r="2.5"/><circle cx="15.5" cy="18" r="2.5"/>',full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',back:'<path d="m14 5-7 7 7 7"/>',retry:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',camera:'<rect x="3" y="7" width="18" height="13" rx="3"/><path d="m7 7 2-3h6l2 3"/><circle cx="12" cy="13" r="3"/>',pause:'<path d="M7 4v16M17 4v16" stroke-width="4"/>',play:'<path d="m7 3 14 9-14 9z" fill="currentColor" stroke="none"/>',checkpoint:'<path d="M4 20V7l8-4 8 4v13M4 8h16M7 12h3m3 0h3"/>',medal:'<circle cx="12" cy="15" r="6"/><path d="M5 3h5l2 6m7-6h-5l-2 6"/>',lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',sound:'<path d="M3 9h4l5-5v16l-5-5H3zm13-1q5 4 0 8"/>',wrench:'<path d="m6 18 7-7a5 5 0 0 1 6-6l-3 3 1 2 3-2a5 5 0 0 1-6 6l-7 7z"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 10v6m0-9v1"/>',home:'<path d="m3 10 9-7 9 7m-3-1v12h-5v-7h-3v7H6V9"/>'},Ui=i=>'<span class="lm-icon" aria-hidden="true"><svg viewBox="0 0 24 24">'+(Wh[i]??Wh.race)+"</svg></span>";function Me(i,t,e="",n="",s=""){return'<button type="button" class="lm-btn '+n+'" data-action="'+ce(i)+'" '+s+">"+(e?Ui(e):"")+ce(t)+"</button>"}const Pi=i=>'data-testid="'+i+'"',Xh=i=>'<span class="lm-chip '+ce(i)+'">'+ce(i==="none"?"No medal":i)+"</span>",n_={kitchen:"#ffa16b",yard:"#98ce72",attic:"#c4a0ff",bath:"#73d9eb"},i_={kitchen:"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMDggMjIwIj48cGF0aCBkPSJNMTUgMTZRMTA0IC02IDE5MyAxNnYxMjJxLTEwIDUyLTg5IDcxLTc5LTE5LTg5LTcxWiIgZmlsbD0iI2VkNTE0YSIgc3Ryb2tlPSIjMTkyYjRhIiBzdHJva2Utd2lkdGg9IjgiLz48cGF0aCBkPSJNMjUgMjRRMTA0IDcgMTgzIDI0djExMHEtMTUgNDctNzkgNjUtNjQtMTgtNzktNjVaIiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmQ3NmEiIHN0cm9rZS13aWR0aD0iMyIvPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAgNSkiPjxwYXRoIGQ9Ik02MSAzM2g3N3Y1NWMwIDM5LTc3IDM5LTc3IDB6IiBmaWxsPSIjZjdmNWRlIiBzdHJva2U9IiMyNTM5NTYiIHN0cm9rZS13aWR0aD0iNiIvPjxwYXRoIGQ9Ik0xMzcgNTBxNDMtNiAzMSAyNXEtNyAxNS0zMSAxMiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZjdmNWRlIiBzdHJva2Utd2lkdGg9IjExIi8+PHBhdGggZD0iTTgzIDI0cS0xMC0xMiAyLTIxbTIzIDIxcS0xMC0xMiAyLTIxIiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iNiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9nPjxwYXRoIGQ9Ik0xMyAxMzFoMTgybC0xMCA1M0gyM1oiIGZpbGw9IiMxNzJiNGIiLz48dGV4dCB4PSIxMDQiIHk9IjE1MSIgZm9udC1mYW1pbHk9IkFyaWFsLHNhbnMtc2VyaWYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtd2VpZ2h0PSI5MDAiIGZvbnQtc2l6ZT0iMTgiIGxldHRlci1zcGFjaW5nPSIzIiBmaWxsPSIjZTdlZGVmIj5LSVRDSEVOPC90ZXh0Pjx0ZXh0IHg9IjEwNCIgeT0iMTc1IiBmb250LWZhbWlseT0iQXJpYWwsc2Fucy1zZXJpZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC13ZWlnaHQ9IjkwMCIgZm9udC1zaXplPSIyOSIgZmlsbD0iI2ZmZDc2YSI+Q0hBT1M8L3RleHQ+PC9zdmc+",yard:"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMDggMjIwIj48cGF0aCBkPSJNMTUgMTZRMTA0IC02IDE5MyAxNnYxMjJxLTEwIDUyLTg5IDcxLTc5LTE5LTg5LTcxWiIgZmlsbD0iI2Y2YTkzNCIgc3Ryb2tlPSIjMTkyYjRhIiBzdHJva2Utd2lkdGg9IjgiLz48cGF0aCBkPSJNMjUgMjRRMTA0IDcgMTgzIDI0djExMHEtMTUgNDctNzkgNjUtNjQtMTgtNzktNjVaIiBmaWxsPSJub25lIiBzdHJva2U9IiNjOGU0OGMiIHN0cm9rZS13aWR0aD0iMyIvPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAgNSkiPjxwYXRoIGQ9Ik02MyAxMDdsOC01MiAyNy0xNSAyNSA3IDE3IDIyLTIwIDE2LTIxLTMtMTYgMjh6IiBmaWxsPSIjNmVlNmEyIiBzdHJva2U9IiMyNDNiNTAiIHN0cm9rZS13aWR0aD0iNiIvPjxjaXJjbGUgY3g9IjExNCIgY3k9IjYwIiByPSI1IiBmaWxsPSIjMjAzOTUwIi8+PHBhdGggZD0iTTcyIDcwTDUwIDQ5bC03IDEyIDI0IDIyTTg3IDEwNGwtNyAyMG0yNS0yMCA4IDIwIiBzdHJva2U9IiMyNTNiNTAiIHN0cm9rZS13aWR0aD0iOSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9nPjxwYXRoIGQ9Ik0xMyAxMzFoMTgybC0xMCA1M0gyM1oiIGZpbGw9IiMxNzJiNGIiLz48dGV4dCB4PSIxMDQiIHk9IjE1MSIgZm9udC1mYW1pbHk9IkFyaWFsLHNhbnMtc2VyaWYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtd2VpZ2h0PSI5MDAiIGZvbnQtc2l6ZT0iMTgiIGxldHRlci1zcGFjaW5nPSIzIiBmaWxsPSIjZTdlZGVmIj5UT1k8L3RleHQ+PHRleHQgeD0iMTA0IiB5PSIxNzUiIGZvbnQtZmFtaWx5PSJBcmlhbCxzYW5zLXNlcmlmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LXdlaWdodD0iOTAwIiBmb250LXNpemU9IjI5IiBmaWxsPSIjYzhlNDhjIj5ZQVJEPC90ZXh0Pjwvc3ZnPg==",attic:"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMDggMjIwIj48cGF0aCBkPSJNMTUgMTZRMTA0IC02IDE5MyAxNnYxMjJxLTEwIDUyLTg5IDcxLTc5LTE5LTg5LTcxWiIgZmlsbD0iIzY3NTBkMiIgc3Ryb2tlPSIjMTkyYjRhIiBzdHJva2Utd2lkdGg9IjgiLz48cGF0aCBkPSJNMjUgMjRRMTA0IDcgMTgzIDI0djExMHEtMTUgNDctNzkgNjUtNjQtMTgtNzktNjVaIiBmaWxsPSJub25lIiBzdHJva2U9IiM2MGUyZjAiIHN0cm9rZS13aWR0aD0iMyIvPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAgNSkiPjxwYXRoIGQ9Ik04NyA5NmwtMTQgMjUgMjMtMTIgOCAxOCA4LTE4IDI1IDEyLTE4LTI3IDMtMzUtMTgtNDMtMjAgNDN6IiBmaWxsPSIjZjRlZmRlIiBzdHJva2U9IiMyNjM2NTAiIHN0cm9rZS13aWR0aD0iNiIvPjxjaXJjbGUgY3g9IjEwNCIgY3k9IjYzIiByPSIxMSIgZmlsbD0iIzM0YzllOSIgc3Ryb2tlPSIjMjYzNjUwIiBzdHJva2Utd2lkdGg9IjQiLz48cGF0aCBkPSJNOTUgMTE2bDkgMjIgOS0yMiIgZmlsbD0iI2ZmYzY0NCIgc3Ryb2tlPSIjZDY1YjU0IiBzdHJva2Utd2lkdGg9IjQiLz48L2c+PHBhdGggZD0iTTEzIDEzMWgxODJsLTEwIDUzSDIzWiIgZmlsbD0iIzE3MmI0YiIvPjx0ZXh0IHg9IjEwNCIgeT0iMTUxIiBmb250LWZhbWlseT0iQXJpYWwsc2Fucy1zZXJpZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC13ZWlnaHQ9IjkwMCIgZm9udC1zaXplPSIxOCIgbGV0dGVyLXNwYWNpbmc9IjMiIGZpbGw9IiNlN2VkZWYiPkFUVElDPC90ZXh0Pjx0ZXh0IHg9IjEwNCIgeT0iMTc1IiBmb250LWZhbWlseT0iQXJpYWwsc2Fucy1zZXJpZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC13ZWlnaHQ9IjkwMCIgZm9udC1zaXplPSIyOSIgZmlsbD0iIzYwZTJmMCI+U1BBQ0U8L3RleHQ+PC9zdmc+",bath:"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMDggMjIwIj48cGF0aCBkPSJNMTUgMTZRMTA0IC02IDE5MyAxNnYxMjJxLTEwIDUyLTg5IDcxLTc5LTE5LTg5LTcxWiIgZmlsbD0iIzM2YmFjYiIgc3Ryb2tlPSIjMTkyYjRhIiBzdHJva2Utd2lkdGg9IjgiLz48cGF0aCBkPSJNMjUgMjRRMTA0IDcgMTgzIDI0djExMHEtMTUgNDctNzkgNjUtNjQtMTgtNzktNjVaIiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmUwNWIiIHN0cm9rZS13aWR0aD0iMyIvPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAgNSkiPjxlbGxpcHNlIGN4PSI5MiIgY3k9IjkxIiByeD0iNDgiIHJ5PSIyOCIgZmlsbD0iI2ZmZGY0YiIgc3Ryb2tlPSIjMjYzYjUwIiBzdHJva2Utd2lkdGg9IjUiLz48Y2lyY2xlIGN4PSIxMjAiIGN5PSI1NiIgcj0iMjgiIGZpbGw9IiNmZmRmNGIiIHN0cm9rZT0iIzI2M2I1MCIgc3Ryb2tlLXdpZHRoPSI1Ii8+PHBhdGggZD0iTTE0MSA1NkwxNzEgNjYgMTQyIDc4WiIgZmlsbD0iI2VmODczOCIgc3Ryb2tlPSIjMjYzYjUwIiBzdHJva2Utd2lkdGg9IjQiLz48Y2lyY2xlIGN4PSIxMzAiIGN5PSI0OSIgcj0iNSIgZmlsbD0iIzI2M2I1MCIvPjxwYXRoIGQ9Ik0zOCAxMThxMTgtOSAzNCAwdDM0IDAgMzQgMCAzNCAwIiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYwYzQiIHN0cm9rZS13aWR0aD0iNiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9nPjxwYXRoIGQ9Ik0xMyAxMzFoMTgybC0xMCA1M0gyM1oiIGZpbGw9IiMxNzJiNGIiLz48dGV4dCB4PSIxMDQiIHk9IjE1MSIgZm9udC1mYW1pbHk9IkFyaWFsLHNhbnMtc2VyaWYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtd2VpZ2h0PSI5MDAiIGZvbnQtc2l6ZT0iMTgiIGxldHRlci1zcGFjaW5nPSIzIiBmaWxsPSIjZTdlZGVmIj5CQVRIPC90ZXh0Pjx0ZXh0IHg9IjEwNCIgeT0iMTc1IiBmb250LWZhbWlseT0iQXJpYWwsc2Fucy1zZXJpZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC13ZWlnaHQ9IjkwMCIgZm9udC1zaXplPSIyOSIgZmlsbD0iI2ZmZTA1YiI+U1BMQVNIPC90ZXh0Pjwvc3ZnPg=="};function s_(i){return'<img class="lm-worldart" src="'+i_[i]+'" alt="" width="32" height="32">'}function qi(i,t){return'<header class="lm-top">'+(i?'<button class="lm-back" data-action="'+ce(i)+'">'+Ui("back")+ce(t||"Back")+"</button>":'<div class="lm-brand"><i class="lm-brandmark" aria-hidden="true"></i><span class="lm-brandname">Miniature Motor Club</span></div>')+'<div class="lm-topend"><button data-action="fullscreen" aria-label="Toggle fullscreen" title="Fullscreen">'+Ui("full")+'</button><button data-action="settings" aria-label="Settings" title="Settings">'+Ui("settings")+"</button></div></header>"}function Ps(i,t,e=""){return'<header class="lm-head"><div><span class="lm-kicker">'+ce(i)+"</span><h1>"+ce(t)+"</h1>"+(e?"<p>"+ce(e)+"</p>":"")+"</div></header>"}const pa=new Map;function jh(i){const t=i.meta.id+"|"+i.meta.layout;let e=pa.get(t);if(e)return e;const n=i.samples.filter((g,v)=>v%Math.max(1,Math.floor(i.samples.length/160))===0).map(g=>({x:g.pos.x+.34*g.pos.z,y:-g.pos.z*.6-g.pos.y*.11+g.pos.x*.2}));if(!n.length)return"";const s=n.map(g=>g.x),r=n.map(g=>g.y),a=Math.min(...s),o=Math.max(...s),l=Math.min(...r),c=Math.max(...r),h=Math.min(190/Math.max(8,o-a),95/Math.max(8,c-l)),u=n.map(g=>[+(120+(g.x-(a+o)/2)*h).toFixed(1),+(68+(g.y-(l+c)/2)*h).toFixed(1)]),d=u[0],f=u[u.length-1];return e='<div class="lm-routepic"><svg aria-label="'+ce(i.meta.name)+' track map" role="img" viewBox="0 0 240 136"><path d="M'+u.map(g=>g.join(" ")).join("L")+'" fill="none" stroke="#0c202c" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 3)"/><path d="M'+u.map(g=>g.join(" ")).join("L")+'" fill="none" stroke="'+n_[i.meta.world]+'" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+d[0]+'" cy="'+d[1]+'" r="4.5" fill="#182d38" stroke="white" stroke-width="2"/><rect x="'+(f[0]-4)+'" y="'+(f[1]-4)+'" width="8" height="8" rx="1" fill="#fff8d8" stroke="#16303a" stroke-width="1.5"/></svg></div>',pa.size>100&&pa.clear(),pa.set(t,e),e}const Pa=["kitchen","yard","attic","bath"],r_=["none","bronze","silver","gold","author"],Jd=()=>({schema:2,records:{},settings:{...Mr,keys:{...Mr.keys}},appearance:{body:0,paint:0,trail:0,horn:0},ghosts:{best:!0,target:!0}});function a_(i){const t=Jd();if(!i||typeof i!="object")return t;const e=i;if(e.schema!==void 0&&Number(e.schema)>t.schema)return t;if(e.settings&&typeof e.settings=="object"){const n=e.settings,s=(a,o,l,c)=>typeof a=="number"&&Number.isFinite(a)?Math.max(o,Math.min(l,a)):c,r={...t.settings.keys};if(n.keys&&typeof n.keys=="object")for(const a of Object.keys(r))typeof n.keys[a]=="string"&&n.keys[a].length<40&&(r[a]=n.keys[a]);t.settings={...t.settings,keys:r,music:s(n.music,0,1,.45),effects:s(n.effects,0,1,.8),sensitivity:s(n.sensitivity,.25,3,1),quality:["auto","low","high"].includes(n.quality)?n.quality:"auto",camera:["chase","hood","far"].includes(n.camera)?n.camera:"chase",tilt:n.tilt===!0,colorblind:n.colorblind===!0,reducedMotion:n.reducedMotion===!0,autoThrottle:n.autoThrottle!==!1}}if(e.appearance)for(const n of["body","paint","trail","horn"]){let s=e.appearance[n];Number.isSafeInteger(s)&&s>=0&&s<=11&&(t.appearance[n]=s)}if(e.ghosts&&(t.ghosts.best=e.ghosts.best!==!1,t.ghosts.target=e.ghosts.target!==!1),e.records&&typeof e.records=="object")for(const[n,s]of Object.entries(e.records))s&&typeof n=="string"&&n.length<=120&&s.time>0&&Number.isFinite(s.time)&&r_.includes(s.medal)&&s.ghost?.samples?.length&&Array.isArray(s.ghost.inputs)&&typeof s.layout=="string"&&(t.records[n]=s);return t}class o_{constructor(t){this.onFailure=t}onFailure;progress=Jd();persistent=!1;db=null;chain=Promise.resolve();obj="save";async open(t=!1,e="legomania-v1"){if(!t)try{this.db=await new Promise((s,r)=>{const a=indexedDB.open(e,2);a.onerror=()=>r(a.error),a.onblocked=()=>r(Error("blocked")),a.onupgradeneeded=()=>{a.result.objectStoreNames.contains(this.obj)||a.result.createObjectStore(this.obj)},a.onsuccess=()=>s(a.result)});const n=await new Promise((s,r)=>{const a=this.db.transaction(this.obj).objectStore(this.obj).get("player");a.onsuccess=()=>s(a.result),a.onerror=()=>r(a.error)});this.progress=a_(n),this.persistent=!0,this.db.onversionchange=()=>{this.db?.close(),this.persistent=!1,this.onFailure()}}catch{this.persistent=!1,this.onFailure()}}async write(){if(!(!this.db||!this.persistent))return this.chain=this.chain.then(()=>new Promise((t,e)=>{if(!this.persistent||!this.db){t();return}const n=this.db.transaction(this.obj,"readwrite");n.objectStore(this.obj).put(this.progress,"player"),n.oncomplete=()=>t(),n.onerror=()=>e(n.error),n.onabort=()=>e(n.error)})).catch(()=>{this.persistent=!1,this.onFailure()}),this.chain}dispose(){this.chain.then(()=>this.db?.close())}}function l_(i,t){return!Number.isFinite(i)||i<=0?"none":i<=t.author+5e-4?"author":i<=t.gold+5e-4?"gold":i<=t.silver+5e-4?"silver":i<=t.bronze+5e-4?"bronze":"none"}function qh(i){return i==="none"?"bronze":i==="bronze"?"silver":i==="silver"?"gold":"author"}function Pn(i){if(!Number.isFinite(i)||i<0)return"—";let t=Math.round(i*1e3);return Math.floor(t/6e4)+":"+String(Math.floor(t/1e3)%60).padStart(2,"0")+"."+String(t%1e3).padStart(3,"0")}function c_(i){return(i<-5e-4?"−":"+")+Math.abs(i).toFixed(3)}function Ln(i,t){const e=i.records[t.id];return e?.layout===t.layout?e:void 0}function Li(i,t,e){return t.filter(n=>(!e||n.world===e)&&Ln(i,n)&&Ln(i,n).medal!=="none").length}function Xn(i,t){let e=1;for(;e<Pa.length&&Li(i,t,Pa[e-1])>=2;)e++;return Pa.slice(0,e)}function h_(i,t){const e=i.map((r,a)=>{const o=t[a]??null;return{name:r,time:o,ms:o===null?1/0:Math.round(o*1e3),rank:null}}).sort((r,a)=>r.ms-a.ms);let n=1/0,s=0;for(let r=0;r<e.length;r++){const a=e[r];Number.isFinite(a.ms)&&(a.ms!==n&&(s=r+1),a.rank=s,n=a.ms)}return e}const d_=["Pocket GT","Brick Buggy","Stud Rocket","Box Van","Arrow Six","Superbrick"],ma=[["Tomato","#f15335"],["Butter","#ffbd49"],["Mint","#4acaa5"],["Lagoon","#38a7df"],["Raspberry","#e04983"],["Midnight","#454973"]],Bo=["Spark","Mint fizz","Party studs","Gold dust"],u_=["Pip","Duck","Fanfare","Arcade"],ga={body:[0,1,3,5,8,12],paint:[0,0,1,3,6,9],trail:[0,2,5,9],horn:[0,2,4,8]};function f_(i,t,e,n){if(!e.time||e.time<=0||!Number.isFinite(e.time)||!e.samples.length)return!1;const s=Ln(i,t);return s&&s.time<=e.time+1e-6?!1:(i.records[t.id]={time:e.time,medal:n,ghost:e,date:new Date().toISOString(),layout:t.layout},!0)}const ss=i=>({x:i.x,y:i.y,z:i.z}),vi=(i,t,e)=>i+(t-i)*e,rs=(i,t,e)=>({x:vi(i.x,t.x,e),y:vi(i.y,t.y,e),z:vi(i.z,t.z,e)}),Yh=i=>({t:i.time,s:i.s,lateral:i.lateral,pos:ss(i.pos),forward:ss(i.forward),up:ss(i.up),roll:i.roll});function Zh(i,t,e=1){if(!i?.samples.length||!Number.isFinite(t))return null;const n=i.samples,s=t/Math.max(.001,e);if(s>i.time+.8)return null;let r=0,a=n.length-1;for(;r<a;){const h=r+a>>1;n[h].t<s?r=h+1:a=h}const o=n[r],l=n[Math.max(0,r-1)],c=Math.min(1,Math.max(0,(s-l.t)/(o.t-l.t||1)));return Math.abs(l.s-o.s)>20?s<o.t?l:o:{t,s:vi(l.s,o.s,c),lateral:vi(l.lateral,o.lateral,c),pos:rs(l.pos,o.pos,c),up:rs(l.up,o.up,c),forward:rs(l.forward,o.forward,c),roll:vi(l.roll,o.roll,c)}}function p_(i,t){if(!i?.samples.length)return null;let e=i.samples[0];for(let n=1;n<i.samples.length;n++){const s=i.samples[n];if(s.s>=t&&e.s<=t)return vi(e.t,s.t,Math.min(1,Math.max(0,(t-e.s)/(s.s-e.s||1))));e=s}return null}function Kh(i,t,e){const n=i?.splits?.[t-1];return typeof n=="number"&&Number.isFinite(n)&&n>=0?n:p_(i,e)}function Yi(i){return{...i,pos:ss(i.pos),up:ss(i.up),forward:ss(i.forward),right:ss(i.right),events:[]}}function m_(i,t,e){return Math.abs(i.s-t.s)>15||i.crashed!==t.crashed||i.tick>t.tick?t:{...t,pos:rs(i.pos,t.pos,e),forward:rs(i.forward,t.forward,e),up:rs(i.up,t.up,e),right:rs(i.right,t.right,e),roll:vi(i.roll,t.roll,e),pitch:vi(i.pitch,t.pitch,e)}}class Jh{inputs=[];samples=[];splits=[];constructor(t){this.samples=[Yh(t)]}step(t,e){this.inputs.push({...e});for(const n of t.events)n.type==="checkpoint"&&t.checkpoint>0&&(this.splits[t.checkpoint-1]=n.time);(t.tick%12===0||t.finished)&&this.samples.push(Yh(t))}finish(t){return{time:t.time,inputs:this.inputs,samples:this.samples,splits:this.splits}}}const xa=i=>i.replace(/^Arrow/,"").replace(/^Key/,"").replace(/^Digit/,""),g_={left:"Steer left",right:"Steer right",gas:"Accelerate",brake:"Brake / drift",restart:"Restart",respawn:"Checkpoint",camera:"Camera",pause:"Pause"};async function x_(i){const t=new URLSearchParams(location.search).get("qa")==="1";let e=!1,n=!1;i.innerHTML='<div class="lm-app"><div class="lm-scene" aria-hidden="true"></div><div class="lm-touch"></div><main class="lm-scenes" aria-label="Legomania"><div class="lm-loading">Building the starting grid…</div></main><div class="lm-editorhost" hidden></div><div class="lm-debug" hidden></div><div class="lm-toast" role="status" hidden></div></div>';const s=H=>i.querySelector(H),r=s(".lm-app"),a=s(".lm-scene"),o=s(".lm-scenes"),l=s(".lm-touch"),c=s(".lm-editorhost"),h=s(".lm-debug"),u=s(".lm-toast");let d=0;const f=H=>{H&&(u.textContent=H,u.hidden=!1,clearTimeout(d),d=window.setTimeout(()=>u.hidden=!0,3200))},g=new o_(()=>{e=!0,f("Storage is unavailable. Progress will last only for this session.")});await g.open(t&&!new URLSearchParams(location.search).has("persist"),t?"legomania-qa-v2":"legomania-v2");const v=g.progress,p=v.settings,m=()=>{g.write()};r.classList.toggle("reduce",p.reducedMotion),window.matchMedia("(prefers-reduced-motion:reduce)").matches&&!p.reducedMotion&&(p.reducedMotion=!0,r.classList.add("reduce"));const x=new S1(a),T=new T1,b=new Map,I=new Map;function C(H){const Y=H.id+"|"+H.layout;let X=b.get(Y);if(!X){if(X=Da(H),X.errors.length)throw new Error(X.errors.join(" "));b.size>80&&b.clear(),b.set(Y,X)}return X}const k=C(de[0]);let _=k,y=ts(_),G=Yi(y),S=null,N=null,w="bronze",B=null,A="title",z="title",F="campaign",Q="kitchen",L=de[0],R="map",D=null,U=null,nt=2,ft=["Player 1","Player 2","Player 3","Player 4"],Tt=de[0].id,K=new Jh(y),lt=!0,rt=!1,xt=0,gt=0,Ct=-1,le="race",Ot=[],Vt="",Mt=!1,At="",zt=0,O=0,re=null,Yt=null,Zt,yt=null,P=0,M="driving",W="",it=!1,at="body",$={},Pt=0,_t=0,Ht=!1,Gt=0,dt=0,pt=0,Dt=0,Nt=0,Rt=0,Kt=0,V=new Set,vt=!0;const mt=()=>{T.setVolumes(p.music,p.effects),T.unlock()};i.addEventListener("pointerdown",mt,{capture:!0}),window.addEventListener("keydown",mt,{capture:!0});const St=new I1(l,{restart:()=>{["race","countdown","pause","results"].includes(A)&&Bi()},respawn:()=>{A==="race"&&(rt=!0)},camera:()=>{["race","countdown","pause"].includes(A)&&It()},pause:()=>bt()});function ut(){x.setAppearance(v.appearance.body,ma[v.appearance.paint]?.[1]??ma[0][1],Bo[v.appearance.trail]??Bo[0]),x.setCustomBuild?.(Kd())}function et(H,Y){x.setPresentation?.(H,Y)}function Lt(H){re!==H&&(x.setTrack(H,p),re=H),ut()}function Xt(){if(!n)return;n=!1;const H=r.querySelector('[data-qa="release"]'),Y=r.querySelector('[data-testid="qa-report"]');H&&(H.hidden=!0),Y&&(Y.textContent="Frame released. Ready to drive.")}function fe(H){A!==H&&(vt=!0,Xt()),A=H,r.dataset.screen=H,r.dataset.mode=F,St.setActive(H==="race"||H==="countdown"),c.hidden=H!=="editor"&&H!=="builder",o.hidden=!c.hidden,l.hidden=H!=="race"&&H!=="countdown",H!=="settings"&&(W="")}function $t(H,Y,X){fe(H),o.innerHTML=Y,$={},X&&o.querySelector(X)?.focus({preventScroll:!0})}function Mn(){Yt?.(),Yt=null,Zt?.(),Zt=void 0,c.replaceChildren()}function Ye(){Mn(),T.stop(),yt=null,U=null,F="campaign",Q=Xn(v,de).includes(Q)?Q:"kitchen",_=k,Lt(_),y=ts(_),G=Yi(y),xt=0,et("title"),x.setSecondaryGhost?.(null);const H=Li(v,de);$t("title",'<section class="lm-ui lm-home">'+qi()+'<div class="lm-homebody"><div class="lm-hero"><span class="lm-eyebrow">Pocket-sized stunt racing</span><h1 class="lm-wordmarkline"><img class="lm-wordart" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDIwIDI3OCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJMZWdvbWFuaWEiPgo8ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9InQiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agc3RvcC1jb2xvcj0iI2ZmZjM3ZCIvPjxzdG9wIG9mZnNldD0iLjU1IiBzdG9wLWNvbG9yPSIjZmZjZTNiIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjZjlhODM2Ii8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9InIiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agc3RvcC1jb2xvcj0iI2ZmODI2NyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2UxMzI1MSIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgo8ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSg3IDE5KSI+PHBhdGggZD0iTTEwIDE2M2w1NS03OSAxMDUtMjkgOTMgNDAtMTYgOTUtMTA1IDQ0WiIgZmlsbD0iIzEzMjMzZiIgc3Ryb2tlPSIjMDcxODJlIiBzdHJva2Utd2lkdGg9IjE0IiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PHBhdGggZD0iTTI4IDE1MGw1Ni02MSA5MC0yNCA2NCAzNS05OSA1NVoiIGZpbGw9IiNmZmUyNjMiIHN0cm9rZT0iIzE3MmI0NiIgc3Ryb2tlLXdpZHRoPSI2Ii8+PHBhdGggZD0iTTI4IDE1MGwxMTEgNXY2NkwyOCAxODJaIiBmaWxsPSJ1cmwoI3IpIiBzdHJva2U9IiMxNzJiNDYiIHN0cm9rZS13aWR0aD0iNiIvPjxwYXRoIGQ9Ik0xMzkgMTU1bDk5LTU1LTcgNjktOTIgNTJaIiBmaWxsPSIjZDE0YzQzIiBzdHJva2U9IiMxNzJiNDYiIHN0cm9rZS13aWR0aD0iNiIvPgo8ZyBmaWxsPSIjZmZlYjdjIiBzdHJva2U9IiNlMDliMjQiIHN0cm9rZS13aWR0aD0iNSI+PGVsbGlwc2UgY3g9IjEwNCIgY3k9IjExMiIgcng9IjIzIiByeT0iMTQiLz48ZWxsaXBzZSBjeD0iMTcwIiBjeT0iOTciIHJ4PSIyMyIgcnk9IjE0Ii8+PGVsbGlwc2UgY3g9IjE0NSIgY3k9IjEzNyIgcng9IjIzIiByeT0iMTQiLz48L2c+CjxwYXRoIGQ9Ik0zMyAxOGwzNSA0OC0yOSA2IDM0IDQyLTU5LTQ1IDI5LTlaIiBmaWxsPSIjNGFlNmQzIiBzdHJva2U9IiMxYjM1NTAiIHN0cm9rZS13aWR0aD0iNCIvPgo8cGF0aCBkPSJNMTg3IDIwbC0xMCAyOSA0MC0yMyIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmMzliIiBzdHJva2Utd2lkdGg9IjEwIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KPC9nPgo8ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyNTUgNDkpIHNrZXdYKC04KSI+PHRleHQgeD0iMTIiIHk9IjExOCIgZm9udC1mYW1pbHk9IkFyaWFsIEJsYWNrLCBJbXBhY3QsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTIzIiBmb250LXdlaWdodD0iOTUwIiBsZXR0ZXItc3BhY2luZz0iLTciIGZpbGw9IiMxMDFjMzgiIHN0cm9rZT0iIzEwMWMzOCIgc3Ryb2tlLXdpZHRoPSIyMyIgcGFpbnQtb3JkZXI9InN0cm9rZSI+TEVHT01BTklBPC90ZXh0Pjx0ZXh0IHg9IjEyIiB5PSIxMDgiIGZvbnQtZmFtaWx5PSJBcmlhbCBCbGFjaywgSW1wYWN0LCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjEyMyIgZm9udC13ZWlnaHQ9Ijk1MCIgbGV0dGVyLXNwYWNpbmc9Ii03IiBmaWxsPSJ1cmwoI3QpIiBzdHJva2U9IiMxNzI1M2UiIHN0cm9rZS13aWR0aD0iMTMiIHBhaW50LW9yZGVyPSJzdHJva2UiPkxFR09NQU5JQTwvdGV4dD48cGF0aCBkPSJNMzIgMTQwSDcyMUw2NzQgMTgwSDZaIiBmaWxsPSIjNTNkZmQzIiBzdHJva2U9IiMxNDJiNDgiIHN0cm9rZS13aWR0aD0iNiIvPjx0ZXh0IHg9IjM0MiIgeT0iMTY2IiBmb250LXNpemU9IjIyIiBmb250LWZhbWlseT0iQXJpYWwsc2Fucy1zZXJpZiIgZm9udC13ZWlnaHQ9IjkwMCIgbGV0dGVyLXNwYWNpbmc9IjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiMxNzMwNGUiPlRJTlkgQ0FSUyDCtyBNQVNTSVZFIFNUVU5UUzwvdGV4dD48L2c+PC9zdmc+Cg==" alt="Legomania"></h1><p>Build a brick racer. Chase your ghost through breakfast bowls, bath toys and gravity-defying loops.</p><div class="lm-actions">'+Me("quick",H?"Race again":"Start racing","play","primary lm-start",Pi("quick-race"))+Me("world","World tour","map","secondary",Pi("world-tour"))+'</div><div class="lm-miniactions">'+["garage|Garage|garage","daily|Daily Chaos|daily","party|Party|party","editor|Track editor|edit"].map(Y=>{const[X,ot,ct]=Y.split("|");return'<button class="lm-textbutton" data-action="'+X+'">'+Ui(ct)+ot+"</button>"}).join("")+'</div><div class="lm-rotatetip">Landscape gives you a wider view of the track.</div></div></div><div class="lm-hometag"><span>On the worktop</span>Breakfast Sprint</div><footer class="lm-foot"><div><strong>'+H+'/12</strong> track medals &nbsp;·&nbsp; 4 worlds</div><div class="lm-footright"><button class="lm-textbutton" data-action="help">'+Ui("info")+"Controls</button></div></footer></section>"),e&&f("Session only: progress cannot be saved on this device.")}function Pr(){const H=Xn(v,de),Y=de.find(X=>H.includes(X.world)&&(!Ln(v,X)||Ln(v,X).medal==="none"))||L;yn(C(Y),"campaign")}function ei(){T.stop(),et("title");const H=Xn(v,de);H.includes(Q)||(Q="kitchen");const Y=de.filter(X=>X.world===Q);$t("world",'<section class="lm-ui">'+qi("home","Main menu")+'<div class="lm-wrap">'+Ps("Campaign","World tour","Earn a medal on two tracks to open the next world.")+'<nav class="lm-worldtabs" aria-label="Worlds">'+Pa.map(X=>'<button class="lm-worldbtn '+(X===Q?"selected":"")+'" data-action="world:'+X+'" '+(H.includes(X)?"":"disabled")+' aria-pressed="'+(X===Q)+'">'+s_(X)+"<span>"+va[X]+"<small>"+(H.includes(X)?Li(v,de,X)+" / 3 medals":"Locked")+"</small></span></button>").join("")+'</nav><div class="lm-trackgrid">'+Y.map(X=>{const ot=C(X),ct=Ln(v,X);return'<button data-testid="track-'+X.id+'" class="lm-trackcard" data-action="card:'+X.id+'">'+jh(ot)+'<span class="lm-corner">'+ce(X.id)+'</span><div class="lm-trackinfo"><h3>'+ce(X.name)+"</h3><small>"+Math.round(ot.length)+" m · "+ot.checkpoints.length+' checkpoints</small><div style="margin-top:9px">'+Xh(ct?.medal??"none")+"</div></div></button>"}).join("")+'</div><div class="lm-tracksfoot">'+Ui("medal")+Li(v,de)+" / 12 campaign medals</div></div></section>")}function $s(H,Y="map"){L=H.meta,Q=H.meta.world,R=Y;const X=Ln(v,H.meta),ot=Rc(H);$t(Y==="daily"?"daily":"card",'<section class="lm-ui">'+qi(Y==="daily"?"home":"world",Y==="daily"?"Main menu":"World tour")+'<div class="lm-wrap">'+Ps(Y==="daily"?"Daily Chaos · "+new Date().toISOString().slice(0,10):va[Q]+" · "+H.meta.id,H.meta.name,Y==="daily"?"A new course every UTC day, test-driven before it reaches your grid.":"Time attack")+'<div class="lm-trackdetails"><div class="lm-card lm-cover">'+jh(H)+'<div class="lm-inside"><p>'+ce(H.meta.description)+'</p><span class="lm-chip">'+Math.round(H.length)+' m</span> <span class="lm-chip">'+H.checkpoints.length+' checkpoints</span></div></div><div class="lm-panel"><h2>Times to beat</h2><div class="lm-medallist">'+["bronze","silver","gold","author"].map(ct=>'<div class="lm-medalrow">'+Xh(ct)+"<b>"+Pn(ot[ct])+"</b></div>").join("")+"</div><p>Personal best: <strong>"+(X?Pn(X.time):"No run yet")+"</strong></p>"+Lr(!!X)+'<div class="lm-btnrow">'+Me("race-picked","Race track","race","primary",Pi("race-track"))+"</div></div></div></div></section>")}function Lr(H){return'<label class="lm-check"><input type="checkbox" data-setting="ghost-target" '+(v.ghosts.target?"checked":"")+'> Next medal pace ghost</label><label class="lm-check"><input type="checkbox" data-setting="ghost-best" '+(v.ghosts.best?"checked ":"")+(H?"":"disabled")+"> Personal-best ghost"+(H?"":" (finish a run first)")+"</label>"}function ds(){const H=new Date().toISOString().slice(0,10);try{let Y=I.get(H);if(!Y){const X=mu(H);Y=C(X);const ot=Xo(Y);if(!ot.samples.length||!Number.isFinite(ot.time)||ot.time<=0)throw Error("Course could not be certified.");I.clear(),I.set(H,Y)}$s(Y,"daily")}catch{f("Today’s course did not pass its test drive and is unavailable.")}}function ni(){r.classList.toggle("reduce",p.reducedMotion),T.setVolumes(p.music,p.effects)}function ii(){T.stop(),Lt(_),ut(),et("garage");let H=Li(v,de);const Y=at==="body"?d_:at==="paint"?ma.map(X=>X[0]):at==="trail"?Bo:u_;$t("garage",'<section class="lm-ui lm-garage">'+qi("home","Main menu")+"<div>"+Ps("Motor pool","Garage","Medals unlock bodies, paints, trails and horns.")+'<div class="lm-panel"><div class="lm-tabs">'+["body","paint","trail","horn"].map(X=>'<button class="'+(at===X?"selected":"")+'" data-action="garage-tab:'+X+'">'+{body:"Body",paint:"Paint",trail:"Trail",horn:"Horn"}[X]+"</button>").join("")+"</div><h3>"+ce(Y[v.appearance[at]]??Y[0])+'</h3><div class="lm-opts">'+Y.map((X,ot)=>'<button class="'+(ot===v.appearance[at]?"selected":"")+'" data-action="equip:'+ot+'" '+(ga[at][ot]>H?"disabled":"")+">"+(at==="paint"?'<i class="lm-paint" style="--p:'+ma[ot][1]+'"></i>':"")+ce(X)+(ga[at][ot]>H?" · "+ga[at][ot]+" medals":"")+"</button>").join("")+'</div><p style="margin-top:18px">'+H+' / 12 track medals</p><div class="lm-btnrow">'+Me("builder","Build car & driver","wrench","primary",Pi("brick-builder"))+Me("horn","Sound horn","sound")+"</div></div></div></section>")}function Dr(){T.stop(),Zt?.(),c.replaceChildren(),fe("builder");const H=()=>{Zt?.(),Zt=void 0,c.replaceChildren(),ii()};Zt=e_(c,{onBack:H,onSave:H})}function Nr(){T.stop(),Yt||(c.replaceChildren(),Yt=j1(c,{onBack:()=>Ye(),onTest:(H,Y,X)=>{P=Y,yt=X,yn(H,"editor")}})),fe("editor")}function yi(H){const Y=yt;yt=null,T.stop(),fe("editor"),Y?.(H),Yt||Ye()}function Qs(){$t("help",'<section class="lm-ui">'+qi("home","Main menu")+'<div class="lm-wrap">'+Ps("Driving school","Controls")+'<div class="lm-layout"><div class="lm-panel"><h2>On the track</h2><p>Accelerate into the green lane. Brake before tight corners, or hold brake while steering to charge a drift. Release for a burst of speed.</p><p>In the air, pitch or roll for style. Tap brake to level the car. Keep at least 97 km/h on magnetic loops and walls.</p><p>Missed a jump? Respawn at the last checkpoint, or restart instantly for a new time.</p></div><div class="lm-panel"><h2>Your controls</h2><p><b>Keyboard:</b> arrows or WASD drive. I/K pitch, Q/E roll. R restarts, Enter respawns, C switches camera, Esc pauses.</p><p><b>Gamepad:</b> left stick steers; triggers accelerate and brake. Y restarts, B respawns, stick click changes camera, Start pauses.</p><p><b>Touch:</b> steer with the arrows or optional tilt. Hold Brake to slide. Auto-throttle is on by default.</p>'+Me("settings","Change controls","settings")+"</div></div></div></section>")}function us(H){H!=="settings"&&(z=H==="race"||H==="countdown"?"pause":H,M="driving",bi())}function bi(){const H=(ct,_e)=>'<label class="lm-field"><span>'+_e+'</span><input type="checkbox" data-setting="'+ct+'" '+(p[ct]?"checked":"")+"></label>",Y=(ct,_e,ke,pe)=>'<label class="lm-field"><span>'+_e+'</span><input type="range" min="'+ke+'" max="'+pe+'" step=".01" value="'+p[ct]+'" data-setting="'+ct+'"><output data-output="'+ct+'">'+Math.round(p[ct]*100)+"%</output></label>",X=(ct,_e,ke)=>'<label class="lm-field"><span>'+_e+'</span><select data-setting="'+ct+'">'+ke.map(pe=>"<option "+(p[ct]===pe?"selected":"")+' value="'+pe+'">'+ce(pe[0].toUpperCase()+pe.slice(1))+"</option>").join("")+"</select></label>";let ot=M==="keys"?'<div class="lm-panel"><h2>Keyboard mapping</h2><p>Select an action, then press a key. Esc cancels.</p><div class="lm-keygrid">'+Object.entries(g_).map(([ct,_e])=>'<button data-action="remap:'+ct+'" class="'+(W===ct?"listening":"")+'"><span>'+ce(_e)+'</span><span class="lm-key">'+ce(W===ct?"Press key":xa(p.keys[ct]))+"</span></button>").join("")+'</div><div class="lm-btnrow">'+Me("reset-keys","Restore defaults","retry")+"</div></div>":'<div class="lm-layout"><div class="lm-panel"><h2>Driving & display</h2>'+X("camera","Driving camera",["chase","hood","far"])+X("quality","Graphics quality",["auto","high","low"])+H("autoThrottle","Touch auto-throttle")+H("tilt","Tilt steering (touch)")+Y("sensitivity","Steering sensitivity",.25,3)+Me("recalibrate","Recenter tilt","retry")+'</div><div class="lm-panel"><h2>Sound & comfort</h2>'+Y("music","Music volume",0,1)+Y("effects","Sound effects",0,1)+H("reducedMotion","Reduced motion")+H("colorblind","High-contrast ghost outlines")+"<p>Reduced motion disables camera shake, flashing and boost zoom.</p></div></div>";$t("settings",'<section class="lm-ui">'+qi("settings-back","Back").replace(/<button data-action="settings".*?<\/button>/,"")+'<div class="lm-wrap">'+Ps("Workshop","Settings")+'<div class="lm-tabs" style="margin-bottom:12px"><button data-action="settings-tab:driving" class="'+(M==="driving"?"selected":"")+'">Driving, sound & display</button><button data-action="settings-tab:keys" class="'+(M==="keys"?"selected":"")+'">Remap keys</button></div>'+ot+"</div></section>")}function Oi(){T.stop();const H=de.filter(Y=>Xn(v,de).includes(Y.world));H.some(Y=>Y.id===Tt)||(Tt=H[0].id),$t("party-setup",'<section class="lm-ui">'+qi("home","Main menu")+'<div class="lm-wrap">'+Ps("Pass & play","Pit party","One device. Up to four drivers. Fastest clean finish takes the trophy.")+'<div class="lm-layout"><div class="lm-panel"><h2>Drivers</h2><div class="lm-tabs">'+[2,3,4].map(Y=>'<button class="'+(nt===Y?"selected":"")+'" data-action="party-size:'+Y+'">'+Y+" players</button>").join("")+"</div>"+ft.slice(0,nt).map((Y,X)=>'<label class="lm-formrow"><b>'+(X+1)+'</b><input aria-label="Player '+(X+1)+' name" maxlength="20" type="text" data-party-name="'+X+'" value="'+ce(Y)+'"></label>').join("")+'</div><div class="lm-panel"><h2>Rules</h2><p>Each driver gets 90 seconds of driving time and can retry as often as they like. Menus, handoffs and countdowns do not use up the clock.</p><label class="lm-field">Course <select data-setting="party-track">'+H.map(Y=>'<option value="'+Y.id+'" '+(Y.id===Tt?"selected":"")+">"+ce(Y.name)+"</option>").join("")+"</select></label>"+Me("party-start","Set starting order","party","primary")+"</div></div></div></section>")}function Ur(){if(!U)return Oi();if(T.stop(),U.index>=U.names.length){kr();return}const H=U.names[U.index];$t("party-pass",'<div class="lm-center"><section class="lm-dialog"><span class="lm-kicker">Pit party · Driver '+(U.index+1)+" of "+U.names.length+"</span><h1>Pass to "+ce(H)+"</h1><p>"+ce(U.track.name)+' · 90 seconds of driving. Your best finish counts.</p><div class="lm-btnrow">'+Me("party-go","Ready to race","race","primary")+Me("party-abort","End party","home")+"</div></section></div>")}function kr(){if(!U)return;T.stop();const H=h_(U.names,U.best),Y=H.filter(X=>X.rank===1);$t("party-board",'<div class="lm-center"><section class="lm-dialog"><span class="lm-kicker">Pit party · final standings</span><h1>'+ce(Y.length===1?Y[0].name+" wins!":Y.length>1?"It’s a tie!":"Party complete")+'</h1><ol class="lm-scoreboard">'+H.map(X=>"<li><strong>"+(X.rank===null?"":X.rank+". ")+ce(X.name)+'</strong><b class="lm-score">'+(X.time!==null?Pn(X.time):"No finish")+"</b></li>").join("")+'</ol><div class="lm-btnrow">'+Me("party","Play again","party","primary")+Me("home","Main menu","home")+"</div></section></div>")}function fs(){U&&(U.index++,U.remaining=90,Ur())}function yn(H,Y,X=!1){const ot=performance.now();if(Xt(),F=Y,_=H,L=H.meta,Y!=="editor"&&(P=0),Lt(H),y=P>0&&Y==="editor"?bf(H,P):ts(H),G=Yi(y),K=new Jh(y),rt=!1,Ot=[],lt=!it,D=null,Vt="",Mt=!1,At="",zt=0,O=0,xt=0,Rt=0,F==="campaign"||F==="daily"){const ct=Ln(v,H.meta);B=ct?.ghost??null,w=qh(ct?.medal??"none"),S=Xo(H),N=Rc(H)}else{B=null,S=null,N=null;const ct=H.meta.authorTime;Y==="editor"&&P===0&&typeof ct=="number"&&Number.isFinite(ct)&&ct>0&&(N={author:ct,gold:ct*1.06,silver:ct*1.15,bronze:ct*1.3})}p.tilt&&navigator.maxTouchPoints&&St.requestTilt(),St.calibrate(),T.setTrack(H.meta.world),T.setVolumes(p.music,p.effects),Ct=-1,gt=X||p.reducedMotion?0:3,!t&&navigator.maxTouchPoints&&navigator.userActivation?.isActive&&!document.fullscreenElement&&r.requestFullscreen?.().catch(()=>{}),Fr(gt>0?"countdown":"race"),et(gt>0?"countdown":"race",gt),gt>0?E():O=.6,r.dataset.restartMs=(performance.now()-ot).toFixed(2)}function Bi(){if(F==="party"&&(!U||U.remaining<=0))return fs();yn(_,F,!0)}function Fr(H){const Y=['<div class="lm-hud"><div class="lm-racebar"><div class="lm-hudtools">'];for(const[X,ot,ct]of[["restart","Restart run","retry"],["respawn","Respawn at checkpoint","checkpoint"],["camera","Switch camera","camera"],["pause","Pause race","pause"]])Y.push('<button type="button" title="'+ot+'" aria-label="'+ot+'" data-action="'+X+'" data-testid="hud-'+X+'">'+Ui(ct)+"</button>");Y.push('</div><div class="lm-timing"><div class="lm-clock" data-hud="timer" data-testid="race-timer">0:00.000</div><span class="lm-cp" data-hud="cp"></span><span class="lm-delta" data-hud="delta"></span></div></div><div class="lm-trackname">'+ce(_.meta.name)+'</div><div class="lm-roadbook" data-hud="pace"></div><div class="lm-speedhud"><span class="lm-speed"><b data-hud="speed">0</b><small>KM/H</small></span><span class="lm-charge" aria-label="Drift charge" data-hud="charge"></span></div><div class="lm-notice" aria-live="polite" data-hud="notice"></div><div class="lm-count" data-hud="count" aria-live="polite"></div><div class="lm-flag" data-hud="flag" hidden></div><div class="lm-prog" data-hud="prog"></div></div>'),$t(H,Y.join("")),o.querySelectorAll("[data-hud]").forEach(X=>$[X.dataset.hud]=X),j()}function E(){if(!$.count)return;const H=Math.ceil(gt);H!==Ct&&(Ct=H,H>0?($.count.innerHTML="<strong>"+H+"</strong><small>"+ce(F==="editor"?"Test drive":F==="party"?U?.names[U.index]??"Party":"Time attack")+"</small>",T.cue("countdown")):$.count.innerHTML="<strong>GO!</strong>")}function j(){if(!$.timer)return;$.timer.textContent=Pn(y.time),$.speed.textContent=String(Math.round(Math.max(0,y.speed)*3.6)),$.cp.textContent="Checkpoint "+y.checkpoint+" / "+_.checkpoints.length,$.delta.textContent=Vt,$.delta.classList.toggle("late",Mt),$.charge.style.setProperty("--dq",String(Math.min(360,y.drift*180))+"deg"),$.charge.style.setProperty("--dc",y.drift>=2?"#c5adff":y.drift>=1.2?"#ffac59":"#83ddff"),$.prog.style.transform="scaleX("+Math.min(1,Math.max(0,y.s/_.length))+")",$.notice.textContent=zt>y.time?At:"",A==="race"&&y.time>=O&&$.count.replaceChildren();const H=F==="party"&&U?U.names[U.index]+" · "+Math.ceil(U.remaining)+" s remaining":it?"Tuning practice · times not saved":F==="editor"?"Editor test drive":"";if($.flag.hidden=!H,$.flag.textContent=H,$.pace){let Y="";const X=navigator.maxTouchPoints>0&&window.matchMedia("(pointer:coarse)").matches;if(y.time<5&&y.s<50)Y=X?p.tilt?"Tilt to steer · hold Brake to drift":p.autoThrottle?"Auto gas · use the steering arrows":"Hold Gas · use the steering arrows":xa(p.keys.gas)+" to accelerate · "+xa(p.keys.left)+" / "+xa(p.keys.right)+" to steer";else{const ot={L:"Left bend · brake",R:"Right bend · brake",BL:"Bank left",BR:"Bank right",J1:"Jump ahead",J2:"Double jump",J3:"Triple jump",LOOP:"Loop · keep speed",CORK:"Corkscrew",WALL:"Wall ride",CAN:"Cannon ahead",LOG:"Moving logs",CHOMP:"Dino crossing",DUCK:"Duck crossing",HAMMER:"Moving hammer",BRK:"Break through"};for(let ct=y.block;ct<Math.min(_.blocks.length,y.block+5);ct++){const _e=_.blocks[ct],ke=_e.start-y.s;if(ke>67)break;if(ke>=-3&&ot[_e.code]){Y=ot[_e.code]+" · "+Math.max(0,Math.round(ke/5)*5)+" m";break}}}$.pace.hidden=!Y,$.pace.textContent=Y}}function tt(H){if(H.type==="checkpoint"){const Y=_.checkpoints[Math.max(0,y.checkpoint-1)]??y.s;let X=B&&v.ghosts.best?Kh(B,y.checkpoint,Y):null,ot="PB";if(X===null&&S&&v.ghosts.target&&N&&(X=Kh(S,y.checkpoint,Y),X!==null&&(X*=N[w]/S.time),ot=w),X!==null){const ct=H.time-X;Vt=c_(ct)+" vs "+ot,Mt=ct>0}At="Checkpoint "+y.checkpoint,zt=y.time+.9}["perfect","boost","cannon","spring","crash","trick","brick","respawn","drift"].includes(H.type)&&(At={perfect:"Perfect landing!",boost:"Boost!",cannon:"Cannonball!",spring:"Spring launch!",crash:"Bricks everywhere!",trick:"Air trick!",brick:"Smashed!",respawn:"Back on track",drift:"Drift charge!"}[H.type],zt=y.time+(H.type==="crash"?1.1:.82))}function J(H){if(A!=="race")return;const Y=H??St.read(p);if(A!=="race")return;const X=rt?{...Y,respawn:!0}:Y;rt=!1,G=Yi(y),y=Vo(_,y,X),K.step(y,X);for(const ot of y.events)Ot.push(ot),tt(ot);if(U&&F==="party"&&(U.remaining=Math.max(0,U.remaining-1/120)),y.finished){Z();return}U&&F==="party"&&U.remaining<=0&&fs()}function Z(){if(D||!y.finished)return;const H=N?l_(y.time,N):"none",Y=Xn(v,de);let X=!1,ot="";if((F==="campaign"||F==="daily")&&lt&&!it)X=f_(v,_.meta,K.finish(y),H),X&&m(),ot=X?"New personal best":"Personal best: "+Pn(Ln(v,_.meta)?.time??y.time);else if(F==="party"&&U){const ct=U.best[U.index];(ct===null||y.time<ct)&&(U.best[U.index]=y.time),ot="Turn best: "+Pn(U.best[U.index])}else F==="editor"?ot=!lt||it?"Unranked tuning test. Restore default physics and start a new full run to certify.":P===0?"Finished from the start. Return to the editor to certify.":"Section test complete. Only full runs certify a track.":ot="Practice run. Times are not saved with custom tuning.";D={time:y.time,medal:H,pb:X,note:ot,worlds:Xn(v,de).filter(ct=>!Y.includes(ct))},Rt=0,et("finish",0),T.playEvents(H==="none"?Ot:Ot.filter(ct=>ct.type!=="finish")),T.stop(),H!=="none"&&T.cue("medal"),wt()}function wt(){if(!D)return;let H="";if(N&&D.medal!=="author"){const ot=qh(D.medal);H="<p>"+Math.max(0,D.time-N[ot]).toFixed(3)+" s to "+ot+" · "+Pn(N[ot])+"</p>"}const Y=D.worlds.length?'<div class="lm-unlock">World unlocked: '+D.worlds.map(ot=>va[ot]).join(", ")+"</div>":"",X=F==="editor"?Me("editor-done","Return to editor","edit","primary",Pi("editor-return"))+Me("restart","Retry","retry"):F==="party"?Me("restart","Retry","retry","primary",Pi("retry"))+Me("party-next","Pass to next driver","party"):Me("restart","Retry","retry","primary",Pi("retry"))+(F==="daily"?Me("daily","Daily course","daily")+Me("home","Main menu","home"):Me("next-track","Next track","race")+Me("world","World tour","map"));$t("results",'<div class="lm-center"><section class="lm-dialog"><span class="lm-kicker">'+ce(_.meta.name)+" · Finish</span><h1>"+ce(F==="party"?(U?.names[U.index]??"Driver")+" finished":F==="editor"?"Test complete":D.pb?"Personal best!":"Finish line!")+"</h1>"+(N?'<span class="lm-medal '+D.medal+'">'+ce(D.medal==="none"?"Finisher":D.medal+" medal")+"</span>":"")+'<div class="lm-results-time" data-testid="finish-time">'+Pn(D.time)+"</div><p>"+ce(D.note)+"</p>"+H+Y+'<div class="lm-btnrow">'+X+"</div></section></div>","button.primary")}function It(){const H=["chase","hood","far"];p.camera=H[(H.indexOf(p.camera)+1)%3],m(),A==="race"||A==="countdown"?(At=p.camera[0].toUpperCase()+p.camera.slice(1)+" camera",zt=y.time+1):f(p.camera+" camera")}function bt(){if(A==="pause"){Ft();return}A!=="race"&&A!=="countdown"||(le=A,T.stop(),Ut())}function Ut(){$t("pause",'<div class="lm-center"><section class="lm-dialog"><span class="lm-kicker">'+ce(_.meta.name)+"</span><h1>Parked for a moment.</h1><p>Clock stopped at "+Pn(y.time)+'.</p><div class="lm-btnrow">'+Me("resume","Resume","play","primary",Pi("resume"))+Me("restart","Restart run","retry")+Me("settings","Settings","settings")+(F==="editor"?Me("editor-quit","Return to editor","edit"):F==="party"?Me("party-next","End this turn","party"):Me("leave","Leave race","home"))+"</div></section></div>",'[data-action="resume"]')}function Ft(){xt=0,T.setTrack(_.meta.world),Fr(le==="countdown"?"countdown":"race"),Ct=-1,A==="countdown"&&E(),et(A==="countdown"?"countdown":"race",gt)}function jt(){T.stop(),F==="editor"?yi(null):F==="party"?fs():F==="daily"?ds():ei()}function Qt(){if(F==="daily")return ds();const H=de.filter(X=>Xn(v,de).includes(X.world)),Y=H.findIndex(X=>X.id===_.meta.id);if(Y<0||Y===H.length-1)return ei();yn(C(H[Y+1]),"campaign")}function Bt(H){if(H==="pause")return Ut();if(H==="world")return ei();if(H==="card"||H==="daily")return $s(C(L),H==="daily"?"daily":R);if(H==="garage")return ii();if(H==="party-setup")return Oi();if(H==="help")return Qs();if(H==="results")return wt();Ye()}function xe(H){const[Y,X]=H.split(":");if(Y){Y!=="horn"&&T.cue("click");try{switch(Y){case"home":Ye();break;case"quick":Pr();break;case"world":X&&Xn(v,de).includes(X)&&(Q=X),ei();break;case"card":{const ot=de.find(ct=>ct.id===X);ot&&Xn(v,de).includes(ot.world)&&$s(C(ot));break}case"race-picked":yn(C(L),R==="daily"?"daily":"campaign");break;case"settings":us(A);break;case"settings-back":Bt(z);break;case"settings-tab":M=X,bi();break;case"remap":W=X,bi();break;case"reset-keys":p.keys={...Mr.keys},W="",m(),bi();break;case"recalibrate":St.requestTilt().then(ot=>{St.calibrate(),f(ot?"Hold your phone at the neutral riding angle. Tilt recentered.":"No tilt readings available. Use the on-screen steering buttons.")});break;case"fullscreen":document.fullscreenElement?document.exitFullscreen?.():r.requestFullscreen?r.requestFullscreen().catch(()=>f("Fullscreen is unavailable in this view.")):f("Fullscreen is unavailable in this view.");break;case"garage":ii();break;case"garage-tab":(X==="body"||X==="paint"||X==="trail"||X==="horn")&&(at=X),ii();break;case"equip":{const ot=Number(X);Number.isSafeInteger(ot)&&ot>=0&&ga[at][ot]<=Li(v,de)&&(v.appearance[at]=ot,m(),ut(),at==="horn"&&T.horn(ot),ii());break}case"horn":T.horn(v.appearance.horn);break;case"builder":Dr();break;case"editor":Nr();break;case"daily":ds();break;case"party":Oi();break;case"party-size":nt=Math.min(4,Math.max(2,Number(X)||2)),Oi();break;case"party-start":U={names:ft.slice(0,nt).map((ot,ct)=>ot.trim()||"Player "+(ct+1)),track:de.find(ot=>ot.id===Tt)??de[0],index:0,remaining:90,best:Array(nt).fill(null)},Ur();break;case"party-go":U&&yn(C(U.track),"party");break;case"party-next":fs();break;case"party-abort":kr();break;case"restart":Bi();break;case"respawn":A==="race"&&(rt=!0);break;case"camera":It();break;case"pause":bt();break;case"resume":Ft();break;case"editor-done":yi(D&&lt&&!it?D.time:null);break;case"editor-quit":yi(null);break;case"leave":jt();break;case"next-track":Qt();break;case"help":Qs();break}}catch(ot){f(ot instanceof Error?ot.message:"This action could not be completed.")}}}const Pe=H=>{const Y=H.target.closest("[data-action]");!Y||Y.disabled||!o.contains(Y)||xe(Y.dataset.action)};o.addEventListener("click",Pe);const Re=H=>{const Y=H.target;if(!Y)return;if(Y.dataset.partyName!==void 0){const ct=Number(Y.dataset.partyName);ft[ct]=Y.value.slice(0,20);return}const X=Y.dataset.setting;if(!X)return;const ot=Y.checked;if(X==="party-track"){Tt=Y.value;return}if(X==="ghost-target")v.ghosts.target=ot;else if(X==="ghost-best")v.ghosts.best=ot;else if(X==="tilt")p.tilt=ot,ot&&St.requestTilt().then(ct=>{ct||f("No tilt data yet. The steering buttons remain available."),St.calibrate()});else if(X==="quality")["high","auto","low"].includes(Y.value)&&(p.quality=Y.value,re=null,Lt(_));else if(X==="camera")["chase","hood","far"].includes(Y.value)&&(p.camera=Y.value);else if(X==="music"||X==="effects"||X==="sensitivity"){p[X]=Number(Y.value);const ct=o.querySelector('[data-output="'+X+'"]');ct&&(ct.textContent=Math.round(p[X]*100)+"%")}else(X==="reducedMotion"||X==="colorblind"||X==="autoThrottle")&&(p[X]=ot);ni(),m()};o.addEventListener("input",Re);function ve(){if(h.hidden=!h.hidden,h.hidden)return;const H=ht;h.innerHTML="<b>Physics bench · F3</b><p>Editing switches the run to unranked practice.</p><div>"+Object.keys(H).filter(Y=>Number.isFinite(H[Y])).map(Y=>"<label>"+ce(Y)+' <input type="number" step="any" data-tune="'+ce(Y)+'" value="'+H[Y]+'"></label>').join("")+'</div><div class="lm-btnrow">'+Me("reset-tune","Restore tuning")+Me("close-debug","Close")+"</div>"}h.addEventListener("change",H=>{const Y=H.target,X=Y.dataset.tune;if(!X||!Object.prototype.hasOwnProperty.call(ht,X))return;const ot=Number(Y.value);if(!Number.isFinite(ot)||ot<=0||ot>1e6){Y.value=String(ht[X]);return}ht[X]=ot,it=!0,lt=!1,f("Physics tuning enabled. This run is unranked.")}),h.addEventListener("click",H=>{const Y=H.target.closest("[data-action]")?.dataset.action;Y==="close-debug"&&(h.hidden=!0),Y==="reset-tune"&&(Mf(),it=!1,lt=!1,h.hidden=!0,f("Original tuning restored. Restart for a ranked run."))});function He(){if(A==="race"||A==="countdown"||A==="pause"){bt();return}if(A==="settings"){Bt(z);return}if(A==="results"){jt();return}if(A==="card"){ei();return}A==="editor"||A==="builder"||Ye()}const kt=H=>{if(W&&A==="settings"){if(H.repeat)return;if(H.preventDefault(),H.stopImmediatePropagation(),H.code!=="Escape"&&!["ShiftLeft","ShiftRight","ControlLeft","ControlRight","MetaLeft","MetaRight","AltLeft","AltRight"].includes(H.code)){const ct=p.keys[W],_e=Object.keys(p.keys).find(ke=>ke!==W&&p.keys[ke]===H.code);_e&&(p.keys[_e]=ct),p.keys[W]=H.code,m()}W="",bi();return}const Y=H.target;if(["INPUT","SELECT","TEXTAREA"].includes(Y?.tagName)&&H.code!=="Escape")return;if(H.code==="F3"&&!H.repeat&&A!=="editor"&&A!=="builder"){H.preventDefault(),ve();return}if(A==="editor"||A==="builder")return;if(A==="results"&&[p.keys.restart,"Backspace"].includes(H.code)){H.preventDefault(),Bi();return}if(A==="pause"&&H.code===p.keys.pause||!["race","countdown","title"].includes(A)&&H.code==="Escape"){H.preventDefault(),He();return}if(A==="race"||A==="countdown")return;const X=H.code==="ArrowRight"?1:H.code==="ArrowLeft"?-1:0,ot=H.code==="ArrowDown"?1:H.code==="ArrowUp"?-1:0;(X||ot)&&(H.preventDefault(),$e(X,ot))};window.addEventListener("keydown",kt,!0);function $e(H,Y){const X=Array.from(o.querySelectorAll('button:not(:disabled),select,input:not(:disabled),[tabindex="0"]')).filter(Le=>!Le.closest("[hidden]")&&Le.getBoundingClientRect().width>0);if(!X.length)return;const ot=document.activeElement;if(!X.includes(ot)){(o.querySelector("button.primary")??X[0]).focus();return}if(ot instanceof HTMLInputElement&&ot.type==="range"&&H){ot.value=String(Number(ot.value)+H*.05),ot.dispatchEvent(new Event("input",{bubbles:!0}));return}const ct=ot.getBoundingClientRect(),_e=ct.left+ct.width/2,ke=ct.top+ct.height/2;let pe=null,Te=1/0;for(const Le of X){if(Le===ot)continue;const Si=Le.getBoundingClientRect(),Mc=Si.left+Si.width/2-_e,yc=Si.top+Si.height/2-ke,Xa=Mc*H+yc*Y;if(Xa<=1)continue;const ja=Math.abs(Mc*Y-yc*H),bc=Xa+ja*3+ja*ja/Math.max(1,Xa);bc<Te&&(Te=bc,pe=Le)}(pe??X[(X.indexOf(ot)+(H+Y>0?1:-1)+X.length)%X.length]).focus({preventScroll:!1})}function he(H){if(["race","countdown","editor","builder"].includes(A))return;let Y;try{Y=Array.from(navigator.getGamepads?.()??[]).find(ct=>ct?.connected)}catch{return}if(!Y){V.clear(),vt=!0;return}const X=ct=>Y.buttons[ct]?.pressed??!1,ot=new Set;for(let ct=0;ct<Y.buttons.length;ct++)X(ct)&&ot.add(ct);if((Y.axes[0]??0)<-.6&&ot.add(14),(Y.axes[0]??0)>.6&&ot.add(15),(Y.axes[1]??0)<-.6&&ot.add(12),(Y.axes[1]??0)>.6&&ot.add(13),vt){vt=!1,V=ot,Kt=H+350;return}for(const ct of ot){const _e=!V.has(ct);if(!(!_e&&(!(ct>=12&&ct<=15)||H<Kt))){if(ct===0&&_e){const ke=document.activeElement;o.contains(ke)?ke.click():(o.querySelector(".primary,button")??void 0)?.focus()}(ct===1||ct===9)&&_e&&He(),ct>=12&&ct<=15&&($e(ct===14?-1:ct===15?1:0,ct===12?-1:ct===13?1:0),Kt=H+(_e?330:120))}}V=ot}const dn=()=>{document.hidden&&(A==="race"||A==="countdown")&&bt(),Pt=0,xt=0};document.addEventListener("visibilitychange",dn);function un(H,Y){if(A==="editor"||A==="builder"||document.hidden)return;const X=A==="race"||A==="countdown",ot=A==="results",ct=m_(G,y,Math.min(1,Math.max(0,Y)));ct.events=Ot.slice();const _e=X||ot||A==="pause";let ke=null,pe=null;if(_e&&v.ghosts.best&&B&&(ke=Zh(B,y.time)),_e&&v.ghosts.target&&S&&N){const Te=Zh(S,y.time,N[w]/S.time);ke?pe=Te:ke=Te}x.setSecondaryGhost?.(pe),ot&&(Rt+=H,et("finish",Rt)),x.render(ct,ke,p,H),X&&(St.setAirborne(y.airborne),T.update(ct,p,H)),Ot=[],X&&Gt-Nt>.04&&(Nt=Gt,j())}function Gn(H){gt=Math.max(0,gt-H),et("countdown",gt),E(),gt<=0&&(fe("race"),et("race"),O=.6)}function si(H){if(Ht)return;const Y=Pt?Math.min(.12,Math.max(0,(H-Pt)/1e3)):0;if(Pt=H,Gt+=Y,dt++,pt+=Y,pt>=1&&(Dt=dt/pt,dt=0,pt=0),!document.hidden&&!n){if(A==="countdown")St.read(p),Gn(Y);else if(A==="race"){xt+=Y;let X=0;for(;xt+1e-10>=1/120&&A==="race"&&X<16;)J(),xt-=1/120,X++;xt=Math.max(0,xt)}else if(A==="title"){xt+=Y;let X=0;for(;xt>=1/120&&X++<16;)G=Yi(y),y=Vo(_,y,Wo(_,y)),y.finished&&(y=ts(_),G=Yi(y)),xt-=1/120}else A==="garage"&&(xt=0);he(H),un(Y,xt*120)}_t=requestAnimationFrame(si)}Ye(),_t=requestAnimationFrame(si);const ye=()=>{Ht=!0,cancelAnimationFrame(_t),clearTimeout(d),Mn(),St.dispose(),T.dispose(),x.dispose(),g.dispose(),document.removeEventListener("visibilitychange",dn),window.removeEventListener("keydown",kt,!0),window.removeEventListener("keydown",mt,!0),i.removeEventListener("pointerdown",mt,!0),o.removeEventListener("click",Pe),o.removeEventListener("input",Re),t&&delete window.__legomania,i.replaceChildren()};if(t){let H=function(pe=!1){const Te=ct.value;if(Te){(pe||_.meta.id!==Te||!["countdown","race"].includes(A))&&X.track(Te);return}if(A==="pause")Ft();else if(A==="daily"||A==="card")yn(C(L),R==="daily"?"daily":"campaign");else if(A==="party-pass"&&U)yn(C(U.track),"party");else if(A==="results")Bi();else{if(A==="editor"||A==="builder")throw Error("Start a test drive, or choose a campaign course above.");A!=="race"&&A!=="countdown"&&X.track(_.meta.id&&de.some(Le=>Le.id===_.meta.id)?_.meta.id:de[0].id)}},Y=function(pe=""){const Te=x.diagnostics(),Le=Ln(v,_.meta);ke.hidden=!n,_e.textContent=(pe?pe+" · ":"")+[_.meta.id,"clock "+Pn(y.time),"checkpoint "+y.checkpoint+"/"+_.checkpoints.length,Math.round(y.s)+"/"+Math.round(_.length)+" m",(D?.medal??"no")+" medal","PB "+(Le?Pn(Le.time):"none"),Li(v,de)+"/12 campaign",Te.kind+" · "+Te.drawCalls+" draws · "+Te.triangles+" triangles"].join(" · ")};const X={state:()=>({screen:A,mode:F,course:_.meta.id,car:Yi(y),world:Q,unlocked:Xn(v,de),medals:Li(v,de),best:Ln(v,_.meta)?.time??null,party:U?{index:U.index,remaining:U.remaining,best:[...U.best]}:null,persistent:g.persistent,settings:{...p},fps:Dt,renderer:x.diagnostics?.(),result:D}),step:(pe=1,Te,Le=1/0)=>{for(let Si=0;Si<Math.min(18e4,Math.max(0,Math.floor(pe)));Si++){if(A==="countdown")Gn(.008333333333333333);else if(A==="race"&&y.s<Le)J(Te??Wo(_,y));else break;Si%24===0&&A==="race"&&(Ot=[])}return xt=0,un(.016666666666666666,1),j(),{screen:A,t:y.time,s:y.s,finished:y.finished,course:_.meta.id}},track:pe=>{const Te=de.find(Le=>Le.id.toLowerCase()===pe.toLowerCase());if(!Te)throw Error("Unknown course.");return yn(C(Te),"campaign"),Te.id},runBot:pe=>{if(pe){const Te=de.find(Le=>Le.id.toLowerCase()===pe.toLowerCase());if(!Te)throw Error("Unknown course.");yn(C(Te),"campaign")}return X.step(18e4)},input:pe=>X.step(1,pe),flush:()=>g.write(),frame:()=>un(.016666666666666666,1),reset:()=>Ye(),inspect:()=>({screen:A,mode:F,course:_.meta.id,progress:y.s,length:_.length,tick:y.tick,time:y.time,finished:y.finished,records:Object.keys(v.records),result:D,renderer:x.diagnostics?.()})};window.__legomania=X;const ot=document.createElement("details");ot.className="lm-qabench",ot.open=!0,ot.innerHTML='<summary>QA bench <span>isolated</span></summary><div><label>QA course<select data-testid="qa-course"><option value="">Current activity</option>'+de.map(pe=>'<option value="'+ce(pe.id)+'">'+ce(pe.id+" · "+pe.name)+"</option>").join("")+'</select></label><button type="button" data-qa="mid">Advance to mid-route</button><button type="button" data-qa="finish">Drive bot to finish</button><button type="button" data-qa="release" hidden>Release to drive</button><output aria-live="polite" data-testid="qa-report">Ready. Normal player saves are untouched.</output></div>',r.append(ot);const ct=ot.querySelector("select"),_e=ot.querySelector("output"),ke=ot.querySelector('[data-qa="release"]');ot.addEventListener("click",pe=>{const Te=pe.target.closest("button[data-qa]");if(Te)try{if(Te.dataset.qa==="release"){n=!1,xt=0,Pt=0,Y("Live controls");return}const Le=Te.dataset.qa==="mid";n=!1,H(!!ct.value),Le&&y.s>=_.length*.5&&Bi(),Le?(X.step(18e4,void 0,_.length*.5),n=A==="race",n&&T.stop(),Y(n?"Mid-route frame held":"Stopped")):(X.runBot(),Y(y.finished?"Finished":"Stopped"))}catch(Le){_e.textContent=Le instanceof Error?Le.message:"Unable to drive this course."}})}return{dispose:ye}}const _r=document.getElementById("app");if(!_r)throw new Error("Game container is missing.");try{Promise.resolve(x_(_r)).catch($h)}catch(i){$h(i)}function $h(i){console.error(i),_r.replaceChildren();const t=document.createElement("h1");t.textContent="Legomania could not start";const e=document.createElement("p");e.textContent="Reload to try again. If it persists, enable WebGL or update your browser.";const n=document.createElement("button");n.textContent="Reload",n.onclick=()=>location.reload();const s=document.createElement("pre");s.textContent=i instanceof Error?i.message:String(i),_r.style.cssText="padding:2rem;font-family:system-ui;max-width:36rem;margin:8vh auto",_r.append(t,e,n,s)}
