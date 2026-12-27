import {Engine,saveKey} from './engine.js';
import {Range} from './range.js';
import {Reins} from './reins.js';
import {makeMixer} from './audio.js';
import {drawShade} from './shades.js';
import {nights,timeText,extraGoal,voices} from './book.js';
import {sounds} from './sounds.js';
import {icon} from '../icons.js';
import * as pages from './pages.js';
import {drawDawn} from './home.js';
import {keepsakes} from './keepsakes.js';
import {Survey,mapPage} from './survey.js';

const $ = id => document.getElementById(id);
const fps=60, dt=1/fps;
const defaults={assist:false,simple:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,guide:true,captions:true,mute:false,volume:80,music:65,effects:70,speech:95};
const screens={title:pages.title,pause:pages.pause,lose:pages.lose,guide:pages.guide,options:pages.settings,resetAsk:pages.confirm,leave:pages.confirm,camp:pages.camp,ending:pages.ending,map:mapPage};
function put(el,text) {if(el.textContent!==text)el.textContent=text;}

class Trail {
  constructor(engine) {
    this.engine=engine;this.field=$('field');this.hud=$('hud');this.scene=$('scene');
    this.c=this.field.getContext('2d',{alpha:false});
    this.mode='loading';this.prev='title';this.tab=0;this.selection=0;
    this.opts={...defaults};this.canSave=true;this.badSave=false;
    this.load();
    this.shelf=engine.p.stage;
    this.sound=makeMixer(this.opts);
    this.range=new Range(engine,this.opts);
    this.survey=new Survey(this);
    this.controls=new Reins(this);
    this.controls.route=this.savedRoute||[];
    this.endingTime=0;this.frameTime=0;this.carry=0;this.saveTimer=0;
    this.timeStep=0;this.pending=0;
    this.serial=engine.p.serial;
    this.resize();
    this.listen();
    this.show('title');
    this.frame=now=>{this.loop(now);requestAnimationFrame(this.frame);};
    requestAnimationFrame(this.frame);
  }
  load() {
    try {
      const data=localStorage.getItem(saveKey);
      if(data) {
        const saved=JSON.parse(data);
        if(!saved||!this.engine.restore(saved.run)) {this.badSave=true;return;}
        if(this.engine.p.status===1 && Array.isArray(saved.route)) {
          this.savedRoute=saved.route.slice(0,360).filter(q=>Number.isFinite(q?.x)&&Number.isFinite(q?.y)&&q.x>=54&&q.x<=1246&&q.y>=54&&q.y<=746);
        }
        for(const [key,def] of Object.entries(defaults)){
          const v=saved.prefs?.[key];
          if(typeof v!==typeof def)continue;
          this.opts[key]=typeof v==='number'?Math.max(0,Math.min(100,v)):v;
        }
      }
      localStorage.setItem(saveKey+'.probe','1');localStorage.removeItem(saveKey+'.probe');
    }catch(e){
      if(e instanceof SyntaxError)this.badSave=true;else this.canSave=false;
    }
  }
  save() {
    if(!this.canSave||this.badSave)return;
    try {localStorage.setItem(saveKey,JSON.stringify({run:this.engine.snapshot(),prefs:this.opts,route:this.controls.route}));}
    catch {this.canSave=false;this.note('Storage unavailable. Keep this tab open to play.',4400);}
    this.saveTimer=0;
  }
  savedText() {
    if(this.badSave)return 'Unreadable save · starting over';
    if(!this.canSave)return 'Session only · storage blocked';
    return this.engine.p.status?'Saved on this device':'Saves on this device';
  }
  resize() {
    const w=this.field.clientWidth,h=this.field.clientHeight;
    const dpr=Math.max(.7,Math.min(this.opts.simple?1:2,devicePixelRatio,Math.sqrt((this.opts.simple?1200000:3200000)/(w*h))));
    this.field.width=Math.round(w*dpr);this.field.height=Math.round(h*dpr);
    this.c.setTransform(dpr,0,0,dpr,0,0);
    this.range.cam.fit(w,h);
    this.survey.dirty=true;
    this.repaint=true;
  }
  listen() {
    addEventListener('resize',()=>this.resize());
    addEventListener('blur',()=>{this.pause(true);this.controls.release(true);this.survey.release();this.sound.suspend();});
    addEventListener('focus',()=>{if(this.mode!=='pause'&&this.sound.ready)this.sound.unlock();});
    addEventListener('pagehide',()=>this.save());
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){this.pause(true);this.save();this.sound.suspend();}
      this.frameTime=0;
    });
    $('game').addEventListener('click',e=>{
      const b=e.target.closest('button[data-action]');
      if(!b||b.disabled||b.getAttribute('aria-disabled')==='true')return;
      this.sound.unlock();
      this.action(b.dataset.action,b.dataset.value);
    });
    this.scene.addEventListener('input',e=>{
      const v=e.target.dataset.range;
      if(!v)return;
      this.opts[v]=+e.target.value;
      e.target.nextElementSibling.textContent=e.target.value+'%';
      this.sound.apply();this.save();
    });
  }
  show(mode,keep=false) {
    const focus=document.activeElement;
    if(this.mode==='ride'&&(mode==='map'||mode==='pause')){
      this.pausedLine=null;
      const line=this.currentLine;
      if(line){
        const offset=Math.max(0,(performance.now()-line.start)/1000);
        if(offset<sounds[line.key][2]-.17)this.pausedLine={key:line.key,offset};
      }
    }
    const activeAction=focus?.dataset.action, activeValue=focus?.dataset.value;
    const panels='.scroll,.camp-main,.entry,.shop,.ranch-panel';
    const oldScroll=[...this.scene.querySelectorAll(panels)].map(el=>el.scrollTop);
    this.mode=mode;
    document.body.dataset.mode=mode;
    document.body.dataset.input=this.controls.kind;
    document.body.classList.toggle('reduced',this.opts.reduced);
    this.hud.hidden=mode!=='ride';
    this.scene.hidden=mode==='ride';
    // Keep the live regions across menu redraws. Camp and dawn give speech
    // an inline space so even the longest caption never covers a button.
    const spoken=$('spoken'),toast=$('toast');
    if(this.scene.contains(spoken))$('game').append(spoken);
    if(this.scene.contains(toast))$('game').append(toast);
    this.carry=0;this.repaint=true;
    if(!keep){this.controls.release(this.engine.p.status===1);this.clearVoice();$('toast').hidden=true;}
    if(mode==='ride'){
      this.scene.innerHTML='';
      this.hud.innerHTML=pages.hud(this);
      this.healthKey='';this.detailsKey='';
      this.labels();this.drawHud();this.field.focus({preventScroll:true});
      this.sound.scene(this.engine.p.stage===9?'afterglow':'switchgrass');
      this.sound.weather(this.engine.p.weather===2);
    } else {
      this.scene.innerHTML=screens[mode](this);
      this.scene.querySelector('.dialogue')?.append(spoken);
      this.scene.querySelector('.dispatch')?.append(toast);
      for(const el of this.scene.querySelectorAll('canvas.portrait')) {
        const kind=+el.dataset.breed;
        el.width=168;el.height=168;
        const c=el.getContext('2d');
        c.translate(99,146);c.scale(1.59,1.59);
        drawShade(c,{kind,phase:0,face:1,vel:{x:0,y:0},gait:0,state:0,bound:0},0);
      }
      const defaultFocus=this.scene.querySelector('[data-first]')||this.controls.focusables()[0];
      const restored=keep&&this.controls.focusables().find(b=>b.dataset.action===activeAction&&b.dataset.value===activeValue&&b.classList.contains('found')===focus.classList.contains('found')&&b.dataset.range===focus.dataset.range);
      const target=restored||defaultFocus;
      target?.focus({preventScroll:true});
      if(mode==='map')this.survey.bind();
      if(keep){
        this.scene.querySelectorAll(panels).forEach((el,i)=>el.scrollTop=oldScroll[i]||0);
      }
      if(mode==='title'&&!this.sound.ready)this.sound.scene('');
      else if(['title','camp','ending','lose'].includes(mode)){this.sound.scene('embers');this.sound.weather(false);}
      if(mode==='ending'&&!keep){this.endingTime=0;this.say('down',350);}
    }
  }
  labels() {
    if(this.mode!=='ride')return;
    const names=this.controls.kind==='pad'?['B','X','A']:['R','E','Space'];
    this.hud.querySelectorAll('.saddle-control kbd').forEach((k,i)=>k.textContent=names[i]);
    const mute=this.hud.querySelector('[data-action=mute]');
    if(mute){
      mute.innerHTML=icon(this.opts.mute?'mute':'volume');
      mute.setAttribute('aria-label',this.opts.mute?'Unmute':'Mute');
      mute.title=mute.ariaLabel;
    }
  }
  ride(order=null,amount=0) {
    if(order!==null) {
      this.engine.order(3,Number(this.opts.assist));
      if(!this.engine.order(order,amount))return;
      this.controls.release();
      this.range.reset();
      this.sound.lastStep=-1;
    }
    const p=this.engine.p;
    this.badSave=false;this.serial=p.serial;this.timeStep=0;this.pending=0;
    this.show('ride');this.save();
    this.frameTime=0;
    if(order!==null){
      this.sound.cue('snort',.41);
      this.say(nights[p.stage].voice,325);
    }else if(this.pausedLine){
      this.say(this.pausedLine.key,90,this.pausedLine.offset);
    }
    this.pausedLine=null;
  }
  pause(auto=false) {
    if(this.mode!=='ride'||this.pending)return;
    this.save();this.show('pause');
    if(auto)this.sound.suspend();
  }
  back() {
    const m=this.mode;
    if(m==='ride')this.pause();
    else if(m==='map')this.survey.close(false);
    else if(m==='pause')this.ride();
    else if(m==='options'||m==='guide')this.show(this.prev);
    else if(m==='resetAsk')this.show('options');
    else if(m==='leave')this.show(this.engine.p.status===3?'lose':'pause');
    else if(m==='ending')this.action('roundups');
    else if(m==='camp'||m==='lose')this.show('title');
  }
  action(cmd,value='') {
    const e=this.engine, p=e.p, n=Number(value), input=this.controls;
    if(this.pending&&cmd!=='mute')return;
    if(!['cut','whistle','spur','mute','toggle'].includes(cmd))this.sound.cue('click',.34);
    switch(cmd){
      case 'start':
        if(p.status===1)this.ride();
        else if(!p.status)this.ride(0);
        else if(p.status===3)this.ride(1);
        else this.show(p.status===4?'ending':'camp');
        break;
      case 'next':this.ride(0);break;
      case 'resume':this.ride();break;
      case 'retry':this.ride(1);break;
      case 'replay':this.ride(4,n);break;
      case 'easy':this.opts.assist=true;this.ride(1);break;
      case 'pause':this.pause();break;
      case 'map':this.survey.open();break;
      case 'mapClear':this.survey.clear();break;
      case 'mapUndo':this.survey.undo();break;
      case 'mapCancel':this.survey.close(false);break;
      case 'mapRide':this.survey.close(true);break;
      case 'title':this.save();this.show('title');break;
      case 'guide':case 'options':this.prev=this.mode;this.show(cmd);break;
      case 'back':this.back();break;
      case 'resetAsk':case 'leave':this.show(cmd);break;
      case 'reset':
        this.engine.init();this.range.reset();this.shelf=this.selection=this.tab=0;this.badSave=false;this.save();this.show('title');break;
      case 'abandon':if(e.order(6)){this.save();this.show('camp');}break;
      case 'roundups':e.order(5);this.tab=2;this.save();this.show('camp');break;
      case 'buy':case 'train':case 'assign':
        if(e.order(cmd==='buy'?2:cmd==='train'?8:7,n)){
          this.sound.cue('buckle',.88);this.save();this.show('camp',true);
          if(cmd==='buy'&&n===0){this.say('hand');this.note('New hand · see Range');}
          else this.note(cmd==='assign'?'Role changed':cmd==='buy'?'Gear fitted':'Training complete');
        }break;
      case 'select':this.selection=n;this.show('camp',true);break;
      case 'item':this.shelf=n;this.show('camp',true);break;
      case 'tab': {
        if(n===3)this.shelf=p.stage;
        this.tab=n;this.show('camp',true);this.scene.querySelector('.shop').scrollTop=0;
        const nav=this.scene.querySelector('nav');
        if(document.activeElement?.classList.contains('found'))nav.querySelector('[aria-pressed=true]').focus({preventScroll:true});
        if(getComputedStyle(this.scene.querySelector('.shop')).overflowY==='visible')nav.scrollIntoView({block:'start'});
        break;
      }
      case 'mute':case 'toggle':{
        const k=cmd==='mute'?'mute':value;
        if(typeof this.opts[k]!=='boolean')break;
        this.opts[k]=!this.opts[k];
        if(k==='assist')e.order(3,Number(this.opts.assist));
        if(k==='simple')this.resize();
        if(!this.opts.captions)$('spoken').hidden=true;
        this.sound.apply();this.save();
        if(this.mode==='ride')this.labels();else this.show(this.mode,true);
        break;
      }
      case 'fullscreen':
        (document.fullscreenElement ? document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>this.note('Fullscreen is unavailable.'));
        break;
      case 'cut':input.actions|=4;input.route.length=0;this.sound.cue('swish',.75);break;
      case 'spur':input.toggle=!input.toggle;break;
      case 'whistle':input.actions|=2;break;
    }
  }
  note(txt,ms=2200){
    const el=$('toast');put(el,txt);el.hidden=false;
    clearTimeout(this.nt);this.nt=setTimeout(()=>el.hidden=true,ms);
  }
  clearVoice() {
    clearTimeout(this.sayTimer);clearTimeout(this.captionTimer);
    this.currentLine=null;
    this.sound.silenceVoice();$('spoken').hidden=true;
  }
  say(key,delay=0,offset=0) {
    if(!voices[key])return;
    this.clearVoice();
    this.currentLine={key,start:performance.now()+delay-offset*1000};
    this.sayTimer=setTimeout(()=>{
      this.sound.speak(key,offset);
      if(this.opts.captions) {
        const s=$('spoken');s.hidden=false;
        s.innerHTML='<b>Amos</b> '+voices[key];
        this.captionTimer=setTimeout(()=>s.hidden=true,Math.max(offset?1200:2180,(sounds[key][2]-offset)*1000+190));
      }
    },delay);
  }
  signal(ev) {
    const p=this.engine.p,{tag,pos,extra}=ev;
    const x=this.range.cam.point(pos).x;
    this.range.event(tag,pos,extra);this.sound.event(tag,extra,x/this.range.cam.w*1.62-.81);
    if(tag===2) {
      const feedback=extra>1?extra+' in one loop':'Shadow caught';
      this.note(p.stage===0&&p.delivered===0?feedback+' · Ride into the amber pasture':feedback,1700);
      if(p.stage===0&&p.delivered===0)this.say('lead',120);
      else if(extra>=3&&$('spoken').hidden)this.say('fine',160);
    }
    if(tag===3)this.note('Beacon lit · A new safe path');
    if(tag===4 && this.opts.guide)this.note(p.stage===9?'Put the eye inside the loop':'Loop around a shadow or a diamond post');
    if(tag===6)this.note('Courier · One home',1200);
    if(tag===7)this.note('Pasture · One home',1200);
    if(tag===9)this.note('Flame lost · Shelter in gold to heal',1700);
    if(tag===10)this.note('Lantern mended',1100);
    if(tag===11&&extra===2)this.say('turn');
    if(tag===16)this.note('A new family gathers east of the first post');
    if(tag===18){
      this.note(keepsakes[extra].name+' · +4 lamplight',2400);
      this.save();
    }
    if(tag===12||tag===13) {
      this.pending=tag===13?.55:p.stage===9?1.55:.92;
      if(tag===12&&p.stage===9){
        this.hud.classList.add('sunrise');
        this.clearVoice();$('toast').hidden=true;
      }
      this.controls.release();this.save();
    }
  }
  drawHud() {
    const p=this.engine.p,g=p.contract;
    const finish=p.stage===9, go=finish?p.strikes:p.delivered;
    put($('quota'),go+' / '+g.target+(finish?' seals':' home'));
    put($('led'),finish?'Full herd':p.following?p.following+' following':'');
    const state=[p.delivered,p.ranch.light,p.biggest,p.following,p.strikes].join(',');
    if(this.detailsKey!==state) {
      this.detailsKey=state;
      put($('extra'),finish?'Loop the false sun':extraGoal(p));
    }
    const hp=p.hearts*10+p.capacity;
    if(this.healthKey!==hp) {
      $('health').innerHTML=Array.from({length:p.capacity},(_,i)=>`<i class="${i>=p.hearts?'out':''}">${icon('flame',true)}</i>`).join('');
      $('health').setAttribute('aria-label',p.hearts+' of '+p.capacity+' flames');
      this.healthKey=hp;
    }
    const remaining=Math.max(0,Math.ceil(g.limit-p.time));
    put($('clock'),p.assist?'Free':timeText(remaining));
    $('clock').classList.toggle('low',!p.assist&&remaining<25);
    put($('rope-size'),Math.ceil(p.spool-p.length)+' yd');
    this.hud.style.setProperty('--line-left',Math.max(.006,1-p.length/p.spool));
    this.hud.style.setProperty('--energy',p.stamina);
    this.hud.style.setProperty('--call',1-p.whistle/6.5);
    this.hud.classList.toggle('gallop',this.controls.toggle||p.player.effort>.3);
    this.hud.classList.toggle('called',p.whistle>.06);
    const hint=$('hint');
    let txt='';
    if(this.opts.guide) {
      const kind=this.controls.kind;
      if(p.stage===0&&!p.active) {
        txt=kind==='keys'?'WASD or arrows to ride · You can also draw a path':kind==='pad'?'Steer with the left stick · Ride the dotted loop':'Trace the dotted loop. June follows your line.';
      } else if(!p.active||p.time<4.7)txt=nights[p.stage].hint;
      if(p.stage===0&&p.following>0)txt='Ride into the amber pasture';
      if(p.stage===1&&p.ranch.light===1&&(!p.active||p.time<4.7))txt='Bring three home. A second beacon opens to the north.';
      if(p.stage===0&&p.time>4.7&&!p.following&&!p.delivered)txt='Cross the turquoise line to catch a shadow';
      if(p.stage===9&&p.pulse>1.55&&p.pulse<3.59)txt='Spur through the pulse or stay in gold';
    }
    put(hint,txt);hint.hidden=!txt||!$('toast').hidden;
  }
  loop(now) {
    const elapsed=this.frameTime?Math.min(.12,(now-this.frameTime)/1000):0;
    this.frameTime=now;
    if(document.hidden)return;
    this.controls.poll(now);
    const e=this.engine,p=e.p;
    if(this.mode==='ride') {
      this.carry+=elapsed;
      while(this.carry>=dt&&!this.pending) {
        e.tick(...this.controls.sample());
        for(;this.serial<p.serial;this.serial++)this.signal(p.message[this.serial%32]);
        this.sound.steps(p,e.inWater);
        this.carry-=dt;
      }
      if((this.saveTimer+=elapsed)>2.5 && p.active)this.save();
      this.range.draw(this.c,elapsed,this.controls.route,this.controls.pointer!==null);
      if((this.timeStep+=elapsed)>.063){this.timeStep=0;this.drawHud();}
      if(this.pending>0 && (this.pending-=elapsed)<=0) {
        this.pending=0;
        this.tab=0;this.save();
        this.show(p.status===2?'camp':p.status===4?'ending':'lose');
        if(p.status===2&&nights[p.stage].after)this.say(nights[p.stage].after,260);
      }
    }else if(this.mode==='map') {
      this.survey.update(elapsed);
    }else if(this.mode==='ending') {
      this.endingTime+=elapsed;
      drawDawn(this.c,this.range.cam,this.opts.reduced?3.8:this.endingTime,this.opts.reduced);
    }else if(this.repaint && this.mode!=='title' && p.status) {
      this.range.draw(this.c,0);
    }
    this.repaint=false;
  }
}

Engine.open().then(engine=>new Trail(engine)).catch(err=>{
  console.error(err);
  $('scene').innerHTML='<section class="dialog"><h1>Our lamp went out.</h1><p>The game could not load. Check the connection and reopen the trail.</p><a class="button" href="./">Try again</a></section>';
});
