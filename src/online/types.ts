import type {Vec3} from '../core/contracts';
export type RoomMode='race'|'roam';
export type RoomLaps=1|3|5;
export interface Appearance {body:number;color:string}
export interface RoomPose extends Appearance {
 pos:Vec3;forward:Vec3;up:Vec3;right:Vec3;time:number;s:number;totalDistance:number;
 speed:number;lateral:number;sideSpeed:number;heading:number;roll:number;pitch:number;
 boost:number;drift:number;lap:number;checkpoint:number;block:number;respawnTimer:number;
 airborne:boolean;crashed:boolean;finished:boolean;
}
export interface SeatSnapshot {id:number;name:string;ready:boolean;connected:boolean;left:boolean;seq:number;seenAt:number;pose:RoomPose|null;finishTime:number|null}
export interface RoomSnapshot {code:string;trackId:string;laps:RoomLaps;mode:RoomMode;serverTime:number;startAt:number|null;expiresAt:number;host:number;me:number;seats:SeatSnapshot[];collected:string[]}
export interface CreateRoom {name:string;trackId:string;laps:RoomLaps;mode:RoomMode}
