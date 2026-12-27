// A second complete browser run with only native emulated touch. Every entry
// is a route on the trail map, in survey yards. A pair is a single turn,
// a longer entry is a circle [x, y, radius, starting degrees, direction].
// The test does not import the game, edit storage or skip any rides.
import {chromium} from 'playwright-core';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';

const origin=process.env.GLOAM_SITE || 'http://127.0.0.1:41853/gloam-wrangler/';
const shots=process.env.GLOAM_SHOTS || 'test-results';
await mkdir(shots,{recursive:true});
const outings=[
  [[466,400,171,180,1],[151,400]],
  [[555,238,212,145,1],[1020,245,130,180,1],[152,492]],
  [[433,565,145,215,-1],[610,288,175,140,1],[143,480]],
  [[609,556,142,205,-1],[431,231,156,115,1],[151,520]],
  [[566,219,172,146,1],[422,560,167,253,1],[151,540]],
  [[438,553,160,225,1],[529,220,183,121,1],[753,491,171,180,-1],[151,468]],
  [[439,568,173,230,-1],[655,225,145,129,1],[1000,248,187,178,-1],[151,516]],
  [[544,235,199,134,1],[736,493,194,197,1],[151,527]],
  [[509,512,214,182,-1],[693,204,179,150,1],[1071,485,171,196,1],[159,412]],
  [[627,281,142,161,1],[967,513,145,185,-1],[738,399,155,12,1]],
  [[393,290,155,152,1],[711,190,186,156,1],[615,534,197,250,1],[155,418]],
  [[332,245,144,97,1],[642,214,185,147,1],[455,548,168,270,-1],[151,487]],
  [[333,474,153,246,-1],[522,221,166,142,1],[864,211,186,194,1],[151,483]],
  [[482,506,173,222,-1],[758,575,167,191,-1],[1042,243,172,116,1],[691,210],[151,340]]
];
const buys=[[0,1],[3,4,2],[3],[4],[1],[0],[2]];
function shape(marks) {
 const list=[];
 for(const [x,y,r,angle,dir] of marks) {
  if(!r){list.push({x,y});continue;}
  for(let i=0;i<=32;i++){
   const a=(angle+i*12*dir)*Math.PI/180;
   const q={x:Math.max(57,Math.min(1243,x+Math.cos(a)*r)),y:Math.max(57,Math.min(743,y+Math.sin(a)*r))};
   if(list.length && Math.hypot(q.x-list.at(-1).x,q.y-list.at(-1).y)<=12)continue;
   list.push(q);
  }
 }
 return list;
}


const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--mute-audio']});
const page=await browser.newPage({
  viewport:{width:390,height:844},deviceScaleFactor:1.5,
  isMobile:true,hasTouch:true,reducedMotion:'reduce'
});
page.setDefaultTimeout(6500);
const cdp=await page.context().newCDPSession(page);
const problems=[];
page.on('pageerror',e=>problems.push(e.message));
page.on('console',m=>{if(m.type()==='error')problems.push(m.text().slice(0,160));});
page.on('response',r=>{if(r.status()>=400)problems.push([r.status(),r.url()]);});
const button=(name,value)=>page.locator((name==='tab'?'nav ':'')+'[data-action="'+name+'"]'+(value===undefined?'':'[data-value="'+value+'"]')).first();
const tap=async(name,value)=>button(name,value).tap();
const snap=name=>page.screenshot({path:shots+'/journey-'+name+'.png',scale:'css'});
async function plot(turns){
  const chart=page.locator('#chart');
  await chart.waitFor();
  const box=await chart.boundingBox();
  let first=true;
  for(const q of shape(turns)){
    const x=box.x+box.width*q.x/1300,y=box.y+box.height*q.y/800;
    await cdp.send('Input.dispatchTouchEvent',{type:first?'touchStart':'touchMove',touchPoints:[{x,y,id:12,force:.8}]});
    first=false;
  }
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
}
async function provision(n){
  for(const i of buys[n]||[]){
    assert.equal(await button('buy',i).getAttribute('aria-disabled'),'false');
    await tap('buy',i);
  }
  const jobs={2:[[0,1],[1,2]],6:[[2,1],[3,1]]};
  if(jobs[n]){
    await tap('tab',1);
    for(const [slot,job] of jobs[n]){
      await tap('select',slot);
      await tap('assign',slot*3+job);
    }
  }
  if(n===7){
    await tap('tab',1);
    for(const slot of [6,0,6]){
      await tap('select',slot);await tap('train',slot);
    }
    await snap('training');
  }
}
try{
  await page.goto(new URL('play/',origin).href);
  await button('start').waitFor();
  assert.equal(await page.evaluate(()=>localStorage.length),0);
  await tap('options');await tap('toggle','assist');await tap('toggle','simple');await tap('back');
  assert.match(await button('start').innerText(),/saddle up/i);
  const start=Date.now();
  await tap('start');
  for(const [i,turns] of outings.entries()){
    if(i)await tap('next');
    await button('map').waitFor();
    const name=await page.locator('.night-data b').innerText();
    console.log(i+1,name);
    if(i===0||i===6||i===9)await snap(i+'-range');
    await tap('map');await plot(turns);
    if(i===1||i===9||i===13)await snap(i+'-plan');
    await tap('mapRide');
    await button('pause').waitFor();
    // The game plays at normal speed. Reopen the title after saving in flight
    // to ensure that the rest of a drawn route is still ridden after reload.
    if(i===4){
      await page.waitForTimeout(3600);
      await tap('pause');await tap('title');await page.reload();
      await button('start').waitFor();assert.match(await button('start').innerText(),/resume ride/i);
      await tap('start');
    }
    if(i===9){
      await page.locator('.ending-page').waitFor({timeout:46000});
      console.log('Homecoming after',((Date.now()-start)/1000).toFixed(1),'wall seconds');
      await snap('dawn');
      await page.reload();await button('start').waitFor();
      assert.match(await button('start').innerText(),/homecoming/i);
      await tap('start');await tap('roundups');
    }
    await page.locator('.camp-page').waitFor({timeout:46000});
    console.log((await page.locator('.result').innerText()).replaceAll('\n',' '),(await page.locator('.tally').allInnerTexts()).join(' ').replaceAll('\n',' '));
    if(i===0||i===5||i===8)await snap(i+'-camp');
    await provision(i);
  }
  await tap('tab',2);
  assert.equal(await page.locator('.record').count(),14);
  assert.match(await page.locator('.next-up').innerText(),/roundup 05/i);
  await snap('journal');
  await tap('next');
  await button('map').waitFor();
  assert.match(await page.locator('.night-data b').innerText(),/jackwind dash/i);
  assert.deepEqual(problems,[]);
  console.log('PASS fresh Easy trail, mid-ride reload, homecoming and four roundups via touch');
}catch(error){
  await snap('error');
  console.error(problems,await page.locator('body').innerText());
  throw error;
}finally{await browser.close();}
