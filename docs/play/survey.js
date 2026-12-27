import {icon} from '../icons.js';
import {jade,ink,cream,sun,TAU,clamp,hypot,cos,sin,oval,poly,grad,line,random,star,place,distance} from './ink.js';
import {nights,extraGoal} from './book.js';
import {breeds,drawShade} from './shades.js';
import {drawKeepsake} from './keepsakes.js';
import {drawMount} from './mount.js';

const hints={
  touch:'Draw on the map or tap to set turns.',
  mouse:'Drag a line or click to set turns.',
  pad:'Steer the crosshair. Tap A for a turn or hold A to draw. X clears. Y rides.',
  keys:'Arrows move the crosshair. Tap Space for a turn or hold it to draw. R clears. Enter rides.'
};
const copy=p=>({x:p.x,y:p.y});
const chartButton=(id,name,sym,style='small-link')=>`<button class="${style}" data-action="${id}">${icon(sym)} ${name}</button>`;
export function mapPage(host){
  const p=host.engine.p, night=nights[p.stage];
  const goal=p.stage===9?p.strikes+' / 3 seals · Loop the false sun':p.delivered+' / '+p.contract.target+' home';
  return `<section class="dialog survey">
    <div class="map-frame">
      <canvas id="chart" data-first tabindex="0" aria-label="Trail map of ${night.title}. Plot a route with the arrow keys and Space, or draw on the map. Enter to ride."></canvas>
    </div>
    <div class="atlas">
      <header><div class="heading"><div class="kicker">Time stopped</div><h2>Trail map</h2></div>${chartButton('mapCancel','Back','back')}</header>
      <div class="map-info">
        <h3>${night.title}</h3>
        <b>${[goal,extraGoal(p)].filter(Boolean).join(' · ')}</b>
        <p id="map-help">${hints[host.controls.kind]}</p>
        <p class="caution">June follows your line. The herd and rifts move again as you ride.</p>
        <div class="map-key"><span><i></i>Pasture</span><span><i></i>Rift</span><span><i></i>Unlit post</span></div>
      </div>
      <div class="map-actions">
        ${chartButton('mapUndo','Undo','back')}${chartButton('mapClear','Clear','reset')}
        ${chartButton('mapRide','Ride path','next','button')}
      </div>
    </div>
  </section>`;
}

export class Survey {
  constructor(host){
    this.host=host;
    this.cursor={x:0,y:0};
    this.moves=[];
    this.stick=[0,0];
    this.drawing=false;
    this.pointer=null;
    this.dirty=true;
  }
  open(){
    const host=this.host;
    if(!['ride','pause'].includes(host.mode)||host.engine.p.status!==1)return;
    this.previous=host.mode;
    this.path=host.controls.route.map(copy);
    this.cursor=copy(this.path.at(-1)||host.engine.p.player.pos);
    this.moves=this.path.length?[0]:[];
    this.release();
    host.save();host.show('map');
  }
  release(){
    this.pointer=null;this.drawing=false;
    this.stick=[0,0];this.padPen=false;
  }
  close(accept){
    const host=this.host;
    if(accept)host.controls.route=this.path.map(copy);
    this.release();
    if(accept||this.previous==='ride')host.ride();
    else host.show('pause');
  }
  bind() {
    const board=this.board=document.getElementById('chart');
    this.dirty=true;
    const toPoint=e=>{
      const rect=board.getBoundingClientRect();
      this.cursor.x=clamp((e.clientX-rect.x)*1300/rect.width,54,1246);
      this.cursor.y=clamp((e.clientY-rect.y)*800/rect.height,54,746);
      this.mark();
    };
    board.onpointerdown=e=>{
      if(e.button===2){this.undo();return;}
      if(e.button!==0||this.pointer!==null)return;
      e.preventDefault();board.focus({preventScroll:true});
      board.setPointerCapture(e.pointerId);
      this.pointer=e.pointerId;
      if(this.moves.at(-1)!==this.path.length)this.moves.push(this.path.length);
      toPoint(e);
    };
    board.onpointermove=e=>{
      if(this.pointer!==e.pointerId)return;
      const list=e.getCoalescedEvents?.()||[];
      for(const q of list.length?list:[e])toPoint(q);
    };
    board.onpointerup=board.onpointercancel=e=>{
      if(e.pointerId===this.pointer)this.pointer=null;
    };
    board.oncontextmenu=e=>e.preventDefault();
  }
  startStroke(){
    if(this.moves.at(-1)!==this.path.length)this.moves.push(this.path.length);
    this.mark();
  }
  mark(){
    if(this.path.length>=360)return;
    if(!this.path.length||distance(this.cursor,this.path.at(-1))>12)this.path.push(copy(this.cursor));
    this.dirty=true;
  }
  undo() {
    this.path.length=this.moves.pop()??0;
    this.cursor=copy(this.path.at(-1)||this.host.engine.p.player.pos);
    this.dirty=true;
  }
  clear(){
    this.moves.length=0;this.undo();
  }
  key(e) {
    const k=e.code;
    if(k==='Tab')return;
    if(e.target.matches('button')&&(k==='Enter'||k==='Space')){
      e.preventDefault();if(!e.repeat)e.target.click();return;
    }
    if(['KeyQ','Enter','KeyR','Backspace','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyA','KeyD','KeyW','KeyS'].includes(k)){
      e.preventDefault();
      if(e.repeat)return;
      if(k==='Enter'||k==='KeyQ'){this.close(true);return;}
      if(k==='KeyR'){this.clear();return;}
      if(k==='Backspace'){this.undo();return;}
      this.board.focus({preventScroll:true});
      this.host.controls.keys.add(k);
      if(k==='Space')this.startStroke();
    }
  }
  pad(x,y,b,taps){
    if(taps[3]){this.close(true);return;}
    if(taps[1]){this.close(false);return;}
    if(taps[2])this.clear();
    if(taps[4])this.undo();
    this.stick=[x,y];
    this.padPen=b[0];
    if(taps[0])this.startStroke();
  }
  update(dt) {
    const {keys,kind}=this.host.controls;
    const help=document.getElementById('map-help');
    if(this.hint!==kind||!help.textContent){help.textContent=hints[kind];this.hint=kind;this.dirty=true;}
    const has=(a,b)=>Number(keys.has(a)||keys.has(b));
    const x=has('ArrowRight','KeyD')-has('ArrowLeft','KeyA')||this.stick[0];
    const y=has('ArrowDown','KeyS')-has('ArrowUp','KeyW')||this.stick[1];
    if(x||y){
      const step=dt*410/Math.max(1,hypot(x,y));
      this.cursor.x=clamp(this.cursor.x+step*x,54,1246);
      this.cursor.y=clamp(this.cursor.y+step*y,54,746);
      this.dirty=true;
    }
    if(keys.has('Space')||this.padPen)this.mark();
    if(this.dirty){
      this.paint();this.dirty=false;
    }
  }
  paint(){
    const canvas=this.board,engine=this.host.engine,p=engine.p;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w<1||h<1){return;}
    const dpr=Math.min(2,devicePixelRatio);
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    const c=canvas.getContext('2d');
    c.setTransform(width/1300,0,0,height/800,0,0);
    c.lineJoin=c.lineCap='round';
    const k=clamp(628/w,.9,1.57);
    c.fillStyle=grad(c,0,0,1200,800,[[0,'#312046'],[.5,'#48325c'],[1,'#281e42']]);
    c.fillRect(0,0,1300,800);
    const rand=random(543);
    // Paper fibres and a ruled township grid, all in world coordinates.
    for(let j=0;j<1700;j++){
      c.fillStyle=j%2?'#d1a5bd15':'#2111271a';
      c.fillRect(rand()*1300,rand()*800,1+rand()*10,.7+rand()*3);
    }
    for(let x=50;x<1300;x+=100)line(c,'#ffe6aa16',1.8,x,40,x,760);
    for(let y=50;y<800;y+=100)line(c,'#ffe6aa16',1.8,40,y,1260,y);
    if(engine.ford(0)){
      const points=[];
      for(let x=-50;x<1380;x+=15)points.push(x,engine.ford(x));
      line(c,'#678eb74c',88,...points);
      line(c,'#78b6d34d',69,...points);
    }
    c.beginPath();c.roundRect(54,54,1192,692,22);
    c.setLineDash([15,10]);c.strokeStyle='#ffd68c89';c.lineWidth=2.4;c.stroke();c.setLineDash([]);
    for(const l of p.ranch.lamps.slice(0,p.contract.opens)){
      const {x,y}=l.pos;
      if(l.lit){
        line(c,'#ffc97530',50,x,y,p.home.x,p.home.y);
        poly(c,'#ffd2741d',l.fence.flatMap(pt=>[pt.x,pt.y]),'#f9cc757c',2);
        star(c,x,y,19*k,sun);
      }else{
        poly(c,'#241935',[x-13*k,y,x,y-21*k,x+13*k,y,x,y+21*k],sun,3.5*k);
      }
    }
    oval(c,'#ffbd5663',p.home.x,p.home.y,103,103,'#ffc677',4);
    star(c,p.home.x,p.home.y,32*k,'#ffcd75');
    for(const f of p.faults.slice(0,p.hazardCount)){
      const pos=f.pos;
      oval(c,'#d339584f',pos.x,pos.y,f.radius,f.radius,'#fc637f',3.4);
      line(c,'#ff8c96',6,pos.x-22,pos.y+17,pos.x+2,pos.y-3,pos.x+3,pos.y+10,pos.x+24,pos.y-19);
    }
    if(p.stage===9){
      oval(c,'#2d1029',p.spark.x,p.spark.y,47*k,47*k,sun,4*k);
      star(c,p.spark.x,p.spark.y,31*k,sun);
    }else if(!p.album.kept[p.stage]&&p.keepsake.x){
      place(c,p.keepsake.x,p.keepsake.y+12*k,1.14*k);
      drawKeepsake(c,p.stage,0,1.12);c.restore();
    }
    for(const a of p.herd.slice(0,p.count)){
      if(a.state===2)continue;
      if(a.state!==0){
        oval(c,jade,a.pos.x,a.pos.y,7*k,7*k);
        continue;
      }
      place(c,a.pos.x,a.pos.y+12*k,.89*k);
      drawShade(c,a,0,true);c.restore();
      oval(c,breeds[a.kind].tint,a.pos.x,a.pos.y,4.3*k,4.3*k);
    }
    if(p.knots>1)line(c,jade,4.5*k,...p.rope.slice(0,p.knots).flatMap(q=>[q.x,q.y]));
    const mount=p.player;
    place(c,mount.pos.x,mount.pos.y,.74*k);
    drawMount(c,mount,0,0,mount.vel.x<0?-1:1);c.restore();
    if(this.path.length) {
      const coords=[mount.pos.x,mount.pos.y,...this.path.flatMap(q=>[q.x,q.y])];
      c.setLineDash([12*k,10*k]);
      line(c,ink,8*k,...coords);line(c,cream,4.3*k,...coords);c.setLineDash([]);
      for(const i of this.moves){
        const pt=this.path[i];
        if(pt)oval(c,sun,pt.x,pt.y,6*k,6*k,ink,k);
      }
      const end=this.path.at(-1);
      star(c,end.x,end.y,13*k,cream);
    }
    if(['pad','keys'].includes(this.host.controls.kind)){
      const {x,y}=this.cursor;
      oval(c,null,x,y,19*k,19*k,ink,5*k);oval(c,null,x,y,19*k,19*k,cream,2.5*k);
      for(let j=0;j<4;j++){
        const a=j*TAU/4;
        line(c,cream,3*k,x+11*k*cos(a),y+11*k*sin(a),x+28*k*cos(a),y+28*k*sin(a));
      }
    }
  }
}
