/** Run AFTER vite build. Sites Worker ESM bundle keeps web assets embedded
 * (the provider's Worker ESM starter does not expose a static binding).
 * The source hosting manifest must use the existing Site ID and D1 DB. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {build} from 'esbuild';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),dist=path.join(root,'dist');
const mimes={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.ico':'image/x-icon','.json':'application/json','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.wasm':'application/wasm','.mp3':'audio/mpeg','.wav':'audio/wav'};
const assets=Object.create(null);
async function walk(dir){
 for(const e of await fs.readdir(dir,{withFileTypes:true})){
  if(!e.isFile()&&!e.isDirectory())throw Error('Unexpected artifact type '+e.name);
  const file=path.join(dir,e.name),rel=path.relative(dist,file).split(path.sep).join('/');
  if(['server','drizzle','.openai'].includes(rel.split('/')[0]))continue;
  if(e.isDirectory()){await walk(file);continue;}
  const mime=mimes[path.extname(rel)];if(!mime)throw Error('Unknown static asset type '+rel);
  const b=await fs.readFile(file);assets[rel]={mime,etag:'"'+createHash('sha256').update(b).digest('hex')+'"',gzip:gzipSync(b,{level:9}).toString('base64')};
 }
}
await walk(dist);if(!assets['index.html'])throw Error('Missing frontend build.');
const manifestPath=path.join(root,'.openai','hosting.json');
let manifest;
try{manifest=JSON.parse(await fs.readFile(manifestPath,'utf8'));}catch{if(!process.argv.includes('--local'))throw Error('Use existing Site .openai/hosting.json, remove static and declare "d1":"DB" before packaging.');}
if(manifest&&(!manifest.project_id||manifest.static||manifest.d1!=='DB'))throw Error('Worker hosting must retain project_id, omit static and declare d1=DB');
await fs.mkdir(path.join(dist,'server'),{recursive:true});
const result=await build({entryPoints:[path.join(root,'worker/index.mjs')],bundle:true,platform:'neutral',target:'es2022',format:'esm',minify:true,write:false,plugins:[{name:'embed-current-assets',setup(build){
 build.onResolve({filter:/^virtual:legomania-assets$/},()=>({path:'embedded',namespace:'legomania'}));
 build.onLoad({filter:/.*/,namespace:'legomania'},()=>({contents:'export const assets='+JSON.stringify(assets)+';',loader:'js'}));
}}]});
const code=result.outputFiles[0].contents,compressed=gzipSync(code,{level:9}).length;
if(compressed>3*1024*1024||code.length>10*1024*1024)throw Error('Worker exceeds conservative free-size budget: '+compressed+' gzip bytes. Reduce assets before deployment.');
await fs.writeFile(path.join(dist,'server/index.js'),code);
await fs.cp(path.join(root,'drizzle'),path.join(dist,'drizzle'),{recursive:true});
if(manifest){await fs.mkdir(path.join(dist,'.openai'),{recursive:true});await fs.writeFile(path.join(dist,'.openai/hosting.json'),JSON.stringify(manifest,null,2)+'\n');}
console.log('Worker ESM:',Object.keys(assets).length,'embedded assets;',code.length,'source bytes;',compressed,'gzip bytes; ordered D1 migration included.');
