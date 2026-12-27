import { TAU, sin, cos, abs, hypot, min, max, clamp, ink, jade, cream, path, poly, line, curl, oval, glow, star, place } from './ink.js';

export const breeds = [
  { name:'Bison', folk:'Woolbacks', tint:'#79f9ea', dark:'#236076', hint:'Graze in close families. Take the whole knot in one wide turn.' },
  { name:'Hare', folk:'Jackwinds', tint:'#ffd093', dark:'#ae5760', hint:'They bolt at hoofbeats. Whistle just before your turn.' },
  { name:'Pronghorn', folk:'Windhorns', tint:'#c3b3ff', dark:'#6951ae', hint:'They run shoulder to shoulder. Ride across their path.' },
  { name:'Fox', folk:'Foxfires', tint:'#ff91bc', dark:'#b84073', hint:'They sniff out the glowing rope. Leave a little room inside.' }
];
const night = '#110f27', near = '#1a1939', bright = '#28315c';

function hoof(c, x, y, reach, step, fore, far, tint, hitch=0) {
  const bend = fore ? 1 : -1;
  const lift = max(0,sin(step)) ** 1.33;
  const planted = (far ? 1 : -1) * (fore ? 3.4 : -3.2) * clamp(1-reach/10,0,1);
  const end = x + reach * cos(step) + (fore ? 1.5 : -3) + planted;
  const height = -lift * reach * .52 - (far ? 2 : 0)-hitch*7;
  const knee = (x+end)*.5 + bend * (2+lift*reach*.34+hitch*5);
  const mid = (y+height)*.46;
  poly(c,far ? '#2d244b' : night,[x-6,y-2,x+6,y-1,knee+3,mid,end+1,height-4,end+4,height-1,end+4,height,end-3.5,height,end-3,height-4,knee-2,mid,x-5,y+5]);
  if (!far) line(c,tint,1,x+5,y+2,knee+2,mid,end+1,height-4);
}

function wisp(c,x,y,time,length,tint,weight=1) {
  const a = sin(time)*5, b = cos(time*1.2)*6;
  curl(c,tint,weight,x,y,x-length*.4,y+a,x-length*.51,y-11+b,x-length*.65,y-9+b,x-length*.82,y-6+b,x-length*.93,y-8+a,x-length,y-16+a);
  curl(c,tint,.6,x-length*.32,y-5,x-length*.49,y-13+b,x-length*.65,y-3+b,x-length*.77,y-16+a);
}

function eye(c,x,y,tint,time) {
  const blink = (time * .41) % 2.9 > 2.84;
  if (blink) { line(c,tint,1.35,x-2.5,y,x+2.3,y-.6); return; }
  glow(c,tint+'58',x,y,9);
  star(c,x,y,4.85+.61*sin(time*3),tint,.91);
  star(c,x,y,3,cream,.7);
}

function calf(c,t,phase,run,col) {
  const dy = sin(phase)*1.8*run+sin(t*2)*1.1;
  const r = 14*run;
  hoof(c,14,-21+dy,r,phase+3.5,true,true,col.dark);
  hoof(c,-16,-21+dy,r,phase+.7,false,true,col.dark);
  place(c,0,dy);
  wisp(c,-16,-26,t*3.5,36+run*14,col.dark,3.3);
  wisp(c,-21,-24,t*3.2+2,27+run*9,col.tint,1.06);
  path(c,night,'M-26 -21 Q-32 -36 -17 -37 L-8 -37 Q-2 -48 13 -46 Q29 -44 30 -27 L23 -15 Q15 -10 10 -11 L9 -7 4 -13 0 -11 -7 -16 -16 -14 -21 -11Z');
  path(c,near,'M-25 -29Q-24 -37 -13 -35L0 -35 -9 -26 -12 -23 -10 -28 -18 -23 -16 -29Z');
  path(c,null,'M-25 -28Q-28 -38 -16 -37L-9 -37Q0 -48 11 -45L15 -44',col.tint,1.25);
  path(c,col.dark,'M-17 -20L-9 -25 -11 -21 -6 -24 -10 -18ZM-7 -37 L-4 -43 -3 -39 3 -47 2 -41 9 -47 6 -39Z');
  const graze=(1-run)*Math.max(0,cos(t*1.08))**3;
  place(c,24,-29+sin(t*1.3)*2.7*(1-run)+graze*6,1,run*-.07+sin(t*2.3)*.07+graze*.39);
  path(c,night,'M-14 2 Q-19 -12 -8 -15 Q2 -19 11 -13 Q19 -10 15 0 L20 7 Q20 16 8 15 L3 13 1 17 -3 13 -6 19 -10 11 -13 13Z');
  path(c,null,'M-6 -15 Q3 -20 12 -13 Q17 -10 15 -1L19 7Q20 15 10 15',col.tint,1.15);
  path(c,col.dark,'M-9 -12 Q-2 -13 0 -18L4 -17 2 -15 9 -15 10 -13 -4 -10Z');
  path(c,near,'M5 6Q14 2 18 7L18 11 12 14 8 12Z');
  place(c,-8,-6,1,Math.max(0,sin(t*4.5))**8*.41);
  path(c,night,'M1 3Q-7 4 -11 -6Q-8 -1 1 -3Z',col.tint,1);
  c.restore();
  path(c,night,'M-8 -9 Q-16 -12 -12 -21 Q-11 -16 -3 -15Z',col.tint,1.18);
  oval(c,col.dark,15,7,1.5,.9); eye(c,7,-3,col.tint,t);
  c.restore(); c.restore();
  hoof(c,12,-21+dy,r,phase+2.66,true,false,col.dark);
  hoof(c,-17,-22+dy,r,phase,false,false,col.dark);
  path(c,night,'M11 -21L20 -24 15 -12 11 -9 8 -15 7 -11 5 -19Z');
}

function hare(c,t,phase,run,col) {
  const spring = max(0,sin(phase))*run;
  const raise = -13*spring-run*2;
  place(c,0,raise,1,.04*sin(phase)*run);
  wisp(c,-14,-15,t*4,22+run*12,col.dark,1.8);
  oval(c,col.dark,-18,-14,5,5);
  oval(c,night,-14,-15,7,6);
  const hind = (cos(phase)*11-3)*run;
  const front = sin(phase-.8)*8*run;
  poly(c,night,[0,-11,9,-12,12+front,-6,14+front,-3,10+front,-2]);
  poly(c,night,[-15,-10,-7,-15,-5,-9,-12+hind,-3,-2+hind,0,-14+hind,0,-19,-5]);
  path(c,night,'M-18 -9 Q-19 -23 -6 -24 Q6 -25 10 -17 L7 -7Q-2 -2 -9 -5Z');
  path(c,null,'M-17 -15Q-14 -28 2 -22',col.tint,1.1);
  path(c,near,'M-15 -10Q-14 -21 -8 -19Q3 -16 -5 -9L-9 -13Z');
  line(c,col.dark,1.4,-8,-10,-14+hind,-2,-6+hind,-1);
  place(c,10,-22+sin(t*3)*1.1,1,sin(t*1.6)*.095);
  for(let s of [-1,1]){
    place(c,-4+s*3,-4,1,-.24+s*.22+sin(t*3+s)*.12-run*.75);
    path(c,night,'M-3 0Q-9 -12 -3 -29 Q5 -21 3 -8 L2 1Z',col.tint,.98);
    path(c,col.dark,'M-2 -4Q-4 -12 -3 -23Q1 -15 0 -9Z');
    c.restore();
  }
  path(c,night,'M-9 7Q-15 -8 -4 -11Q7 -13 9 -4 L14 2Q12 8 3 7L-2 12Z');
  path(c,null,'M-2 -11Q6 -13 9 -4L14 2 11 6',col.tint,1.1);
  eye(c,4,-3,col.tint,t);
  line(c,col.tint,.85,8,3,18,2);
  c.restore(); c.restore();
}

function horn(c,t,phase,run,col,kin) {
  // The pronghorn at Windlass favours its left foreleg. Its shadow
  // carries the same hitch through the heel of Amos's boot.
  const hitch=kin===1 ? Math.max(0,sin(phase+.1))**1.7 * Math.min(1,run*2.8) : 0;
  const dy = sin(phase)*2.45*run+sin(t*1.5)+hitch*4;
  const r = 19*run;
  hoof(c,-15,-28+dy,r,phase+.69,false,true,col.dark);
  hoof(c,15,-28+dy,r,phase+3.78,true,true,col.dark);
  place(c,0,dy);
  wisp(c,-18,-39,t*3,28+run*16,col.dark,2.6);
  path(c,night,'M-22 -31Q-22 -43 -5 -40 L10 -40 22 -57 31 -50 22 -33 Q20 -25 14 -25L3 -23 -10 -27 -17 -22Z');
  path(c,null,'M-22 -34Q-20 -43 -7 -40L10 -40 20 -55',col.tint,1.3);
  path(c,col.dark,'M-18 -33Q-12 -39 0 -36L-9 -33 -3 -33 -12 -30ZM13 -35L25 -51 23 -44Z');
  place(c,26,-52+sin(t*2.4)*2+hitch*8,1,.24*run+hitch*.18);
  path(c,null,'M0 -4L-5 -15 -11 -18 -15 -27 M-7 -16L-10 -25 -8 -30M-3 -12L2 -18 1 -26M1 -17L7 -23',ink,3.8);
  path(c,null,'M-2 -7L-5 -16 -11 -19 -15 -27M-7 -16L-10 -25 -8 -30M-3 -12L2 -18 1 -26M1 -17L7 -23',col.tint,1.35);
  path(c,night,'M-4 2L-15 -8 -6 -7Q0 -13 7 -5 L16 3 13 8 0 6 -5 9Z',col.tint,.9);
  eye(c,4,-2,col.tint,t); c.restore(); c.restore();
  hoof(c,-17,-29+dy,r,phase,false,false,col.dark);
  hoof(c,14,-29+dy,r*(kin===1?.61:1),phase+2.86,true,false,col.dark,hitch);
}

function fox(c,t,phase,run,col,kin) {
  const dy = sin(phase)*2.2*run+sin(t*2.5);
  const r = 14*run;
  hoof(c,-14,-16+dy,r,phase+.78,false,true,col.dark);
  hoof(c,12,-17+dy,r,phase+4.0,true,true,col.dark);
  place(c,0,dy);
  place(c,-13,-21,1,sin(t*3)*.17-.23*run);
  path(c,night,'M1 -2Q-12 -28 -33 -21Q-42 -17 -49 -28Q-45 -6 -31 -6Q-13 -7 -5 4Z',col.tint,1.13);
  path(c,col.dark,'M-25 -13L-34 -10Q-44 -11 -48 -24Q-39 -15 -34 -20L-25 -21 -33 -17Z');
  path(c,null,'M-49 -28Q-39 -19 -31 -23',col.tint,.92);
  wisp(c,-21,-21,t*2.3,37,col.tint,1.2);
  c.restore();
  path(c,night,'M-21 -16Q-23 -30 -10 -29L8 -26 17 -33 20 -20 13 -11 7 -10 -6 -15 -16 -11Z');
  path(c,null,'M-18 -27Q-13 -31 7 -26L17 -33',col.tint,1.04);
  place(c,18,-27+sin(t*2.2)*1.6,1,-.08+.06*cos(phase)*run);
  path(c,night,kin===2?'M-11 1L-12 -8 -8 -10 -12 -12 -13 -17 -2 -10 4 -10 10 -17 10 -3 20 3 12 7 2 11 -5 15 -4 9 -13 10 -7 4Z':'M-11 1L-13 -17 -2 -10 4 -10 10 -17 10 -3 20 3 12 7 2 11 -5 15 -4 9 -13 10 -7 4Z',col.tint,1.12);
  path(c,col.dark,'M-9 -11L-3 -7 -8 -4Z M-4 3 L1 6 15 4 -3 11Z');
  if(kin===2){
    const swing=-9-sin(t*5)*1.65;
    line(c,'#ffc676',1,-9,-6,swing,-1);
    oval(c,cream,swing,0,1.42,1.84);
    star(c,swing,0,2.4+2.7*Math.max(0,sin(t*3.2))**6,cream);
  }
  eye(c,5,-3,col.tint,t);
  c.restore(); c.restore();
  hoof(c,-15,-15+dy,r,phase,false,false,col.dark);
  hoof(c,12,-17+dy,r,phase+2.93,true,false,col.dark);
}

const draw = [calf,hare,horn,fox];
export function drawShade(c, a, time, reduced = false, kin=0) {
  const t = (reduced ? 1.08 : time) + a.phase;
  const run = clamp(hypot(a.vel.x,a.vel.y)/137,0,1);
  const col = breeds[a.kind];
  const angle = a.gait / [87,61,103,78][a.kind] * TAU + a.phase;
  const leap = sin(min(1,a.bound/.64)*Math.PI)*-11;
  const scale = [1,1.06,.88,.9][a.kind] * (1+.04*sin(a.phase*8));
  place(c,0,leap,scale*a.face,0,scale);
  c.lineJoin = c.lineCap = 'round';
  draw[a.kind](c,t,angle,run,col,kin);
  if (a.state !== 0) {
    const y = [-28,-20,-35,-18][a.kind];
    const x = [7,6,11,9][a.kind];
    oval(c,null,x,y,4.5,a.kind ? 8 : 12,jade,1.9,.3);
    star(c,x-1,y+6,3.7,cream);
  }
  c.restore();
}
