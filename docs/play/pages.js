import {icon,coffee} from '../icons.js';
import {nights,equipment,trades,jobs,postNames,gifts,chapter,pad,timeText,extraGoal} from './book.js';
import {breeds} from './shades.js';
import {keepsakes,engraving} from './keepsakes.js';

const weather = ['', 'Crosswind carries loose shadows.', 'Rain helps lanterns heal.', 'Red skies quicken the rifts.'];

export const key = txt => `<kbd class="key">${txt}</kbd>`;
const action = (id,txt,cls='',value='',first=false) => `<button class="${cls}" data-action="${id}" data-value="${value}" ${first?'data-first':''}>${txt}</button>`;
const tag = (id,txt,value,chosen) => `<button class="tag ${chosen?'chosen':''}" data-action="${id}" data-value="${value}" aria-pressed="${chosen}">${txt}</button>`;
const side = (id,txt,sym) => action(id,icon(sym)+txt,'small-link');
export const round = (id,txt,sym) => `<button type="button" class="icon-btn" data-action="${id}" aria-label="${txt}" title="${txt}">${icon(sym)}</button>`;
const credit = `<a class="small-link" href="${coffee}" target="_blank" rel="noopener noreferrer">${icon('coffee')}Buy me a coffee</a>`;
const back = () => side('back','Back','back');
const money = n => `<span class="balance">${icon('post')} ${n} <span>lamplight</span></span>`;
const heading = (top,main) => `<div class="heading"><div class="kicker">${top}</div><h2>${main}</h2></div>`;
const rating = n => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1,2,3].map(i=>`<span class="${i<=n?'lit':''}">${icon('star',true)}</span>`).join('')}</span>`;

export function title(host) {
  const p=host.engine.p;
  const resume=p.status===1, label = p.status===0?'Saddle up':resume?'Resume ride':p.status===4?'Homecoming':p.status===3?'Ride again':'Return to camp';
  return `<section class="title-page">
    <div class="title-sky" aria-hidden="true"></div>
    <div class="frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="title-top">
      <a class="small-link" href="../">${icon('book')} <span>Ranch almanac</span></a>
      <div class="flex">${round('mute',host.opts.mute?'Unmute':'Mute',host.opts.mute?'mute':'volume')}${document.fullscreenEnabled?round('fullscreen','Toggle fullscreen','fullscreen'):''}</div>
    </div>
    <div class="title-copy">
      <p class="kicker ribbon">A nearbycoder western</p>
      <h1><img src="../media/wordmark.svg" alt="Gloam Wrangler" width="760" height="366"></h1>
      <p class="premise">${p.status===0?'Our town walks west at sundown.<br>Something follows in the grass.':chapter(p)+' &nbsp;·&nbsp; '+nights[p.stage].title}</p>
      ${action('start',icon('play',true)+label,'button start','',true)}
      <div class="sub-actions">${side('guide','How to ride','book')}${side('options','Settings','settings')}</div>
    </div>
    <div class="title-bottom"><span class="kicker save-label">${host.savedText()}</span>${credit}</div>
  </section>`;
}

export function pause(host) {
  const p=host.engine.p, night=nights[p.stage];
  return `<section class="dialog pause-page" aria-label="Ride paused">
    ${heading(chapter(p)+' · Paused',night.title)}
    <p>${night.task} ${weather[p.weather]}</p>
    ${p.album.kept[p.stage]||!p.keepsake.x?'':`<div class="rumour">${engraving(p.stage)}<div><b>Optional · ${keepsakes[p.stage].name}</b><small>${keepsakes[p.stage].hint}</small></div></div>`}
    <div class="resumes">${action('resume',icon('play',true)+'Resume ride','button','',true)}
    ${action('retry',icon('reset')+'Restart night','button secondary')}</div>
    <div class="sub-actions">${side('map','Trail map','map')}${side('guide','How to ride','book')}${side('options','Settings','settings')}</div>
    <div class="sub-actions">${p.ranch.frontier?side('leave','To camp','camp'):''}${side('title','Save &amp; title','moon')}</div>
    <footer>${credit}</footer>
  </section>`;
}

export function lose(host) {
  const p=host.engine.p;
  return `<section class="dialog lose-page">
    ${heading(chapter(p)+' · '+nights[p.stage].title,p.hearts?'The town moved on':'The lamp went out')}
    <p>${p.hearts?'A little more time would do it.':'Wait in a pool of light to refill your lamp. A gold path shields you from rifts.'} Your beacons and upgrades are safe.</p>
    ${action('retry',icon('reset')+'Ride again','button','',true)}
    <div class="sub-actions">${p.assist?'':side('easy','Retry with help','heart')}${p.ranch.frontier?side('leave','To camp','camp'):''}${side('options','Settings','settings')}</div>
    ${side('title','Title screen','moon')}
  </section>`;
}

export function settings(host) {
  const p=host.opts;
  const sw=(id,label,desc)=>`<button class="option" data-action="toggle" data-value="${id}" role="switch" aria-checked="${p[id]}">
  <span><b>${label}</b>${desc?`<small>${desc}</small>`:''}</span><span class="switch">${p[id]?'On':'Off'}</span></button>`;
  const range=(id,label)=>`<label class="slider"><span>${label}</span><input type="range" min="0" max="100" step="5" data-range="${id}" value="${p[id]}"><output>${p[id]}%</output></label>`;
  return `<section class="dialog wide-panel">
    <header>${heading('Camp provisions','Settings')}${action('back',icon('back')+'Done','button secondary','',true)}</header>
    <div class="scroll options-grid">
      <div>
      ${sw('assist','Easy trail','No time limit, slower wild animals, two extra flames and a more forgiving loop.')}
      ${sw('guide','Riding hints','Show the practice loop and contextual tips.')}
      ${sw('reduced','Reduced motion','Steady camera, fewer effects and no screen shake.')}
      ${sw('simple','Light graphics','Lower resolution, less grass, fog and dust.')}
      </div><div>
      ${sw('captions','Speech captions','Read every line from Amos, even with sound muted.')}
      ${sw('mute','Mute all sound','')}
      ${range('volume','Volume')}${range('music','Music')}${range('effects','Effects')}${range('speech','Voice')}
      </div>
    </div>
    <footer class="sub-actions"><small>${host.savedText()}</small>${host.engine.p.status?side('resetAsk','Erase save','reset'):''}</footer>
  </section>`;
}

export function confirm(host) {
  const erase=host.mode==='resetAsk';
  return `<section class="dialog">
    ${heading('Bellwether ranch',erase?'Erase this game?':'Return to camp?')}
    <p>${erase?'This clears every night, post and upgrade saved in this browser. Your settings stay as they are.':'You’ll keep your permanent beacons. This ride’s catches and unclaimed lamplight will be lost.'}</p>
    <div class="sub-actions">${action('back','Cancel','button','',true)}${action(erase?'reset':'abandon',erase?'Erase save':'Leave ride','button secondary')}</div>
  </section>`;
}

export const controlRows = [
  ['Steer','WASD / arrows','Click or draw a path','Left stick / D-pad'],
  ['Gallop','Hold Space / Shift','Toggle Spur','Hold A / RT'],
  ['Whistle','E','Whistle / right click','X / LB'],
  ['Clear the line','R','Cut','B'],
  ['Trail map','Q','Map','Y'],
  ['Pause / back','Esc / P','Pause / Back','Menu / B in menus'],
  ['Pick / confirm','Arrows / Enter','Tap or click','D-pad / A'],
  ['Next menu item','Tab','Tap or click','RB / LB'],
  ['Read more','Page Down / Up','Scroll','Right stick']
];
export function guide(host) {
  return `<section class="dialog wide-panel guide-page">
    <header>${heading('Field notes','How to ride')}${action('back',icon('back')+'Back','button secondary','',true)}</header>
    <div class="scroll" tabindex="0">
      <div class="lessons">
        <div>${icon('lasso')}<b>1. Cross the trail</b><p>Ride around a shadow. Cross your turquoise line to close the loop. A long trail rolls up behind you.</p></div>
        <div>${icon('hat')}<b>2. Lead them home</b><p>Collared shadows follow you. Enter the amber pasture or let a trained courier bring one home.</p></div>
        <div>${icon('post')}<b>3. Keep the light</b><p>Loop diamond posts to light permanent beacons. Their paths move with the gate. Rest in light to heal.</p></div>
      </div>
      <p class="guide-note">Red rifts cost one flame and can scare off a follower. A whistle calms nearby shapes. Easy trail in Settings removes the timer.</p>
      <p class="guide-note">Each fence keeps the shape you rode. Its whole interior gives shelter. Gold medallions mark lost keepsakes. Loop one for its story and four lamplight. They’re optional, and the pause menu has a clue for each ride.</p>
      <p class="guide-note">Cool your horse in a blue creek to recover stamina. Rain speeds healing in the light. Wind carries the herd sideways, and a red sky makes rifts move faster.</p>
      <div class="controls-list"><div><b>Action</b><b>Keyboard</b><b>Touch / mouse</b><b>Gamepad</b></div>
      ${controlRows.map(r=>`<div>${r.map(str=>`<span>${str}</span>`).join('')}</div>`).join('')}</div>
      <p class="guide-note">Drag to trace a route. June follows as you draw and keeps going when you lift. Tap a point or draw a new path to change direction. Press M to mute. In camp, hold LT while moving the right stick to scroll the story.</p>
      <div class="species-notes">${breeds.map((a,i)=>`<div><canvas class="portrait" data-breed="${i}" aria-hidden="true"></canvas><div><b style="color:${a.tint}">${a.folk}</b><p>${a.hint}</p></div></div>`).join('')}</div>
    </div>
  </section>`;
}

function stable(host) {
  const {engine}=host,p=engine.p,r=p.ranch;
  return `<p class="panel-intro">Permanent gear travels with you. Train a hand to bring shadows home while you ride.</p>
  <div class="purchases">${equipment.map(([name,text,sym],i)=>{
    const price=engine.quote(i), rank=r.kit[i];
    return `<button class="purchase" data-action="buy" data-value="${i}" aria-disabled="${!price||price>r.bank}">
      <span class="item-icon">${icon(sym)}</span>
      <span class="desc"><b>${name} <span class="rank" role="img" aria-label="Rank ${rank} of 2">${'◆'.repeat(rank)}${'◇'.repeat(2-rank)}</span></b>
      <small>${text}</small></span><span class="cost">${price?icon('post')+price:icon('check')+'Max'}</span>
    </button>`;
  }).join('')}</div>`;
}

function assignments(host) {
  const {engine}=host,r=engine.p.ranch;
  const roster=postNames.concat(['Kit','Sol']);
  const active=roster.map((_,i)=>i<5?!!r.lamps[i].lit:i-5<r.kit[0]);
  const n=active[host.selection]?host.selection:active.indexOf(true);
  if(n<0)return '<p class="panel-intro">Circle a diamond post in the field or hire your first hand in the saddlery to open the range.</p>';
  const lamp=n<5;
  const choices=lamp?trades:jobs;
  const index=lamp?r.lamps[n].trade:r.jobs[n-5];
  const level=lamp?r.lamps[n].rank:r.veteran[n-5];
  const price=engine.quote(6+n);
  return `<p class="panel-intro">Choose a post or rider. Change roles freely between rides. Training stays with them.</p>
   <div class="roster">${roster.map((s,i)=>active[i]?tag('select',icon(i<5?'post':'hat')+s,i,n===i):'').join('')}</div>
   <div class="role-info"><b>${roster[n]} · ${lamp?'beacon':'rider'} <span class="rank" role="img" aria-label="Rank ${level} of 4">${'◆'.repeat(level)}${'◇'.repeat(4-level)}</span></b>
   <div class="roles">${choices.map(([name],i)=>tag('assign',(i===index?icon('check'):'')+name,n*3+i,index===i)).join('')}</div>
   <p>${choices[index][1]}</p>
   <div class="train">${price?`<button class="button gold" data-action="train" data-value="${n}" aria-disabled="${r.bank<price}">Train ${icon('post')}${price}</button>`:'<b>Fully trained</b>'}
   <span>${lamp?'Every rank adds flowers, more lamplight over time and a wider pool.':'Every rank improves the current job and carries over if you switch.'}</span></div></div>`;
}
function journal(host) {
  const {engine}=host,r=engine.p.ranch;
  return `<p class="panel-intro">Ride a night again for its three stars. Finish the job, beat the par time and avoid all hits.</p>
    <div class="records">${r.records.map((row,i)=>row.rides?
        action('replay',`<span>${pad(i+1)} · ${nights[i].title}</span>${rating(row.stars)}<span>${timeText(row.best)}</span>`,'record',i):'').join('')}</div>
    <h3>Herd gifts</h3>
    <p class="panel-intro">The most common breed you bring home lends a gift on the next ride. Its gift grows at 5, 15, 30 and 60 returns.</p>
    <div class="species-notes">${breeds.map((a,i)=>`<div><canvas class="portrait" data-breed="${i}" aria-hidden="true"></canvas><div><b style="color:${a.tint}">${a.folk} · ${r.catches[i]}</b><p>${gifts[i]}<br>Trust ${engine.quote(i+13)} / 4</p></div></div>`).join('')}</div>
    <p class="panel-intro">Largest loop · ${r.largest} &nbsp; / &nbsp; Courier returns · ${r.carried} &nbsp; / &nbsp; Pasture returns · ${r.grazed}</p>`;
}

function lostAndFound(host) {
  const p=host.engine.p,r=p.ranch,a=p.album;
  const featured=host.shelf;
  const item=keepsakes[featured];
  const kept=a.kept[featured], visited=r.records[featured].rides;
  const next=[3,6,9,12,14][a.tier];
  return `<div class="collection-head"><b>Lost &amp; found</b><span>${a.total} / 14</span></div>
    <div class="keepsakes">
    ${keepsakes.map((piece,i)=>`<button data-action="item" data-value="${i}" aria-pressed="${i===featured}" aria-label="${nights[i].title}, ${a.kept[i]?piece.name:'missing keepsake'}" class="die ${a.kept[i]?'returned':''}">${a.kept[i]||r.records[i].rides?engraving(i):icon('star')}</button>`).join('')}
    </div>
    <div class="memory">
      <div class="kicker">${nights[featured].title} · ${kept?'Returned':'Missing'}</div>
      <h3>${kept||visited?item.name:'Somewhere on the trail'}</h3>
      ${kept?`<p>${item.note}</p><small>${item.owner}</small>`:`<p>${visited?'Loop the gold medallion. '+item.hint+'.':'Ride this trail to learn where to look.'}</p>`}
      ${visited&&!kept?action('replay',icon('reset')+'Ride again','small-link',featured):''}
    </div>
    <p class="panel-intro">Each keepsake pays 4 lamplight. Every collection rank speeds your couriers and adds one lamplight per completed ride.</p>
    <p class="kicker">Rank ${a.tier} of 5 · ${next?'Next at '+next+' keepsakes':'Every keepsake home'}</p>`;
}

export function camp(host) {
  const {engine,tab}=host;
  const p=engine.p,r=p.ranch;
  const next=engine.quote(5), night=nights[next], done=p.stars>0;
  return `<section class="camp-page dialog wide-panel">
    <header>
      <div class="dispatch"><div class="camp-brand"><img src="../media/brand.svg" alt="">Bellwether <span>Ranch</span></div></div>
      <div class="flex">${money(r.bank)}${round('options','Settings','settings')}${round('title','Title screen','moon')}</div>
    </header>
    <div class="camp-main">
      <div class="entry">
        <div class="kicker">${done ? chapter(p)+' complete' : 'Back in camp'}</div>
        <h2>${done?nights[p.stage].title:'Bellwether'}</h2>
        ${done?`<div class="result">${rating(p.stars)} <b>+${p.earned} lamplight</b> · ${timeText(p.time)} <span> / ${timeText(p.contract.ace)} par</span></div>`:''}
        <p class="story">${done?nights[p.stage].story:'The light you left on the prairie will be there when you ride out again.'}</p>
        ${done && p.stage!==9 ? `<div class="tally"><span>${p.delivered} home</span><span>${p.ferry} by crew</span><span>${p.pastured} by posts</span>${p.passive?`<span>+${p.passive} from grazing</span>`:''}</div>`:''}
        ${p.found?`<button class="found" data-action="tab" data-value="3">${engraving(p.stage)}<span>${keepsakes[p.stage].name} · +4 stored</span>${icon('next')}</button>`:''}
        <div class="next-up">
          <div class="kicker">${next<10?'Up next · Night '+pad(next+1):'New roundup '+pad(r.roundups+1)}</div>
          <h3>${night.title}</h3>
          <p>${night.task}</p>
          ${r.gift?`<small style="color:${breeds[r.gift-1].tint}">${icon('star',true)} ${gifts[r.gift-1]} for this ride</small>`:''}
        </div>
      </div>
      <div class="ranch-panel">
        <nav aria-label="Camp">${['Saddlery','Range','Journal','Keepsakes'].map((name,i)=>`<button data-action="tab" data-value="${i}" aria-pressed="${tab===i}">${name}</button>`).join('')}</nav>
        <div class="shop">${[stable,assignments,journal,lostAndFound][tab](host)}</div>
      </div>
    </div>
    <footer class="camp-footer"><div class="dialogue"><div class="kicker">${r.light}/5 beacons <span>· ${r.members} shadows home</span></div></div>
      ${action('next', (next<10?'Ride out':'Start roundup')+icon('next'),'button','',true)}
    </footer>
  </section>`;
}

export function ending(host) {
  return `<section class="ending-page">
    <div class="dawn-veil"></div>
    <div class="end-card">
      <div class="kicker">Day one &nbsp; ✦ &nbsp; Bellwether</div>
      <h2>Our shadows<br>came home.</h2>
      <p>${nights[9].story}</p>
      <div class="end-actions">${action('roundups','<span>Ride the</span> roundups'+icon('next'),'button','',true)}
      ${side('title','Title <span>screen</span>','moon')}</div>
      <div class="dialogue"><p class="kicker">Gloam Wrangler &nbsp; · &nbsp; nearbycoder</p></div>
    </div>
  </section>`;
}

export function hud(host) {
  const p=host.engine.p;
  const a=(verb,symbol,hotkey)=>`<button class="saddle-control" data-action="${verb.toLowerCase()}" aria-keyshortcuts="${hotkey}">${icon(symbol)}<span>${verb}</span> <kbd>${hotkey}</kbd><i></i></button>`;
  return `<div class="hud-top">
    <div class="ride-name"><span class="night-id">${p.stage<10?pad(p.stage+1):'R'+(p.ranch.roundups+1)}</span>
      <div class="night-data"><b>${nights[p.stage].title}</b><div id="health" role="img"></div></div>
    </div>
    <div class="goal" role="status" aria-atomic="true"><div><strong id="quota"></strong><span id="led"></span></div><small id="extra"></small></div>
    <div class="hud-actions">
      <span class="time">${icon('clock')}<span id="clock"></span></span>
      ${round('mute','Mute sound','volume')}${round('map','Trail map (Q)','map')}${round('pause','Pause game','pause')}
    </div>
  </div>
  <div class="hud-bottom">
    <div class="line-info"><span>${icon('lasso')} <b id="rope-size"></b></span><div class="meter"><i></i></div></div>
    <div class="actions">${a('Cut','cut','R')}${a('Whistle','whistle','E')}${a('Spur','spur','Space')}</div>
  </div>
  <div id="hint"></div>`;
}
