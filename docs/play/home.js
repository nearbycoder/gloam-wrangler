import {ink, cream, sin, cos, TAU, clamp, place, poly, path, line, oval, star, glow, grad, random} from './ink.js';
import {grass} from './country.js';
import {drawMount} from './mount.js';

function family(c,kid,time,shadow,reach) {
  const color=shadow?'#412446':'#241634', rim=shadow?'#412446':'#ee9959';
  const bob=sin(time*1.6)*.63;
  if (kid) {
    path(c,color,'M-11 -38L-2 -36 -5 0 -14 0 -15 -4 -11 -6ZM3 -39L10 -40 12 -6 16 -3 16 0 6 0Z');
    path(c,color,'M-5 -74Q-27 -71 -15 -48L-22 -26Q-9 -21 20 -26L12 -58 10 -71Z');
    place(c,0,bob);
    oval(c,color,0,-82,13,16);
    path(c,color,'M-8 -93L-22 -95 -15 -86 -24 -83Q-17 -68 -17 -62L-7 -78ZM7 -92L14 -91 20 -78 13 -79Z');
    path(c,null,'M-14 -87Q-13 -99 0 -98L7 -94',rim,1.3);
    c.restore();
    const lift=reach*12;
    line(c,color,7,6,-67,16,-56,31,-45-lift);
    line(c,color,6,-10,-65,-17,-55,-25,-49+sin(time*2)*2);
    if(!shadow)path(c,'#da6050','M-14 -72L10 -71 12 -67 -12 -65 -23 -68Z');
  }else{
    path(c,color,'M-22 -86L22 -80 17 -39 21 -7 28 -2 28 0 7 0 1 -44 -5 -57 -13 -26 -13 -6 -5 -2 -6 0 -25 0 -25 -50Z');
    path(c,color,'M-10 -119L-27 -114 -20 -90 -24 -58 21 -60 17 -97 23 -110 12 -119Z');
    place(c,-1,bob,1,-.09);
    path(c,color,'M-13 -139L-9 -112 6 -110 17 -122 13 -130 11 -142Z');
    path(c,color,'M-33 -141L-17 -138 -13 -153 -2 -150 11 -152 18 -138 35 -140Q27 -130 -3 -131Q-25 -133 -33 -141Z');
    path(c,null,'M-15 -143L-12 -153 -2 -150 11 -152 16 -140 34 -140',rim,1.45);
    c.restore();
    line(c,color,11,14,-107,25,-87,33,-64+reach*6);
    line(c,color,10,-22,-105,-30,-89,-21,-67);
    if(!shadow)path(c,'#ad5349','M-14 -119 L11 -117 13 -112 -3 -107 -12 -110Z');
    path(c,null,'M-20 -87L-23 -63M13 -111L20 -91',rim,1.2);
  }
}
export function drawDawn(c,cam,time,still) {
  const {w,h}=cam, portrait=w/h<.92, r=random(8239);
  const x=w*(portrait?.47:.735),y=h*(portrait?.735:.788);
  const size=Math.min(h/(portrait?615:472),w/(portrait?367:848));
  const u=clamp(time/3,0,1),t=still?1:time;
  c.fillStyle=grad(c,0,0,0,h,[[0,'#4b357b'],[.24,'#c66582'],[.49,'#ffab66'],[.65,'#ffdc8f'],[1,'#783450']]);
  c.fillRect(0,0,w,h);
  const lightY=y-size*(60+u*61);
  glow(c,'#ffd87dce',x+size*64,lightY,size*310);
  oval(c,'#fff1b8',x+size*64,lightY,size*82,size*82);
  for(let i=0;i<135;i++) {
    const bx=r()*w,by=r()*y;
    line(c,'#ffe6af28',.6+r()*3,bx,by,bx+r()*w*.13,by+r()*5);
  }
  for(let k=0;k<3;k++){
    const a=h*(.475+k*.059);
    const pts=[0,h];
    for(let i=0;i<=50;i++){
      const bx=w*i/50,by=a+sin(i*.493+k)*h*.041+r()*h*.012;
      pts.push(bx,by);
      if(i%12===3&&k===0)pts.push(bx+w*.017,by-35*size,bx+w*.035,by-36*size,bx+w*.04,by);
    }
    poly(c,['#c97b7a','#a05069','#653453'][k],pts.concat([w,h]));
  }
  c.fillStyle=grad(c,0,y-size*56,0,h,[[0,'#9b515c'],[.24,'#e18c64'],[1,'#48233f']]);
  c.fillRect(0,y-size*56,w,h-y+size*56);
  for(let i=0;i<290;i++){
    const px=r()*w,py=y-54*size+r()*(h-y+54*size);
    grass(c,px,py,(2+r()*8)*size,3+sin(t+px),'#672e4f8f','#ffb67587');
  }
  place(c,x,y,size);
  for(let i=0;i<5;i++){
    const dx=(i<2?-177-i*68:139+(i-2)*59);
    place(c,dx,-49,.26+i*.019);
    family(c,i%2===0,t+i,false,1);
    c.restore();
  }
  place(c,140,-8,-.63,0,.63);
  drawMount(c,{heading:0,turn:0,effort:0,stride:0,vel:{x:0,y:0}},t,0,1);
  c.restore();
  for(let shadow of [true,false]){
    c.save();
    if(shadow){c.globalAlpha=u*.76;c.transform(1,0,.47*u,-.91*u,0,0);}
    place(c,-30-34*(1-u),0);
    family(c,false,t,shadow,u);c.restore();
    place(c,35+30*(1-u),0,-1,0,1);
    family(c,true,t+.4,shadow,u);c.restore();
    c.restore();
  }
  if(u>.85)glow(c,'#ffc86866',3,-57,22);
  for(let j=0;j<39;j++) {
    const speed=r()*.03+.023;
    star(c,r()*380-190,-((t*speed+r())%1)*210,(.6+r()*1.63)*(.8+.45*sin(t*2+j)),cream);
  }
  c.restore();
}
