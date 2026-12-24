import {ACTIVITIES,BUILDINGS,DISTRICTS,PORTALS,PRISMS,ROADS,SIZE,ground,SEA,type Point} from './world';
import type {DriveState} from './model';
const ink='#12223d';
/** Shared overhead cartography: the track and map read the same road and challenge coordinates. */
export function drawCountyMap(c:HTMLCanvasElement,s:DriveState,nav:Point|null,large:boolean,shared?:readonly string[],peers:Point[]=[]){
 const g=c.getContext('2d');if(!g)return;const cssW=c.clientWidth||144,cssH=c.clientHeight||112,d=Math.min(2,globalThis.devicePixelRatio||1),w=Math.round(cssW*d),h=Math.round(cssH*d);if(!w||!h)return;
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,cssW,cssH);
 const pad=large?12:4,k=Math.min((cssW-pad*2)/(SIZE.x*2),(cssH-pad*2)/(SIZE.z*2)),xy=(v:Point):[number,number]=>[cssW/2+v.x*k,cssH/2-v.z*k],rect=(x:number,z:number,ww:number,hh:number,col:string)=>{const [X,Y]=xy({x,z});g.fillStyle=col;g.fillRect(X,Y-hh*k,ww*k,hh*k)};
 g.fillStyle=ink;g.fillRect(0,0,cssW,cssH);
 rect(-216,-192,216,192,'#406e3b');rect(0,-192,216,192,'#986134');rect(0,0,216,192,'#37796f');rect(-216,0,216,192,'#52784e');
 for(let x=40;x<195;x+=8)for(let z=36;z<170;z+=8)if(ground(x+4,z+4)<SEA)rect(x,z,8,8,'#128fb5');
 g.lineCap='round';for(const r of ROADS){const a=xy(r.a),b=xy(r.b);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=large?'#1d3545':'#c1e4d1';g.lineWidth=Math.max(1,r.w*k*(large?.96:.55));g.stroke();if(large){g.lineWidth=Math.max(.65,k*.9);g.strokeStyle='#d6b971';g.stroke()}}
 if(large){for(const o of BUILDINGS)rect(o.x-o.hw,o.z-o.hd,o.hw*2,o.hd*2,'#49535f')}
 const marker=(v:Point,co:string,r:number,square=false)=>{const [X,Y]=xy(v);g.fillStyle=co;g.strokeStyle=ink;g.lineWidth=large?1.4:.4;g.beginPath();if(square)g.rect(X-r,Y-r,r*2,r*2);else g.arc(X,Y,r,0,Math.PI*2);g.fill();g.stroke()};
 if(large)for(const v of PRISMS)if(!(shared===undefined?s.progress.collectedIds:shared).includes(v.id))marker(v,'#ffe97a',2.4,true);
 for(const [i,a] of ACTIVITIES.entries()){marker(a.start,DISTRICTS[i].color,large?6:2.5);if(large){const [X,Y]=xy(a.start);g.fillStyle=ink;g.font='bold 9px sans-serif';g.textAlign='center';g.fillText(''+(i+1),X,Y+3)}}
 for(const v of PORTALS)marker(v,'#fbfaff',large?3.8:1.9,true);
 for(const v of peers)marker(v,'#ff58b2',large?4:2.2);
 if(nav){const a=xy(s),b=xy(nav);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle='#ffd530';g.setLineDash([3,4]);g.lineWidth=1.4;g.stroke();g.setLineDash([]);g.beginPath();g.arc(...b,large?9:4,0,Math.PI*2);g.stroke()}
 const [X,Y]=xy(s);g.save();g.translate(X,Y);g.rotate(s.yaw);const r=large?7.5:5;g.fillStyle='#fff';g.strokeStyle='#111d35';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-r*1.4);g.lineTo(r,r);g.lineTo(0,r*.54);g.lineTo(-r,r);g.closePath();g.fill();g.stroke();g.restore();
}
