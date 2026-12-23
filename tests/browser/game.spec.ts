import {test,expect,type Page} from '@playwright/test';
import type {InputFrame} from '../../src/core/contracts';
type Driver={state:()=>{screen:string;course:string;renderer?:Record<string,unknown>;car:{time:number;speed:number}},step:(n:number,input?:InputFrame)=>{screen:string;t:number;finished:boolean},track:(id:string)=>string;runBot:(id?:string)=>{screen:string;finished:boolean;t:number};flush:()=>Promise<void>;reset:()=>void};
declare global{interface Window{__legomania:Driver}}
test('K1 normal entry, real-input bot, results, instant retry & campaign reload',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?qa=1&persist=1');
 await expect(page.getByTestId('quick-race')).toBeVisible();await page.getByTestId('quick-race').click();
 await expect(page.locator('.lm-app')).toHaveAttribute('data-screen','countdown');
 const result=await page.evaluate(()=>window.__legomania.runBot());expect(result.finished).toBe(true);expect(result.t).toBeGreaterThan(10);
 await expect(page.getByTestId('finish-time')).toBeVisible();await page.evaluate(()=>window.__legomania.flush());
 await page.getByTestId('retry').click();await expect(page.locator('.lm-app')).toHaveAttribute('data-screen','race');expect(await page.evaluate(()=>window.__legomania.state().car.time)).toBeLessThan(.35);
 await page.reload();await expect(page.getByTestId('world-tour')).toBeVisible();await page.getByTestId('world-tour').click();await page.getByTestId('track-K1').click();
 await expect(page.getByText('Personal best:',{exact:false})).toContainText(/\d+:\d+\.\d+/);expect(errors).toEqual([]);
});
test('all 12 campaign courses run from browser and four world screenshots',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?qa=1');
 await expect(page.getByTestId('quick-race')).toBeVisible();
 for(const id of ['K1','K2','K3','Y1','Y2','Y3','A1','A2','A3','B1','B2','B3']){
   await page.evaluate(id=>window.__legomania.track(id),id);await page.evaluate(()=>window.__legomania.step(700));
   if(id.endsWith('1'))await page.screenshot({path:'docs/screens/'+id+'.png'});
   const result=await page.evaluate(()=>window.__legomania.runBot());expect(result.finished,id).toBe(true);
 }
 expect(errors).toEqual([]);
});
test('brick lab templates, shapes, movement, stickers, undo, reload and render',async({page})=>{
 await page.goto('/?qa=1&persist=1');await page.getByRole('button',{name:'Garage',exact:true}).click();await page.getByTestId('brick-builder').click();
 await expect(page.getByTestId('customization')).toBeVisible();
 await page.getByTestId('custom-template').selectOption('2');await page.getByTestId('custom-load-template').click();
 await page.getByTestId('custom-add').click();await page.getByTestId('custom-shape').selectOption('wedge');
 await page.getByTestId('custom-sticker').selectOption('rocket');await page.getByTestId('custom-rotate').click();
 await page.locator('[data-num="x"]').fill('.5');await page.locator('[data-num="x"]').press('Tab');
 await page.locator('[data-color="#ed73b9"]').click();await page.getByRole('button',{name:'UNDO',exact:true}).click();await page.getByRole('button',{name:'REDO',exact:true}).click();
 await page.getByTestId('custom-driver').click();await page.getByTestId('custom-template').selectOption('1');await page.getByTestId('custom-load-template').click();
 await page.getByTestId('custom-sticker').selectOption('star');
 await page.getByTestId('custom-save').click();
 const build=await page.evaluate(()=>JSON.parse(localStorage.getItem('legomania.customBuild.v1')??'null'));expect(build.car.some((p:{shape:string;sticker:string;rotation:number;color:string})=>p.shape==='wedge'&&p.sticker==='rocket'&&p.rotation===90&&p.color==='#ed73b9')).toBeTruthy();expect(build.driver.some((p:{sticker:string})=>p.sticker==='star')).toBeTruthy();
 await page.reload();await page.getByTestId('quick-race').click();await page.evaluate(()=>window.__legomania.step(410));
 const d=await page.evaluate(()=>window.__legomania.state().renderer);
 expect(d).toMatchObject({customCarParts:build.car.length,customDriverParts:build.driver.length});expect((d?.stickerIds as string[])).toEqual(expect.arrayContaining(['rocket','star']));expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('legomania.customBuild.v1')??'null'))).toEqual(build);
 await page.screenshot({path:'docs/screens/custom-race.png'});
});
