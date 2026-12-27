import { TAU, clamp, cos, sin, ink, cream, jade, sun, random, path, line, oval, poly, grad, star, glow, place, canvas } from './play/ink.js';
import { drawShade } from './play/shades.js';
import { drawMount } from './play/mount.js';
import { mesa, grass, colors } from './play/country.js';

// Small tinted plates printed around the same animated silhouettes that ride
// in the game. Only the animal itself needs to be inked every frame.
function landscape(kind){
  const page=canvas(480,332), c=page.getContext('2d'), r=random(217+kind);
  const sky=['#266068','#854969','#484379','#8b3959'][kind];
  const haze=['#82dabb','#ffb776','#e6aec8','#ff9991'][kind];
  c.scale(2,2);
  oval(c,null,120,83,78,78,'#8e593d',.88);
  oval(c,null,120,83,74,74,'#995932',.55);
  c.save();
  c.beginPath();c.arc(120,83,72,0,TAU);c.clip();
  c.fillStyle=grad(c,0,10,0,125,[[0,sky],[.64,haze],[1,'#ffda93']]);
  c.fillRect(0,0,240,166);
  for(let i=0;i<75;i++){
    const x=40+r()*150,y=12+r()*72;
    if(i%14===0)star(c,x,y,2+r()*2,cream);
    else oval(c,'#ffefdaab',x,y,r()*.85,.6);
  }
  const x=[88,151,94,152][kind];
  glow(c,'#ffde9e8a',x,49,39);
  oval(c,'#ffefc2',x,49,15,15);
  for(let i=0;i<24;i++){
    const a=36+r()*140,y=50+r()*40;
    poly(c,'#ffeacc47',[a-37,y,a-5,y-2,a,y-4,a+4,y-2,a+22,y+1]);
  }
  const tint=colors([2,1,7,5][kind]);
  for(let i=0;i<2;i++){
    place(c,-86-kind*71,42+i*4,.383,0,.335);
    mesa(c,r,i,tint);c.restore();
  }
  c.fillStyle=grad(c,0,90,0,153,[[0,sky+'00'],[.62,tint[6]],[1,tint[5]]]);
  c.fillRect(0,90,240,80);
  for(let i=0;i<46;i++){
    const x=26+r()*198,y=119+r()*35;
    grass(c,x,y,4+r()*11,5,'#1e173d9c',haze+'81');
  }
  c.restore();
  oval(c,'#17102b88',121,130,50,5);
  for(const dir of [-1,1]){
    place(c,120,86,dir,0,1);
    for(let i=0;i<5;i++){
      grass(c,54+7*i,26+i*3,12+r()*26,9,tint[5],'#ba7d54');
    }
    line(c,'#ae6b40',.8,82,-4,106,-4);
    star(c,92,-4,5,'#934832');
    star(c,101,-20,2,'#934832');
    c.restore();
  }
  return page;
}

export function portrait(board,kind){
  const bg=landscape(kind),c=board.getContext('2d');
  let call=-10;
  function paint(t,reduced){
    const phase=clamp((t-call)/.92,0,1);
    const spring=reduced?0:sin(Math.PI*phase)**2;
    const a={kind,phase:kind*.82,vel:{x:spring*74,y:0},state:0,gait:phase*106,bound:spring*.26,face:1};
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,board.width,board.height);
    c.drawImage(bg,0,0);
    c.scale(2,2);
    place(c,[120,121,116,131][kind]+spring*5,130,[1.59,1.51,1.39,1.64][kind]);
    drawShade(c,a,t,reduced);
    c.restore();
  }
  return {paint,answer(t){call=t;}};
}

// A strip of prairie runs along the binding. Scale the horse and the ridges
// together so the figures keep their proportions at any window width.
export function horizon(board) {
  const dpr=Math.min(devicePixelRatio,2);
  const w=board.clientWidth,h=board.clientHeight;
  if(!w||!h)return;
  board.width=Math.round(w*dpr);board.height=Math.round(h*dpr);
  const c=board.getContext('2d'),r=random(211), pal=colors(0);
  c.scale(dpr,dpr);
  c.fillStyle=grad(c,0,0,0,h,[[0,'#11112e'],[.31,'#382353'],[.59,'#e77569'],[.71,'#ffc877'],[1,'#39204a']]);
  c.fillRect(0,0,w,h);
  for(let i=0;i<w/5;i++){
    const x=r()*w,y=r()*h*.51;
    if(i%10===0)star(c,x,y,r()*2.3+1,'#fde0b6b9');
    else oval(c,'#ffffec94',x,y,.4+r()*.63,.65);
  }
  const k=h/320;
  const moon=w*(w<560?.88:.78);
  glow(c,'#ffc96fb9',moon,h*(w<560?.46:.41),73*k);
  place(c,moon,h*(w<560?.46:.41),k,-.4);
  path(c,'#fff0c7','M-16 -22C-13 5 8 20 25 5A26 26 0 1 1 -16 -22Z');
  c.restore();
  for(let i=0;i<80;i++){
    const x=w*r(),y=h*(.43+r()*.19);
    poly(c,'#ffca7e24',[x-48,y,x+14,y-4,x+22,y-7,x+40,y-2,x+94,y+1]);
  }
  const ledge=Math.max(w/1600,k*.87);
  for(let i=0;i<3;i++){
    place(c,(w-1600*ledge)*.5,h*.73-165*k+i*9*k,ledge,0,k);
    mesa(c,r,i,pal);c.restore();
  }
  const bank=x=>h*(.86+.036*cos(x*6/w));
  c.fillStyle=grad(c,0,h*.53,0,h*.88,[[0,'#eb8c7700'],[.78,'#f0928159'],[1,'#28173755']]);
  c.fillRect(0,h*.53,w,h*.38);
  for(let x=0;x<w+2;x+=4){
    const y=bank(x);
    c.fillStyle='#100e25';c.fillRect(x,y,5,h);
    grass(c,x,y+1,4+r()*15*k,4*k,'#100e25',x%7?'':'#e0927194');
  }
  const size=Math.min(w/580,1.13*k);
  function silhouette(x,fn){
    const plate=canvas(360,300),b=plate.getContext('2d');
    b.translate(180,280);b.scale(2,2);
    fn(b);
    b.globalCompositeOperation='source-atop';b.fillStyle='#100e25e3';b.fillRect(-90,-140,180,150);
    c.drawImage(plate,x-90*size,bank(x)-139*size,180*size,150*size);
  }
  const lead=w*(w<740?.695:.6);
  const pack=[2,0,1,3];
  for(const [n,kind] of pack.entries()){
    const x=lead-(100+n*62)*size;
    silhouette(x,b=>drawShade(b,{kind,phase:n*2,vel:{x:86,y:0},face:1,state:0,gait:13+n*18,bound:0},2,true));
  }
  silhouette(lead,b=>drawMount(b,{stride:22,vel:{x:151,y:0},heading:0,effort:.35,turn:0},2));
  glow(c,'#f79b57a9',lead-22*size,bank(lead)-50*size,25*size);
  star(c,lead-22*size,bank(lead)-50*size,5*size,sun);
}

export function chart(board,elapsed){
  const c=board.getContext('2d'),r=random(905);
  c.setTransform(2,0,0,2,0,0);
  c.clearRect(0,0,420,158);
  for(let i=0;i<237;i++){
    const x=r()*420,y=r()*158;
    if(i%19===0)star(c,x,y,r()*3,.5<r()?cream:sun);
    else oval(c,'#ffe9c2a3',x,y,r()*.85,.62);
  }
  const paths=[[[103,121],[96,40],[126,70],[173,119],[163,32]],[[299,46],[274,29],[237,44],[222,88],[244,120],[279,122],[305,106]]];
  let count=0;
  for(const points of paths){
    let prev;
    for(const [x,y] of points){
      const t=clamp(elapsed*6-count++,0,1);
      if(prev){
        const [a,b]=prev;
        line(c,jade,1.4,a,b,a+(x-a)*t,b+(y-b)*t);
      }
      const col=t?cream:'#a892ab';
      if(t)glow(c,'#73ffed83',x,y,16);
      star(c,x,y,4+t*5,col);
      prev=[x,y];
    }
  }
}
