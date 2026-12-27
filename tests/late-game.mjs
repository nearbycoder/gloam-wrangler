// Exercise the real resume path at a range of shapes. Every input save here
// comes from an ordinary winning run on the shipped WebAssembly module.
import {strict as assert} from 'node:assert';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {campaign} from './rider.mjs';
import {saveKey} from '../docs/play/engine.js';

const origin=process.env.GLOAM_SITE || 'http://127.0.0.1:41853/gloam-wrangler/';
const url=new URL('play/', origin).href;
const shots=process.env.GLOAM_SHOTS || 'test-results';
await mkdir(shots,{recursive:true});
const records={};
const {results}=campaign(false,14,(night,_,game)=>{
  if(night===7)records.lantern=game.snapshot();
  if(night===9)records.dawn=game.snapshot();
  if(night===12)records.roundup=game.snapshot();
});
assert.ok(results.every(row=>row.ok));
const errors=[];
const sizes=[[320,568],[360,640],[390,844],[568,320],[667,375],[736,360],[768,1024],[860,632],[1024,520],[1280,720],[1920,1080]];

async function check(page,title) {
  const problems=await page.evaluate(()=>{
    const overlap=(a,b)=>Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2 && Math.min(a.right,b.right)-Math.max(a.left,b.left)>2;
    const items=[...document.querySelectorAll('.ride-name,.goal,.hud-actions,.line-info,.actions,#spoken,#toast,#hint,.end-card h2,.end-card p,.end-actions,.camp-footer button,.camp-page header button,.balance')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
    let issues=[];
    for(let i=0;i<items.length;i++){
      const node=items[i];
      const box=node.getBoundingClientRect();
      const id=x=>x.id||x.className||x.tagName;
      if(box.left < -1 || box.right>innerWidth+1 || box.top < -1 || box.bottom>innerHeight+1 || node.clientWidth+2<node.scrollWidth)issues.push('overflow '+id(node));
      for(let j=0;j<i;j++)if(overlap(box,items[j].getBoundingClientRect()))issues.push('overlap '+id(node)+' / '+id(items[j]));
    }
    for(const el of document.querySelectorAll('.camp-main,.ranch-panel,.entry,.shop,.camp-page header,.ranch-panel nav,.entry,.scroll,.dialog,.end-card')){
      if(el.clientWidth+2<el.scrollWidth)issues.push('overflow '+el.className);
    }
    return issues;
  });
  if(problems.length){errors.push({title,problems});console.error(title,problems);}
}
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true,args:['--mute-audio']});
try {
  for(const [name,run] of Object.entries(records)){
    const page=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true});
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(([key,run])=>localStorage.setItem(key,JSON.stringify({run,prefs:{mute:true,reduced:true}})),[saveKey,run]);
    const button=act=>page.locator('[data-action="'+act+'"]').first();
    await page.goto(url);
    await button('start').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    await button('start').tap();
    if(name!=='dawn')await button('next').tap();
    await page.waitForTimeout(420);
    for(const [w,h] of sizes){
      await page.setViewportSize({width:w,height:h});
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      const id=name+'-'+w+'x'+h;
      await check(page,id);
      if([320,390,568,736,1280].includes(w))await page.screenshot({path:shots+'/'+id+'.png',scale:'css'});
    }
    if(name==='dawn'){
      await button('roundups').tap();
      for(const [w,h] of sizes){
        await page.setViewportSize({width:w,height:h});
        await page.locator('nav [data-action=tab][data-value="1"]').tap();
        await check(page,'range-'+w);
        await page.locator('nav [data-action=tab][data-value="3"]').tap();
        await check(page,'keepsakes-'+w);
        await page.locator('nav [data-action=tab][data-value="2"]').tap();
        await check(page,'journal-'+w);
      }
    }
    await page.close();
  }
} finally {await browser.close();}
assert.deepEqual(errors,[]);
console.log('PASS late objectives, homecoming and full ranch across '+sizes.length+' viewport sizes');
