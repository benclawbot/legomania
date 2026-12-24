/** Shared by the client and room authority; no rendering or browser dependencies. */
export const PRISMS=[[-108,-129],[-108,-83],[-62,-64],[-146,-129],[-162,-41],[-60,-105],
[52,-104],[82,-134],[140,-84],[124,-49],[35,-50],[161,-16],[60,56],[83,88],[118,108],[143,116],[164,63],[129,155],
[-108,48],[-89,77],[-87,113],[-135,145],[-157,87],[-37,82]].map(([x,z],i)=>({id:'prism-'+String(i+1).padStart(2,'0'),x,z}));
export const PRISM_IDS=new Set(PRISMS.map(v=>v.id));
export const COLLECT_RADIUS=3.7;
