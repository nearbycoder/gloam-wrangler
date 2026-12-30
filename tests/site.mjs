// Exercise the public Pages paths and native media controls in an installed Chrome.
import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

const axe=createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const base=new URL(process.env.GLOAM_SITE||'http://127.0.0.1:41853/gloam-wrangler/');
const shots=process.env.GLOAM_SHOTS||'test-results';
await mkdir(shots,{recursive:true});
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--mute-audio']});
const errors=[];
let audits=0;
const snap=(page,name,fullPage=false)=>page.screenshot({path:shots+'/site-'+name+'.png',scale:'css',fullPage});
async function inspect(page,name){
  const issues=await page.evaluate(async()=>{
    const {violations}=await axe.run(document,{resultTypes:['violations']});
    return violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]);
  });
  if(issues.length)errors.push({name,issues});
  audits++;
}
async function open(width,height,touch){
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,
    reducedMotion:touch?'reduce':'no-preference',deviceScaleFactor:touch?1.5:1});
  p.setDefaultTimeout(10000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,200));});
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status());});
  p.on('request',req=>{
    const url=new URL(req.url());
    if(!['data:','blob:'].includes(url.protocol)&&!url.href.startsWith(base.href)&&url.origin!=='https://app.bloodhog.com')errors.push('outside site '+url.href);
  });
  await p.goto(base.href);
  await p.locator('#commands dl').first().waitFor();
  await p.evaluate(()=>document.fonts.ready);
  return p;
}
async function sizes(){
  const p=await open(1280,720,false);
  const views=[[320,568],[360,640],[390,844],[430,932],[480,320],[568,320],[667,375],[844,390],[915,412],
    [768,1024],[1024,768],[1280,720],[1440,900],[1920,1080],[2560,1440]];
  for(const [width,height] of views){
    await p.setViewportSize({width,height});
    await p.evaluate(()=>window.scrollTo(0,0));
    await p.waitForFunction(()=>document.querySelector('.painting').complete);
    const problems=await p.evaluate(()=>{
      const out=[];
      const buttons=[...document.querySelectorAll('.mast a,.mast button,.actions a,#wander,footer a')].filter(el=>el.getClientRects().length);
      const boxes=buttons.map(el=>el.getBoundingClientRect());
      if(document.documentElement.scrollWidth>innerWidth)out.push('page width');
      for(const [i,a] of boxes.entries()){
        const name=buttons[i].innerText||buttons[i].id;
        if(a.left<-.5||a.right>innerWidth+.5)out.push('edge '+name);
        if(buttons[i].closest('.actions')&&a.bottom>innerHeight+1)out.push('action below fold '+name);
        if(a.height<39)out.push('target size '+name);
        for(let j=0;j<i;j++){
          const b=boxes[j];
          if(Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+.8&&
             Math.min(a.right,b.right)>Math.max(a.left,b.left)+.8)out.push('overlap '+name);
        }
      }
      return out;
    });
    if(problems.length)errors.push({width,height,problems});
    if([320,568,844,1024,1440].includes(width))await snap(p,width+'x'+height);
  }
  await p.close();
  console.log('Checked',views.length,'almanac layouts');
}
async function swipe(p,selector){
  const session=await p.context().newCDPSession(p);
  const rect=await p.locator(selector).boundingBox();
  for(let n=0;n<12;n++){
    const x=rect.x+rect.width*(.82-.05*n),y=rect.y+rect.height*.5;
    await session.send('Input.dispatchTouchEvent',{type:n?'touchMove':'touchStart',touchPoints:[{x,y}]});
  }
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await session.detach();
}
async function journey(touch){
  const p=await open(touch?390:1366,touch?844:768,touch);
  const type=touch?'touch':'keyboard';
  const press=async query=>{
    const item=p.locator(query).first();
    if(touch)await item.tap();
    else await item.press('Enter');
  };
  const close=async id=>{
    if(touch)await press(id+' .close');
    else await p.keyboard.press('Escape');
    await p.locator(id).waitFor({state:'hidden'});
    await p.waitForFunction(()=>[...document.querySelectorAll('video,audio')].every(a=>a.paused));
  };
  const audit=label=>inspect(p,type+' '+label);
  await p.addScriptTag({path:axe});
  assert.equal(await p.locator('#motion').getAttribute('aria-pressed'),String(!touch));
  assert.equal(await p.locator('video').evaluate(v=>v.paused),true);
  await audit('almanac');
  await press('#motion');
  assert.equal(await p.locator('#motion').getAttribute('aria-pressed'),String(touch));
  await press('#motion');
  if(!touch)await press('#motion');
  if(touch){
    await press('#toggle');await audit('navigation');
    await press('#contents a');await p.locator('#contents').waitFor({state:'hidden'});
  }
  await press('#wander');
  assert.equal(await p.locator('#stars a').getAttribute('download'),'gloam-wrangler.webp');
  await audit('star chart');await snap(p,type+'-stars');
  await close('#stars');
  if(!touch)assert.equal(await p.evaluate(()=>document.activeElement.id),'wander');
  await press('.watch');
  await p.waitForFunction(()=>document.querySelector('video').currentTime>.24);
  const meta=await p.locator('video').evaluate(v=>[v.duration,v.videoWidth,v.videoHeight,v.textTracks.length,v.textTracks[0].mode,v.textTracks[0].cues.length]);
  assert.deepEqual(meta,[50,1280,720,1,'showing',13]);
  const transcript=await p.locator('video').evaluate(v=>[...v.textTracks[0].cues].map(c=>[c.startTime,c.endTime,c.text]));
  let before=0;
  for(const [start,end,caption] of transcript){
    assert.ok(start>before&&end>start&&end<=50);
    assert.ok(caption.length>6);before=end;
  }
  assert.equal(transcript.filter(c=>/^\[(AMOS|PEARL)\]/.test(c[2])).length,10);
  for(const [time,name] of [[9.6,'Ride a circle'],[46.6,'See you at sunup']]){
    await p.locator('video').evaluate((v,t)=>{v.pause();v.currentTime=t;},time);
    await p.waitForFunction(str=>{
      const v=document.querySelector('video');
      return !v.seeking && v.textTracks[0].activeCues[0]?.text.includes(str);
    },name);
    await snap(p,type+'-film-'+Math.floor(time));
  }
  await press('summary');
  assert.ok((await p.locator('#cinema details').textContent()).includes('that limp'));
  await audit('film');await close('#cinema');
  await p.locator('#shot').scrollIntoViewIfNeeded();
  if(touch)await swipe(p,'#shot');
  else await p.locator('#enlarge').press('ArrowRight');
  await p.waitForFunction(()=>document.querySelector('#plate-title').textContent==='Hare Creek');
  await press('#enlarge');await p.locator('#viewer').waitFor();await audit('viewer');
  for(let i=0;i<5;i++){
    await p.waitForFunction(()=>document.querySelector('#viewer img').naturalWidth===1600);
    if(touch)await press('#viewer .next');
    else await p.keyboard.press('ArrowRight');
  }
  assert.equal(await p.locator('#view-title').textContent(),'Hare Creek');
  await press('#viewer .prev');
  await close('#viewer');
  assert.equal(await p.locator('#plate-title').textContent(),'Bridle Wash');
  await p.locator('.specimens').scrollIntoViewIfNeeded();
  await p.waitForFunction(()=>[...document.querySelectorAll('article canvas')].every(c=>c.getContext('2d').getImageData(240,159,1,1).data[3]>0));
  await snap(p,type+'-full',true);
  for(let n=1;n<=4;n++){
    const selector='article:nth-child('+n+') .listen';
    await press(selector);
    await p.waitForFunction(sel=>document.querySelector(sel).classList.contains('playing'),selector);
    assert.equal(await p.locator('#record').isVisible(),n===4);
  }
  await audit('calls');
  await press('#record');await audit('bonus');
  await p.locator('#recording audio').evaluate(a=>a.play());
  await p.waitForFunction(()=>document.querySelector('#recording audio').currentTime>.05);
  await snap(p,type+'-song');await close('#recording');
  for(const [i,id] of ['keys','pointer','touch','pad'].entries()){
    if(touch||!i)await press('#'+id);
    else await p.keyboard.press('ArrowRight');
    assert.equal(await p.locator('#commands').getAttribute('aria-labelledby'),id);
    assert.equal(await p.locator('#commands dt').count(),14);
    assert.equal(await p.locator('#'+id).getAttribute('aria-selected'),'true');
  }
  await p.locator('#lesson').scrollIntoViewIfNeeded();
  await p.locator('#lesson .run:enabled').waitFor();
  await press('#coach');
  await p.waitForFunction(()=>!document.querySelector('#lesson audio').paused);
  assert.equal(await p.locator('#lesson q').innerText(),'Ride a circle. Cross your own trail.');
  await press('#coach');
  for(let i=0;i<4;i++){
    await press('#lesson .run');
    if(i===2)await snap(p,type+'-lesson');
  }
  assert.equal(await p.locator('#lesson output').innerText(),'Two home. One beacon lit.');
  assert.equal(await p.evaluate(()=>localStorage.length),0,'The lesson never writes a save');
  await audit('gamepad guide');
  assert.equal(await p.locator('a[href="https://buymeacoffee.com/nearbycoder"]').count(),1);
  assert.equal(await p.locator('a[href="https://github.com/nearbycoder/gloam-wrangler"]').count(),1);
  await press('.start');
  await p.waitForURL(new URL('play/',base).href);
  await p.locator('[data-action=start]').waitFor();
  await press('[data-action=start]');
  await p.locator('#health[role=img]').waitFor();
  await p.close();
  console.log(type,'completed almanac, film, gallery, calls, bonus, controls and first ride');
}
try{
  const response=await fetch(new URL('media/trailer-720.mp4',base),{headers:{Range:'bytes=0-65535'}});
  assert.equal(response.status,206);
  assert.equal(response.headers.get('content-type')?.split(';')[0],'video/mp4');
  const bytes=Buffer.from(await response.arrayBuffer());
  const moov=bytes.indexOf('moov'),mdat=bytes.indexOf('mdat');
  assert.ok(moov>0&&mdat>moov,'MP4 metadata must precede the first media bytes');
  await sizes();
  await journey(false);await journey(true);
  assert.deepEqual(errors,[]);
  console.log('Passed',audits,'almanac accessibility scans');
}finally{await browser.close();}
