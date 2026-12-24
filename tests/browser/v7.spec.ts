import {test,expect} from '@playwright/test';

test('V7 championship uses actual settled results and preserves previous progress',async({page})=>{
 test.setTimeout(180_000);await page.goto('/?qa=1&persist=1');
 await page.getByRole('button',{name:'Championships',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Championships'})).toBeVisible();
 await page.getByRole('button',{name:'Start cup',exact:true}).first().click();
 await expect(page.locator('.lm-app')).toHaveAttribute('data-mode','cup');
 for(let i=0;i<3;i++){
  const result=await page.evaluate(()=>{const q=(window as any).__legomania;const result=q.runBot();q.settleRivals();return result});
  expect(result.finished).toBe(true);
  await expect(page.getByTestId('cup-standings')).toBeVisible();
  if(i<2) await page.getByTestId('cup-next').click();
 }
 await expect(page.getByTestId('cup-final')).toBeVisible();await page.getByTestId('cups-back').click();
 await expect(page.locator('[data-cup="backyard"] button')).toBeEnabled();
 await page.reload();await page.getByRole('button',{name:'Championships',exact:true}).click();
 await expect(page.locator('[data-cup="backyard"] button')).toBeEnabled();
});
test('V7 free drive and online lobby open from the real title',async({page})=>{
 await page.goto('/?qa=1');
 await page.getByRole('button',{name:'Free drive',exact:true}).click();
 await expect(page.locator('.lm-app')).toHaveAttribute('data-screen','adventure');
 await expect(page.getByLabel('3D Prism County open world')).toBeVisible();
 await page.getByRole('button',{name:'Pause free drive'}).click();
 await page.getByRole('button',{name:'Return to festival'}).click();
 await page.getByRole('button',{name:'Online rooms',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Race with friends'})).toBeVisible();
});
