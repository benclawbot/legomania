import {handleRooms} from './rooms.mjs';
import {assets} from 'virtual:legomania-assets';
const notFound=()=>new Response('Not found',{status:404,headers:{'content-type':'text/plain','x-content-type-options':'nosniff'}});
function serveStatic(req){
 if(req.method!=='GET'&&req.method!=='HEAD')return new Response('Method not allowed',{status:405});
 const u=new URL(req.url),path=u.pathname==='/'?'index.html':u.pathname.slice(1);
 if(!Object.hasOwn(assets,path))return notFound();
 const file=assets[path],headers=new Headers({'content-type':file.mime,'etag':file.etag,'vary':'Accept-Encoding','x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin','cache-control':path==='index.html'?'no-cache':/^assets\/.+-[A-Za-z0-9_-]{8,}\./.test(path)?'public, max-age=31536000, immutable':'public, max-age=300'});
 if(req.headers.get('if-none-match')===file.etag)return new Response(null,{status:304,headers});
 const gzip=/(?:^|,)\s*gzip\s*(?:;\s*q=(?!0(?:\.0*)?(?:,|$))[^,]*)?(?:,|$)/i.test(req.headers.get('accept-encoding')||'');
 if(gzip)headers.set('content-encoding','gzip');
 if(req.method==='HEAD')return new Response(null,{headers});
 const bytes=Uint8Array.from(atob(file.gzip),c=>c.charCodeAt(0));
 // Workers can send already-compressed asset bytes; browsers without gzip get
 // the same bytes decoded by the web-standard streaming decompressor.
 const body=gzip?bytes:new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(body,{headers,encodeBody:'manual'});
}
export default {async fetch(req,env){
 const path=new URL(req.url).pathname;
 if(path.startsWith('/api/rooms/'))return handleRooms(req,env?.DB);
 return serveStatic(req);
}};
