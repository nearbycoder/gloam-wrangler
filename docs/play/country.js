import { TAU, sin, cos, abs, min, max, clamp, mix, random, ink, cream, path, poly, line, oval, curl, glow, star, grad, canvas, place } from './ink.js';
import {Stream,landmarks,skyWeather} from './frontier.js';

// Horizon, ground and dry brush are separate ink plates, cached per range.
// Small live tufts, birds, dust, smoke and the walking town animate on top.
const palettes = [
  ['#161239','#49346b','#ff7864','#ffaf72','#643e72','#342451','#403269','#694681','#382751','#a078ab'],
  ['#141434','#3d396d','#c85881','#ffb477','#623965','#33204d','#3a3361','#65427c','#352550','#ae77a2'],
  ['#0c1536','#235079','#8884b8','#ffbf8d','#4f517e','#2c2e59','#313663','#555188','#292747','#7b9ac5'],
  ['#151337','#59306c','#ed967c','#ffca8b','#754772','#382855','#502f63','#734878','#3e2358','#b683a8'],
  ['#111532','#354a68','#e97e77','#ffad6b','#655379','#31315d','#383762','#574a81','#262849','#ab83ae'],
  ['#150f32','#432158','#ee6084','#f5a579','#873e66','#3f1b4d','#432552','#724477','#322043','#ad749d'],
  ['#14192f','#335078','#7b7ca4','#fac58e','#625a82','#34365a','#303760','#525582','#302849','#89a2cd'],
  ['#111239','#553575','#c3669b','#fcae7d','#683c79','#362559','#472b66','#684583','#3b2455','#ae78b4'],
  ['#120d2c','#552b66','#ff725b','#ffbf78','#783662','#452048','#422851','#71436a','#341e45','#b66695'],
  ['#231131','#902e51','#ff984f','#ffdb80','#903f4b','#4a1d42','#4e284f','#784064','#382047','#ba788d'],
];
export const colors = stage => palettes[stage < 10 ? stage : [2,4,5,7][stage%4]];
const ridge = [
  [0,168],[54,157],[79,152],[84,146],[95,145],[97,129],[101,127],[105,105],[113,102],[122,103],[125,116],[130,120],[131,110],[137,112],[142,142],[156,143],[166,153],[185,156],[224,158],[260,150],[268,139],[283,136],[287,128],[294,126],[297,109],[306,106],[308,87],[315,85],[331,85],[337,88],[346,85],[363,86],[367,106],[376,108],[378,133],[390,138],[399,140],[410,150],[463,160],[508,170],[570,163],[609,153],[625,146],[631,139],[645,137],[646,118],[653,114],[657,115],[659,121],[665,122],[666,136],[679,131],[683,105],[685,97],[713,95],[723,92],[738,95],[743,121],[749,126],[755,126],[759,138],[771,144],[813,157],[881,161],[946,151],[973,139],[997,131],[998,114],[1007,107],[1017,110],[1020,129],[1038,137],[1046,144],[1092,156],[1133,152],[1155,146],[1164,131],[1178,129],[1182,116],[1186,112],[1189,98],[1196,94],[1230,94],[1247,96],[1250,109],[1254,109],[1256,134],[1272,136],[1285,144],[1343,151],[1364,148],[1380,138],[1393,134],[1401,104],[1416,103],[1419,131],[1423,136],[1452,150],[1491,156],[1542,166],[1600,163]
];

export function mesa(c, r, n, palette) {
  const yOffset = [7,14,24][n];
  c.save();
  if (n === 0) { c.translate(1600,-8); c.scale(-1,1.04); }
  if (n === 2) { c.translate(-144,72); c.scale(1.25,.64); }
  c.beginPath();
  c.moveTo(0,265);
  for (let i=0;i<ridge.length-1;i++) {
    const [x1,y1] = ridge[i], [x2,y2] = ridge[i+1];
    c.lineTo(x1,y1+yOffset);
    const steps = Math.floor((abs(x2-x1)+abs(y2-y1))/3);
    for (let j=1;j<steps;j++) {
      c.lineTo(mix(x1,x2,j/steps)+r()*1.45,mix(y1,y2,j/steps)+yOffset+r()*2);
    }
  }
  c.lineTo(1600,168+yOffset); c.lineTo(1600,265); c.closePath();
  c.fillStyle = n===1 ? palette[5] : n===0 ? palette[4] : '#211b3e';
  c.fill(); c.clip();
  const sunlit = n===1 ? palette[4] : palette[2];
  c.globalAlpha = n===0 ? .16 : .42;
  if (n!==2) {
    for (let i=0;i<390;i++) {
      const x = r()*1600,y=90+r()*65, w=r()*5,h=r()*35;
      poly(c,sunlit,[x,y, x+w,y-5, x+w-1,y+h*.64, x-6,y+h, x-1,y+7]);
    }
  }
  c.globalAlpha = n===2 ? .15 : .28;
  for(let i=0;i<350;i++) {
    const x=r()*1600,y=145+r()*60,w=4+r()*40;
    poly(c,n===2 ? palette[4] : sunlit,[x-w,y+10,x,y-r()*4,x+12,y,x-5,y+4]);
  }
  c.restore();
}

function skyPlate(stage) {
  const pal = colors(stage), r = random(144+stage*41);
  const sky = canvas(2400,390), c=sky.getContext('2d');
  c.scale(1.5,1.5);
  c.fillStyle=grad(c,0,0,0,186,[[0,pal[0]],[.42,pal[1]],[.71,pal[2]],[.94,pal[3]]]);
  c.fillRect(0,0,1600,260);
  for(let i=0;i<420;i++) {
    const x=r()*1600,y=r()*122,rad=r();
    if (rad>.94) star(c,x,y,1+rad*1.65,'#fff0deda');
    else oval(c,'#e0dbff94',x,y,.28+rad*.68,.2+rad*.53);
  }
  for (let i=0;i<90;i++) {
    const x=r()*1700, y=54+r()*102, w=12+r()*165;
    const col = r()>.57 ? pal[0]+'26' : pal[3]+'29';
    poly(c,col,[x-w,y,x-w*.45,y-2,x-w*.2,y-r()*8,x+16,y-4,x+w,y+3,x+5,y+2,x-w*.31,y+3]);
  }
  for(let i=0;i<3;i++) mesa(c,r,i,pal);
  c.fillStyle=grad(c,0,148,0,260,[[0,pal[4]+'00'],[.46,pal[6]+'66'],[1,pal[6]]]);
  c.fillRect(0,148,1600,116);
  for(let i=0;i<9300;i++){
    c.fillStyle=i%2 ? '#fffad209' : '#0f0a2c10';
    c.fillRect(1600*r(),260*r(),.45+2*r(),.34+r());
  }
  return sky;
}

function strata(c, x, y, dir, w, h, color) {
  c.beginPath(); c.moveTo(x,y);
  c.bezierCurveTo(x+dir*w*.36,y-h*.88,x+dir*w*.7,y-h*.33,x+dir*w,y-h);
  c.bezierCurveTo(x+dir*w*.67,y-h*.13,x+dir*w*.4,y-h*.08,x,y);
  c.fillStyle=color; c.fill();
}

export function grass(c,x,y,h,sway,base,tips) {
  c.beginPath();
  for(let j=0;j<7;j++){
    const i=j-3;
    const bx=x+i*h*.15, k=(1-abs(i)*.155)*(j%2 ? .62 : 1);
    const end=bx+sway*k+i*h*.21;
    c.moveTo(bx-h*.123,y);
    c.quadraticCurveTo(bx+i*h*.07,y-h*k*.7,end,y-h*k);
    c.quadraticCurveTo(bx+sway*k*.4,y-h*k*.63,bx+h*.1,y+.6);
  }
  c.fillStyle=base; c.fill();
  if (tips) {
    poly(c,tips,[x-.9,y-h*.22, x+sway,y-h, x+1.36,y-h*.24]);
    line(c,tips,.88,x+h*.24,y-h*.12,x+h*.53+sway*.75,y-h*.57);
  }
}

function rock(c,x,y,k,v) {
  place(c,x,y,k);
  poly(c,'#1c163b88',[-14,0,5,-5,31,2,-4,4]);
  poly(c,'#292047',[-13,-2,-7,-10,3,-12,12,-6,14,0,-3,2]);
  poly(c,v,[3,-11,12,-6,13,-3,5,-5,-2,-4]);
  poly(c,'#ad7195',[-10,-7,-7,-10,3,-12,-2,-9]);
  line(c,'#513660',.86,-6,-6,-4,-2);
  c.restore();
}
function yucca(c,x,y,k,pal) {
  place(c,x,y,k);
  oval(c,'#150f34a0',4,-1,17,4);
  for (let i=-5;i<6;i++) {
    const h = 32 - abs(i)*3 + 6*sin(i*4.4+2);
    const end= i*4.4 + sin(i*2)*2;
    const shade= (i%2===0) ? '#282049' : '#191737';
    poly(c,shade,[-2,1,end*.33-4,-h*.55,end,-h,end*.4+3,-h*.37,3,0]);
    line(c,i<0 ? '#735084' : pal[9],.68,end,-h,end*.44+2,-h*.5);
  }
  line(c,'#26183e',2,1,-14,1,-41);
  for(let j=0;j<4;j++) oval(c,'#c28791',1+sin(j*3+2)*1.8,-32-j*3,1.7,2.1);
  c.restore();
}

const bank = 260;
function groundPlate(stage, simple, stream,engine) {
  const r = random(923+stage*848), pal = colors(stage);
  const ratio = simple ? 1 : 1.45;
  const surface = canvas((1300+bank*2)*ratio,(800+bank*2)*ratio), c=surface.getContext('2d');
  c.scale(ratio,ratio);c.translate(bank,bank);
  c.fillStyle=grad(c,0,-110,0,982,[[0,pal[6]],[.25,pal[7]],[.55,pal[7]],[.92,pal[8]]]);
  c.fillRect(-bank,-bank,1821,1321);
  // Long eddies of lighter grass reveal the relief without false obstacles.
  for (let i=0;i<420;i++) {
    const x=r()*2000-340,y=r()*1380-270,w=22+r()*285,h=r()*108-26;
    strata(c,x,y,1,w,h,(i%3 ? pal[9] : pal[0]) + (i%5===0 ? '1b':'11'));
  }
  for(let j=0;j<19;j++) {
    const y0 = j*65-155;
    const dir = r()>.5 ? 1:-1;
    for(let i=0;i<162;i++) {
      const x=r()*1840-255;
      const wave=sin(x*.007+2.73*j);
      const y= y0+54*wave+sin(x*.018+j)*14+r()*38;
      strata(c,x,y,dir,4+r()*84,r()*16 + cos(x*.007+2.73*j)*10, (i%2 ? pal[9] : pal[8]) + (i%3?'20':'39'));
    }
  }
  for(let i=0;i<40000;i++) {
    const x=r()*1820-bank,y=r()*1320-bank;
    c.fillStyle= i%5===0 ? '#c891b52e' : '#160e3226';
    c.fillRect(x,y,.4+r()*3,.65+r()*1.2);
  }
  stream.paint(c);
  for(let i=0;i<2400;i++){
    const x=r()*1800-bank, y=r()*1290-bank, control=sin(x*.019)+cos(y*.04-x*.009);
    if(stream.active&&abs(y-engine.ford(x))<39)continue;
    const tall=control>.76;
    const h= (tall ? 8:4)+r()*9;
    const k=y>806 || y<0 || x<15 || x>1280 ? 1.33 : .76;
    grass(c,x,y,h*k, (3+control*3)*k,tall ? pal[8]+'a9' : pal[8]+'6b',tall||r()>.5 ? pal[9]+'aa':null);
  }
  for(let i=0;i<230;i++){
    const x=1480*r()-90,y=950*r()-75;
    const k= r()>.77 ? 1.5 : .74;
    if (x<48 || x>1252 || y<45 || y>774) {
      if (r()>.5) yucca(c,x,y,k,pal); else rock(c,x,y,k*1.15,pal[9]);
    } else if (i%8===0) { rock(c,x,y,.44,pal[9]); }
  }
  // A faint continuous range line makes the turn at the edge legible.
  c.beginPath(); c.roundRect(53,53,1194,694,35);
  c.setLineDash([11,8,2,9]); c.strokeStyle='#ebbcba55'; c.lineWidth=2;c.stroke();c.setLineDash([]);
  for(let i=0;i<54;i++){
    const x=i<32 ? 49+(i%16)*80 : i<43?42:1258;
    const y=i<32 ? i<16?41:763 : 43+((i-32)%11)*72;
    poly(c,'#231336ce',[x-3,y+1,x-3,y-17,x+3,y-20,x+2,y+1]);
    line(c,'#cd8e9e',1.5,x-3,y-17,x+2,y-19);
    grass(c,x+3,y+3,12,5,'#2d1d46',pal[9]);
  }
  return surface;
}

function town(c, x, y, k, time) {
  place(c,x,y,k);
  c.lineJoin='round';
  glow(c,'#ff90653c',150,-8,204,.22);
  for (let j=0;j<7;j++) {
    const t=time*2.1+j*.76, w=[24,41,34,53,31,46,23][j], h=[13,19,17,26,15,20,12][j];
    const offset = [0,38,84,136,186,232,276][j];
    const slope=sin(offset*.018)*3;
    place(c,offset,slope+abs(sin(t))*2);
    for (let f=0;f<4;f++) {
      const foot = f*w/4+3;
      line(c,'#19152c',2.7,foot,0,foot+3*cos(t+f*3),4,foot+sin(t+f*3)*6,9-abs(cos(t+f*3))*3);
    }
    path(c,'#1b1835','M-2 0H21V3H-2Z');
    poly(c,'#211933',[-2,0,1,-h,3,-h-2,w-2,-h-2,w,-h,w,1]);
    if (j===3) {
      poly(c,'#18152f',[-3,-h,w*.5,-h-12,w+3,-h]);
      c.fillStyle='#18152f'; c.fillRect(17,-h-20,12,13);
      poly(c,'#18152f',[15,-h-20,23,-h-32,31,-h-20]);
      oval(c,'#ffbc67',23,-h-14,2.3,2.3);
      line(c,'#18152f',1,23,-h-31,23,-h-40);
      poly(c,'#d65e56',[23,-h-39,32,-h-37,23,-h-34]);
    }
    if (j%2) {
      c.fillStyle=ink;c.fillRect(w-10,-h-10,4,10);
      for(let l=0;l<5;l++) {
        const smoke=((time*.36+l*.2)%1);
        oval(c,'#dcc0c12e',w-8-29*smoke,-h-11-22*smoke,1+smoke*8,1+smoke*3);
      }
    }
    for(let u=4;u<w-4;u+=7) {
      c.fillStyle=sin(j+u)>.45 ? '#d36151':'#ffc374'; c.fillRect(u,-h+4,3.55,h*.31);
      glow(c,'#ff944350',u+2,-h*.58,10);
    }
    c.restore();
  }
  c.restore();
}

export class Camera {
  constructor() { this.reset = true; }
  fit(w,h) {
    this.w=w; this.h=h;
    const upright=w<h, small=h<490;
    const scale = upright ? min(w/515,h/722) : min(w/940,h/623);
    this.s = min(2.25,max(.4,scale));
    const header = h*(upright?.242:small?.233:.221);
    const footer = small ? 48 : upright ? 115 : 64;
    this.sy = clamp((h-header-footer)/800,this.s*(upright?.77:.664),this.s*.925);
    this.size = this.s * (upright ? .86 : small ? .94 : 1);
    this.roof = header;
    this.bottom = footer;
    this.reset=true;
  }
  follow(pos,dt,snap=false,freeze=false) {
    if (!this.reset && freeze) return;
    const {s,sy,w,h,roof,bottom}=this;
    const mid=(w-1300*s)*.5;
    const x = mid>0 ? mid : clamp(w*.5-pos.x*s,2*mid-12*s,12*s);
    const offset = h-bottom-800*sy;
    const y = offset>roof ? (offset+roof)*.5 : mix(roof,offset,clamp((pos.y-186)/440,0,1));
    const ease = this.reset||snap ? 1 : 1-Math.exp(-dt*8);
    this.ox=mix(this.ox || 0,x,ease);
    this.oy=mix(this.oy || 0,y,ease);
    this.reset=false;
  }
  point(pos) {return {x:this.ox+pos.x*this.s, y:this.oy+pos.y*this.sy};}
  ground(x,y) {return {x:clamp((x-this.ox)/this.s,54,1246),y:clamp((y-this.oy)/this.sy,54,746)};}
}

export class Country {
  constructor(stage,simple,engine) {
    this.stage=stage;
    this.simple=simple;
    this.engine=engine;
    this.stream=new Stream(engine);
    this.sky=skyPlate(stage);
    this.ground=groundPlate(stage,simple,this.stream,engine);
    const r=random(454+stage);
    this.tufts=Array.from({length:simple?100:360},()=>({ x:r()*1340-25,y:r()*870-25,h:6+r()*13,phase:r()*TAU }));
    this.pal=colors(stage);
    const fog=canvas(840,128), f=fog.getContext('2d');
    for (let i=0;i<55;i++) {
      const v=r(),x=v*600+120;
      glow(f,'#dcbbea15',x,60+r()*16,42+r()*85,(.076+r()*.32)*sin(Math.PI*v));
    }
    this.fog=fog;
  }
  paint(c,cam,t,still) {
    const {s,sy,ox,oy,w,h,roof}=cam, pal=this.pal;
    const skyH = max(roof*1.12,oy*1.18);
    const skyW=max(w*1.14,skyH*6.6);
    const skyX=(w-skyW)*.33 + ox*.084;
    c.fillStyle=pal[6]; c.fillRect(0,0,w,h);
    c.drawImage(this.sky,skyX,0,skyW,skyH);
    const moonX=skyX+skyW*(.646+.065*sin(this.stage*1.8)), moonY=skyH*.375;
    const radius=skyH*(this.stage===9?.195:.11);
    if (this.stage===9) {
      glow(c,'#ff743b90',moonX,moonY,radius*2.5);
      oval(c,'#501d47',moonX,moonY,radius,radius,'#ffde85',3);
      for(let j=0;j<31;j++) {
        const a=j*TAU/31, n=j%2 ? 1.34:1.13;
        line(c,'#ffe28eba',1.2,moonX+cos(a)*(radius+4),moonY+sin(a)*(radius+4),moonX+cos(a)*radius*n,moonY+sin(a)*radius*n);
      }
    } else {
      glow(c,'#ffce8d6b',moonX,moonY,radius*3);
      c.beginPath();c.arc(moonX,moonY,radius,-1.35,2.77);
      c.bezierCurveTo(moonX+radius*.05,moonY+radius*.9,moonX+radius*.68,moonY-radius*.31,moonX+radius*.22,moonY-radius*.976);
      c.fillStyle='#ffdf9e';c.fill();
    }
    if(this.engine)landmarks(c,cam,skyH,this.engine.p,t);
    const townX= w*(.126+.044*sin(t*.065))+ox*.096;
    town(c,townX,skyH*.713,min(skyH/238,w/576),t);
    // The upper edge blends into the last ridge, then the camera tracks the field.
    const top=skyH*.82;
    const left=ox-bank*s, groundY=oy-bank*sy;
    c.save();
    c.beginPath();c.rect(0,top,w,h-top);c.clip();
    c.drawImage(this.ground,left,groundY,(1300+bank*2)*s,(800+bank*2)*sy);
    c.fillStyle=grad(c,0,top,0,top+sy*105,[[0,pal[6]],[1,pal[6]+'00']]);
    c.fillRect(0,top,w,sy*106);
    c.restore();
    c.fillStyle=grad(c,0,skyH*.72,0,top+1,[[0,pal[6]+'00'],[1,pal[6]]]);
    c.fillRect(0,skyH*.72,w,skyH*.105);
    c.save();c.translate(ox,oy);c.scale(s,sy);
    this.stream.shimmer(c,t,this.simple);
    for (const a of this.tufts) {
      if (a.x*s+ox<-18||a.x*s+ox>w+16||a.y*sy+oy<top+4) continue;
      if(this.stream.active&&abs(a.y-this.engine.ford(a.x))<40)continue;
      const bend=still?0:sin(t*1.7+a.x*.027+a.phase*.5)*a.h*.31;
      grass(c,a.x,a.y,a.h,3+bend,pal[8]+'9f',pal[9]);
    }
    if (!this.simple) {
      for (let j=0;j<5;j++) {
        const x=-235+((t*11+j*421)%1600), y=102+j*157;
        c.globalAlpha=.32;
        c.drawImage(this.fog,x-300,y-60,808,120);
      }
    }
    c.restore();
    if(this.engine)skyWeather(c,cam,this.engine.p,t,this.simple,still);
  }
}
