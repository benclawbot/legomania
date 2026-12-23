import { bootGame } from './game/index';
const root=document.getElementById('app');
if(!root)throw new Error('Game container is missing.');
try { Promise.resolve(bootGame(root)).catch(showError); }
catch(e){showError(e);}
function showError(e:unknown){
  console.error(e);
  root!.replaceChildren();
  const title=document.createElement('h1'); title.textContent='Legomania could not start';
  const body=document.createElement('p'); body.textContent='Reload to try again. If it persists, enable WebGL or update your browser.';
  const retry=document.createElement('button');retry.textContent='Reload';retry.onclick=()=>location.reload();
  const error=document.createElement('pre');error.textContent=e instanceof Error?e.message:String(e);
  root!.style.cssText='padding:2rem;font-family:system-ui;max-width:36rem;margin:8vh auto';
  root!.append(title,body,retry,error);
}
