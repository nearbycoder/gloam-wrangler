import { icon } from './icons.js';
import { Segment } from './play/media.js';
import { lesson } from './lesson.js';
import { sounds } from './play/sounds.js';
import { chart, horizon, portrait } from './illustrations.js';

const one=(s,parent=document)=>parent.querySelector(s);
const all=(s,parent=document)=>[...parent.querySelectorAll(s)];
for(const el of all('[data-icon]'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));

const motion=one('#motion');
const still=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=still.matches;
let chartTime=0, nextFrame=0, last=0;
const nav=one('#contents'), menu=one('#toggle');
function contents(show,focus=false){
  nav.classList.toggle('open',show);
  menu.setAttribute('aria-expanded',show);
  menu.innerHTML=icon(show?'x':'menu');
  if(focus)(show?one('a',nav):menu).focus();
}
menu.onclick=()=>contents(!nav.classList.contains('open'),true);
nav.onclick=()=>contents(false);
document.addEventListener('click',e=>{
  if(!e.composedPath().includes(one('.mast'))&&nav.classList.contains('open'))contents(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open'))contents(false,true);
});

// Dialogs share native Escape, focus trapping and focus return.
const cinema=one('#cinema'),video=one('video'), viewer=one('#viewer');
const stars=one('#stars'),recording=one('#recording'),song=one('#recording audio');
const reminder=lesson(one('#lesson'),()=>reduced);
const amos=one('#lesson audio'),coach=one('#coach');
coach.onclick=()=>{
  if(!amos.paused){amos.pause();return;}
  silence();
  amos.currentTime=0;
  amos.play().catch(()=>{one('#lesson output').textContent='“Ride a circle. Cross your own trail.”';});
};
amos.onplay=amos.onpause=()=>{
  one('#lesson output').hidden=!amos.paused;
  one('#lesson q').hidden=amos.paused;
  coach.innerHTML=amos.paused?icon('volume')+'Hear Amos':icon('mute')+'Stop voice';
};
for(const dialog of all('dialog')){
  one('.close',dialog).onclick=()=>dialog.close();
  dialog.onclick=e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  };
  dialog.addEventListener('close',()=>{
    one('video,audio',dialog)?.pause();
    animate();
  });
}
function show(dialog){
  silence();
  dialog.showModal();
  dialog.scrollTop=0;
  animate();
}
let firstShowing=true;
one('.watch').onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  show(cinema);
  if(firstShowing&&video.textTracks.length){
    video.textTracks[0].mode='showing';
    firstShowing=false;
  }
  if(video.ended)video.currentTime=0;
  video.play().catch(()=>{}); // Native controls remain available if autoplay is blocked.
};
one('#wander').onclick=()=>{chartTime=performance.now();show(stars);};
one('#record').onclick=()=>show(recording);
song.onplay=()=>one('.groove').classList.add('turn');
song.onpause=()=>one('.groove').classList.remove('turn');

const shot=one('#shot'),enlarge=one('#enlarge'),folio=one('.folio');
const plates=[
  ['wash','Bridle Wash',one('#plate-text').textContent,shot.alt],
  ['creek','Hare Creek','Stop in the shallows to give June a second wind.',
    'Three golden-eared hares bound over the creek while Kit rides behind the calves.'],
  ['gulch','Twin Gulch','Loop a post to make a pasture. Set it to graze, shelter or ferry your catch home.',
    'A loop catches four calves at once between the safe pools of two lit beacons.'],
  ['crossing','Coldwater Cut','Hire Kit and Sol. They can round up strays, calm the herd or ride guard.',
    'Rue and both hired hands ride across a corridor of light between red rifts.'],
  ['lantern','Last Lantern','Lead every kind of shadow back to the walking town.',
    'Calves and pink foxes follow Rue across the range as Kit reaches the pasture with a pronghorn.']
];
let plate=0;
function page(delta){
  plate=(plate+delta+plates.length)%plates.length;
  const [file,title,summary,alt]=plates[plate];
  const url='media/plates/'+file;
  shot.srcset=url+'-sm.webp 720w, '+url+'.webp 1600w';
  shot.src=enlarge.href=url+'.webp';
  shot.alt=alt;
  enlarge.setAttribute('aria-label','Enlarge '+title+' screenshot');
  one('#plate-number').textContent='0'+(plate+1)+' / 05';
  one('#plate-title').textContent=title;
  one('#plate-text').textContent=summary;
  if(viewer.open){
    one('img',viewer).src=shot.src;
    one('img',viewer).alt=alt;
    one('#view-title').textContent=title;
    one('.dialog-foot p',viewer).textContent=summary;
  }
}
enlarge.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();show(viewer);page(0);
};
for(const gallery of [folio,viewer]){
  one('.prev',gallery).onclick=()=>page(-1);
  one('.next',gallery).onclick=()=>page(1);
  gallery.onkeydown=e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    e.preventDefault();page(e.key==='ArrowLeft'?-1:1);
  };
  const print=one('img',gallery);
  let start=null,when=0;
  print.addEventListener('touchstart',e=>{when=e.timeStamp;start=e.touches.length===1?e.touches[0]:null;},{passive:true});
  print.addEventListener('touchend',e=>{
    if(!start||e.touches.length)return;
    const end=e.changedTouches[0];
    const dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
    if(Math.abs(dx)>46 && Math.abs(dx)>1.55*Math.abs(dy)){
      if(e.cancelable)e.preventDefault();
      page(dx<0?1:-1);
    }else if(print===shot&&e.cancelable&&e.timeStamp-when<520&&Math.hypot(dx,dy)<10){
      // Some touch browsers swallow the next synthetic click after a swipe.
      e.preventDefault();
      enlarge.focus({preventScroll:true});
      enlarge.click();
    }
    start=null;
  });
  print.addEventListener('touchcancel',()=>{start=null;});
}

// The controls stay in the document in their reading order at phone widths.
const rows=[
  ['On the range'],
  ['Steer','WASD / Arrows','Click or drag a path','Tap or draw a path','Left stick / D-pad'],
  ['Gallop','Hold Space / Shift','Toggle Spur','Toggle Spur','Hold A / RT'],
  ['Whistle','E','Whistle or right-click','Whistle','X / LB'],
  ['Cut rope','R','Cut','Cut','B'],
  ['Open map','Q','Map button','Map button','Y'],
  ['On the trail map'],
  ['Add a turn','Arrows + Space','Click','Tap','Left stick + A'],
  ['Draw','Hold Space + steer','Drag','Draw with one finger','Hold A + steer'],
  ['Undo / clear','Backspace / R','Undo / Clear','Undo / Clear','LB / X'],
  ['Ride path','Enter / Q','Ride path','Ride path','Y'],
  ['Cancel map','Esc','Back','Back','B'],
  ['At camp'],
  ['Pause / resume','Esc / P','Pause / Resume','Pause / Resume','Menu'],
  ['Pick a choice','Arrows / Tab','Point','Tap','D-pad / LB / RB'],
  ['Confirm / back','Enter / Esc','Click / Back','Tap / Back','A / B'],
  ['Scroll','Page Up / Page Down','Wheel or scroll bar','Swipe','Right stick']
];
const tabs=all('[role=tab]'),panel=one('#commands');
function bindings(selected){
  tabs.forEach((tab,i)=>{
    const active=i===selected;
    tab.setAttribute('aria-selected',active);
    tab.tabIndex=active?0:-1;
  });
  panel.setAttribute('aria-labelledby',tabs[selected].id);
  let html='';
  for(const row of rows){
    if(row.length===1)html+=(html?'</dl>':'')+'<h3>'+row[0]+'</h3><dl>';
    else {
      const cmd=row[selected+1];
      const keys=selected===0||selected===3;
      const text=keys ? cmd.replace(/Page Up|Page Down|Left stick|Right stick|D-pad|[A-Z][a-zA-Z]*/g,key=>key==='Hold'?key:'<kbd class="key">'+key+'</kbd>') : cmd;
      html+='<dt>'+row[0]+'</dt><dd>'+text+'</dd>';
    }
  }
  panel.innerHTML=html+'</dl>';
}
tabs.forEach((tab,i)=>{
  tab.onclick=()=>bindings(i);
  tab.onkeydown=e=>{
    const dest={ArrowRight:(i+1)%4,ArrowLeft:(i+3)%4,Home:0,End:3}[e.key];
    if(dest===undefined)return;
    e.preventDefault();bindings(dest);tabs[dest].focus();
  };
});
bindings(matchMedia('(pointer: coarse)').matches?2:0);

const studies=all('.specimens canvas').map(portrait);
const buttons=all('.listen'),heard=one('#heard');
const bank=['low','chirp','horn','bark'];
const calls=['A low, ghostly bellow','A high chirp','A long horn call','A distant bark'];
const found=new Set();
let context,buffer,source,samplePlayer,request=0;
function silence(){
  amos.pause();request++;
  source?.stop();samplePlayer?.stop();
  source=null;
  for(const button of buttons)button.classList.remove('playing');
}
async function hear(i){
  silence();
  const ticket=request;
  const [,offset,length]=sounds[bank[i]];
  if(!window.AudioContext&&!window.webkitAudioContext){
    samplePlayer??=new Segment('foley');
    samplePlayer.start(offset,length,.78,1,()=>buttons[i].classList.remove('playing'));
    buttons[i].classList.add('playing');
    heard.textContent=calls[i]+'.';
    return;
  }
  try{
    context??=new (window.AudioContext || window.webkitAudioContext)();
    await context.resume();
    buffer??=fetch('media/audio/foley.mp3').then(r=>r.arrayBuffer()).then(data=>context.decodeAudioData(data));
    const sample=await buffer;
    if(request!==ticket)return;
    const gain=context.createGain();gain.gain.value=.78;
    source=context.createBufferSource();source.buffer=sample;
    source.connect(gain).connect(context.destination);
    source.onended=()=>{if(ticket===request){source=null;buttons[i].classList.remove('playing');}};
    source.start(0,offset,length);
    heard.textContent=calls[i]+'.';
    buttons[i].classList.add('playing');
  }catch{
    buffer=null;
    if(request===ticket)heard.textContent=calls[i]+'. Audio unavailable.';
  }
}
buttons.forEach((el,i)=>{
  el.onclick=()=>{
    found.add(i);
    el.classList.add('found');
    studies[i].answer(performance.now()/1000);
    hear(i);
    if(found.size===4&&one('#record').hidden){
      one('#record').hidden=false;
      one('#discovery').textContent='Four calls found. Play the hidden song below the herd book.';
    }
  };
});

let visible=false;
function animate(now=performance.now()){
  cancelAnimationFrame(nextFrame);
  if(document.hidden)return;
  if(stars.open){
    const elapsed=reduced?4:(now-chartTime)/1000;
    chart(one('canvas',stars),elapsed);
    if(elapsed<2.1)nextFrame=requestAnimationFrame(animate);
  }else if(visible&&!one('dialog[open]')){
    if(reduced||now-last>1000/30){
      for(const study of studies)study.paint(now/1000,reduced);
      last=now;
    }
    if(!reduced)nextFrame=requestAnimationFrame(animate);
  }
}
function movement(off){
  reduced=off;
  reminder();
  document.documentElement.classList.toggle('reduced',off);
  motion.setAttribute('aria-pressed',!off);
  one('span',motion).textContent=off?'off':'on';
  animate();
}
motion.onclick=()=>movement(!reduced);
still.onchange=()=>movement(still.matches);
movement(reduced);
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  animate();
},{rootMargin:'100px'}).observe(one('.specimens'));
const end=one('#horizon');
new ResizeObserver(()=>horizon(end)).observe(end);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){silence();song.pause();video.pause();}
  animate();
});
