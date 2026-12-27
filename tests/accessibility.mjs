import {chromium} from 'playwright-core';
import {strict as assert} from 'node:assert';
import {createRequire} from 'node:module';
import {campaign} from './rider.mjs';
import {saveKey} from '../docs/play/engine.js';
const url=new URL('play/',process.env.GLOAM_SITE||'http://127.0.0.1:41853/gloam-wrangler/').href;
const axe=createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true,args:['--mute-audio']});
const problems=new Map();
let screens=0;
async function check(page,name) {
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(90);
  const issues=await page.evaluate(async()=>{
    const {violations}=await axe.run(document,{resultTypes:['violations']});
    return violations.map(v=>({id:v.id,help:v.help,targets:v.nodes.map(n=>n.target.join(' ')).slice(0,4),detail:v.nodes[0].failureSummary}));
  });
  for(const issue of issues) {
    const key=issue.id+issue.targets;
    if(!problems.has(key))problems.set(key,{...issue,screens:[]});
    problems.get(key).screens.push(name);
  }
  screens++;
}
const {game}=campaign(false);
const run=game.snapshot();
let finish;
campaign(false,10,(i,_,g)=>{if(i===9)finish=g.snapshot();});
try {
  for (const touch of [false,true]){
    const page=await browser.newPage({viewport:touch?{width:360,height:740}:{width:1280,height:720},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
    await page.addInitScript(([key,run,finish])=>{
      localStorage.setItem(key,JSON.stringify({run:location.hash==='#dawn'?finish:run,prefs:{mute:true}}));
    },[saveKey,run,finish]);
    const button=(name,value)=>page.locator((name==='tab'?'nav ':'')+'[data-action="'+name+'"]'+(value==null?'':'[data-value="'+value+'"]')).first();
    const go=async(name,value)=>{if(touch)await button(name,value).tap();else await button(name,value).click();};
    const inspect=title=>check(page,(touch?'touch ':'desktop ')+title);
    await page.goto(url);
    await page.addScriptTag({path:axe});
    await button('start').waitFor();
    await inspect('title');
    for(const name of ['guide','options']) {
      await go(name);await inspect(name);await go('back');
    }
    await go('start');await inspect('camp');
    for(const [i,tab] of ['saddlery','range','journal','keepsakes'].entries()) {
      await go('tab',i);await inspect(tab);
    }
    if(touch)await go('next');else await button('next').press('Enter');
    await button('pause').waitFor();
    assert.equal(await page.locator('#health').getAttribute('role'),'img');
    if(!touch)await page.getByRole('button',{name:'Cut R',exact:true}).waitFor();
    await inspect('roundup');
    await go('map');await inspect('map');
    await go('mapCancel');await go('pause');await inspect('pause');
    await go('leave');await inspect('leave');
    await page.evaluate(()=>location.hash='dawn');
    await page.reload();await page.addScriptTag({path:axe});
    await go('start');await button('roundups').waitFor();await inspect('homecoming');
    await page.close();
  }
} finally {await browser.close();}
if(problems.size)console.error(JSON.stringify([...problems.values()],null,2));
assert.equal(problems.size,0);
console.log('PASS axe-core on '+screens+' menu and ride views, keyboard and touch');
