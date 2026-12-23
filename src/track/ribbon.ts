import type {Track,TrackSample,Vec3} from '../core/contracts';

/** Physical ribbon check, independent of the plotted centreline. Each sampled
 * cross-section contributes both edges, including their banking and height.
 * The narrow phase uses the triangle separating-axis theorem. Coplanar
 * triangles need the additional in-plane edge normals. A 2 cm edge inset
 * permits exactly edge-to-edge tiles but never cuts a traversable lane.
 *
 * Coarse metre-scale road samples approximate the same geometric surface as
 * the rendering and suspension sampler, not the straight line between block
 * origins. Local neighbours on the ribbon must of course touch. */
type Tri=readonly [Vec3,Vec3,Vec3];
type Patch={id:number;s:number;block:number;a:Vec3;b:Vec3;c:Vec3;d:Vec3;lo:Vec3;hi:Vec3};
const minus=(a:Vec3,b:Vec3)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
const cross=(a:Vec3,b:Vec3)=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const dot=(a:Vec3,b:Vec3)=>a.x*b.x+a.y*b.y+a.z*b.z;
const edge=(a:TrackSample,l:number)=>({x:a.pos.x+l*a.right.x,y:a.pos.y+l*a.right.y,z:a.pos.z+l*a.right.z});
const lo=(a:Vec3,b:Vec3,c:Vec3,d:Vec3)=>({x:Math.min(a.x,b.x,c.x,d.x),y:Math.min(a.y,b.y,c.y,d.y),z:Math.min(a.z,b.z,c.z,d.z)});
const hi=(a:Vec3,b:Vec3,c:Vec3,d:Vec3)=>({x:Math.max(a.x,b.x,c.x,d.x),y:Math.max(a.y,b.y,c.y,d.y),z:Math.max(a.z,b.z,c.z,d.z)});
function separated(a:Tri,b:Tri,n:Vec3){
  const size=Math.abs(n.x)+Math.abs(n.y)+Math.abs(n.z);if(size<1e-9)return false;
  const a0=dot(a[0],n),a1=dot(a[1],n),a2=dot(a[2],n),b0=dot(b[0],n),b1=dot(b[1],n),b2=dot(b[2],n);
  const t=size*1e-7;
  return Math.max(a0,a1,a2)<Math.min(b0,b1,b2)-t||Math.max(b0,b1,b2)<Math.min(a0,a1,a2)-t;
}
function intersect(a:Tri,b:Tri){
  const ea=[minus(a[1],a[0]),minus(a[2],a[1]),minus(a[0],a[2])];
  const eb=[minus(b[1],b[0]),minus(b[2],b[1]),minus(b[0],b[2])];
  const na=cross(ea[0],ea[1]),nb=cross(eb[0],eb[1]);
  if(separated(a,b,na)||separated(a,b,nb))return false;
  for(const x of ea){
    if(separated(a,b,cross(na,x)))return false;
    for(const y of eb)if(separated(a,b,cross(x,y)))return false;
  }
  for(const y of eb)if(separated(a,b,cross(nb,y)))return false;
  return true;
}
const hits=(a:Patch,b:Patch)=>a.lo.x<=b.hi.x&&b.lo.x<=a.hi.x&&a.lo.y<=b.hi.y&&b.lo.y<=a.hi.y&&a.lo.z<=b.hi.z&&b.lo.z<=a.hi.z&&
  ([ [a.a,a.b,a.c],[a.a,a.c,a.d] ] as Tri[]).some(x=>([ [b.a,b.b,b.c],[b.a,b.c,b.d] ] as Tri[]).some(y=>intersect(x,y)));

export function ribbonIntersections(track:Pick<Track,'samples'|'width'|'length'|'closed'>):[number,number][]{
  const width=track.width/2-.02,cells=new Map<string,Patch[]>(),seen=new Set<string>(),bad:[number,number][]=[];
  let prev=track.samples[0],id=0;
  if(!prev)return bad;
  for(let i=1;i<track.samples.length;i++){
    const q=track.samples[i]!;
    if(q.ground===prev.ground&&q.block===prev.block&&q.s-prev.s<2&&i<track.samples.length-1)continue;
    const p=prev;prev=q;
    if(!p.ground||!q.ground||q.s-p.s<1e-8)continue;
    const a=edge(p,-width),b=edge(p,width),c=edge(q,width),d=edge(q,-width);
    const patch:Patch={id:id++,s:(p.s+q.s)/2,block:p.block,a,b,c,d,lo:lo(a,b,c,d),hi:hi(a,b,c,d)};
    const candidates=new Set<Patch>(),bins:string[]=[];
    for(let x=Math.floor(patch.lo.x/32);x<=Math.floor(patch.hi.x/32);x++)
      for(let z=Math.floor(patch.lo.z/32);z<=Math.floor(patch.hi.z/32);z++){
        const key=x+','+z;bins.push(key);
        for(const n of cells.get(key)??[])candidates.add(n);
      }
    for(const n of candidates){
      const ds=patch.s-n.s;
      // Non-neighbouring strips of the same loop/corkscrew must be checked.
      if(ds<23||(track.closed&&track.length-ds<23))continue;
      const pair=n.block+':'+patch.block;if(seen.has(pair))continue;
      if(hits(n,patch)){
        seen.add(pair);bad.push([n.block,patch.block]);if(bad.length>=12)return bad;
      }
    }
    for(const k of bins){const l=cells.get(k);if(l)l.push(patch);else cells.set(k,[patch]);}
  }
  return bad;
}
