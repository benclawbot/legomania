import {createServer} from 'node:http';
import {Readable} from 'node:stream';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {LocalD1} from '../worker/local-db.mjs';
export async function serveOnline({port=0,db=new LocalD1()}={}){
 db.migrate();
 const {default:worker}=await import(pathToFileURL(resolve('dist/server/index.js')).href);
 const server=createServer(async(req,res)=>{
  try{
   const method=req.method||'GET',headers=new Headers();
   for(const [k,v] of Object.entries(req.headers)){if(v!=null)headers.set(k,Array.isArray(v)?v.join(', '):v);}
   const request=new Request('http://'+req.headers.host+req.url,{method,headers,...(method==='GET'||method==='HEAD'?{}:{body:Readable.toWeb(req),duplex:'half'})});
   const response=await worker.fetch(request,{DB:db});
   res.writeHead(response.status,Object.fromEntries(response.headers));
   if(response.body)Readable.fromWeb(response.body).pipe(res);else res.end();
  }catch(e){res.writeHead(500);res.end(String(e));}
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
 const origin='http://127.0.0.1:'+server.address().port;
 return {origin,db,close:()=>new Promise((resolve,reject)=>server.close(e=>{db.close();e?reject(e):resolve();}))};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){const app=await serveOnline({port:Number(process.env.PORT||4174)});console.log('Legomania production Worker + local SQLite:',app.origin);}
