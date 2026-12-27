import {Engine} from './play/engine.js';
import {drawShade} from './play/shades.js';
import {drawMount} from './play/mount.js';
import {post,gate,glowingTrail,lariat} from './play/light.js';
import {TAU,oval,place,poly,random,grad,line,glow,star,cos,sin,sun,jade} from './play/ink.js';
import {icon} from './icons.js';

// A fresh Bridle Wash, driven with ordinary steering. This instance lives
// for the page only and never reads or writes a player’s saved departure.
export function lesson(book,reduced) {
  const sheet=book.querySelector('canvas'),c=sheet.getContext('2d');
  const caption=book.querySelector('output'),button=book.querySelector('button');
  const keyframes=[0,157,310,361,405];
  const prompts=['Ride around both calves.','Keep both calves inside.','Aim for the start of your line.','Cross it and turn toward the gate.','Two home. One beacon lit.'];
  const cam={size:.93,s:1,sy:.67,ox:-8,oy:-38,point:p=>({x:p.x-8,y:p.y*.67-38})};
  let game,loading,frameID=0,step=0,turn=1,face=1,playing=false,last=0,carry=0,inView=false;
  function info(){
    const n=game.p.status===2?4:game.p.following?3:step>=242?2:step>=135?1:0;
    caption.textContent=prompts[n];
    const title=playing?'Pause':n===4?'Replay':reduced()?'Next step':step?'Resume':'Show first loop';
    button.innerHTML=icon(playing?'pause':n===4?'reset':reduced()?'next':'play')+title;
  }
  function steer(){
    const p=game.p;
    if(p.status!==1)return;
    const at=p.player.pos;
    const theta=Math.PI+turn*TAU/60;
    const target=p.following?p.home:{x:466+177*cos(theta),y:400+177*sin(theta)};
    const x=target.x-at.x,y=target.y-at.y,d=Math.hypot(x,y);
    if(d<10)turn++;
    const speed=Math.max(14,d);
    game.tick(x/speed,y/speed);
    if(Math.abs(p.player.vel.x)>21)face=Math.sign(p.player.vel.x);
    step++;
    if(p.status!==1||step===135||step===242||step===351)info();
  }
  function paint(){
    const p=game.p,t=p.time;
    c.setTransform(1,0,0,1,0,0);
    c.fillStyle=grad(c,0,0,0,384,[[0,'#33234b'],[1,'#261e40']]);c.fillRect(0,0,720,384);
    const r=random(37);
    for(let i=0;i<900;i++){
      const x=r()*720,y=r()*384;
      line(c,i%6?'#ffe8a91a':'#ffe8a935',.94,x,y,x+r()*5,y-r()*2);
    }
    for(let x=8;x<720;x+=32)line(c,'#fefaf80d',1,x,0,x,384);
    for(let y=6;y<384;y+=32)line(c,'#fefaf80d',1,0,y,720,y);
    gate(c,cam,p,t,false);
    const l=p.ranch.lamps[0];
    if(!l.lit){
      c.save();c.setLineDash([8,11]);
      oval(c,null,458,230,177,118.59,'#a0eee5cc',3);
      c.restore();
      for(let i=0;i<4;i++){
        const a=3.95+i*TAU/4;
        place(c,458+177*cos(a),230+118.59*sin(a),1,Math.atan2(cos(a)*.67,-sin(a)));
        poly(c,jade,[-9,-7,9,0,-9,7,-5,0]);c.restore();
      }
    }else{
      const path=l.fence.map(pt=>cam.point(pt)).flatMap(pos=>[pos.x,pos.y]);
      poly(c,'#faca6019',path,'#ffce7ab5',1.9);
      line(c,'#ffbd5a33',35,144,230,469,224);
      glow(c,'#ffa24585',469,210,146);
      if(p.status===2)for(let i=0;i<15;i++)star(c,469+121*cos(i*2.65),194+92*sin(i*2.65),r()*5+4,sun);
    }
    const loc=cam.point(l.pos);
    place(c,loc.x,loc.y,1.2);post(c,l,t,true);c.restore();
    glowingTrail(c,cam,p,t,false);
    for(const a of p.herd.slice(0,2)){
      if(a.state===2)continue;
      const q=cam.point(a.pos);
      oval(c,'#170e287c',q.x,q.y,28,6);
      place(c,q.x,q.y,1.12);drawShade(c,a,t);c.restore();
    }
    const hero=cam.point(p.player.pos);
    oval(c,'#140d287c',hero.x,hero.y,49,9);
    place(c,hero.x,hero.y,cam.size);drawMount(c,p.player,t,0,face,1);c.restore();
    lariat(c,cam,p,t,face);
    gate(c,cam,p,t,true);
  }
  function start(){
    game.init();game.order(0);step=0;turn=face=1;
    carry=0;
    info();paint();
  }
  function pause(){
    if(playing){playing=false;cancelAnimationFrame(frameID);info();}
  }
  function frame(now){
    if(!playing)return;
    if(!inView||document.hidden||reduced()||document.querySelector('dialog[open]')){pause();return;}
    carry+=Math.min(.1,(now-last)/1000)*(step>311&&step<379?.46:1);
    last=now;
    while(carry>=1/60&&game.p.status===1&&step<510){steer();carry-=1/60;}
    paint();
    if(game.p.status===2||step>=510)pause();
    else frameID=requestAnimationFrame(frame);
  }
  button.onclick=()=>{
    if(playing){pause();return;}
    if(game.p.status===2||step>=510)start();
    if(reduced()){
      const next=keyframes.find(n=>n>step)??510;
      while(step<next&&game.p.status===1)steer();
      paint();info();
    }else{
      playing=true;last=performance.now();info();frameID=requestAnimationFrame(frame);
    }
  };
  const observer=new IntersectionObserver(async ([entry])=>{
    inView=entry.isIntersecting;
    if(!inView){pause();return;}
    if(!game&&!loading) {
      try{
        loading=Engine.open();game=await loading;start();button.disabled=false;
      }catch{book.hidden=true;observer.disconnect();}
    }
  });
  observer.observe(book);
  return ()=>{if(game){pause();info();}};
}
