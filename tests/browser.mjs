// Run against npm run dev. No save or game state is injected into the game.
import {chromium} from 'playwright-core';
import {mkdir} from 'node:fs/promises';
import {strict as assert} from 'node:assert';
import {Camera} from '../docs/play/country.js';

const origin=process.env.GLOAM_SITE||'http://127.0.0.1:41853/gloam-wrangler/';
const url=new URL('play/',origin).href;
const destination=process.env.GLOAM_SHOTS||'test-results';
await mkdir(destination,{recursive:true});
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true,args:['--mute-audio']});
const errors=[];
const snap=(page,name)=>page.screenshot({path:destination+'/'+name+'.png',scale:'css',animations:'disabled'});
const action=(name,value)=>'[data-action="'+name+'"]'+(value===undefined?'':'[data-value="'+value+'"]');
const visible=(page,query,timeout=6000)=>page.locator(query).first().waitFor({state:'visible',timeout});
async function open(w,h,touch=false,init) {
  const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:touch?1.75:1,hasTouch:touch,isMobile:touch});
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,200));});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status());});
  if(init)await page.addInitScript(init);
  await page.goto(url);
  await visible(page,action('start'));
  await page.evaluate(()=>document.fonts.ready);
  return page;
}
async function assertScreen(page,name) {
  const problems=await page.evaluate(()=>{
    const issues=[];
    const rect=e=>e.getBoundingClientRect();
    const nodes=[...document.querySelectorAll('#hud button, #scene :is(button, a, h1, h2), .camp-brand, .goal, #hint')];
    const visible=nodes.filter(el=>el.getClientRects().length);
    for(const node of visible){
      const b=rect(node);
      if(b.left< -1||b.right>innerWidth+1)issues.push('horizontal overflow '+node.textContent.slice(0,20));
      if(!node.closest('.dialog')&&(b.top< -1||b.bottom>innerHeight+1))issues.push('vertical overflow '+node.textContent.slice(0,20));
    }
    for(const el of document.querySelectorAll('.dialog,.camp-main,.shop,.entry,.title-copy,.ranch-panel,.scroll,.end-card')){
      if(el.scrollWidth>el.clientWidth+2)issues.push(el.className+' overflow '+(el.scrollWidth-el.clientWidth));
    }
    if(document.body.dataset.mode==='title'){
      const controls=visible.filter(e=>e.matches('button, a, h1'));
      for(let i=0;i<controls.length;i++)for(let j=i+1;j<controls.length;j++){
        const a=rect(controls[i]),b=rect(controls[j]);
        if(Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>3&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>3)
          issues.push('overlap '+controls[i].textContent+' / '+controls[j].textContent);
      }
    }
    return issues;
  });
  if(problems.length)errors.push({name,problems});
  await snap(page,name);
}

async function standardPad() {
  const page=await open(1280,720,false,()=>{
    const pad={axes:[0,0,0,0],connected:true,mapping:'standard',id:'Virtual standard gamepad',buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
    Object.defineProperty(navigator,'getGamepads',{value:()=>[pad,null,null,null]});
    const raf=()=>new Promise(requestAnimationFrame);
    window.pad=pad;
    window.tapButton=async i=>{
      pad.buttons[i].pressed=true;pad.buttons[i].value=1;
      await raf();await raf();
      pad.buttons[i].pressed=false;pad.buttons[i].value=0;
      await raf();await raf();
    };
    window.choose=async sel=>{
      for(let n=0;n<32;n++){
        if(document.activeElement?.matches(sel)){await window.tapButton(0);return;}
        await window.tapButton(5);
      }
      throw Error('Could not reach '+sel+' from the controller');
    };
  });
  const tap=i=>page.evaluate(i=>window.tapButton(i),i);
  const select=(name,value)=>page.evaluate(s=>window.choose(s),action(name,value));
  const axes=(x=0,y=0)=>page.evaluate(([x,y])=>{window.pad.axes=[x,y,0,0];},[x,y]);
  try{
    await tap(13);
    await select('guide');
    await visible(page,'.guide-page');
    for(let k=0;k<5;k++)await tap(13);
    assert.ok(await page.locator('.scroll').evaluate(el=>el.scrollTop>0));
    await assertScreen(page,'pad-guide');
    await tap(1);
    await select('options');
    await select('toggle','simple');
    assert.equal(await page.locator(action('toggle','simple')).getAttribute('aria-checked'),'true');
    await select('toggle','simple');
    for(let n=0;n<15;n++){
      if(await page.evaluate(()=>document.activeElement.dataset.range==='volume'))break;
      await tap(5);
    }
    await tap(14);
    assert.equal(await page.locator('[data-range=volume]').inputValue(),'75');
    await tap(15);await tap(1);
    await tap(9);
    await visible(page,'#quota');
    await page.waitForTimeout(480);
    await tap(3);await visible(page,'#chart');await axes(.78,.4);await page.waitForTimeout(226);await axes();
    await tap(0);await tap(4);await tap(0);await tap(2);await assertScreen(page,'pad-map');await tap(1);
    await tap(2);await tap(1);
    await page.evaluate(async()=>{
      // Steer one full turn with a live stick. The angular velocity here
      // matches a 166 yard radius at a trot. Steering has normal inertia.
      const raf=()=>new Promise(requestAnimationFrame);
      const start=await raf();
      for(let now=start;now-start<5160;now=await raf()){
        const t=Math.PI+(now-start)*.001*210/166;
        window.pad.axes=[-Math.sin(t),Math.cos(t),0,0];
      }
      window.pad.axes=[0,0,0,0];
    });
    await page.waitForFunction(()=>document.querySelector('#led')?.textContent.startsWith('2'),null,{timeout:2000});
    await snap(page,'pad-catch');
    await axes(-1,0);await page.waitForTimeout(610);await axes();
    await visible(page,'.camp-page');
    await assertScreen(page,'pad-camp');
    await select('buy',0);
    await select('tab',1);
    await select('select',5);
    await select('assign',16);
    await assertScreen(page,'pad-job');
    assert.equal(await page.locator(action('select',5)).getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator(action('assign',16)).getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator(action('assign',15)).getAttribute('aria-pressed'),'false');
    await select('tab',3);
    await select('item',0);
    await assertScreen(page,'pad-lost');
    await select('tab',2);await select('replay',0);
    await tap(9);await select('leave');await select('abandon');
    await select('next');await axes(.85,.3);await page.waitForTimeout(250);await axes();
    await tap(9);await select('retry');await tap(9);await tap(1);
    await tap(9);await select('title');await page.reload();
    await visible(page,action('start'));await tap(0);
    await visible(page,'.ride-name');
    assert.match(await page.locator('.ride-name').textContent(),/Lantern Bend/);
    await tap(9);await select('options');await select('resetAsk');await tap(1);
    await select('resetAsk');await select('reset');
    assert.match(await page.locator(action('start')).textContent(),/Saddle up/);
    console.log('PASS standard gamepad, live stick lasso, guide, settings, purchases, roles, journal, pause, retry, save, erase');
  }catch(e){await snap(page,'error-pad');throw e;}finally{await page.context().close();}
}

async function run(){
  const list=process.argv.slice(2);
  const tests={pad:standardPad,mouse:()=>pointer(1280,720,false),touch:()=>pointer(390,844,true),landscape:()=>pointer(736,360,true),keyboard,map:mapTest,storage,audio:elementAudio,viewports};
  for(const name of list.length?list:Object.keys(tests))await tests[name]();
  assert.deepEqual(errors,[]);
}
try {await run();}finally{await browser.close();}


// CDP emits native touchscreen sequences in a mobile Chrome context.
// Mouse uses Playwright's mouse API and the exact same drawn route.
async function trace(page,w,h,touch) {
  const cam=new Camera();
  cam.fit(w,h);cam.follow({x:w<h?466:289,y:400},1);
  const cdp=touch?await page.context().newCDPSession(page):null;
  const send=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[{x:point.x,y:point.y,id:12,radiusX:5,radiusY:5,force:.75}]:[]});
  for(let i=0;i<=42;i++) {
    const a=Math.PI+i*2*Math.PI/42;
    const pt=cam.point({x:466+177*Math.cos(a),y:400+177*Math.sin(a)});
    if(touch)await send(i?'touchMove':'touchStart',pt);
    else {
      await page.mouse.move(pt.x,pt.y);
      if(i===0)await page.mouse.down();
    }
  }
  if(touch)await send('touchEnd');else await page.mouse.up();
  await page.waitForFunction(()=>document.querySelector('#led')?.textContent.startsWith('2'),null,{timeout:8300});
  await page.waitForTimeout(460);
  cam.follow({x:289,y:400},1,true);
  const {x,y}=cam.point({x:148,y:400});
  if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
  await visible(page,'.camp-page',6200);
}
async function pointer(w,h,touch) {
  const name=touch?'touch-'+w:'mouse';
  const page=await open(w,h,touch);
  const click=async (cmd,value)=>{
    const button=page.locator(action(cmd,value)).first();
    if(touch)await button.tap({timeout:2600});else await button.click({timeout:2600});
  };
  try {
    await assertScreen(page,name+'-title');
    await click('guide');await assertScreen(page,name+'-guide');await click('back');
    await click('options');await click('toggle','reduced');await click('toggle','assist');
    await assertScreen(page,name+'-options');await click('toggle','assist');await click('toggle','reduced');
    await click('back');await click('start');
    await page.waitForTimeout(510);
    await assertScreen(page,name+'-start');
    await click('pause');await assertScreen(page,name+'-pause');await click('resume');
    await trace(page,w,h,touch);await assertScreen(page,name+'-camp');
    await click('buy',0);await click('tab',1);await click('select',5);await click('assign',17);
    await page.waitForTimeout(200);
    await assertScreen(page,name+'-role');
    await click('tab',3);await click('item',0);
    await assertScreen(page,name+'-keepsakes');
    await click('tab',2);await assertScreen(page,name+'-journal');
    await click('next');await click('whistle');await click('spur');
    if(touch)await page.touchscreen.tap(w*.82,h*.51);else await page.mouse.click(w*.81,h*.46);
    await page.waitForTimeout(630);
    await assertScreen(page,name+'-ride');
    await click('cut');await click('pause');await click('retry');await click('whistle');
    await page.evaluate(()=>dispatchEvent(new Event('blur')));
    await visible(page,'.pause-page');
    await page.reload();await visible(page,action('start'));await click('start');
    assert.match(await page.locator('.ride-name').textContent(),/Lantern Bend/);
    await click('pause');await click('leave');await click('back');await click('resume');
    console.log('PASS '+name+' '+w+'×'+h+', real drawn route, camp, upgrades, assigned guard, retries, blur and restore');
  }catch(e){await snap(page,'error-'+name);throw e;}finally{await page.context().close();}
}

async function keyboard() {
  const page=await open(1440,900);
  const tap=k=>page.keyboard.press(k);
  const choose=async(name,value)=>{
    const sel=action(name,value);
    for(let k=0;k<30;k++){
      if(await page.evaluate(s=>document.activeElement.matches(s),sel)){await tap('Enter');return;}
      await tap('Tab');
    }
    throw Error('Keyboard could not reach '+sel);
  };
  try {
    await tap('Enter');await visible(page,'#quota');
    await tap('q');await visible(page,'#chart');await page.keyboard.down('Space');
    await page.keyboard.down('d');await page.waitForTimeout(320);await page.keyboard.up('d');await page.keyboard.up('Space');
    await tap('Backspace');await tap('r');await tap('Enter');
    await tap('m');await tap('m');
    await tap('p');await choose('options');await choose('toggle','captions');
    await tap('Escape');await tap('Escape');
    await page.waitForTimeout(370);
    for(const [code,ms] of [['w',850],['d',1460],['s',1540],['a',1480],['w',1050]]) {
      await page.keyboard.down(code);await page.waitForTimeout(ms);await page.keyboard.up(code);
    }
    await page.waitForFunction(()=>document.querySelector('#led')?.textContent.startsWith('2'),null,{timeout:1200});
    await snap(page,'keys-catch');
    await page.keyboard.down('ArrowLeft');await page.waitForTimeout(745);await page.keyboard.up('ArrowLeft');
    await visible(page,'.camp-page');await choose('buy',0);await choose('tab',1);
    await choose('select',5);await choose('assign',17);await choose('next');
    await tap('e');await tap('r');await tap('Escape');await choose('retry');
    await tap('Tab');await visible(page,'.pause-page');
    await choose('title');await tap('Enter');await visible(page,'#quota');
    console.log('PASS keyboard-only rectangular lasso, arrows, WASD, volume, camp, roles and pause');
  }catch(e){await snap(page,'error-keys');throw e;}finally{await page.context().close();}
}

async function storage() {
  for(const scenario of ['denied','broken','null']){
    const deny=scenario==='denied';
    const page=await open(800,600,false,deny?()=>{
      Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Test storage denied','SecurityError');}});
      Object.defineProperty(navigator,'getGamepads',{value(){throw new DOMException('Test disabled gamepads','SecurityError');}});
    }:scenario==='null'?()=>localStorage.setItem('nearbycoder.gloam-wrangler.v1','null')
      :()=>localStorage.setItem('nearbycoder.gloam-wrangler.v1','broken'));
    assert.match(await page.locator('.save-label').textContent(),deny?/storage blocked/:/Unreadable save/);
    await page.keyboard.press('Enter');await visible(page,'#quota');
    await page.keyboard.press('e');await page.keyboard.press('Escape');
    await visible(page,'.pause-page');await page.keyboard.press('Escape');await visible(page,'#quota');
    if(!deny)assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('nearbycoder.gloam-wrangler.v1')).run.v),1);
    await page.context().close();
  }
  console.log('PASS blocked storage and denied controller API, corrupt save recovery');
}

// Keep the browser's real media decoder and clocks, but simulate a browser
// without Web Audio. Record which HTML media elements actually start playing.
async function elementAudio(){
  const page=await open(800,600,false,()=>{
    for(const name of ['AudioContext','webkitAudioContext']){
      Object.defineProperty(window,name,{value:undefined});
    }
    const original=HTMLMediaElement.prototype.play;
    window.heard=new Map();
    HTMLMediaElement.prototype.play=function(){
      const file=this.src.split('/').at(-1);
      this.addEventListener('playing',()=>window.heard.set(file,this),{once:true});
      return original.call(this);
    };
  });
  try{
    await page.locator(action('start')).click();
    await page.waitForFunction(()=>['voice','foley','switchgrass','wind'].every(id=>heard.has(id+'.mp3')),null,{timeout:6000});
    await page.keyboard.press('m');
    assert.ok(await page.evaluate(()=>[...heard.values()].every(el=>el.muted)));
    await page.keyboard.press('m');
    await page.waitForFunction(()=>heard.get('voice.mp3').paused,null,{timeout:5200});
    const end=await page.evaluate(()=>heard.get('voice.mp3').currentTime);
    assert.ok(end>=3.6&&end<3.79,'First Amos clip ends in its own cue at '+end);
    assert.equal(await page.evaluate(()=>heard.get('switchgrass.mp3').muted),false);
    await page.evaluate(()=>dispatchEvent(new Event('blur')));
    await visible(page,'.pause-page');
    assert.ok(await page.evaluate(()=>[...heard.values()].every(el=>el.paused)));
    await page.locator(action('resume')).click();
    await page.waitForFunction(()=>!heard.get('switchgrass.mp3').paused);
    console.log('PASS HTML media fallback, first spoken cue boundary, mute, blur and resume');
  }finally{await page.context().close();}
}

async function viewports(){
  for(const [w,h] of [[320,568],[360,640],[412,915],[568,320],[667,375],[768,1024],[800,600],[1024,768],[1024,520],[1366,768],[1920,1080]]){
    const page=await open(w,h,w<=768);
    const click=name=>page.locator(action(name)).first().click({timeout:2700});
    await assertScreen(page,'screen-'+w+'x'+h+'-title');
    for(const name of ['guide','options']){
      await click(name);await assertScreen(page,'screen-'+w+'x'+h+'-'+name);
      await click('back');
    }
    await click('start');await page.waitForTimeout(410);
    await assertScreen(page,'screen-'+w+'x'+h+'-ride');
    await click('map');await page.waitForTimeout(80);
    await assertScreen(page,'screen-'+w+'x'+h+'-map');await click('mapCancel');
    await click('pause');await assertScreen(page,'screen-'+w+'x'+h+'-pause');
    await page.context().close();
  }
  console.log('Checked layout at eleven CSS viewport sizes');
}

async function mapTest(){
  const page=await open(360,780,true);
  const press=cmd=>page.locator(action(cmd)).first().tap();
  await press('start');await press('map');
  const chart=page.locator('#chart'),box=await chart.boundingBox();
  const mark=(x,y)=>page.touchscreen.tap(box.x+x*box.width/1300,box.y+y*box.height/800);
  await mark(540,440);await press('mapUndo');
  await mark(530,440);await press('mapClear');
  for(let i=0;i<=12;i++){
    const a=Math.PI+i*Math.PI/6;
    await mark(466+164*Math.cos(a),400+164*Math.sin(a));
  }
  await mark(151,400);
  await assertScreen(page,'map-route');
  await press('mapRide');
  await page.waitForTimeout(1475);
  await press('pause');
  await page.reload();await visible(page,action('start'));await press('start');
  await page.waitForTimeout(420);await snap(page,'map-resumed');
  await visible(page,'.camp-page',9100);
  assert.match(await page.locator('.tally').textContent(),/2 home/);
  await page.context().close();
  console.log('PASS map planning on a phone, undo, clear and accepted route across reload');
}
