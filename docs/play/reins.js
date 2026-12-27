import {hypot, distance, clamp} from './ink.js';

// The same input triple reaches Wasm from the stick, keys and the line a
// player traces on a touchscreen. A drawing queues waypoints, never warps
// June to a pointer, and can be replaced with a fresh stroke at any time.
export class Reins {
  constructor(host) {
    this.host=host;
    this.field=host.field;
    this.keys=new Set();
    this.route=[];
    this.stick=[0,0];
    this.buttons=[];
    this.nextRepeat=0;
    this.lastPoll=0;
    this.actions=0;
    this.pointer=null;
    this.toggle=false;
    this.kind=matchMedia('(pointer: coarse)').matches?'touch':'keys';
    this.field.addEventListener('pointerdown',e=>this.start(e));
    this.field.addEventListener('pointermove',e=>this.drag(e));
    this.field.addEventListener('pointerup',e=>this.end(e));
    this.field.addEventListener('pointercancel',e=>this.end(e));
    this.field.addEventListener('contextmenu',e=>e.preventDefault());
    // A fast stroke can suppress the browser's next synthesized click.
    // Keep a tap on the riding or plotting controls responsive after drawing.
    // Scrolling camp panels and native form controls retain browser behavior.
    let tap=null;
    const game=document.getElementById('game');
    game.addEventListener('touchstart',e=>{
      const b=e.target.closest('#hud button, .survey button');
      const point=e.changedTouches[0];
      tap=b&&e.touches.length===1?{b,x:point.clientX,y:point.clientY}:null;
    },{passive:true});
    game.addEventListener('touchend',e=>{
      const active=tap;tap=null;
      if(!active||!e.cancelable||!active.b.isConnected)return;
      const point=e.changedTouches[0];
      if(hypot(point.clientX-active.x,point.clientY-active.y)>12)return;
      e.preventDefault();
      active.b.click();
    },{passive:false});
    game.addEventListener('touchcancel',()=>{tap=null;});
    addEventListener('keydown',e=>this.key(e));
    addEventListener('keyup',e=>this.keys.delete(e.code));
    addEventListener('pointerdown',e=>{
      host.sound.unlock();this.use(e.pointerType==='touch'?'touch':'mouse');
    },{capture:true});
    addEventListener('gamepadconnected',()=>this.use('pad'));
    addEventListener('gamepaddisconnected',()=>{this.use('keys');this.release(true);host.survey.release();host.pause(true);});
  }
  get playing(){return this.host.mode==='ride' && this.host.engine.p.status===1;}
  use(kind) {
    if(this.kind===kind)return;
    this.kind=kind;
    document.body.classList.toggle('using-pad',kind==='pad');
    document.body.dataset.input=kind;
    this.host.labels();
  }
  release(keepPath=false) {
    this.keys.clear();if(!keepPath)this.route.length=0;this.stick=[0,0];
    this.actions=0;this.toggle=false;this.pointer=null;this.last=null;
  }
  start(e) {
    if(!this.playing||this.pointer!==null)return;
    if(e.button===2){this.actions|=2;return;}
    if(e.button!==0)return;
    e.preventDefault();
    this.field.setPointerCapture(e.pointerId);
    this.pointer=e.pointerId;
    this.route.length=0;this.last=null;
    this.drag(e);
  }
  drag(e) {
    if(e.pointerId!==this.pointer||!this.playing)return;
    const cam=this.host.range.cam;
    const list=e.getCoalescedEvents?.()||[];
    for(const p of list.length?list:[e]){
      const q=cam.ground(p.clientX,p.clientY);
      if(this.last && distance(q,this.last)<10)continue;
      if(this.route.length>=360)break;
      this.route.push(q);this.last=q;
    }
  }
  end(e) {if(e.pointerId===this.pointer){this.pointer=null;this.last=null;}}
  key(e) {
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    const k=e.code;
    this.use('keys');
    this.host.sound.unlock();
    if(k==='KeyM'&&!e.repeat){e.preventDefault();this.host.action('mute');return;}
    if(k==='Escape'||k==='KeyP') {
      if(!e.repeat){e.preventDefault();this.host.back();}
      return;
    }
    if(this.host.mode==='map'){this.host.survey.key(e);return;}
    if(k==='KeyQ'&&(this.playing||this.host.mode==='pause')) {
      e.preventDefault();if(!e.repeat)this.host.survey.open();return;
    }
    const dirs = {KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
    if(!this.playing) {
      if(e.target.matches('input[type=range]') && (k==='ArrowLeft'||k==='ArrowRight')) return;
      if(k==='PageUp'||k==='PageDown'){
        e.preventDefault();this.scroll(k==='PageDown'?1:-1);return;
      }
      if(dirs[k]){e.preventDefault();this.moveFocus(dirs[k]);}
      if(k==='Enter'||k==='Space') {
        if (!e.repeat) {e.preventDefault();this.activate();}
        else e.preventDefault();
      }
      return;
    }
    if(k==='Tab'){e.preventDefault();this.host.pause();return;}
    if(dirs[k]||['KeyE','KeyR','Space','ShiftLeft','ShiftRight'].includes(k)) {
      e.preventDefault();
      this.keys.add(k);
      if(dirs[k])this.route.length=0;
      if(!e.repeat && k==='KeyE')this.actions|=2;
      if(!e.repeat && k==='KeyR'){this.actions|=4;this.route.length=0;}
    }
  }
  focusables() {
    return [...this.host.scene.querySelectorAll('button:enabled,a[href],input:not(:disabled)')].filter(a=>a.getClientRects().length);
  }
  activate(){
    const options=this.focusables();
    const a=options.includes(document.activeElement)?document.activeElement:options.find(o=>o.hasAttribute('data-first'))||options[0];
    if(a?.type==='range')this.moveFocus('down');else a?.click();
  }
  scroll(amount,entry=false) {
    const candidates=entry?['.entry','.camp-main']:['.scroll','.shop','.camp-main','.dialog'];
    for(const name of candidates){
      const box=this.host.scene.querySelector(name);
      if(box && box.scrollHeight>box.clientHeight+1 && getComputedStyle(box).overflowY!=='visible') {
        box.scrollTop+=amount*Math.max(90,box.clientHeight*.65);
        break;
      }
    }
  }
  focus(pick) {
    pick.focus({preventScroll:true});
    pick.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  // Bumpers always traverse source order, including rows a rider cannot
  // afford yet. This keeps every description reachable on a short screen.
  advance(delta) {
    const all=this.focusables();
    if(!all.length)return;
    this.focus(all[(all.indexOf(document.activeElement)+delta+all.length)%all.length]);
  }
  moveFocus(dir) {
    const all=this.focusables();
    if(!all.length)return;
    const node=document.activeElement;
    const forward=dir==='down'||dir==='right';
    const horizontal=dir==='left'||dir==='right';
    if(this.host.mode==='guide') {this.scroll(forward?.46:-.46);return;}
    if(node?.type==='range'&&horizontal){
      if(forward)node.stepUp();else node.stepDown();
      node.dispatchEvent(new Event('input',{bubbles:true}));return;
    }
    const spot=a=>{const b=a.getBoundingClientRect();return [b.x+b.width*.5,b.y+b.height*.5];};
    let best=Infinity,pick=null;
    if(all.includes(node)){
      const [x,y]=spot(node);
      for(const a of all) {
        if(a===node)continue;
        const [u,v]=spot(a);
        const along=(horizontal?u-x:v-y)*(forward?1:-1);
        const across=Math.abs(horizontal?v-y:u-x);
        if(along<=5||across>along*4.5+75)continue;
        const cost=along+across*(horizontal?2.1:.78);
        if(cost<best){pick=a;best=cost;}
      }
    }
    if(!pick)pick=all[(all.indexOf(node)+(forward?1:-1)+all.length)%all.length];
    this.focus(pick);
  }
  poll(now) {
    const elapsed=Math.min(.1,(now-this.lastPoll)/1000);
    this.lastPoll=now;
    let gamepads;
    try {gamepads=navigator.getGamepads?.();} catch {gamepads=[];}
    let pad;
    for(const gp of gamepads||[]){if(gp?.connected){pad=gp;break;}}
    if(!pad){this.stick=[0,0];this.buttons=[];return;}
    const b=pad.buttons.map(button=>button.pressed);
    const taps=b.map((down,i)=>down&&!this.buttons[i]);
    const val=n=>Math.abs(n)>.18?n:0;
    const x=Number(!!b[15])-Number(!!b[14])||val(pad.axes[0]||0);
    const y=Number(!!b[13])-Number(!!b[12])||val(pad.axes[1]||0);
    if(x||y||taps.some(Boolean))this.use('pad');
    this.buttons=b;
    this.stick=[x,y];
    if(taps.some(Boolean))this.host.sound.unlock();
    if(taps[9]){this.host.mode==='title'?this.activate():this.host.back();return;}
    if(this.host.mode==='map'){this.host.survey.pad(x,y,b,taps);return;}
    if(this.playing){
      if(taps[3]){this.host.survey.open();return;}
      if(taps[2]||taps[4])this.actions|=2;
      if(taps[1]){this.actions|=4;this.route.length=0;}
      if(x||y)this.route.length=0;
      return;
    }
    if(taps[0]){this.activate();return;}
    if(taps[1]){this.host.back();return;}
    if(taps[4]||taps[5]){this.advance(taps[4]?-1:1);return;}
    const scroll=val(pad.axes[3]||0);
    if(scroll)this.scroll(scroll*elapsed*2.25,b[6]);
    if((Math.abs(x)>.5||Math.abs(y)>.5)){
      if(now>=this.nextRepeat){
        this.moveFocus(Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up'));
        this.nextRepeat=now+(this.held?140:315);this.held=true;
      }
    }else {this.nextRepeat=0;this.held=false;}
  }
  sample() {
    const p=this.host.engine.p, keys=this.keys;
    const has=(a,b)=>Number(keys.has(a)||keys.has(b));
    let x=has('ArrowRight','KeyD')-has('ArrowLeft','KeyA')||this.stick[0];
    let y=has('ArrowDown','KeyS')-has('ArrowUp','KeyW')||this.stick[1];
    if(this.toggle&&p.stamina<.036)this.toggle=false;
    const spur=keys.has('Space')||has('ShiftLeft','ShiftRight')||this.buttons[0]||this.buttons[7]||this.toggle;
    const bits=this.actions|(spur?1:0);
    this.actions=0;
    while(!x&&!y&&this.route.length) {
      const target=this.route[0];
      const dx=target.x-p.player.pos.x,dy=target.y-p.player.pos.y,d=hypot(dx,dy);
      const last=this.route.length===1;
      if(d<(last?6:spur?19:13)) {this.route.shift();continue;}
      const amount=last?clamp(d/30,.17,1):1;
      x=dx/d*amount;y=dy/d*amount;
    }
    return [x,y,bits];
  }
}
