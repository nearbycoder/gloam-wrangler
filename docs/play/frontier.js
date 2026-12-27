// The plateau behind the moving field is only a palm's width high.
// Let each night's horizon tell us something different about Bellwether.
import {TAU,sin,cos,min,max,abs,clamp,mix,random,place,poly,line,oval,path,star,grad,glow,curl} from './ink.js';

const horizonInk='#201938', rim='#e68072';
function scaffold(c,x) {
  place(c,x,0,1);
  for(const sign of [-1,1]){
    line(c,horizonInk,2.8,sign*16,0,sign*5,-56);
    for(let i=0;i<3;i++){
      const u=15-i*3;
      line(c,horizonInk,1.34,sign*u,-3-i*16,sign*(-u+2),-18-i*16);
    }
  }
  line(c,horizonInk,3,-11,-54,11,-54);
  c.restore();
}
function windmill(c,time){
  scaffold(c,0);
  poly(c,horizonInk,[1,-66,34,-72,34,-58,1,-63]);
  line(c,rim,.84,2,-65,33,-71);
  place(c,0,-65,1,time*.94);
  oval(c,null,0,0,16,16,horizonInk,1.2);
  for(let j=0;j<12;j++) {
    c.rotate(TAU/12);
    poly(c,horizonInk,[0,0,-1,-9,-6,-20,1,-23,2,-11]);
    line(c,'#dd856c',.85,-6,-20,0,-22);
  }
  oval(c,'#412040',0,0,4,4,rim,.91);
  c.restore();
}
function waterTower(c) {
  scaffold(c,0);
  poly(c,horizonInk,[-25,-56,-26,-84,-2,-93,25,-85,22,-56]);
  for(let i=0;i<8;i++)line(c,'#412644',1,-22+6*i,-82,-22+6*i,-58);
  line(c,'#b8615d',1.2,-29,-83,-1,-92,28,-84);
  line(c,'#2b1c38',2.5,-25,-75,24,-75,-24,-61,23,-61);
  line(c,horizonInk,1,28,-45,28,-83,33,-83,33,-45);
  for(let i=0;i<8;i++)line(c,horizonInk,1,28,-81+i*5,33,-81+i*5);
  star(c,0,-70,6,'#a16061');
}
function saguaro(c,x,y,k,facing) {
  place(c,x,y,k*facing,0,k);
  path(c,horizonInk,'M-4 2L-3 -20Q-15 -21 -15 -28L-16 -39Q-14 -44 -11 -40L-10 -31Q-10 -26 -3 -26L-4 -54Q0 -63 4 -54V-34Q10 -34 11 -41V-47Q14 -51 16 -46L16 -41Q16 -30 4 -29L5 2Z');
  line(c,'#93516d',1.2,-3,-53,0,-57,3,-54,3,-35);
  c.restore();
}
function outcrop(c,x,y,k,flip){
  place(c,x,y,k*flip,0,k);
  path(c,horizonInk,'M-75 0L-48 -13L-33 -14L-25 -32L-16 -34L-13 -68L-10 -72L-3 -74L3 -72L7 -51L10 -50L12 -59L19 -58L21 -34L26 -29L28 -14L37 -9L50 -8L72 0Z');
  poly(c,'#583658',[-52,-10,-28,-15,-21,-30,-15,-31,-13,-66,-7,-73,-6,-39,-10,-32,0,-21,-24,-13]);
  poly(c,'#42284b',[6,-46,12,-54,16,-48,17,-28,26,-16,1,-19,11,-26]);
  line(c,'#a55c6b',1.1,-14,-66,-9,-72,-3,-73,2,-72);
  c.restore();
}
function lamps(c,x,width,t,k){
  const poles=Math.ceil(width/52);
  let px=x,py=-30;
  for(let i=0;i<=poles;i++){
    const dx=x+i*width/poles,dy=-31+sin(i*8)*6;
    line(c,horizonInk,2.36,dx,dy-5,dx+sin(i*14),2);
    line(c,horizonInk,1.8,dx-5,dy,dx+5,dy);
    if(i){
      curl(c,horizonInk,1.2,px,py,px+12,py+12,dx-11,dy+11,dx,dy);
      for(let j=1;j<6;j++) {
        const u=j/6;
        const bx=mix(px,dx,u),by=mix(py,dy,u)+3+32*u*(1-u);
        const tint=j%2?'#ffa471':'#ffdc86';
        glow(c,'#ffad6859',bx,by,8+sin(j+i+t*2)*1.45);
        oval(c,tint,bx+sin(t+j)*.38,by,1.47*k,2*k);
      }
    }
    px=dx;py=dy;
  }
}
function tent(c,x,k,sgn){
  place(c,x,0,k*sgn,0,k);
  poly(c,horizonInk,[-23,0,-8,-24,12,-26,26,-2,14,1]);
  poly(c,'#64334c',[-8,-23,12,-26,25,-2,5,0]);
  poly(c,'#f98c69',[-12,-17,-8,-2,-18,0]);
  line(c,horizonInk,1.8,-10,-28,-2,-18,7,-19,11,-30);
  line(c,'#fa915f',1,-9,-23,12,-26);
  glow(c,'#ff865645',-13,-3,18,.52);
  c.restore();
}
const animals=[
  [[-49,-1],[-40,-8],[-34,-3],[-19,-13],[-8,-11],[0,-6],[25,-5],[34,6],[44,1],[35,6],[29,17],[20,7],[-18,7],[-23,17],[-29,6],[-46,5],[-49,-1]],
  [[-37,-3],[-27,-10],[-37,-27],[-18,-14],[-13,-27],[-11,-4],[10,-5],[26,1],[34,-4],[25,8],[34,14],[12,9],[3,1],[-26,14],[-19,5],[-24,0],[-37,-3]],
  [[-43,-5],[-31,-14],[-39,-28],[-29,-25],[-31,-14],[-20,-24],[-23,-12],[-5,1],[26,-4],[37,-10],[27,2],[35,17],[19,7],[-8,10],[-15,19],[-19,4],[-29,-3],[-43,-5]],
  [[-48,0],[-35,-8],[-33,-20],[-17,-5],[9,1],[27,-12],[44,-7],[52,-19],[44,-1],[21,5],[26,14],[9,7],[-14,7],[-29,16],[-26,4],[-48,0]]
];
const colors=['#89faef','#ffe3ad','#dbceff','#ffc7e0'];
function skyHerd(c,x,y,k,p,t) {
  if(!p.lastGift)return;
  const kind=p.lastGift-1,tint=colors[kind];
  place(c,x,y,k);
  const points=animals[kind];
  line(c,tint+'40',1.36,...points.flat());
  for(let i=0;i<points.length-1;i++){
    const [dx,dy]=points[i];
    star(c,dx,dy,(i%3?1.65:2.7)+sin(t*1.74+i*3)*.42,tint+'dc');
  }
  for(let j=0;j<p.favor;j++)star(c,(j-(p.favor-1)/2)*8,26,2.2,'#ffd594');
  c.restore();
}

export function landmarks(c,cam,skyH,p,t) {
  const {w,ox}=cam;
  const k=min(skyH/219,w/570);
  const stage=p.stage;
  const dx=ox*.066;
  const y=skyH*.747;
  const at=(x,s,draw)=>{
    place(c,x*w+dx,y,k*s);
    draw();c.restore();
  };
  if(stage===1||stage===7||stage===11){
    at(.64,1,()=>{
      if(stage===7){tent(c,-88,.95,-1);tent(c,-45,1.25,1);tent(c,0,.8,1);tent(c,54,1,-1);tent(c,87,1,1);}
      lamps(c,-110,240,t,1);
    });
  }
  if(stage===3||stage===5||stage===12){
    at(.72,1,()=>{outcrop(c,-111,0,.84,1);outcrop(c,-67,0,.6,-1);outcrop(c,2,0,1.03,1);});
    at(.94,.69,()=>{saguaro(c,0,0,1,-1);saguaro(c,14,0,.55,1);});
  }
  if(stage===4||stage===8||stage===11){
    at(.735,1.02,()=>windmill(c,t));
    at(.83,.64,()=>windmill(c,t+.73));
  }
  if(stage===2||stage===6||stage===10||stage===13){
    at(.81,.77,waterTower.bind(null,c));
    at(.52,.84,()=>lamps(c,-42,120,t,.8));
  }
  if(stage!==9){
    skyHerd(c,w*.336+dx,skyH*.365,min(skyH/156,w/740),p,t);
    for(let j=0;j<6;j++){
      const phase=t*4.2+j*.98,wing=sin(phase)*3-1;
      const x=w*(1.11-((t*.015+stage*.118)%1.25))+j*11*k;
      const y=skyH*.48-(sin(t*.56+j*.64)*5+abs(3-j)*4)*k;
      line(c,'#251941bd',max(.7,1.48*k),x-4*k,y+wing*k,x,y,x+4*k,y+wing*k);
    }
  }
}

// The river changes course from one chapter to the next. The centre line
// comes from the simulation, which also tests June's footing against it.
export class Stream {
  constructor(engine) {
    this.active=!!engine?.ford(600);
    this.shoals=[];
    this.ripples=[];
    if(!this.active)return;
    const rand=random(engine.p.stage*204+127);
    for(let x=-280;x<1590;x+=9){
      this.shoals.push([x,engine.ford(x),rand()]);
    }
    for(let i=0;i<160;i++){
      const x=rand()*1480-90;
      this.ripples.push({x,y:engine.ford(x)+rand()*64-32,seed:rand()*TAU});
    }
  }
  paint(c) {
    if(!this.active)return;
    const rand=random(138);
    for(const [spread,col] of [[64,'#271d433a'],[54,'#a17f9b4d'],[49,'#473c65da'],[42,'#33365be0'],[37,'#406590ce'],[33,'#4a7096ab']]) {
      const edge=this.shoals.map(([x,y,u])=>[x,y-spread-u*6]);
      const near=this.shoals.map(([x,y,u])=>[x,y+spread+u*7]).reverse();
      poly(c,col,edge.concat(near).flat());
      if(spread===42){
        line(c,'#85bad297',2.26,...edge.flat());
        line(c,'#98bfd0b0',1.52,...near.flat());
      }
    }
    for(let j=0;j<this.shoals.length;j++){
      const [x,y,u]=this.shoals[j];
      for(let i=0;i<8;i++){
        const vx=x+rand()*8,vy=y+rand()*66-33;
        const size=rand()*25;
        poly(c,i%3?'#71adc733':'#2832612f',[vx,vy,vx+size,vy-rand()*4,vx+size*.55,vy+rand()*2]);
      }
      for(const side of [-1,1]){
        const a=y+side*(41+u*8);
        if(rand()>.52){
          const r=2+rand()*7;
          oval(c,'#2624449e',x,a,r*1.2,r*.54);
          poly(c,'#47416c',[x-r,a,x-r*.45,a-r*.76,x+r*.34,a-r*.45,x+r,a]);
          line(c,'#b0b2d1aa',1.1,x-r*.46,a-r*.68,x+r*.44,a-r*.4);
        }
        if(rand()>.74){
          for(let b=0;b<9;b++){
            const len=5+rand()*21,run=(rand()-.5)*17;
            poly(c,b%4?'#283356a6':'#7898af',[x-2,a,x+run,a-len,x+1,a]);
          }
        }
      }
    }
  }
  shimmer(c,t,simple) {
    if(!this.active)return;
    for(let i=0;i<this.ripples.length;i+=simple?3:1){
      const {x,y,seed}=this.ripples[i];
      const f=seed+t*1.6;
      const u=sin(f);
      const a=x+u*8;
      if(u>-.3)line(c,'#a4e6f383',1.15,a-7,y,a,y-1,a+11*u,y);
      if(u>.85)star(c,a,y,2.64*u,'#dafff8b2');
    }
  }
}

// Rain, drifting fireweed and windblown fibers are behind the player and
// rope. They never obscure an incoming rift, the pasture or a loop.
export function skyWeather(c,cam,p,t,simple,still) {
  const {w,h,roof,s}=cam;
  const mode=p.weather;
  if(mode===0&&p.stage!==9)return;
  if(mode===2){
    c.fillStyle=grad(c,0,0,0,h,[[0,'#182b5452'],[.29,'#5270961c'],[.67,'#647fa916'],[1,'#2549771f']]);
    c.fillRect(0,0,w,h);
    if(still)return;
    const r=random(8817);
    const total=simple?54:Math.floor(170+w*.09);
    c.beginPath();
    for(let j=0;j<total;j++){
      const speed=.85+r()*.53;
      const x=(r()*w+t*139*speed)%w;
      const y=(r()*h+t*590*speed)%h;
      const length=s*(6+10*r());
      c.moveTo(x,y);c.lineTo(x+length*.26,y+length);
    }
    c.strokeStyle='#b0ddff46';c.lineWidth=1;c.stroke();
    if(!simple)for(let j=0;j<40;j++){
      const x=r()*w,y=roof+r()*(h-roof);
      const u=(t*1.56+r())%1;
      if(u<.55)oval(c,null,x,y,12*u*s,6*u*s,'#a0c5f35a',.84);
    }
  }else if(mode===1&&!still){
    const r=random(742);
    for(let i=0;i<(simple?8:22);i++){
      const z=(t*.24+r())%1;
      const x=(1.15-1.32*z)*w,y=roof+r()*(h-roof)+sin(t*2.2+i)*15;
      const len=82+95*r();
      curl(c,'#f5d9ae3d',s,x,y,x+len*.4,y+7,x+len*.72,y-21,x+len,y-20);
      if(i%2===0) {
        place(c,x,y,s,z*16);
        poly(c,'#ddb584a8',[-6,0,2,-2,6,0,-2,2]);c.restore();
      }
    }
  }else if((mode===3||p.stage===9)&&!still){
    const r=random(33491);
    for(let i=0;i<(simple?32:123);i++){
      const cycle=(r()+t*(.045+r()*.04))%1;
      const x=r()*w+sin(cycle*17+i)*28,y=(1-cycle)*h;
      const dx=3*s*cos(t+i);
      line(c,'#ff905c6b',s,x,y,x+dx,y+(.6+r()*5.5)*s);
      if(i%9===0)star(c,x,y,s*2.4,'#ffcd757f');
    }
  }
}
