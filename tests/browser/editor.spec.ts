import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';

type QAState={screen:string;course:string;car:{s:number;time:number;finished:boolean};result:{time:number}|null};
interface WorkshopQA {state:()=>QAState;step:(count:number)=>{screen:string;t:number;finished:boolean}}
async function runCurrentRace(page:Page){
  const result=await page.evaluate(()=>((window as unknown as {__legomania:WorkshopQA}).__legomania.step(180000)));
  expect(result.finished).toBe(true);expect(result.screen).toBe('results');
}
async function openWorkshop(page:Page){
  await page.goto('/?qa=1');
  // The QA bench is not part of the player-facing editor and may cover its narrow-screen actions.
  await page.locator('.lm-qabench[open] > summary').click();
  await expect(page.locator('.lm-qabench')).not.toHaveAttribute('open','');
  await page.getByRole('button',{name:'Track editor',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Track Workshop',exact:true})).toBeVisible();
}
test('creator builds, drives, certifies, shares and imports the same custom circuit',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await openWorkshop(page);const editor=page.locator('.lm-editor');
 await editor.getByRole('button',{name:'New',exact:true}).click();
 await expect(editor.locator('[data-action=drive]')).toBeDisabled();
 await editor.getByLabel('Track name',{exact:true}).fill('Harbour Hairpin');
 await editor.getByLabel('Track name',{exact:true}).press('Tab');
 await editor.getByLabel('Workshop world').selectOption('bath');
 await editor.getByLabel('Workshop track type').selectOption('sprint');
 for(const code of ['S','S','S','S','CK','R','S','S','FN'])await editor.locator('[data-insert="'+code+'"]').click();
 await expect(editor.locator('[data-action=drive]')).toBeEnabled();
 expect(await editor.locator('[data-block]').count()).toBe(10);
 await editor.locator('[data-block="5"]').click(); // CK selected
 await editor.locator('[data-action=in]').click();
 await editor.locator('[data-action=share]').click();
 await expect(editor.locator('[data-make-code]')).toBeDisabled();
 await editor.locator('[data-close-code]').click();
 await editor.locator('[data-action=try]').click();
 await runCurrentRace(page);await page.getByTestId('editor-return').click();
 await expect(editor.locator('[data-block="5"]')).toHaveAttribute('aria-current','true');
 await editor.locator('[data-action=share]').click();await expect(editor.locator('[data-make-code]')).toBeDisabled();await editor.locator('[data-close-code]').click();
 await editor.locator('[data-action=drive]').click();
 await runCurrentRace(page);await page.getByTestId('editor-return').click();
 await expect(editor.locator('[data-note]')).toContainText('certified');
 await editor.locator('[data-action=share]').click();await editor.locator('[data-make-code]').click();
 const codeBox=editor.locator('[data-code-box]');const code=await codeBox.inputValue();expect(code).toMatch(/^LM1\.[A-Za-z0-9_-]+$/);
 await codeBox.fill('LM3.bad');await editor.locator('[data-import-code]').click();await expect(editor.locator('[data-code-msg]')).toContainText('unsupported version');
 await codeBox.fill(code);await editor.locator('[data-import-code]').click();
 await expect(editor.locator('[data-name]')).toHaveValue('Harbour Hairpin');await expect(editor.getByLabel('Workshop world')).toHaveValue('bath');expect(await editor.locator('[data-block]').count()).toBe(10);
 await expect(editor.locator('[data-note]')).toContainText('Imported Harbour Hairpin');
 await editor.locator('[data-action=share]').click();await expect(editor.locator('[data-make-code]')).toBeDisabled();
 await expect(editor.locator('[data-certified]')).toContainText('Imported author medal');
 expect(errors).toEqual([]);
});
test('snap controls change actual geometry, validation and history without losing the selected piece',async({page})=>{
 await openWorkshop(page);const e=page.locator('.lm-editor');
 await e.locator('[data-action=new]').click();await e.locator('[data-insert=S]').click();
 await e.locator('[data-insert=R]').click();await e.locator('[data-action=flip]').click();
 await expect(e.locator('[data-selected]')).toContainText('Left turn');
 await e.locator('[data-action=rot]').click();await expect(e.locator('[data-note]')).toContainText('90°');
 await e.locator('[data-action=bend-r]').click();await expect(e.locator('[data-selected]')).toContainText('Left turn');expect(await e.locator('[data-block]').count()).toBe(4);
 await e.locator('[data-action=undo]').click();expect(await e.locator('[data-block]').count()).toBe(3);await e.locator('[data-action=redo]').click();expect(await e.locator('[data-block]').count()).toBe(4);
 await expect(e.locator('[data-action=drive]')).toBeDisabled();
 await e.getByRole('button',{name:'Stunts',exact:true}).click();await e.locator('[data-insert=J3]').click();
 await e.getByRole('button',{name:'Road',exact:true}).click();await e.locator('[data-insert=FN]').click();
 await expect(e.locator('[data-action=drive]')).toBeDisabled();await expect(e.locator('[data-errors]')).toContainText(/run.up|approach/i);
 await expect(e.locator('canvas')).toBeVisible();const box=await e.locator('canvas').boundingBox();expect(box!.height).toBeGreaterThan(60);expect(box!.width).toBeGreaterThan(100);
 const size=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:window.innerWidth}));expect(size.scroll).toBeLessThanOrEqual(size.viewport+1);
});

test('closed circuit template and LM2 creator certification preserve actual closed mode',async({page})=>{
 await openWorkshop(page);const e=page.locator('.lm-editor');
 await e.getByLabel('Workshop circuit template').selectOption('Y2');
 await expect(e.locator('[data-gauge]')).toContainText('CLOSED LOOP');
 await expect(e.locator('[data-gauge]')).toContainText('/640 PIECES');
 await expect(e.locator('[data-name]')).toHaveValue('Timberline Bowl');
 await e.locator('[data-action=undo]').click();await expect(e.locator('[data-name]')).not.toHaveValue('Timberline Bowl');
 await e.getByLabel('Workshop circuit template').selectOption('rookie');
 await expect(e.locator('[data-gauge]')).toContainText('CLOSED LOOP');
 await e.locator('[data-action=drive]').click();await runCurrentRace(page);
 await page.getByTestId('editor-return').click();
 await e.locator('[data-action=share]').click();await e.locator('[data-make-code]').click();
 const code=await e.locator('[data-code-box]').inputValue();expect(code).toMatch(/^LM2\.[A-Za-z0-9_-]+$/);
 await e.locator('[data-import-code]').click();await expect(e.locator('[data-gauge]')).toContainText('CLOSED LOOP');
 await expect(e.locator('[data-note]')).toContainText('Imported Festival Rookie Circuit');
});
