import * as T from 'three';
import {V,I,hexc,palette,dot,unit,sub,cross,add,scale,clamp,type Part,type Tri,type Shape} from './geometry';
import type {Vec3,Settings,Track} from '../core/contracts';
import type {Stage,Chunk} from './stage';
import type {Backend,SceneFrame,Report} from './backend';
import {labelCanvas} from './backend';
import {bakeFestivalLight,GI_SUN,type Volume} from './indirect';
import {BoostJets,FestivalLighting} from './festival-fx';
import {baseplateTexture} from './plastic';
import {drawSticker,type StickerId} from '../core/customization';
const shapes:Shape[]=['brick','tile','stud','tube','ball','cone','ring','wedge'];
type StaticChunk={ch:Chunk;group:T.Group|null;detail:T.Object3D[];main:T.Mesh[];assets:T.BufferGeometry[];sphere:T.Sphere;last:number;count:number};
const tv=(p:Vec3)=> new T.Vector3(p.x,p.y,p.z);
function bevel(c=.092){const pos:number[]=[], cs=[-1,1],half=.5,edge=half-c;
 function face(a:Vec3,b:Vec3,c:Vec3,d?:Vec3){const normal=cross(sub(b,a),sub(c,a)),cent=add(add(a,b),c);if(dot(normal,cent)<0){pos.push(a.x,a.y,a.z,c.x,c.y,c.z,b.x,b.y,b.z);if(d)pos.push(a.x,a.y,a.z,d.x,d.y,d.z,c.x,c.y,c.z)}else{pos.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);if(d)pos.push(a.x,a.y,a.z,c.x,c.y,c.z,d.x,d.y,d.z)}}
 function v(a:number,s:number,b:number,t:number,d:number,u:number){const p=[0,0,0];p[a]=s;p[b]=t;p[d]=u;return V(p[0],p[1],p[2])}
 for(let a=0;a<3;a++){const b=(a+1)%3,d=(a+2)%3;for(const s of cs)face(v(a,s*half,b,-edge,d,-edge),v(a,s*half,b,edge,d,-edge),v(a,s*half,b,edge,d,edge),v(a,s*half,b,-edge,d,edge));for(const s of cs)for(const t of cs){face(v(a,-edge,b,s*half,d,t*edge),v(a,edge,b,s*half,d,t*edge),v(a,edge,b,s*edge,d,t*half),v(a,-edge,b,s*edge,d,t*half))}}
 for(const x of cs)for(const y of cs)for(const z of cs)face(V(x*half,y*edge,z*edge),V(x*edge,y*half,z*edge),V(x*edge,y*edge,z*half));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 // Same inexpensive molded-brick mesh, with analytic rounded normals across the bevel.
 // This preserves the planar centre of every face while making reflective edge rolls continuous.
 const normals:number[]=[];for(let i=0;i<pos.length;i+=3){const n=unit(V(pos[i]-clamp(pos[i],-edge,edge),pos[i+1]-clamp(pos[i+1],-edge,edge),pos[i+2]-clamp(pos[i+2],-edge,edge)));normals.push(n.x,n.y,n.z)}
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));return g
}
function wedge(){const v=[V(-.5,-.5,-.5),V(.5,-.5,-.5),V(-.5,-.5,.5),V(.5,-.5,.5),V(-.5,.5,.5),V(.5,.5,.5)],f=[0,3,2,0,1,3,0,4,5,0,5,1,0,2,4,1,5,3,2,3,5,2,5,4];const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(f.flatMap(i=>[v[i].x,v[i].y,v[i].z]),3));g.computeVertexNormals();return g}
function geo(shape:Shape){switch(shape){case'brick':return bevel();case'tile':return new T.BoxGeometry(1,1,1);case'ball':return new T.SphereGeometry(.5,12,7);case'tube':return new T.CylinderGeometry(.49,.49,1,14,1);case'cone':return new T.ConeGeometry(.5,1,12);case'stud':{const path=[new T.Vector2(0,-.47),new T.Vector2(.47,-.47),new T.Vector2(.49,-.30),new T.Vector2(.49,.28),new T.Vector2(.44,.5),new T.Vector2(0,.5)];return new T.LatheGeometry(path,10)}case'ring':{const g=new T.TorusGeometry(.399,.10,6,20);g.rotateX(Math.PI/2);g.scale(1,5,1);return g}case'wedge':return wedge()}}
const obj=new T.Object3D(),col=new T.Color();
function setItem(m:T.InstancedMesh,i:number,p:Part){obj.position.set(p.p.x,p.p.y,p.p.z);obj.scale.set(p.size.x,p.size.y,p.size.z);obj.quaternion.set(p.q.x,p.q.y,p.q.z,p.q.w);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);m.setColorAt(i,col.setHex(p.color))}
const skyVS=`varying vec3 vDir;void main(){vec4 w=modelMatrix*vec4(position,1.);vDir=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z=gl_Position.w;}`;
const skyFS=`uniform vec3 hi,lo;uniform float night;varying vec3 vDir;
 float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float skyNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x),f.y);}
 float clouds(vec2 p){return skyNoise(p)*.55+skyNoise(p*2.17+9.4)*.28+skyNoise(p*4.46-3.8)*.125+skyNoise(p*9.2)*.045;}
 void main(){
 vec3 d=normalize(vDir);float h=pow(clamp(d.y*2.85+.024,0.,1.),.56);
 vec3 c=mix(lo,hi,h);float s=max(0.,dot(d,normalize(vec3(-.69,.85,-.58))));
 c+=vec3(1.,.79,.45)*(.10*pow(s,24.)+.58*pow(s,720.)+.76*smoothstep(.9985,.9992,s))*(1.-night*.8);
 // The cumulus field is sampled by world direction instead of being glued to the camera.
 vec2 cloudUV=d.xz/(max(.07,d.y)+.19)*3.05+vec2(17.1,-9.2);
 float body=clouds(cloudUV),fade=smoothstep(.025,.12,d.y)*(1.-smoothstep(.55,.85,d.y));
 float cover=smoothstep(.545,.72,body)*fade*(1.-night);
 float rim=clouds(cloudUV+vec2(-.12,.07));
 vec3 cloudColor=mix(vec3(.54,.67,.83),vec3(.97,.975,.96),smoothstep(.49,.78,body+.13*(body-rim)+.15*d.y));
 c=mix(c,cloudColor,cover*.95);
 float stars=step(.9988,fract(sin(dot(floor(d.xz*810./max(.25,d.y)),vec2(12.9898,78.233)))*43758.5453))*smoothstep(.05,.4,d.y);c+=stars*night*.48;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`;
export class GPU implements Backend {
 kind='WebGL2';private gl:T.WebGLRenderer;private scene=new T.Scene();private skyscene=new T.Scene();private camera=new T.PerspectiveCamera(70,1,.07,680);private geometries=new Map<Shape,T.BufferGeometry>();private paint=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.205,metalness:.005,clearcoat:1,clearcoatRoughness:.075,envMapIntensity:1.05});private ghostMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.22,transparent:true,opacity:.36,depthWrite:false,emissive:0x0c3541,emissiveIntensity:.6});
 private roadM=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.41,metalness:.012,clearcoat:.36,clearcoatRoughness:.16,specularIntensity:.53,envMapIntensity:.31});
 private tyre=new T.LatheGeometry([new T.Vector2(.0,-.48),new T.Vector2(.33,-.5),new T.Vector2(.411,-.475),new T.Vector2(.477,-.37),new T.Vector2(.5,-.235),new T.Vector2(.5,.23),new T.Vector2(.474,.372),new T.Vector2(.418,.473),new T.Vector2(.32,.5),new T.Vector2(0,.48)],24);
 private rubber=new T.MeshStandardMaterial({roughness:.62,metalness:.01,envMapIntensity:.28});
 private metal=new T.MeshStandardMaterial({roughness:.24,metalness:.72,envMapIntensity:1.15});private luminous=new T.MeshStandardMaterial({color:0xfff8e8,emissive:0xffe5bc,emissiveIntensity:.66,roughness:.29});private treadTexture:T.CanvasTexture;
 private carPaint=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.18,metalness:.005,clearcoat:1,clearcoatRoughness:.07,envMapIntensity:1.12});private carKey={value:new T.Vector3(0,.55,-.83)};
 private lens=new T.MeshStandardMaterial({color:0xffffff,roughness:.15,metalness:.19,envMapIntensity:.88});
 private chunks:StaticChunk[]=[];private active=0;private resident=0;private frameId=0;private frustum=new T.Frustum();private pv=new T.Matrix4();
 private lamps:Vec3[]=[];private lampLights=[new T.PointLight(0xffd6a0,0,24,2),new T.PointLight(0xffe2ae,0,24,2)];
 private boostLamp=new T.PointLight(0x0fb6ff,0,9,2);private sunDir=new T.Vector3(-GI_SUN.x,GI_SUN.y,GI_SUN.z).multiplyScalar(76);
 private mirror=new T.WebGLRenderTarget(320,180,{type:T.UnsignedByteType,depthBuffer:true,generateMipmaps:false});private reflectedCam=new T.PerspectiveCamera();private lastMirror=-1;private lastEye=new T.Vector3(Infinity,0,0);private lastNormal=new T.Vector3();private mirrorDraws=0;
 private festival=new FestivalLighting();private plumes=new BoostJets();private volume:Volume|null=null;private world=new T.Group();private space=new T.Group();private live=new Map<string,T.InstancedMesh>();private staticMeshes:{m:T.Mesh;pos:Vec3;r:number;detail:number}[]=[];private dir=new T.DirectionalLight(0xffe8bd,2.55);private hemi=new T.HemisphereLight(0xfff3d2,0xb2c9d4,1.6);private env:T.WebGLRenderTarget;private sky:T.Mesh;private floorMat:T.MeshStandardMaterial;private floor:T.Mesh;private plane=new T.PlaneGeometry(1,1);private decalM=new Map<string,T.MeshBasicMaterial>();private decalMeshes:T.Mesh[]=[];private shadow:T.Mesh;private rivalShadows:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>[]=[];private wheelShadows:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>[]=[];private shadowMat:T.MeshBasicMaterial;private shadowTexture:T.CanvasTexture;private extras:(T.BufferGeometry|T.Material|T.Texture)[]=[];private ratio=1;private dmax=330;private res=0;private lastSettings='';private tri=0;private calls=0;private count=0;
 constructor(private canvas:HTMLCanvasElement,ctx:WebGL2RenderingContext){
  this.gl=new T.WebGLRenderer({canvas,context:ctx,antialias:true,alpha:false,powerPreference:'high-performance'});this.gl.outputColorSpace=T.SRGBColorSpace;// Preserve the pigment ratios: do not fade saturated primary plastic towards white at high exposure.
  T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{[\s\S]*?\}/,`vec3 CustomToneMapping( vec3 color ) {color=max(color*toneMappingExposure,vec3(0.));float m=max(color.r,max(color.g,color.b));float peak=m<=.71?m:.71+.29*(1.-exp(-(m-.71)/.39));return color*(peak/max(.00001,m));}`);
  this.gl.toneMapping=T.CustomToneMapping;this.gl.toneMappingExposure=1.04;this.gl.autoClear=false;this.gl.info.autoReset=false;
  for(const s of shapes)this.geometries.set(s,geo(s));
  this.space.scale.x=-1;this.scene.add(this.space,this.hemi,this.dir,this.dir.target);this.space.add(this.world,this.plumes.mesh);this.scene.add(this.boostLamp,...this.lampLights);
  // Original molded tread, shoulder relief and sidewall ribs. One reusable
  // 128×64 texture, restricted to rubber, leaves all custom brick colors alone.
  const tread=document.createElement('canvas');tread.width=128;tread.height=64;const tg=tread.getContext('2d')!;
  tg.fillStyle='#dddddd';tg.fillRect(0,0,128,64);tg.strokeStyle='#a4a4a4';tg.lineWidth=1.6;
  for(const y of [13,18,46,51]){tg.beginPath();tg.moveTo(0,y);tg.lineTo(128,y);tg.stroke();}
  for(let x=-16;x<144;x+=8){tg.strokeStyle='#777777';tg.lineWidth=2.1;tg.beginPath();tg.moveTo(x-3,22);tg.lineTo(x+4,32);tg.lineTo(x-3,42);tg.stroke();}
  this.treadTexture=new T.CanvasTexture(tread);this.treadTexture.wrapS=T.RepeatWrapping;this.treadTexture.wrapT=T.ClampToEdgeWrapping;
  this.rubber.map=this.treadTexture;this.rubber.bumpMap=this.treadTexture;this.rubber.bumpScale=.018;
  this.festival.install(this.paint);this.festival.install(this.carPaint);const carGI=this.carPaint.onBeforeCompile;
  this.carPaint.onBeforeCompile=(sh,gl)=>{carGI.call(this.carPaint,sh,gl);sh.uniforms.carKey=this.carKey;sh.fragmentShader='uniform vec3 carKey;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 wnCar=inverseTransformDirection(normal,viewMatrix),vCar=normalize(cameraPosition-festivalWorld);
   float grazing=pow(1.-abs(dot(wnCar,vCar)),2.1),front=max(0.,dot(wnCar,carKey));float glint=pow(max(0.,dot(wnCar,normalize(vCar+carKey))),56.);
   // Small travelling studio-strip reflection on clearcoat, equivalent to a camera rig softbox.
   // The warm light reaches the painted body under gantries; environment shadow contrast is preserved.
   outgoingLight+=diffuseColor.rgb*front*.26+vec3(.99,.92,.83)*glint*.28+vec3(.36,.58,.93)*grazing*.060;
   #include <opaque_fragment>`)};this.carPaint.customProgramCacheKey=()=>'festival.car.clearcoat.3';this.festival.install(this.roadM,true);this.festival.install(this.rubber);this.festival.install(this.metal);this.festival.install(this.lens);
  this.hemi.intensity=.44;this.dir.intensity=4.75;
  const fill=new T.DirectionalLight(0xd8eaff,.42);fill.position.set(18,30,-28);this.scene.add(fill);this.scene.fog=new T.FogExp2(0xf3d5bb,.0058);
  const env=new T.Scene();env.background=new T.Color(0x42688f);const cube=new T.BoxGeometry(1,1,1);const em:T.Material[]=[];
  for(const [x,y,z,s,c] of [[-3,5,2,3.2,0xfff0ca],[4,3,-4,2.8,0xdcf1ff],[0,6,-1,3,0xffffff],[-3,1,-5,2,0xe4f3ff],[5,2,4,2,0xffe6ac],[-1,-3,1,2,0x27374f]]){
   const mat=new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(y>0?3.2:.43)});em.push(mat);const panel=new T.Mesh(cube,mat);panel.position.set(x,y,z);panel.scale.set(s*1.8,s*.32,s);env.add(panel)}
  const pm=new T.PMREMGenerator(this.gl);this.env=pm.fromScene(env,.04,.1,25,{size:64});this.scene.environment=this.env.texture;pm.dispose();cube.dispose();em.forEach(m=>m.dispose());
  this.sky=new T.Mesh(new T.SphereGeometry(380,18,12),new T.ShaderMaterial({uniforms:{hi:{value:new T.Color()},lo:{value:new T.Color()},night:{value:0}},side:T.BackSide,depthWrite:false,depthTest:false,vertexShader:skyVS,fragmentShader:skyFS}));this.sky.frustumCulled=false;this.skyscene.add(this.sky);
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')!,rad=g.createRadialGradient(64,64,7,64,64,60);rad.addColorStop(0,'rgba(8,14,28,.95)');rad.addColorStop(.35,'rgba(8,14,28,.82)');rad.addColorStop(.68,'rgba(8,14,28,.36)');rad.addColorStop(1,'rgba(12,18,29,0)');g.fillStyle=rad;g.fillRect(0,0,128,128);this.shadowTexture=new T.CanvasTexture(c);
  this.shadowMat=new T.MeshBasicMaterial({map:this.shadowTexture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});this.shadow=new T.Mesh(this.plane,this.shadowMat);this.shadow.renderOrder=1;this.space.add(this.shadow);
  this.floorMat=new T.MeshStandardMaterial({roughness:.71,metalness:.03});this.festival.install(this.floorMat);this.floor=new T.Mesh(this.plane,this.floorMat);this.floor.rotation.x=-Math.PI/2;this.floor.scale.set(4000,4000,1);this.floor.receiveShadow=true;this.space.add(this.floor);
  this.dir.position.set(-30,65,28);this.dir.shadow.camera.left=-32;this.dir.shadow.camera.right=32;this.dir.shadow.camera.top=32;this.dir.shadow.camera.bottom=-32;this.dir.shadow.camera.far=150;this.dir.shadow.mapSize.set(1536,1536);this.dir.shadow.radius=2.1;this.dir.shadow.bias=-.00060;this.dir.shadow.normalBias=.083;this.dir.shadow.intensity=.90;this.dir.shadow.camera.updateProjectionMatrix();
 }
 private retire(c:StaticChunk){if(!c.group)return;c.group.removeFromParent();for(const o of c.group.children)if(o instanceof T.InstancedMesh)o.dispose();for(const g of c.assets)g.dispose();c.group=null;c.assets=[];c.detail=[];c.main=[];c.count=0}
 private clearStage(){this.chunks.forEach(c=>this.retire(c));this.chunks=[];this.lamps=[];this.lastMirror=-1;this.volume=null;this.world.clear();for(const v of this.staticMeshes)if(v.m instanceof T.InstancedMesh)v.m.dispose();this.staticMeshes=[];this.extras.forEach(e=>e.dispose());this.extras=[];this.floorMat.map=null}
 stage(s:Stage,track:Track,settings:Settings){
  this.clearStage();const p=palette[track.meta.world],w=track.meta.world,sky=(this.sky.material as T.ShaderMaterial).uniforms;sky.hi.value.setHex(w==='kitchen'?0x0655df:w==='yard'?0x0464ed:w==='bath'?0x067bd8:p.top);sky.lo.value.setHex(w==='attic'?p.sky:w==='bath'?0x67c7f1:0x569dee);sky.night.value=w==='attic'?1:0;(this.scene.fog as T.FogExp2).color.setHex(p.fog);
  this.dir.color.setHex(w==='attic'?0xe5d9ff:0xfff1d9);this.dir.intensity=w==='attic'?4.0:4.75;this.hemi.color.setHex(w==='attic'?0xb3caff:0xeafbff);this.hemi.groundColor.setHex(w==='bath'?0x8ebec3:w==='attic'?0x866b95:0xcdb496);
  const c=baseplateTexture(w);
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(4000/16,4000/16);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,this.gl.capabilities.getMaxAnisotropy());this.floorMat.map=tex;this.floorMat.needsUpdate=true;this.extras.push(tex);this.floor.position.set((s.extent.minX+s.extent.maxX)/2,s.floor,(s.extent.minZ+s.extent.maxZ)/2);
  this.volume=bakeFestivalLight(s,p.floor,w==='attic'?3.8:4.4);this.festival.set(this.volume);this.festival.gain.value=w==='attic'?2.45:2.05;
  for(const ch of s.chunks){this.chunks.push({ch,group:null,detail:[],main:[],assets:[],sphere:new T.Sphere(new T.Vector3(-ch.center.x,ch.center.y,ch.center.z),ch.radius),last:-1,count:0});for(const part of ch.parts)if(part.tag==='lamp'||part.tag==='fixture')this.lamps.push(part.p)}
  for(const l of s.labels){const tex=new T.CanvasTexture(labelCanvas(l));tex.colorSpace=T.SRGBColorSpace;const mat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false});const mesh=new T.Mesh(this.plane,mat);mesh.position.set(l.p.x,l.p.y,l.p.z);mesh.quaternion.set(l.q.x,l.q.y,l.q.z,l.q.w);mesh.scale.set(-l.w,l.h,1);this.world.add(mesh);this.staticMeshes.push({m:mesh,pos:l.p,r:l.w,detail:0});this.extras.push(tex,mat)}
  this.lastSettings='';this.resize(settings,false)
 }
 private loadChunk(entry:StaticChunk){const ch=entry.ch,group=new T.Group();entry.group=group;this.world.add(group);

   if(ch.tris.length){const pos:number[]=[],colors:number[]=[],norms:number[]=[];for(const f of ch.tris){const h=col.setHex(f.color),fallback=f.na||unit(cross(sub(f.b,f.a),sub(f.c,f.a)));for(const [point,n] of [[f.a,f.na||fallback],[f.b,f.nb||fallback],[f.c,f.nc||fallback]]){pos.push(point.x,point.y,point.z);norms.push(n.x,n.y,n.z);colors.push(h.r,h.g,h.b)}}const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.setAttribute('normal',new T.Float32BufferAttribute(norms,3));const m=new T.Mesh(geom,this.roadM);m.receiveShadow=true;group.add(m);entry.assets.push(geom);entry.main.push(m)}
   const batches=new Map<string,Part[]>();for(const part of ch.parts){const key=part.shape+':'+(part.detail>0?1:0)+':'+(part.tag==='lamp'||part.tag==='fixture'?'lamp':'paint');const list=batches.get(key)||[];if(!list.length)batches.set(key,list);list.push(part)}
   for(const list of batches.values()){const m=new T.InstancedMesh(this.geometries.get(list[0].shape)!,(list[0].tag==='lamp'||list[0].tag==='fixture')?this.luminous:this.paint,list.length);list.forEach((p,i)=>setItem(m,i,p));m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere();m.castShadow=list[0].detail===0;m.receiveShadow=true;group.add(m);(list[0].detail>0?entry.detail:entry.main).push(m);entry.count+=list.length}
  
 }
 private roadReflection(f:SceneFrame){
  const light=this.festival;light.showReflection.value=0;this.mirrorDraws=0;
  const sh=f.shadow;if(f.studio||!sh||this.res||sh.a<.30||f.stunt)return;
  const q=new T.Quaternion(sh.q.x,sh.q.y,sh.q.z,sh.q.w),n=new T.Vector3(0,1,0).applyQuaternion(q);n.x=-n.x;if(n.y<.88)return;
  const p=new T.Vector3(-sh.p.x,sh.p.y,sh.p.z).addScaledVector(n,-.04),src=this.camera;
  const eye=src.position,dist=eye.clone().sub(p).dot(n);if(dist<.18)return;
  // The cached render reprojects from its ORIGINAL camera. Sampling that camera rather than the new camera
  // prevents swimming or shearing during a pan. Oblique clipping keeps geometry below the deck out of it.
  const fresh=this.lastMirror<0||f.clock-this.lastMirror>.088||eye.distanceToSquared(this.lastEye)>9||this.lastNormal.dot(n)<.985;
  if(fresh){const R=this.reflectedCam;R.position.copy(eye).addScaledVector(n,-2*dist);
   const df=src.getWorldDirection(new T.Vector3()).reflect(n);R.up.copy(src.up).reflect(n);R.lookAt(R.position.clone().add(df));R.updateMatrixWorld(true);R.projectionMatrix.copy(src.projectionMatrix);R.projectionMatrixInverse.copy(R.projectionMatrix).invert();
   light.projector.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(R.projectionMatrix).multiply(R.matrixWorldInverse);
   const plane=new T.Plane().setFromNormalAndCoplanarPoint(n,p.clone().addScaledVector(n,.03));light.plane.value.set(n.x,n.y,n.z,-n.dot(p));
   plane.applyMatrix4(R.matrixWorldInverse);const v=new T.Vector4(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant),e=R.projectionMatrix.elements;
   const clip=new T.Vector4((Math.sign(v.x)+e[8])/e[0],(Math.sign(v.y)+e[9])/e[5],-1,(1.+e[10])/e[14]),den=v.dot(clip);if(Math.abs(den)<.001)return;v.multiplyScalar(2/den);e[2]=v.x;e[6]=v.y;e[10]=v.z+1-.002;e[14]=v.w;
   const changed:{obj:T.Object3D;visible:boolean}[]=[];const set=(obj:T.Object3D,visible:boolean)=>{if(obj.visible!==visible){changed.push({obj,visible:obj.visible});obj.visible=visible}};
   const fr=new T.Frustum().setFromProjectionMatrix(this.pv.multiplyMatrices(R.projectionMatrix,R.matrixWorldInverse));
   for(const c of this.chunks)if(c.group)set(c.group,eye.distanceTo(c.sphere.center)-c.sphere.radius<81&&fr.intersectsSphere(c.sphere));
   set(this.floor,false);set(this.shadow,false);for(const sh of [...this.rivalShadows,...this.wheelShadows])set(sh,false);const originalRoad=this.roadM.visible;this.roadM.visible=false;
   const col=this.gl.getClearColor(new T.Color()),a=this.gl.getClearAlpha(),shadow=this.gl.shadowMap.autoUpdate,old=this.gl.getRenderTarget();
   this.gl.shadowMap.autoUpdate=false;this.gl.setRenderTarget(this.mirror);this.gl.setClearColor(0,0);this.gl.clear();const before=this.gl.info.render.calls;
   this.gl.render(this.scene,R);this.mirrorDraws=this.gl.info.render.calls-before;this.gl.setRenderTarget(old);this.gl.setClearColor(col,a);this.gl.shadowMap.autoUpdate=shadow;
   this.roadM.visible=originalRoad;for(const v of changed)v.obj.visible=v.visible;
   this.lastEye.copy(eye);this.lastNormal.copy(n);this.lastMirror=f.clock;light.reflection.value=this.mirror.texture;
  }
  light.showReflection.value=1;
 }
 private resize(s:Settings,low:boolean){const w=Math.max(1,this.canvas.clientWidth),h=Math.max(1,this.canvas.clientHeight),actualLow=s.quality==='low'||(s.quality==='auto'&&low),r=Math.min(window.devicePixelRatio||1,actualLow?.95:1.6,Math.sqrt((actualLow?570000:s.quality==='high'?2600000:1600000)/(w*h)));const key=[w,h,r,actualLow,s.quality].join(':');if(key===this.lastSettings)return;this.lastSettings=key;this.ratio=r;this.gl.setPixelRatio(r);this.gl.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();const rw=Math.min(400,Math.max(96,Math.round(w*r*.29))),rh=Math.max(64,Math.round(rw*h/w));this.mirror.setSize(rw,rh);this.festival.reflectedPixel.value.set(1/rw,1/rh);this.lastMirror=-1;this.dmax=actualLow?214:316;this.gl.shadowMap.enabled=!actualLow;this.gl.shadowMap.type=T.PCFShadowMap;
 const shadowSize=s.quality==='high'?2048:1536;if(this.dir.shadow.mapSize.x!==shadowSize){this.dir.shadow.mapSize.set(shadowSize,shadowSize);this.dir.shadow.map?.dispose();this.dir.shadow.map=null;}this.dir.castShadow=!actualLow;this.res=actualLow?1:0}
 private dynamic(ps:Part[],ghost=false){const bins=new Map<string,Part[]>();const pref=ghost?'g:':'p:';for(const p of ps){if(p.size.x<.002||p.size.y<.002||p.size.z<.002)continue;const type=ghost?p.shape:p.tag==='wheel'?'tyre':p.tag==='hub'||p.tag==='exhaust'||p.tag==='gold'||p.tag==='rearDiffuser'?'metal:'+p.shape:(p.tag==='exhaustOutlet'||p.tag==='tailLight'||p.tag==='headLight')?'lens:'+p.shape:p.tag?.startsWith('vehicle:')?'car:'+p.shape:p.shape;const ar=bins.get(type);if(ar)ar.push(p);else bins.set(type,[p])}
  for(const [key,m] of this.live)if(key.startsWith(pref))m.visible=false;
  for(const [type,ar] of bins){const s=ar[0].shape,key=pref+type;let m=this.live.get(key);
   if(!m||m.instanceMatrix.count<ar.length){if(m){this.space.remove(m);m.dispose()}m=new T.InstancedMesh(type==='tyre'?this.tyre:this.geometries.get(s)!,ghost?this.ghostMat:type==='tyre'?this.rubber:type.startsWith('metal')?this.metal:type.startsWith('lens')?this.lens:type.startsWith('car')?this.carPaint:this.paint,2**Math.ceil(Math.log2(Math.max(32,ar.length))));m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=!ghost;m.receiveShadow=!ghost;m.renderOrder=ghost?3:0;this.live.set(key,m);this.space.add(m)}
   m.visible=true;m.count=ar.length;ar.forEach((p,i)=>setItem(m!,i,p));m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
  }
 }
 private decal(id:StickerId){let m=this.decalM.get(id);if(!m){const c=document.createElement('canvas');c.width=c.height=128;drawSticker(c.getContext('2d')!,id,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;m=new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.04,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});this.decalM.set(id,m)}return m}
 frame(f:SceneFrame,s:Settings){this.resize(s,f.low);this.camera.position.set(-f.camera.eye.x,f.camera.eye.y,f.camera.eye.z);this.camera.up.set(-f.camera.up.x,f.camera.up.y,f.camera.up.z);this.camera.lookAt(-f.camera.look.x,f.camera.look.y,f.camera.look.z);if(Math.abs(this.camera.fov-f.camera.fov)>.04){this.camera.fov=f.camera.fov;this.camera.updateProjectionMatrix()}
  this.world.visible=!f.studio;this.floor.visible=!f.studio;this.sky.position.copy(this.camera.position);const fog=this.scene.fog as T.FogExp2;fog.density=this.res?.0049:.00365;
  this.dir.target.position.set(-f.camera.look.x,f.camera.look.y,f.camera.look.z);this.dir.position.copy(this.dir.target.position).add(this.sunDir);
  this.camera.updateMatrixWorld();this.frustum.setFromProjectionMatrix(this.pv.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse));
  const cam=f.camera.eye;let instances=0;this.active=0;this.resident=0;this.frameId++;
  const warm=this.dmax+32;
  for(const c of this.chunks){const d=this.camera.position.distanceTo(c.sphere.center)-c.sphere.radius,vis=!f.studio&&d<this.dmax&&this.frustum.intersectsSphere(c.sphere);
    // A padded off-camera preload prevents missing meshes on a steering flick. Release cold GPU buffers on long laps.
    if(!f.studio&&d<warm&&(vis||d<45)){if(!c.group)this.loadChunk(c);c.last=this.frameId}
    if(!c.group)continue;if(d>warm+65&&this.frameId-c.last>90){this.retire(c);continue}
    this.resident++;c.group.visible=vis;if(!vis)continue;this.active++;instances+=c.count;
    for(const o of c.detail)o.visible=d<(this.res?23:59);for(const m of c.main)m.castShadow=!this.res&&d<38;
  }
  const camDir=this.camera.getWorldDirection(new T.Vector3());this.carKey.value.copy(camDir).multiplyScalar(-.8).addScaledVector(this.camera.up,.63).normalize();// After teleports, evict old off-screen chunks before a chain of fast respawns can retain a whole circuit.
  if(this.resident>104){const cold=this.chunks.filter(c=>c.group&&!c.group.visible).sort((a,b)=>a.last-b.last||this.camera.position.distanceToSquared(b.sphere.center)-this.camera.position.distanceToSquared(a.sphere.center));for(const c of cold){if(this.resident<=104)break;this.retire(c);this.resident--}}
  const jets=f.jets||[];this.plumes.update(jets,f.clock,s.reducedMotion);this.festival.trackJets(jets);this.boostLamp.intensity=0;
  if(jets.length){const j=jets[0],h=this.festival.heads.value[0],v=this.festival.axes.value[0];
    this.boostLamp.position.set(h.x+v.x*1.35,h.y+v.y*1.35,h.z+v.z*1.35);this.boostLamp.intensity=2.1*j.power}
  // Fixed number of GPU light slots. Beyond 24m the real fixture's attenuation reaches zero, so replacements are invisible.
  let nearest=Infinity,next=Infinity,a:Vec3|undefined,b:Vec3|undefined;
  if(!f.studio)for(const l of this.lamps){const d=(cam.x-l.x)**2+(cam.y-l.y)**2+(cam.z-l.z)**2;if(d<nearest){next=nearest;b=a;nearest=d;a=l}else if(d<next){next=d;b=l}}
  for(let i=0;i<2;i++){const l=i?b:a,dist=Math.sqrt(i?next:nearest),p=this.lampLights[i];p.intensity=l?48*Math.max(0,Math.min(1,(29-dist)/10)):0;if(l)p.position.set(-l.x,l.y-.15,l.z)}

  for(const e of this.staticMeshes){const d=Math.hypot(cam.x-e.pos.x,cam.y-e.pos.y,cam.z-e.pos.z)-e.r;e.m.visible=d<(e.detail>0?(this.res?35:85):this.dmax);if(e.m.visible){e.m.castShadow=!this.res&&e.detail===0&&d<40;if(e.m instanceof T.InstancedMesh)instances+=e.m.count}}
  this.dynamic(f.parts);this.dynamic(f.ghosts,true);
  for(let i=0;i<Math.max(f.decals.length,this.decalMeshes.length);i++){const t=f.decals[i];let m=this.decalMeshes[i];if(!t){if(m)m.visible=false;continue}if(!m){m=new T.Mesh(this.plane,this.decal(t.id));m.renderOrder=2;this.space.add(m);this.decalMeshes[i]=m}m.visible=true;m.material=this.decal(t.id);m.position.set(t.p.x,t.p.y,t.p.z);m.quaternion.set(t.q.x,t.q.y,t.q.z,t.q.w);m.scale.set(-t.w,t.h,1)}
  if(f.shadow){const p=f.shadow;this.shadow.visible=true;this.shadow.position.copy(tv(p.p));this.shadow.quaternion.set(p.q.x,p.q.y,p.q.z,p.q.w);this.shadow.rotateX(-Math.PI/2);this.shadow.scale.set(3.6*p.r,5.8*p.r,1);this.shadowMat.opacity=p.a}else this.shadow.visible=false;
  const shadows=f.rivalShadows||[];for(let i=0;i<Math.max(shadows.length,this.rivalShadows.length);i++){const p=shadows[i];let m=this.rivalShadows[i];if(!p){if(m)m.visible=false;continue}
   if(!m){m=new T.Mesh(this.plane,this.shadowMat.clone());m.renderOrder=1;this.rivalShadows.push(m);this.space.add(m)}m.visible=true;m.material.opacity=p.a;m.position.copy(tv(p.p));m.quaternion.set(p.q.x,p.q.y,p.q.z,p.q.w);m.rotateX(-Math.PI/2);m.scale.set(3.6*p.r,5.8*p.r,1);
  }
  // Four independent, road-tangent focal contacts under each grounded car's wheels.
  // The broad ellipse supplies underbody AO; these tiny patches end at the footprint.
  let countContact=0;for(const sh of (f.shadow?[f.shadow,...shadows]:shadows)){
   if(sh.a<.57||sh.r>1.18)continue;const up=new T.Vector3(0,1,0).applyQuaternion(new T.Quaternion(sh.q.x,sh.q.y,sh.q.z,sh.q.w));
   for(const wheel of f.parts){if(wheel.tag!=='wheel')continue;const off=tv(wheel.p).sub(tv(sh.p));if(off.lengthSq()>7.4)continue;
    const pt=tv(wheel.p).addScaledVector(up,-off.dot(up)+.008);let m=this.wheelShadows[countContact];
    if(!m){m=new T.Mesh(this.plane,this.shadowMat.clone());m.renderOrder=1;this.wheelShadows.push(m);this.space.add(m)}
    m.visible=true;m.position.copy(pt);m.quaternion.set(sh.q.x,sh.q.y,sh.q.z,sh.q.w);m.rotateX(-Math.PI/2);m.scale.set(.95,1.12,1);m.material.opacity=.85*sh.a;countContact++;
   }
  }for(let i=countContact;i<this.wheelShadows.length;i++)this.wheelShadows[i].visible=false;
  this.gl.info.reset();this.roadReflection(f);this.gl.clear(true,true,true);if(f.studio){this.gl.setClearColor(0x526980,1);this.gl.clearColor()}else this.gl.render(this.skyscene,this.camera);this.gl.render(this.scene,this.camera);this.tri=this.gl.info.render.triangles;this.calls=this.gl.info.render.calls;this.count=instances+f.parts.length+f.ghosts.length
 }
 stats():Report{return{kind:this.kind,drawCalls:this.calls,triangles:this.tri,pixelRatio:this.ratio,instances:this.count,giProbes:this.volume?.stats.probes,giRays:this.volume?.stats.rays,giBytes:this.volume?.stats.bytes,giBakeMs:this.volume?.stats.bakeMs,activeChunks:this.active,residentChunks:this.resident,jetPairs:this.plumes.mesh.count,reflectionDraws:this.mirrorDraws,roadReflection:this.festival.showReflection.value>0}}
 dispose(){this.clearStage();for(const g of this.geometries.values())g.dispose();for(const m of this.live.values())m.dispose();for(const m of this.decalM.values()){m.map?.dispose();m.dispose()}this.paint.dispose();this.carPaint.dispose();this.roadM.dispose();this.rubber.dispose();this.treadTexture.dispose();this.tyre.dispose();this.metal.dispose();this.lens.dispose();this.luminous.dispose();this.plumes.dispose();this.festival.dispose();this.mirror.dispose();this.ghostMat.dispose();for(const m of [...this.rivalShadows,...this.wheelShadows])m.material.dispose();this.rivalShadows=[];this.wheelShadows=[];this.shadowMat.dispose();this.shadowTexture.dispose();this.floorMat.dispose();this.env.dispose();this.plane.dispose();this.sky.geometry.dispose();(this.sky.material as T.Material).dispose();this.dir.shadow.dispose();this.gl.dispose()}
}
