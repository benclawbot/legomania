import {test,expect} from '@playwright/test';
test('new player configures a real rival race, finishes with an ordered six-car grid, no campaign records',async({page})=>{
 test.setTimeout(120_000);
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:390,height:844});await page.goto('/?qa=1');
 await expect(page.getByTestId('race-rivals')).toBeVisible();
 await page.locator('.lm-qabench > summary').click();
 await page.getByTestId('race-rivals').click();
 await expect(page.getByRole('button',{name:'Easy',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('button',{name:'3 rivals',exact:true})).toHaveAttribute('aria-pressed','true');await expect(page.getByRole('button',{name:'3 laps',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByTestId('rival-track').locator('option')).toHaveCount(12);
 await page.getByTestId('rival-track').selectOption('B3');await page.getByRole('button',{name:'Sport',exact:true}).click();
 await page.getByRole('button',{name:'5 rivals',exact:true}).click();await page.getByTestId('rivals-start').click();
 await expect(page.locator('.lm-app')).toHaveAttribute('data-mode','rivals');await expect(page.getByTestId('rival-position')).toContainText('/ 6');await expect(page.getByTestId('lap-counter')).toContainText('Lap 1 / 3');
 const midway=await page.evaluate(()=>{const q=(window as any).__legomania;q.step(510);return q.state();});
 expect(midway.course).toBe('B3');expect(midway.rivals.opponents).toBe(5);expect(midway.rivals.cars.every((c:any)=>c.tick>0&&c.speed>0)).toBeTruthy();
 expect(midway.renderer.rivalsSubmitted).toBe(5);expect(midway.renderer.rivalsVisible).toBeGreaterThan(0);
 await page.getByTestId('hud-pause').click();
 const a=await page.evaluate(()=>{const q=(window as any).__legomania;const tick=q.rivals().tick,car=q.state().car.tick;q.step(720);return [tick,q.rivals().tick,car,q.state().car.tick];});
 expect(a[0]).toBe(a[1]);expect(a[2]).toBe(a[3]);
 await page.getByTestId('resume').click();
 const end=await page.evaluate(()=>{const q=(window as any).__legomania;const end=q.runBot();return {end,state:q.state()};});
 expect(end.end.finished).toBe(true);expect(end.state.car.completedLaps).toBe(3);expect(end.state.car.lapTimes).toHaveLength(3);expect(end.state.medals).toBe(0);expect(end.state.best).toBeNull();
 expect(end.state.unlocked).toEqual(['kitchen']);
 const settle=page.getByTestId('rival-settle');await expect(settle).toBeVisible();await settle.click();
 await expect(page.getByTestId('lap-times').locator('span')).toHaveCount(3);await expect(page.getByTestId('rival-standings').locator('li[data-finish="finished"]')).toHaveCount(6,{timeout:60_000});
 const final=await page.evaluate(()=>(window as any).__legomania.state());
 expect(final.rivals.settled).toBe(true);expect(final.car.time).toBe(end.state.car.time);
 const times=final.rivals.standings.map((r:any)=>r.time as number);expect(times.every(Number.isFinite)).toBe(true);expect(times).toEqual([...times].sort((a,b)=>a-b));
 await page.getByTestId('retry').click();const restarted=await page.evaluate(()=>(window as any).__legomania.state());
 expect(restarted.course).toBe('B3');expect(restarted.rivals.opponents).toBe(5);expect(restarted.car.time).toBeLessThan(2);
 await page.getByTestId('hud-pause').click();await page.getByRole('button',{name:'Leave race'}).click();
 await expect(page.getByTestId('rival-track')).toHaveValue('B3');
 await page.getByRole('button',{name:'Main menu',exact:true}).click();await page.getByTestId('quick-race').click();
 expect(await page.evaluate(()=>{const q=(window as any).__legomania;q.step(420);return [q.rivals(),q.state().renderer.rivalsSubmitted,q.state().mode];})).toEqual([null,0,'campaign']);
 expect(errors).toEqual([]);
});

test('solo circuit cards support independent one and five-lap runs',async({page})=>{
 test.setTimeout(120_000);await page.goto('/?qa=1');
 await page.locator('.lm-qabench>summary').click();await page.getByTestId('world-tour').click();await page.getByTestId('track-K1').click();
 await page.getByRole('button',{name:'1 lap',exact:true}).click();await page.getByTestId('race-track').click();
 await expect(page.getByTestId('lap-counter')).toContainText('Lap 1 / 1');
 let a=await page.evaluate(()=>{const q=(window as any).__legomania;q.runBot();return q.state();});
 expect(a.car.completedLaps).toBe(1);expect(a.best).toBeCloseTo(a.car.time,6);
 await page.getByRole('button',{name:'World tour',exact:true}).click();await page.getByTestId('track-K1').click();
 await page.getByRole('button',{name:'5 laps',exact:true}).click();
 await expect(page.getByText('Personal best:',{exact:false})).toContainText('No run yet');
 await page.getByTestId('race-track').click();await expect(page.getByTestId('lap-counter')).toContainText('Lap 1 / 5');
 const b=await page.evaluate(()=>{const q=(window as any).__legomania;q.runBot();return q.state();});
 expect(b.car.completedLaps).toBe(5);expect(b.car.time).toBeGreaterThan(a.car.time*3);expect(b.medals).toBe(1);
 await expect(page.getByTestId('lap-times').locator('span')).toHaveCount(5);
});

test('festival title stays readable and navigable in portrait and compact landscape',async({page})=>{
 for(const viewport of [{width:390,height:844},{width:844,height:390}]){
  await page.setViewportSize(viewport);await page.goto('/');await expect(page.getByRole('heading',{name:'LEGOMANIA',exact:true})).toBeVisible();
  const brand=page.locator('.lm-festival-artpane img');await expect(brand).toBeVisible();
  expect(await brand.evaluate((im:HTMLImageElement)=>im.complete&&im.naturalWidth>1000)).toBe(true);
  await expect(page.getByText('Festival concept art',{exact:true})).toBeVisible();
  for(const name of ['Solo time trial','Race rivals','World tour','Garage','Daily Chaos','Party','Track editor','Controls']){
   const button=page.getByRole('button',{name,exact:true});await expect(button).toBeVisible();
   const box=await button.boundingBox();expect(box!.width).toBeGreaterThanOrEqual(34);
   expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(viewport.width+1);
  }
  const s=await page.evaluate(()=>({width:document.querySelector('.lm-festival-menu')!.scrollWidth,viewport:innerWidth}));expect(s.width).toBeLessThanOrEqual(s.viewport+1);
  await page.getByTestId('quick-race').focus();await page.keyboard.press('ArrowRight');await expect(page.getByTestId('race-rivals')).toBeFocused();await page.keyboard.press('Enter');
  await expect(page.getByRole('heading',{name:'Race rivals',exact:true})).toBeVisible();
 }
});
