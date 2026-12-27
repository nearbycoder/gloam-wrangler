import {cream, sin, cos, clamp, place, poly, path, line, oval, star, glow, grad, random, canvas} from './ink.js';
import {grass,mesa} from './country.js';
import {drawMount} from './mount.js';

// At sunrise the two silhouettes are drawn twice. The ground pass uses the
// *same* poses as the figures, stretched away from the rising sun.
const coat='#251633', umber='#42233e', light='#ffb260';
function amos(c,t,shade,hold) {
  const color=shade?umber:coat;
  path(c,color,'M-19 -73L19 -78 16 -56 19 -38 18 -27 22 -8 30 -4Q32 0 26 0L14 0 12 -2 9 -1 8 -7 6 -29 3 -36 -1 -56 -8 -38 -8 -33 -13 -25 -15 -7 -7 -3 -8 0 -21 0 -23 -1 -27 -1 -27 -7 -23 -31 -24 -33 -22 -41Z');
  path(c,color,'M-5 -122Q-15 -118 -24 -116Q-31 -107 -25 -99L-20 -84 -25 -63 -12 -62 -7 -67 16 -68 19 -66 24 -69 19 -84 22 -108Q20 -117 8 -118L6 -125Z');
  path(c,color,'M-24 -114Q-32 -106 -35 -89L-26 -70 -22 -68 -18 -77 -24 -88 -14 -103Z');
  path(c,color,'M14 -115Q23 -112 23 -105L27 -91 29 -88 27 -84 20 -84 18 -91 12 -102Z');
  const hx=29+hold*5,hy=-57-hold*6;
  poly(c,color,[20,-88,28,-91,hx+3,hy-7,hx-4,hy-3,24,-74]);
  oval(c,color,hx,hy-3,5.4,7.7,null,1,-.4);
  place(c,-1,.75*sin(t*1.7),1,-.022+hold*.085);
  path(c,color,'M-11 -136L13 -136 12 -129 16 -124 13 -123 14 -117 9 -113 -1 -117 -8 -114 -9 -121 -13 -124 -12 -126 -16 -128Z');
  path(c,color,'M-34 -142Q-31 -137 -17 -138L-13 -152Q-12 -157 -5 -154L0 -153 9 -155Q13 -155 15 -142L17 -138Q26 -137 33 -142L35 -140Q30 -131 1 -131Q-26 -130 -34 -142Z');
  if(!shade) {
    path(c,null,'M-32 -141Q-29 -138 -17 -138L-13 -152Q-12 -156 -4 -154L0 -153 8 -155Q13 -155 16 -138Q25 -136 34 -141',light,1.2);
    path(c,'#994240','M-15 -142Q-2 -140 14 -143L15 -139Q-9 -137 -16 -139Z');
    path(c,'#fa8651','M12 -128L16 -124 13 -123 13 -120 11 -117 12 -124 14 -124Z');
  }
  c.restore();
  if(!shade) {
    path(c,'#b94e43','M-12 -118 Q0 -113 12 -117L15 -114 6 -109 4 -104 -2 -108 -13 -114Z');
    path(c,null,'M7 -111L14 -114 20 -111 24 -99M27 -90L30 -75M14 -54L17 -37M-18 -84L-21 -74',light,1.15);
    path(c,'#4b2440','M-18 -110L-4 -104 13 -110 7 -103 -8 -100ZM-21 -82L16 -77 15 -72 -22 -77ZM-9 -36L-21 -26 -11 -31Z');
    path(c,null,'M-21 -76L14 -72M7 -26L13 -20 18 -23M-21 -25L-17 -23 -14 -25','#ad5448',1.2);
    oval(c,'#ffad64',5,-74,3,2);
  }
}
function pearl(c,t,shade,hold){
  const color=shade?umber:coat;
  path(c,color,'M-15 -32L-13 -8 -20 -4Q-23 -1 -19 0L-10 0 -8 -2 -4 -2 -4 -8 -6 -30ZM5 -36L8 -11 5 -6 12 -3 12 -1 16 -1 16 -6 14 -10 17 -34Z');
  path(c,color,'M-9 -104Q-17 -105 -19 -95L-16 -86 -13 -72C-19 -65 -17 -42 -27 -23Q-12 -16 -4 -19Q17 -17 30 -23L26 -31 23 -50 14 -73 17 -91Q18 -102 8 -104L7 -115 -5 -113Z');
  path(c,color,'M11 -103Q20 -100 23 -87L26 -81 21 -69 15 -69 14 -74 17 -82 9 -93Z');
  path(c,color,'M-9 -103Q-19 -105 -22 -91L-23 -85 -22 -82 -14 -80 -10 -88Z');
  const hx=-23-hold*8,hy=-56-hold*7;
  poly(c,color,[-23,-86,-15,-83,-17,-75,hx+4,hy-3,hx-3,hy-7]);
  oval(c,color,hx,hy-2,4.9,6.3,null,1,.5);
  place(c,1,-.81*sin(t*1.75),1,.06-.14*hold);
  path(c,color,'M-11 -126C-11 -143 16 -139 13 -122L10 -115 5 -111 4 -102 -5 -102 -6 -110Q-11 -109 -11 -113L-12 -116 -15 -117 -12 -122Z');
  oval(c,color,13,-132,9,8);
  path(c,color,'M-12 -124L-14 -131Q-9 -143 7 -135L10 -128 20 -122 17 -121 11 -117 7 -116 -1 -121 -6 -127Z');
  if(!shade) {
    path(c,null,'M-12 -124L-14 -131Q-9 -142 6 -135Q14 -143 20 -135L21 -131',light,1.36);
    path(c,'#b84640','M8 -132Q16 -128 16 -122L22 -125 28 -122 19 -127 18 -132 13 -130Z');
    path(c,null,'M-11 -123L-14 -117 -12 -116 -11 -114','#ffbb75',1.07);
    line(c,'#f29555',1.1,3,-121,3,-115);
    oval(c,cream,3,-115,1.48,2.05);
    star(c,3,-115,2.5+2.4*Math.pow(Math.max(0,sin(t*1.7)),9),cream);
  }
  c.restore();
  if(!shade){
    path(c,'#ab4c46','M-10 -105Q-4 -98 10 -106L6 -100 -5 -96Z');
    path(c,'#492241','M-11 -73Q-8 -53 -17 -26L-8 -28 -2 -21 -9 -23 -19 -21ZM14 -71Q9 -41 18 -23L24 -25Z');
    path(c,null,'M-13 -73Q0 -69 14 -73M-22 -30Q0 -23 25 -30M-24 -26Q-8 -21 6 -23','#c55d4e',1.4);
    path(c,null,'M-8 -104Q-15 -105 -19 -98L-22 -88M-22 -85L-28 -72M-16 -64L-20 -48M14 -99L21 -90M-12 -8L-18 -4',light,1.05);
    path(c,'#a44045','M12 -74L19 -78 23 -72 19 -71 25 -57 20 -61 18 -69 16 -55 12 -61Z');
  }
}

function children(c,x,y,t,k) {
  const hop=Math.max(0,sin(t*3.2))**.64;
  place(c,x,y,k);
  oval(c,'#4d294c96',-7,1,23-7*hop,4.6);
  c.translate(0,-21*hop);
  oval(c,umber,0,-79,12,14);
  path(c,umber,'M-10 -84Q-23 -98 -22 -85L-12 -77 -20 -72 -13 -66 -7 -77ZM-7 -69L6 -68 11 -59 20 -29 -15 -28 -11 -53Z');
  line(c,umber,7,-5,-54,-18,-50-hop*8,-26,-44-hop*23);
  line(c,umber,7,7,-57,20,-49-hop*8,27,-45-hop*27);
  line(c,umber,8,-8,-31,-10,-16,-8-hop*8,-3-hop*9);
  line(c,umber,8,7,-31,10,-17,11+hop*7,-4-hop*3);
  path(c,'#dfa063','M-10 -68L6 -69 9 -66 -8 -63Z');
  c.restore();
}

function hills(w,h,floor,k){
  const r=random(782),film=canvas(w*1.4,h*1.4),c=film.getContext('2d');
  c.scale(1.4,1.4);
  const rockW=Math.max(w*1.17,h*1.42),rockH=h*.466;
  place(c,(w-rockW)*.48,floor-rockH*.84,rockW/1600,0,rockH/260);
  const palette=['','','#ffae6b','','#c87770','#8f455e'];
  mesa(c,r,0,palette);mesa(c,r,1,palette);
  c.globalAlpha=.72;
  mesa(c,r,2,palette);
  c.restore();
  c.fillStyle=grad(c,0,floor-h*.153,0,floor,[[0,'#df866500'],[.62,'#d76e5b3a'],[1,'#fe975d8a']]);
  c.fillRect(0,floor-h*.153,w,h*.16);
  c.fillStyle=grad(c,0,floor,0,h,[[0,'#de8862'],[.21,'#ee9a6a'],[.52,'#a75454'],[1,'#48233f']]);
  c.fillRect(0,floor,w,h-floor+1);
  for(let i=0;i<880;i++){
    const x=r()*w,y=floor+r()*(h-floor),m=k*(.5+(y-floor)/(h-floor)*2);
    const width=(2+r()**3*23)*m;
    poly(c,i%3?'#ffd68626':'#37133129',[x-width,y,x-1,y-m*1.2,x+width,y,x+width*.2,y+.8*m]);
  }
  for(let i=0;i<280;i++){
    const x=r()*w,y=floor+r()*(h-floor);
    const d=(y-floor)/(h-floor),size=(1.4+r()*7.3)*k*(.38+d*1.7);
    grass(c,x,y,size,size*.6,'#5d284097','#ffb675c0');
  }
  for(let i=0;i<9000;i++) {
    c.fillStyle=i%2?'#faead011':'#46254413';
    c.fillRect(r()*w,r()*h,.5+r()*1.5,.6+r());
  }
  return film;
}

let plate;
export function drawDawn(c,cam,time,still) {
  const {w,h}=cam, portrait=w/h<=.9, r=random(8239);
  const x=w*(portrait?.47:.727), y=h*(portrait?.679:.769);
  const k=Math.min(h/(portrait?615:496),w/(portrait?363:871));
  const rise=clamp(time/3.2,0,1);
  const eased=rise*rise*(3-2*rise),t=still?1:time;
  const floor=y-k*61;
  c.save();c.lineJoin=c.lineCap='round';
  c.fillStyle=grad(c,0,0,0,h,[[0,'#563875'],[.225,'#ca6883'],[.46,'#ffb872'],[.6,'#ffcd8a'],[1,'#783450']]);
  c.fillRect(0,0,w,h);
  const lightY=floor-k*(50+eased*70),lightX=x+k*44;
  glow(c,'#ffce80e0',lightX,lightY,k*356);
  oval(c,'#fff3c3',lightX,lightY,k*78,k*78);
  for(let i=0;i<112;i++) {
    const dx=r()*w,dy=r()*floor,l=w*(.019+r()*.088);
    const shift=cos(t*.13+i)*k*9;
    poly(c,i%3?'#ffdeac35':'#6e3e651a',[dx-l+shift,dy,dx+shift,dy-k*r()*3,dx+l+shift,dy+1]);
  }
  if(!plate||plate.w!==w||plate.h!==h)plate={w,h,image:hills(w,h,floor,k)};
  c.drawImage(plate.image,0,0,w,h);
  glow(c,'#ffbf6c85',lightX,floor-k*27,k*167,.7);
  place(c,x,y,k);
  // The neighbours test their shadows in the first patch of daylight.
  for(const [j,dx] of [-221,-132,-102,140,174].entries()){
    const py=-50+(j%2)*4, scale=.27+(j%3)*.03;
    if(j===0||j===4){
      place(c,dx,py,scale);
      oval(c,'#592a4487',-24,3,46,7);
      if(j)pearl(c,t+1,false,0);else amos(c,t,false,0);
      c.restore();
    }else children(c,dx,py,t+j*.46,scale);
  }
  place(c,135,-11,-.61,0,.61);
  oval(c,'#6429469c',29,2,83,7);
  drawMount(c,{heading:0,turn:0,effort:0,stride:0,vel:{x:0,y:0}},t,0,1);
  c.restore();
  const hold=clamp((eased-.25)*1.46,0,1);
  for(const shade of [true,false]){
    if(shade&&eased===0)continue;
    c.save();
    if(shade){c.globalAlpha=eased*.8;c.transform(1,0,.47*eased,-.68*eased,0,0);}
    place(c,-31-24*(1-eased),0);
    amos(c,t,shade,hold);c.restore();
    place(c,34+26*(1-eased),0);
    pearl(c,t+.38,shade,hold);c.restore();
    c.restore();
  }
  if(eased>.81)glow(c,'#ffc86880',3,-62,22);
  for(let j=0;j<71;j++) {
    const speed=r()*.03+.023;
    star(c,r()*510-255,-((t*speed+r())%1)*226,(.54+r()*1.83)*(.8+.45*sin(t*2+j)),cream);
  }
  for(let j=0;j<32;j++) {
    const gx=j%2?73+r()*240:-64-r()*175,gy=35+r()*84;
    grass(c,gx,gy,11+r()*20,8+3*sin(t*1.75+j),'#331937bf','#f78954aa');
  }
  c.restore();
  if(!still&&time<.84){
    c.globalAlpha=(1-time/.84)**2*.9;c.fillStyle='#ffe2a4';c.fillRect(0,0,w,h);
  }
  c.restore();
}
