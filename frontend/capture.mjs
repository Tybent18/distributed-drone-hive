import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

await mkdir('../assets/readme', {recursive:true});
await mkdir('../demos/webgl-frames', {recursive:true});
const browser = await chromium.launch({
 headless:true,args:['--use-gl=angle','--use-angle=swiftshader',
 '--enable-webgl','--enable-unsafe-swiftshader','--disable-gpu-sandbox']
});
const ids=['overview','bridge','multi','comms','energy','recovery'];
const errors=[];
try {
 for(const id of ids){
  const page=await browser.newPage({viewport:{width:1000,height:620},deviceScaleFactor:1});
  page.on('pageerror',e=>errors.push(id+': '+e.message));
  await page.goto('http://127.0.0.1:4173/?demo='+id+'&step=0&capture=1',{waitUntil:'networkidle'});
  await page.waitForTimeout(300);
  for(let step=0;step<6;step++){
   if(step>0){
    await page.getByTestId('demo-next').click();
    await page.waitForTimeout(180);
   }
   const label=await page.locator('.timeline-copy b').innerText();
   if(!label.includes('STAGE '+(step+1)+'/6'))throw new Error(id+': incorrect '+label);
   if([0,2,5].includes(step)) await page.screenshot({path:'../demos/webgl-frames/'+id+'-'+step+'.png'});
   if(step===3){
    await page.screenshot({path:'../assets/readme/colony-'+id+'.png'});
    if(id==='bridge')await page.screenshot({
      path:'../assets/readme/threejs-colony-console.png'
    });
   }
  }
  if(id==='overview'){
   await page.setViewportSize({width:1280,height:960});
   await page.getByRole('button',{name:'Inspect drones'}).click();
   const dialog=page.getByRole('dialog');
   for(const [role,file] of [['Queen','queen'],['Relay Handler','relay'],['Retriever','retriever'],['Worker','worker']]){
    await dialog.getByRole('button',{name:role,exact:true}).click();
    await dialog.getByRole('heading',{name:role,exact:true}).waitFor();
    await dialog.locator('canvas').waitFor();
    await page.waitForTimeout(700);
    await dialog.screenshot({path:'../assets/readme/colony-drone-'+file+'.png'});
   }
   await page.keyboard.press('Escape');
   await dialog.waitFor({state:'hidden'});
   await page.setViewportSize({width:390,height:844});
   await page.getByRole('button',{name:'Inspect drones'}).click();
   await dialog.getByRole('button',{name:'Queen',exact:true}).click();
   await dialog.locator('canvas').waitFor();
   await page.waitForTimeout(700);
   if(await dialog.evaluate(el=>el.scrollWidth>el.clientWidth))throw Error('Drone viewer overflow');
   await dialog.screenshot({path:'../assets/readme/colony-drone-mobile.png'});
   await dialog.getByRole('button',{name:/Close/}).click();
   await dialog.waitFor({state:'hidden'});
  }
  console.log('Captured six DISTINCT interactive event frames:',id);
  await page.close();
 }
 if(errors.length)throw new Error(errors.join('; '));
} finally {await browser.close()}
