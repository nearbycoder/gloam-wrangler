import { TAU, PI, sin, cos, abs, min, max, hypot, clamp, mix, random, ink, sun, cream, jade, path, poly, oval, line, curl, glow, star, arc, place } from './ink.js';
import { lantern } from './mount.js';

export function silhouette(c,x,y,scale,sign,long,horse=false) {
  c.save(); c.translate(x,y); c.scale(scale,scale);
  oval(c,'#180e3396',0,0,horse?47:29,horse?8:5);
  c.transform(sign,0,.53*long,-.33*long,0,0);
  c.globalAlpha*=.52;
  if (horse) {
    path(c,'#100e28','M-24 1L-31 -40 -42 -23 -68 -19 -46 -33 -32 -57 -12 -60 L-16 -81 -7 -89 -21 -92 -10 -96 -7 -103 6 -104 9 -96 21 -94 6 -89 10 -75 23 -63 40 -78 56 -74 63 -52 58 -54 46 -60 32 -31 26 -1 20 1 17 -32 -17 -33 -20 0Z');
  } else {
    path(c,'#120c2b','M-15 0L-23 -20 -39 -32 -22 -28 -14 -38 0 -40 21 -50 30 -47 40 -23 24 -16 15 0 11 -1 10 -16 -12 -15 -12 1Z');
  }
  c.restore();
}

function fenceRail(c, a, b, k) {
  for(const m of [0,10]) {
    const h = (8+m)*k;
    line(c,'#241428',5.6*k,a.x,a.y-h,b.x,b.y-h);
    line(c,'#9d5346',2.2*k,a.x,a.y-h-1,b.x,b.y-h-1);
    line(c,'#ffa956',.9*k,a.x,a.y-h-2,b.x,b.y-h-2);
  }
}
function fencePost(c,p,k,h=26) {
  place(c,p.x,p.y,k);
  poly(c,'#412339',[-4,1,-5,-h+2,0,-h-2,4,-h+1,4,1],ink,1.25);
  poly(c,'#ba6143',[-2,0,-3,-h+1,0,-h,0,-3]);
  line(c,'#ed9f5d',1,-4,-h+2,0,-h-1,3,-h);
  line(c,'#9a5545',1,-3,-8,4,-8);
  c.restore();
}

export function gate(c,cam,p,t,front) {
  const k=cam.size, home=cam.point(p.home), pts=[];
  const focus=p.following>0 && p.stage!==9;
  for(let i=0;i<19;i++) {
    const a=(.18+i*1.64/18)*PI;
    pts.push({x:home.x+cos(a)*103*cam.s,y:home.y+sin(a)*103*cam.sy});
  }
  if (!front) {
    glow(c,focus?'#ffae4090':'#ffac425c',home.x,home.y,cam.s*163,cam.sy/cam.s);
    oval(c,'#ffad4415',home.x,home.y,103*cam.s,103*cam.sy,'#ffbb6091',1.75*k);
    c.setLineDash([8*k,10*k]);
    c.lineDashOffset=-t*13;
    oval(c,null,home.x,home.y,92*cam.s,92*cam.sy,'#ffdf8c9e',1.7*k);
    c.setLineDash([]);
    if (focus) {
      const pulse=(t*.65)%1;
      oval(c,null,home.x,home.y,(85-52*pulse)*cam.s,(85-52*pulse)*cam.sy,'#ffdb8ca6',2*k);
    }
    for (let i=0;i<p.delivered && i<14;i++) {
      const a=t*.56+i*TAU/min(p.delivered,14);
      star(c,home.x+cos(a)*55*k,home.y+sin(a)*28*k,4.7*k,cream);
    }
    place(c,home.x,home.y,k);
    path(c,'#e1974d8c','M-18 -8L-9 -11Q-18 9 0 9 Q17 9 9 -11L19 -8 Q26 16 0 16 Q-26 15 -18 -8Z');
    star(c,0,-3,focus ? 13 : 7,'#fff0b6');
    c.restore();
  }
  for (let i=1;i<pts.length;i++) {
    if ((i<=5) !== front && i!==1) continue;
    if (i===1 && !front) continue;
    fenceRail(c,pts[i-1],pts[i],k);
  }
  for (let i=0;i<pts.length;i++) {
    if ((i<=4)!==front) continue;
    const post=pts[i];
    const end=i===0||i===18;
    fencePost(c,post,k,end ? 48:27);
    if (end || i===8 || i===12) lantern(c,post.x,post.y-k*(end?57:35),k*(end?1.04:.76),sin(t*2+i)*.087);
  }
  if (front) return;
  const marker=pts[15];
  place(c,marker.x-21*k,marker.y-20*k,k);
  path(c,'#271634','M-24 -1V-52H-19V-2M19 0V-52H24V-1Z',ink,1.8);
  path(c,'#84403e','M-33 -54L-23 -51 -6 -54 27 -53 34 -51 30 -45 34 -42 23 -42 -14 -40 -33 -44 -28 -49Z',ink,1.8);
  line(c,'#ffaa61',1.45,-26,-52,27,-52);
  star(c,0,-47,7,sun);
  c.restore();
}

export function corridor(c, cam, p, engine, t) {
  const home=cam.point(p.home);
  for(let i=0;i<p.contract.opens;i++) {
    const l=p.ranch.lamps[i];
    if (!l.lit) continue;
    const q=cam.point(l.pos),r=engine.reach(i),width=engine.reach(5+i);
    const tint=['#ffbd65','#80edb7','#74dbf7'][l.trade];
    const fill=tint+'22';
    c.save();c.translate(cam.ox,cam.oy);c.scale(cam.s,cam.sy);
    const a=Math.atan2(l.pos.y-p.home.y,l.pos.x-p.home.x);
    const h=sin(a)*width,v=-cos(a)*width;
    c.lineCap='round';
    line(c,tint+'0c',width*2.6,p.home.x,p.home.y,l.pos.x,l.pos.y);
    line(c,fill,width*2,p.home.x,p.home.y,l.pos.x,l.pos.y);
    c.setLineDash([10,13]);c.lineDashOffset=t*14;
    for (const d of [-1,1]) line(c,tint+'70',1.3,p.home.x+h*d,p.home.y+v*d,l.pos.x+h*d,l.pos.y+v*d);
    c.setLineDash([]);
    c.restore();
    for (let j=0;j<7;j++) {
      const u=(j/7+t*.13)%1;
      const x=mix(q.x,home.x,u), y=mix(q.y,home.y,u);
      star(c,x+4*sin(u*24),y+3*cos(u*23),cam.size*(1.5+sin(j+t)),tint,.88);
    }
    glow(c,tint+'37',q.x,q.y,r*cam.s*1.3,cam.sy/cam.s);
    oval(c,fill,q.x,q.y,r*cam.s,r*cam.sy,tint+'70',1.4*cam.size);
    const fence=l.fence.map(a=>cam.point(a));
    poly(c,tint+'0f',fence.flatMap(a=>[a.x,a.y]),tint+'70',1.14*cam.size);
    for (let j=0;j<24;j+=2) {
      const b=fence[j];
      line(c,'#4b2b48ad',3.4*cam.size,b.x,b.y,b.x,b.y-cam.size*8);
      star(c,b.x,b.y-cam.size*8,2.5*cam.size,tint);
    }
    // More labor at a post gradually reclaims the soil around its gate.
    const seeds=random(3571+i);
    for(let j=0;j<13+8*l.rank;j++) {
      const a=seeds()*TAU, d=(.34+seeds()*.59)*r;
      const x=q.x+d*cos(a)*cam.s,y=q.y+d*sin(a)*cam.sy;
      const bend=3*sin(t*1.4+j);
      line(c,'#304042ba',1.1*cam.size,x,y,x+bend,y-6*cam.size);
      oval(c,tint+'b0',x+bend,y-6*cam.size,2*cam.size,1.46*cam.size);
    }
  }
  for(let h=0;h<p.ranch.kit[0];h++) {
    if (p.ranch.jobs[h]!==2) continue;
    const a=cam.point(p.seats[h].horse.pos),r=engine.reach(10+h);
    oval(c,'#7ad9fd1f',a.x,a.y,r*cam.s,r*cam.sy,'#76eeffc2',cam.size*1.7);
  }
}

export function post(c,l,t,active) {
  const tint=l.lit ? ['#ffba5b','#90f3bb','#87e8ff'][l.trade] : '#ffd895';
  const r=active?8:5;
  oval(c,'#1b123eb3',-7,2,20,5);
  if (!l.lit) {
    const beat=sin(t*2.5);
    oval(c,'#28213c63',0,0,28,13,'#ffe3ab7e',1.33);
    oval(c,null,0,0,19,8,'#ffcb6895',1.1);
    poly(c,'#673851',[-4,0,-4,-32,4,-33,4,0],ink,2.1);
    line(c,tint,1.2,-2,0,-2,-32);
    place(c,0,-37+beat*1.5,1);
    poly(c,'#342139',[0,-12,9,0,0,12,-9,0],tint,1.52);
    star(c,0,0,r,tint);
    if (active) { glow(c,'#ffaf4359',0,0,37); star(c,0,-22+beat,4,tint); }
    c.restore(); return;
  }
  const h = 44+l.rank*4;
  poly(c,'#814244',[-14,1,-11,-6,-7,-7,-4,-h,4,-h,7,-7,12,-6,14,1],ink,2);
  line(c,'#e28443',2.2,-6,-5,-2,-h);
  line(c,'#342035',3,-9,-9,8,-9);
  for(let i=0;i<l.rank;i++) line(c,tint,1.9,-4,-13-i*4,4,-13-i*4);
  if (l.trade===1) {
    place(c,-22,-19,.75,t*.79);
    for(let i=0;i<6;i++) {c.rotate(TAU/6);poly(c,'#85d6b1',[0,0,-2,-16,5,-18,3,-4],ink,1.5);}
    c.restore();
    line(c,ink,2,-22,-18,-21,0);
  } else if(l.trade===2) {
    for(let i=-1;i<=1;i+=2) {
      poly(c,'#8be7fb',[4*i,-26,20*i,-33,16*i,-27,8*i,-22],ink,1.3);
    }
  }
  const top=-h-8;
  if(l.rank>0) {
    line(c,ink,2.3,0,top-6,0,top-25);
    poly(c,tint,[0,top-26,19,top-24+sin(t*3)*2,15,top-20,20,top-16+sin(t*3)*2,0,top-17],ink,1.2);
  }
  lantern(c,0,top,1.24,0,l.trade!==0);
  glow(c,tint+'84',0,-h,44+2.3*l.rank);
  for(let j=0;j<7;j++) {
    const q=(t*.43+j*.143)%1;
    star(c,18*sin(q*7+j),-h+14-q*52,2.1*sin(q*PI),tint);
  }
}

export function rift(c, r, t, small) {
  const k = r.radius/40, wave=sin(t*3.8+r.phase);
  place(c,0,0,k, sin(r.phase*3)*.39, k*(small?.76:1));
  glow(c,'#ff2f5f51',0,0,74,.87);
  oval(c,'#ff406023',0,0,41,32,'#ff739056',1);
  poly(c,'#32123d',[-46,1,-24,-9,-27,-19,-8,-15,7,-26,16,-9,41,-13,29,4,45,10,17,12,10,24,-6,17,-23,23,-19,9]);
  path(c,'#150723','M-42 1L-15 -5 -16 -14 4 -9 23 -19 20 -10 40 -11 8 6 10 15 -7 10 -27 17 -18 7Z','#fa4b72',2.3);
  poly(c,'#ff5f85',[-47,1,-14,1,-7,-9,5,-8,2,-2,26,-8,13,-3,28,3,1,3,-8,9,-5,4]);
  line(c,'#ffcea1',1.45,-25,2,-5,-2,-4,-6,2,-3,12,-6);
  for(let j=0;j<8;j++) {
    const a=j*2.5+r.phase,u=(t*.63+.124*j)%1;
    const x=cos(a)*30*(1-u*.68), y=sin(a)*13-u*(34+wave*7);
    poly(c,j%3 ? '#fd5a82' : '#360c39',[x,y,x+2+u,y-8,x+5-u,y-3]);
  }
  c.restore();
}

export function falseSun(c,cam,p,t) {
  const a=cam.point(p.spark), u=cam.s, sy=cam.sy;
  const r=(p.pulse-2.6)*277;
  if (r>0) {
    oval(c,null,a.x,a.y,u*r,sy*r,'#ff784055',u*23);
    oval(c,null,a.x,a.y,u*r,sy*r,'#ffad66eb',u*3);
    oval(c,null,a.x,a.y,u*(r+8),sy*(r+8),'#fff5ba9c',u*1.1);
  } else if (p.pulse>1.55) {
    const prep=(2.6-p.pulse)*68;
    oval(c,null,a.x,a.y,u*(prep+48),sy*(prep+48),'#ffb26ba5',u*3);
  }
  const size=(p.strikes===2?1.3:1)*cam.size;
  place(c,a.x,a.y-9*size,size);
  glow(c,'#ff733798',0,0,136);
  for (let j=0;j<24;j++){
    const angle=j*TAU/24 + t*.25, k= j%2 ? 46:60 + sin(t*3+j)*7;
    place(c,0,0,1,angle);
    poly(c,j%2 ? '#ff964e':'#ffd272',[-4,-30,0,-k,3,-31]);
    c.restore();
  }
  oval(c,'#341536',0,0,32,32,'#ffe58d',2.7);
  arc(c,'#f67548',1.55,0,0,27,t,t+3.52);
  path(c,'#ffbd59','M-20 0Q-2 -20 20 0Q0 21 -20 0Z');
  oval(c,'#4c123b',0,0,8,10);
  star(c,0,0,5.2,cream);
  c.restore();
}

function strokeTrail(c,cam,points,count,start=0,end=null) {
  c.beginPath();
  c.moveTo(cam.ox+points[start].x*cam.s,cam.oy+points[start].y*cam.sy);
  for(let j=start+1;j<count;j++) c.lineTo(cam.ox+points[j].x*cam.s,cam.oy+points[j].y*cam.sy);
  if (end) c.lineTo(cam.ox+end.x*cam.s,cam.oy+end.y*cam.sy);
}

function braid(c, s, time, bright=true) {
  c.lineCap = c.lineJoin = 'round';
  const layers = bright ? [[28,'#08f4de17'],[16,'#12ffe62f'],[9,'#04fbd861'],[5.7,'#13d7c5'],[3.7,'#75ffea']] : [[12,'#02ffe231'],[5.2,'#09cab7'],[3,'#76ffe7']];
  c.setLineDash([]);
  for(const [w,col] of layers) { c.strokeStyle=col; c.lineWidth=w*s; c.stroke(); }
  c.setLineDash([2*s,5*s]);
  c.lineDashOffset=-time*24*s;
  c.lineWidth=1.65*s;c.strokeStyle='#f6ffec';c.stroke();
  c.setLineDash([]);
}

export function glowingTrail(c,cam,p,t,simple) {
  c.save();
  const s=max(.65,cam.size);
  if(p.sealed>0 && p.corners>0) {
    const f=p.sealed/.78;
    c.save();c.globalAlpha=f;
    strokeTrail(c,cam,p.seal,p.corners);
    c.closePath();
    c.fillStyle= p.chain ? '#4affdf48':'#62e3fa13';c.fill();
    braid(c,s*(.46+.62*f),t,!simple);
    c.restore();
  }
  if(p.knots>1) {
    strokeTrail(c,cam,p.rope,p.knots,0,p.player.pos);
    braid(c,s,t,!simple);
    for(let j=0;j<p.knots;j+=16) {
      const a=cam.point(p.rope[j]);
      const h=sin(t*4+j*.3);
      if(h>.27) star(c,a.x,a.y, s*(3+4*h),cream);
    }
    const base=cam.point(p.rope[0]);
    oval(c,'#134850b0',base.x,base.y,9*s,6*s,jade,1.35*s);
    star(c,base.x,base.y,6*s,cream);
  }
  c.restore();
}

// Lift the last section from hoof level into Rue's hand.
export function lariat(c,cam,p,t,face) {
  const here=cam.point(p.player.pos), s=cam.size;
  const lift=sin(t*4)*1.8;
  const vertical=abs(sin(p.player.heading))>.916;
  const d=vertical?1:face;
  const x=here.x+s*d*(vertical?25:11),y=here.y-s*(vertical?65:62)+lift;
  const end=cam.point(p.rope[max(0,p.knots-5)]);
  c.save();
  c.beginPath();c.moveTo(x,y);
  c.bezierCurveTo(x-7*d*s,y+14*s, end.x-41*d*s,here.y-29*s,here.x,here.y);
  braid(c,s*.66,t,false);
  if(p.speed<35 && p.knots<4 && p.stage>0) {
    const angle=t*1.6;
    c.beginPath(); c.moveTo(x,y);
    c.bezierCurveTo(x+36*d*s,y-17*s,x+47*d*s,y-20*s,x+68*d*s,y-12*s);
    c.bezierCurveTo(x+112*d*s,y+4*s,x+29*d*s,y+24*s,x+28*d*s,y+6*s);
    c.bezierCurveTo(x+28*d*s,y-s*(6+9*sin(angle)),x+40*d*s,y-7*s,x+58*d*s,y-13*s);
    braid(c,s*.55,t,false);
  }
  c.restore();
}
