import type {Settings,Track,Vec3} from '../core/contracts';
import type {Part,Quat} from './geometry';
import type {Label} from './props';
import type {Stage} from './stage';
import type {StickerId} from '../core/customization';
export interface CameraPose{eye:Vec3;look:Vec3;up:Vec3;fov:number}
export interface Decal {p:Vec3;q:Quat;w:number;h:number;id:StickerId}
export interface CarShadow{p:Vec3;q:Quat;r:number;a:number}
export interface Jet{p:Vec3;q:Quat;power:number;seed:number;ground:boolean}
export interface SceneFrame{studio:boolean;stunt?:boolean;jets?:Jet[];camera:CameraPose;parts:Part[];ghosts:Part[];decals:Decal[];shadow:CarShadow|null;rivalShadows?:CarShadow[];clock:number;boost:number;shake:number;zoom:number;low:boolean}
export interface Report{kind:string;drawCalls:number;triangles:number;points?:number;pixelRatio?:number;instances?:number;giProbes?:number;giRays?:number;giBytes?:number;giBakeMs?:number;jetPairs?:number;activeChunks?:number;residentChunks?:number;reflectionDraws?:number;roadReflection?:boolean}
export interface Backend{kind:string;stage(stage:Stage,track:Track,settings:Settings):void;frame(f:SceneFrame,settings:Settings):void;stats():Report;dispose():void}
export function labelCanvas(l:Label){const c=document.createElement('canvas');c.width=512;c.height=l.sub?256:70;const g=c.getContext('2d')!;g.fillStyle='#'+l.paper.toString(16).padStart(6,'0');g.fillRect(0,0,c.width,c.height);g.fillStyle='#'+l.ink.toString(16).padStart(6,'0');g.textAlign='center';g.textBaseline='middle';g.font='900 '+(l.sub?133:55)+'px system-ui,sans-serif';g.fillText(l.text,c.width/2,l.sub?101:35,475);if(l.sub){g.font='800 31px system-ui,sans-serif';g.fillText(l.sub,256,196,460);g.fillRect(55,168,402,3)}return c}
