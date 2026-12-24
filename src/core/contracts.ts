/** Stable public contracts shared by all Legomania modules. Cartesian Y-up, grid units in meters. */
export type Vec3={x:number;y:number;z:number};
export type WorldId='kitchen'|'yard'|'attic'|'bath';
export type BlockCode='ST'|'FN'|'S'|'L'|'R'|'BL'|'BR'|'RU'|'RD'|'J1'|'J2'|'J3'|'CK'|'BOOST'|'SPRING'|'LOOP'|'CORK'|'WALL'|'CAN'|'FAN'|'SOAP'|'JAM'|'LOG'|'HAMMER'|'CHOMP'|'DUCK'|'TOAST'|'BRK';
export interface TrackMeta {id:string;name:string;world:WorldId;layout:string;description:string;circuit?:boolean}
export interface TrackSample {s:number;pos:Vec3;forward:Vec3;up:Vec3;right:Vec3;block:number;code:BlockCode;ground:boolean;bank:number;magnet:boolean}
export interface TrackBlock {index:number;code:BlockCode;start:number;end:number;origin:Vec3;exit:Vec3;heading:number;level:number}
export interface Track {meta:TrackMeta;blocks:TrackBlock[];samples:TrackSample[];length:number;checkpoints:number[];width:number;errors:string[];closed?:boolean}
export interface InputFrame {steer:number;throttle:number;brake:number;pitch:number;roll:number;/** Recorded per tick; absent means the original unassisted physics. */assist?:boolean;restart?:boolean;respawn?:boolean;/** Exhibition only; never added to ranked time-trial frames. */arcade?:boolean;hop?:boolean;useItem?:boolean}
export type SimEventType='start'|'checkpoint'|'lap'|'boost'|'drift'|'jump'|'landing'|'perfect'|'crash'|'respawn'|'finish'|'hazard'|'brick'|'cannon'|'spring'|'trick'|'arcade-hit'|'arcade-pickup'|'arcade-item'|'arcade-smash';
export interface SimEvent {type:SimEventType;time:number;block:number;value?:number;detail?:string}
export interface CarState {tick:number;time:number;pos:Vec3;forward:Vec3;up:Vec3;right:Vec3;s:number;lateral:number;speed:number;sideSpeed:number;heading:number;pitch:number;roll:number;airborne:boolean;drift:number;boost:number;checkpoint:number;finished:boolean;crashed:boolean;respawnTimer:number;block:number;events:SimEvent[];lap?:number;laps?:number;totalDistance?:number;completedLaps?:number;lapTimes?:number[]}
export interface GhostSample {t:number;s:number;lateral:number;pos:Vec3;forward:Vec3;up:Vec3;roll:number;lap?:number;totalDistance?:number}
/** Repeated exact 120-Hz frames; playback expands only on demand. */
export interface InputRun {frame:InputFrame;count:number}
export interface Ghost {time:number;inputs:InputFrame[];inputRuns?:InputRun[];samples:GhostSample[];splits?:number[];laps?:number;lapTimes?:number[]}
export interface MedalTimes {author:number;gold:number;silver:number;bronze:number}
export type Medal='author'|'gold'|'silver'|'bronze'|'none';
export interface Settings {music:number;effects:number;quality:'auto'|'high'|'low';camera:'chase'|'hood'|'far';reducedMotion:boolean;colorblind:boolean;tilt:boolean;sensitivity:number;autoThrottle:boolean;steeringAssist:boolean;keys:Record<string,string>}
export const DEFAULT_SETTINGS:Settings={music:.45,effects:.8,quality:'auto',camera:'chase',reducedMotion:false,colorblind:false,tilt:false,sensitivity:1,autoThrottle:true,steeringAssist:true,keys:{left:'ArrowLeft',right:'ArrowRight',gas:'ArrowUp',brake:'ArrowDown',restart:'KeyR',respawn:'Enter',camera:'KeyC',pause:'Escape',hop:'Space',item:'KeyF'}};
export const EMPTY_INPUT:InputFrame={steer:0,throttle:0,brake:0,pitch:0,roll:0};
export const WORLD_NAMES:Record<WorldId,string>={kitchen:'Kitchen Chaos',yard:'Toy Yard',attic:'Attic Space',bath:'Bath Splash'};
