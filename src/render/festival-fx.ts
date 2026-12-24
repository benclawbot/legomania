import * as T from 'three';
import type {Jet} from './backend';
import type {Volume} from './indirect';

/** Local sparks & emissive shells in car coordinates, including the exact new nozzle sockets.
 * One instanced draw for ALL cars and both sockets. All movement is continuous, time based,
 * and evaluated on the GPU. No drawing on top of opaque bodywork, bridges or the road. */
export const OUTLET={x:.63,y:.602,z:-2.295};
const instances=9,pose=new T.Object3D(),value=new T.Color();
export class BoostJets{
 readonly mesh:T.InstancedMesh; readonly material:T.ShaderMaterial;private geometry:T.BufferGeometry;
 constructor(){
  const P:number[]=[],A:number[]=[],E:number[]=[];
  function vertex(x:number,y:number,z:number,t:number,v:number,seed:number,kind:number){P.push(x,y,z);A.push(t,v,seed,kind)}
  for(const sign of [-1,1]){
   const x=sign*OUTLET.x,y=OUTLET.y,z=OUTLET.z;
   for(let k=0;k<8;k++){const angle=k<3?k*Math.PI/3:k*.79,ph=k*1.77+sign,fil=k>=3,len=fil?3.9+(k%3)*.49:4.9,count=fil?12:22,start=P.length/3;
    for(let i=0;i<=count;i++){const u=i/count,bulge=.26+.30*Math.sin(Math.PI*Math.min(1,u*2.1)),w=fil?(.058+.025*(k%2))*(1-u*.94):bulge*(1-u*.92)**.65,extra=fil?.145:0;
     for(const side of [-1,1])vertex(x+Math.cos(ph)*extra+Math.cos(angle)*w*side,y+Math.sin(ph)*extra+Math.sin(angle)*w*side,z-len*u,u,(side+1)*.5,ph,fil?1:0);
     if(i){const j=start+2*i;E.push(j-2,j-1,j,j-1,j+1,j)}
    }
   }
   // World-attached face/corona. Square geometry becomes a radial, transparent disc in shader.
   {const b=P.length/3;for(const [a,f] of [[-1,-1],[1,-1],[1,1],[-1,1]])vertex(x+a*.39,y+f*.39,z-.02,(a+1)*.5,(f+1)*.5,sign,2);E.push(b,b+1,b+2,b,b+2,b+3)}
   // Advect independent streaks down the actual nozzle axis, instead of teleporting a texture.
   for(let i=0;i<11;i++){const b=P.length/3,ph=i*.61803398875+.168*(sign+1);
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]])vertex(x,y,z,u,v,ph,3);E.push(b,b+1,b+2,b,b+2,b+3)}
   for(let i=0;i<8;i++){const b=P.length/3,ph=i*.61803398875+.31*(sign+1);
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]])vertex(sign*1.02,.24,z+.40,u,v,ph,4);E.push(b,b+1,b+2,b,b+2,b+3)}
  }
  this.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(P,3)).setAttribute('jetUv',new T.Float32BufferAttribute(A,4));this.geometry.setIndex(E);
  this.material=new T.ShaderMaterial({uniforms:{clock:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:T.AdditiveBlending,toneMapped:false,
   vertexShader:`attribute vec4 jetUv;uniform float clock;varying vec4 a;varying vec2 powered;
    void main(){a=jetUv;powered=instanceColor.rg;float t=a.x,k=a.w,ph=a.z+powered.y,now=clock;vec3 p=position;
     if(k<1.5){float m=smoothstep(0.,.17,t)*(1.-t);p.x+=m*(.063*sin(t*18.-now*16.+ph)+.032*sin(t*39.-now*35.+ph));
      p.y+=m*(.081*sin(t*16.-now*19.+ph*1.3)+.023*sin(t*35.-now*30.));p.z=-2.295+(p.z+2.295)*(.58+.42*powered.x);}
     if(k>=3.5){float age=fract(now*(1.31+fract(ph*2.1)*.63)+ph);float h=fract(sin(ph*29.8)*977.23);p.x+=sign(p.x)*age*(.58+.85*h)+(.015+.014*h)*(a.y*2.-1.);p.y+=.44*age*(1.-age)*h;p.z-=age*(1.8+2.0*h)+a.x*(.09+.22*age);powered.y=age;}else if(k>2.5){float age=fract(now*(.9+fract(ph*3.7)*.46)+ph);float h=fract(sin(ph*21.7)*4375.545),theta=ph*13.73;
      p.x+=cos(theta)*(.13+age*age*(.38+h))+(.016+.012*h)*(a.y*2.-1.);p.y+=sin(theta)*(.14+age*age*.55)+.13*age;
      p.z-=.23+age*(4.1+1.8*h)+a.x*(.09+.35*age);powered.y=age;}
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform float clock;varying vec4 a;varying vec2 powered;
    void main(){float u=a.x,v=abs(a.y*2.-1.),ph=a.z+powered.y,k=a.w;vec3 color;float opacity;
     if(k<1.5){float beat=.86+.11*sin(clock*25.+u*23.+ph)+.07*sin(clock*43.-u*34.+ph);
      float core=pow(1.-v,2.1)*(1.-smoothstep(0.,.29,u));color=mix(vec3(.008,.21,1.),vec3(.015,.83,1.),1.-u);
      color=mix(color,vec3(.85,.996,1.),.74*(1.-smoothstep(.018,.19,u))+.23*core);
      opacity=exp(-v*v*mix(3.2,4.9,k))*pow(max(0.,1.-u),mix(1.2,1.65,k))*beat*(1.-smoothstep(.78,1.,v))*mix(.82,.35,k);}
     else if(k<2.5){float r=length(a.xy*2.-1.);color=mix(vec3(.0,.48,1.),vec3(.89,1.,1.),exp(-22.*r*r));opacity=pow(max(0.,1.-r),2.35);}
     else if(k<3.5){color=mix(vec3(.13,.69,1.),vec3(.90,1.,1.),1.-u);opacity=sin(3.14159*clamp(powered.y,0.,1.))*(1.-v*.55)*.82;}else{color=mix(vec3(1.,.27,.02),vec3(1.,.84,.47),1.-u);opacity=sin(3.14159*clamp(powered.y,0.,1.))*(1.-v*.75)*.85;}
     gl_FragColor=vec4(color,clamp(opacity*powered.x,0.,1.));
    }`});
  this.mesh=new T.InstancedMesh(this.geometry,this.material,instances);this.mesh.frustumCulled=false;this.mesh.renderOrder=4;this.mesh.count=0;this.mesh.visible=false;this.mesh.setColorAt(0,new T.Color(1,1,1));this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 }
 update(jets:Jet[],clock:number,reduce:boolean){const m=this.mesh;m.count=Math.min(instances,jets.length);m.visible=m.count>0;this.material.uniforms.clock.value=clock*(reduce?.34:1);
  for(let i=0;i<m.count;i++){const j=jets[i];pose.position.set(j.p.x,j.p.y,j.p.z);pose.quaternion.set(j.q.x,j.q.y,j.q.z,j.q.w);pose.updateMatrix();m.setMatrixAt(i,pose.matrix);m.setColorAt(i,value.setRGB(j.power,j.seed,0))}
  m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true
 }
 dispose(){this.mesh.dispose();this.geometry.dispose();this.material.dispose()}
}
export class FestivalLighting{
 private white=new T.Data3DTexture(new Uint8Array(24),3,2,1);private texture:T.Data3DTexture|null=null;
 readonly volume={value:this.white}; readonly origin={value:new T.Vector3()}; readonly cell={value:new T.Vector3(1,1,1)};readonly dims={value:new T.Vector3(1,1,1)};readonly gain={value:2.45};
 readonly reflection={value:null as T.Texture|null};readonly projector={value:new T.Matrix4()};readonly plane={value:new T.Vector4()};readonly showReflection={value:0};readonly reflectedPixel={value:new T.Vector2(1/320,1/180)};
 readonly heads={value:Array.from({length:4},()=>new T.Vector4())};readonly axes={value:Array.from({length:4},()=>new T.Vector3())};
 set(v:Volume){this.texture?.dispose();const tex=new T.Data3DTexture(v.pixels,v.nx*3,v.ny*2,v.nz);tex.format=T.RGBAFormat;tex.type=T.UnsignedByteType;tex.minFilter=tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;tex.unpackAlignment=1;tex.needsUpdate=true;this.texture=tex;this.volume.value=tex;this.origin.value.set(v.min.x,v.min.y,v.min.z);this.cell.value.set(v.pitch.x,v.pitch.y,v.pitch.z);this.dims.value.set(v.nx,v.ny,v.nz)}
 trackJets(jets:Jet[]){for(let i=0;i<4;i++){
  const j=jets[i],head=this.heads.value[i],axis=this.axes.value[i];if(!j){head.w=0;continue}
  const q=new T.Quaternion(j.q.x,j.q.y,j.q.z,j.q.w);axis.set(0,0,-1).applyQuaternion(q);const at=new T.Vector3(0,OUTLET.y,OUTLET.z).applyQuaternion(q);
  head.set(-j.p.x-at.x,j.p.y+at.y,j.p.z+at.z,j.power);axis.x=-axis.x;
 }}
 install(material:T.MeshStandardMaterial,isRoad=false){
  material.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{festivalGrid:this.volume,festivalMin:this.origin,festivalCell:this.cell,festivalDims:this.dims,festivalGain:this.gain,jetHead:this.heads,jetAxis:this.axes,reflectedScene:this.reflection,roadProjector:this.projector,roadPlane:this.plane,reflectWeight:this.showReflection,reflectPixel:this.reflectedPixel});
   s.vertexShader='varying vec3 festivalWorld;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
     vec4 fwP=vec4(transformed,1.);
     #ifdef USE_INSTANCING
       fwP=instanceMatrix*fwP;
     #endif
     festivalWorld=(modelMatrix*fwP).xyz;`);
   s.fragmentShader=`precision highp sampler3D;uniform sampler3D festivalGrid;uniform vec3 festivalMin,festivalCell,festivalDims;uniform float festivalGain;uniform vec4 jetHead[4];uniform vec3 jetAxis[4];varying vec3 festivalWorld;
     vec3 probeLobe(vec3 p,float f){return texture(festivalGrid,(p+.5+vec3(mod(f,3.)*festivalDims.x,floor(f/3.)*festivalDims.y,0.))/(festivalDims*vec3(3.,2.,1.))).rgb*4.;}
     vec3 localBounce(vec3 n){vec3 flip=vec3(-1.,1.,1.),u=clamp((festivalWorld*flip-festivalMin)/festivalCell,vec3(0.),festivalDims-1.),k=abs(n);n*=flip;
      return festivalGain*(k.x*probeLobe(u,n.x>=0.?0.:1.)+k.y*probeLobe(u,n.y>=0.?2.:3.)+k.z*probeLobe(u,n.z>=0.?4.:5.))/max(.001,k.x+k.y+k.z);}`+'\n'+s.fragmentShader
    .replace('#include <lights_fragment_end>',`#if defined(RE_IndirectDiffuse)
       irradiance+=localBounce(inverseTransformDirection(geometryNormal,viewMatrix));iblIrradiance*=.26;
     #endif
     #include <lights_fragment_end>`);
   if(isRoad){s.fragmentShader='uniform sampler2D reflectedScene;uniform mat4 roadProjector;uniform vec4 roadPlane;uniform float reflectWeight;uniform vec2 reflectPixel;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     // World-anchored moulded polymer stipple, naturally anti-aliased below one texel per pixel.
     vec3 gridP=festivalWorld*14.;float grain=fract(sin(dot(floor(gridP+vec3(.07)),vec3(11.13,43.72,19.97)))*4391.43)-.5;
     float lumPaint=dot(diffuseColor.rgb,vec3(.22,.70,.08));
     diffuseColor.rgb*=mix(.69,1.,smoothstep(.12,.34,lumPaint));
     float ww=max(max(fwidth(gridP.x),fwidth(gridP.y)),fwidth(gridP.z));diffuseColor.rgb*=1.+.22*grain*(1.-smoothstep(.18,1.15,ww));`).replace('#include <opaque_fragment>',`
     // Real road receiver: project the twin engine's finite cyan light lobe onto the
     // rendered bank/loop geometry; there is no camera-facing overlay glued to the screen.
     vec3 roadN=inverseTransformDirection(normal,viewMatrix);
     if(reflectWeight>.001){
      vec4 h=roadProjector*vec4(festivalWorld,1.);vec2 uv=h.xy/max(h.w,.0001);
      float valid=(1.-smoothstep(.14,.97,abs(dot(roadPlane,vec4(festivalWorld,1.)))))*smoothstep(.82,.96,abs(dot(roadN,roadPlane.xyz)));
      float border=smoothstep(0.,.035,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
      if(h.w>.01&&valid*border>.001){vec2 blur=vec2(.85,3.75)*reflectPixel;vec4 ref=texture2D(reflectedScene,uv)*.39+
       (texture2D(reflectedScene,uv+blur)+texture2D(reflectedScene,uv-blur))*.22+
       (texture2D(reflectedScene,uv+blur*2.35)+texture2D(reflectedScene,uv-blur*2.35))*.085;
       vec3 eye=normalize(cameraPosition-festivalWorld);float fres=pow(1.-abs(dot(roadN,eye)),1.7);
       // Only the local tangent sheet reflects, never the other side of a corkscrew.
       float lumRef=dot(ref.rgb,vec3(.2126,.7152,.0722));
       float mask=reflectWeight*valid*border*(.14+.44*fres)*ref.a*smoothstep(.065,.58,lumRef);
       outgoingLight=mix(outgoingLight,outgoingLight*.81+ref.rgb*1.11,mask);
      }
     }
     for(int i=0;i<4;i++){if(jetHead[i].w>.001){vec3 ax=jetAxis[i],v=festivalWorld-jetHead[i].xyz;float along=clamp(dot(v,ax),0.,4.2);
       vec3 ray=jetHead[i].xyz+ax*along-festivalWorld;float dd=dot(ray,ray);
       float inc=max(0.,dot(roadN,ray))/max(.26,sqrt(dd));float light=inc*exp(-dd*1.24)*(1.-smoothstep(.2,4.2,along));
       outgoingLight+=vec3(.006,.46,1.27)*jetHead[i].w*light;}}
     // Keep the broad sun spot on the dark polymer road softly exposed.
     // Bright white curbs/paint markings still use their original material.
     float roadDark=1.-smoothstep(.075,.23,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)));
     float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
     float shoulder=peak<=.38?peak:.38+.32*(1.-exp(-(peak-.38)/.40));
     outgoingLight*=mix(1.,shoulder/max(.0001,peak),roadDark);
     #include <opaque_fragment>`)}
  };material.customProgramCacheKey=()=>isRoad?'festival.road.bounce.3':'festival.plastic.bounce.3';material.needsUpdate=true
 }
 dispose(){this.white.dispose();this.texture?.dispose()}
}
