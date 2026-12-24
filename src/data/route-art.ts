import type {BlockCode,Track} from '../core/contracts';

/** Authored roadside signatures. Stations are resolved onto gameplay blocks on the
 * *actual* ribbon, not positions guessed on a minimap. The renderer still applies
 * its multi-deck/shoulder clearance policy before placing scenery. */
export type LandmarkKind='bridge'|'sculpture'|'tower'|'wheel'|'gate'|'grandstand';
export interface RouteLandmark {key:string;name:string;kind:LandmarkKind;s:number;side:-1|1;color:number}
type Cue=readonly [name:string,kind:LandmarkKind,fraction:number,side:-1|1,color:number,code?:BlockCode];
const cues:Record<string,readonly Cue[]>={
 K1:[['Syrup Stack','tower',.17,-1,0xffa617],['Twin-Deck Crossing','bridge',.49,1,0xfc3f38],['Toaster Terrace','grandstand',.76,1,0x00b9ed]],
 K2:[['Marmalade Press','sculpture',.18,-1,0xff8636],['Preserve Jar Spiral','tower',.55,-1,0xec2864,'LOOP'],['Berry Mile','gate',.83,1,0x902eff]],
 K3:[['Rocket Grill','sculpture',.14,1,0xff5131,'TOAST'],['Booster Foundry','tower',.49,-1,0xffb426],['Double Ignition','gate',.76,1,0x05cde8,'LOOP']],
 Y1:[['Moat Ferris Wheel','wheel',.18,1,0xffbc2a],['Sandcastle Keep','tower',.43,1,0xf99e37],['Spring Garden','grandstand',.71,-1,0x20bb83,'SPRING']],
 Y2:[['Timber Mill','wheel',.18,-1,0xa8db36],['Double-Helix Lookout','tower',.48,-1,0x008f82,'LOOP'],['Sawmill Gate','gate',.79,1,0xffa838]],
 Y3:[['Fossil Claw','sculpture',.22,1,0x69d03d],['Quarry Winch','tower',.52,1,0xfe9b29,'CAN'],['Bone Bridge','bridge',.82,-1,0x37c8ef]],
 A1:[['Telescope Array','tower',.14,-1,0x29e5e5],['Moonfan Carousel','wheel',.49,1,0xbc67ff],['Meteor Gallery','grandstand',.78,-1,0xffbe41]],
 A2:[['Lunar Orrery','wheel',.14,1,0xefb033],['Brass Accelerator','gate',.48,1,0xff8549,'CAN'],['Umbra Relay','tower',.83,-1,0x875eff]],
 A3:[['Solar Relay','tower',.18,-1,0x36dcf4],['Satellite Dock','bridge',.52,-1,0x56afff],['Comet Gate','gate',.74,1,0xfb70ca,'LOOP']],
 B1:[['Marina Wheel','wheel',.17,1,0x2bd2e3],['Bathing Pavilion','grandstand',.49,1,0xf399c2],['Boardwalk Lighthouse','tower',.79,-1,0xff7738]],
 B2:[['Regatta Blimp Dock','tower',.21,-1,0x00bfd9],['Golden Duck','sculpture',.48,-1,0xffce29,'DUCK'],['Splash Channel','bridge',.70,1,0xf06bc1,'CAN']],
 B3:[['Overflow Gate','gate',.14,1,0x62d5ff],['Pump Impeller','wheel',.50,1,0xfe8239],['Vortex Observatory','tower',.80,-1,0xda56ff]]
};
export function routeLandmarks(t:Track):RouteLandmark[]{
 const marks=cues[t.meta.id];if(!marks||!t.blocks.length||!t.closed)return [];
 return marks.map(([name,kind,frac,side,color,code],i)=>{
   let s=t.length*frac;
   if(name==='Twin-Deck Crossing'){
     // Find the upper deck directly above the K1 start straight, which is
     // the X=0 axis. Do not confuse that underpass with the finish.
     let merit=Infinity;for(const p of t.samples)if(p.pos.y>=23.95&&p.ground&&Math.abs(p.forward.x)>.999){
       const m=Math.abs(p.pos.x);if(m<merit){merit=m;s=p.s;}
     }
   }else{
     const preferred=t.blocks.filter(b=>code?b.code===code:['S','CK','BR','BL','L','R'].includes(b.code));
     if(preferred.length){const b=preferred.reduce((a,b)=>Math.abs((a.start+a.end)/2-s)<Math.abs((b.start+b.end)/2-s)?a:b);s=(b.start+b.end)*.5;}
   }
   return{key:t.meta.id.toLowerCase()+'-'+(i+1),name,kind,s,side,color};
 });
}
