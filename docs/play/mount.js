import { TAU, sin, cos, min, max, abs, hypot, sqrt, clamp, mix, ink, jade, cream, sun, path, poly, line, oval, curl, glow, star, place } from './ink.js';

// Rue and June. Feet run on offset stance / recovery cycles. Hind hocks
// fold backward while fore knees fold forward. The saddle follows the
// shoulder, with delayed movement in the rider, bedroll and lantern.
const coats = [
  { hide: '#df955f', light: '#ffd386', chest: '#b66047', low: '#874046', sock: '#30203b', hat: '#cf452c', band: '#66263a', cape: '#ffaf3b', border: '#b9462d', hair: '#211530' },
  { hide: '#ddcbc1', light: '#fff0cc', chest: '#b6929a', low: '#725377', sock: '#442a52', hat: '#645183', band: '#2e244c', cape: '#65d6d2', border: '#297285', hair: '#8a4836' },
  { hide: '#9d5751', light: '#e48b55', chest: '#814045', low: '#572e4d', sock: '#281b3a', hat: '#f1b663', band: '#813835', cape: '#fb7552', border: '#a23344', hair: '#3e2738' },
];

export function lantern(c, x, y, scale, angle, cold = false) {
  place(c,x,y,scale,angle);
  const metal = cold ? '#448894' : '#ca6433';
  const glass = cold ? '#77ffeb' : '#ffb947';
  glow(c,cold ? '#19faef55' : '#ff892678',0,6,26);
  path(c,null,'M-3 1 Q-5 -8 0 -8 Q5 -8 3 1',ink,2);
  path(c,metal,'M-6 1 L-4 -1 -3 -3 3 -3 4 -1 6 1 5 3 6 11 7 13 6 15 -6 15 -7 13 -5 11 -5 3Z',ink,1.8);
  path(c,glass,'M-4 3 L4 3 5 11 -5 11Z');
  oval(c,'#fff8ca',0,7,2.5,4);
  path(c,null,'M-4 3L4 11M4 3L-4 11M-6 1H6M-6 12H6',ink,1);
  line(c,glass,.8,-4,13,3,13);
  glow(c,cold ? '#36ffef67' : '#ffae3e78',0,6,15);
  c.restore();
}

function limb(c, hipX, hipY, hoofX, hoofY, fore, far, color, reach, lift) {
  const bend = fore ? 1 : -1;
  const jointX = hipX + (fore ? -6 : 8) + reach * .21;
  const jointY = hipY + (fore ? 13 : 10) - lift * .35;
  const ankleX = hoofX - bend * (fore ? 0 : 2);
  const ankleY = hoofY - 7;
  const dx = ankleX - jointX, dy = ankleY - jointY;
  const len = max(.01,hypot(dx,dy));
  const swing = min(12, sqrt(max(0, 17.8**2 - len*len*.25))) * bend;
  const kneeX = jointX + dx * .53 + swing * dy / len;
  const kneeY = jointY + dy * .53 - swing * dx / len;
  const calf = far ? '#62374b' : color.chest;
  poly(c,far ? color.low : color.hide,[
    hipX-9,hipY-5, hipX+8,hipY-6, jointX+5,jointY-1,
    kneeX+3,kneeY, kneeX-3,kneeY+1, jointX-6,jointY+1, hipX-8,hipY+3
  ],ink,1.85);
  poly(c,calf,[hipX-8,hipY, jointX-2,jointY-2, kneeX+1,kneeY-2,kneeX-3,kneeY-1,jointX-5,jointY+1]);
  poly(c,far ? ink : color.sock,[kneeX-3.6,kneeY-2,kneeX+2.8,kneeY-3,kneeX+3,kneeY+2,
    ankleX+2,ankleY,hoofX+3,hoofY-3,hoofX-2,hoofY-2,ankleX-3,ankleY+2],ink,1.3);
  if (!far) {
    line(c,color.light,1.12,jointX+4,jointY-4,kneeX+2,kneeY-3);
    line(c,'#9c716a',1.05,kneeX+2,kneeY+1,ankleX+1,ankleY-2);
  }
  place(c,hoofX,hoofY,1,clamp(-reach/47,-.5,.5)-lift*.35);
  poly(c,ink,[-3,-6,2,-6,6,-2,6,0,-4,0]);
  line(c,far ? '#59445a' : '#b7856d',1.1,-2,-4,2,-5,4,-3);
  c.restore();
}

function leg(c, color, fore, far, phase, run, up, pitch, yaw) {
  const t = (phase / TAU + (fore ? .49 : 0) + (far ? .165 : 0)) % 1;
  const stance = .35;
  const step = clamp((t - stance) / (1 - stance),0,1);
  const sweep = t < stance ? 1 - 2 * t / stance : -cos(step * Math.PI);
  const lift = max(0, sin(step * Math.PI)) * run;
  const baseX = (fore ? 24 : -25) + (far ? -1 : 1) * (4.2 + yaw*7);
  const side = far ? -3 : 0;
  const reach = sweep * run * (fore ? 21.1 : 20.5) * (1 - .32*yaw);
  const pawX = baseX + (fore ? 2 : -3.5) + reach + (fore ? -2 : 6)*lift;
  const pawY = side - (fore ? 13 : 12) * lift**1.5 - abs(reach) * lift * .13;
  limb(c,baseX, -47 + up + pitch * baseX,pawX,pawY,fore,far,color,reach,lift);
}

function tail(c, t, run, shade = ink) {
  const drop = 31 - run * 22 + sin(t)*3;
  const u = -36 - 23 * run;
  c.beginPath(); c.moveTo(1,-4);
  c.bezierCurveTo(-19,-9,u*.46,drop+11,u,drop-4);
  c.quadraticCurveTo(u+1,drop+2,u+8,drop+5);
  c.lineTo(u-2,drop+5);
  c.bezierCurveTo(u+17,drop+15,-14,17,-11,9);
  c.lineTo(-15,23); c.quadraticCurveTo(1,14,1,-4);
  c.fillStyle = shade; c.fill();
  curl(c,'#543256',2,-3,-3,-20,-5,u*.46,drop+13,u+2,drop-1);
  curl(c,'#27304c',1.6,-6,3,-19,3,u*.6,drop+16,u+9,drop+6);
  curl(c,'#ae6269',1,-4,-4,-20,-10,u*.7,drop+11,u-6,drop-9+sin(t*2)*5);
  curl(c,shade,1.6,-4,3,-21,10,u*.65,drop+25,u-2,drop+12+sin(t*1.5)*5);
}

function horseHead(c, color, t, run, face, back) {
  const down = 5 * run + sin(t + 1.3) * (1 + run * 2.6);
  const hx = 45 + run * 4 - face * 21;
  const hy = -20 + down + (back ? -face * 6 : face * 7);
  // Arched neck with inky, windblown mane.
  c.beginPath(); c.moveTo(9,-7); c.bezierCurveTo(23,-17,hx-13,hy-12,hx+3,hy-7);
  c.lineTo(hx+6,hy+4); c.bezierCurveTo(hx-12,hy+6,43,18,19,18);
  c.lineTo(5,9); c.fillStyle = color.hide; c.fill();
  c.strokeStyle = ink; c.lineWidth = 2; c.stroke();
  poly(c,color.chest,[20,12, hx-13,hy+2,hx-5,hy+7,34,9,27,15]);
  curl(c,color.light,1.9,17,-4,29,-12,hx-5,hy-11,hx+1,hy-5);
  for (let j = 0; j < 6; j++) {
    const x = hx - 3 - j * 4.7, y = hy - 5 + j * 1.65, d = (11+run*7) - j * .54;
    const wave = sin(t*1.2 + j*.7)*3.6*run;
    poly(c,ink,[x+2,y-2,x-5,y-4,x-d*.6,y-3+wave,x-d,y-7+wave,x-d*.76,y+1+wave,x-d*.3,y+5,x+3,y+2]);
    line(c,'#694257',.92,x-3,y-3,x-d*.55,y-1+wave,x-d*.91,y-4+wave);
  }
  place(c,hx,hy,1,run * -.19 + .07 * sin(t));
  place(c,-5,-4,1,sin(t*.5)*.13 - .35);
  path(c,color.hide,'M0 3 Q-5 -2 -3 -13 Q2 -9 3 -1L2 3Z', ink,1.25);
  path(c,ink,'M0 0 L-2 -8 Q0 -6 1 -3Z');
  c.restore();
  path(c,color.hide,'M-10 -2 Q-4 -10 5 -7 Q11 -5 12 1 L20 14 Q23 19 18 22 L13 23 5 17 Q2 10 -6 9 Q-13 7 -10 -2Z',ink,1.95);
  path(c,color.chest,'M-9 1 Q-11 6 -6 9 L1 10 11 20 13 17 6 10 3 6 -3 8Z');
  path(c,color.light,'M2 -6 Q9 -6 11 1 L20 15 16 15 10 8 7 2Z');
  path(c,cream,'M9 -2 L11 2 12 4 10 5 15 12 11 9 8 3Z');
  path(c,'#392441','M11 16 Q12 12 19 13 L22 17 21 21 16 23 Q12 24 10 19Z',ink,1);
  oval(c,'#100e25',18.5,16.4,1.85,1.2,null,1,.5);
  path(c,null,'M9 19Q13 22 17 20', '#f0ad72',.7);
  path(c,null,'M4 -7Q-1 -3 -3 6L6 14 11 17 M10 1 L-2 -2 M11 16L18 11',ink,2.5);
  path(c,null,'M3 -6 L-2 6 11 16M11 16L18 11', '#cf6f41',.8);
  oval(c,ink,5,1,2.45,1.9);
  oval(c,cream,5.6,.5,.72,.72);
  oval(c,ink,8.5,15,2.25,2.25,sun,1);
  path(c,ink,'M-8 -5 Q-2 -11 8 -7 L12 -3 5 -4 7 -2 Q-4 -3 -8 -5Z');
  place(c,.5,-6,1,.16+sin(t*.67+.2)*.09);
  path(c,color.hide,'M-3 2 Q-4 -4 1 -12 Q3 -8 3 -4 L1 2Z',ink,1.35);
  path(c,color.low,'M-2 0 L0 -8 1 -4 0 0Z');
  c.restore();
  c.restore();
  curl(c,ink,1.85,hx+8,hy+15,hx-8,hy+24,29,-9,18,-12);
  curl(c,'#a05b41',.83,hx+7,hy+15,hx-6,hy+20,30,-7,17,-13);
}

function rider(c, color, t, run, turn, id, time, rear = false) {
  const lift = run*(1+sin(t-.1))*1.55;
  place(c,-1,-10-lift,1,run*.22 + turn*.055 + sin(time*2.3)*.015);
  // The stirrup hangs vertically despite the rider leaning forward.
  place(c,1,1,1,-run*.22);
  path(c,'#392644','M-9 -3Q-6 -10 4 -7L17 2Q20 5 16 10L9 22 3 21 7 9 -7 7Q-14 3 -9 -3Z',ink,2);
  path(c,'#704059','M-7 -5L6 -5 16 3 11 4 4 0Z');
  path(c,'#733d38','M8 10L17 12 10 24 15 28Q15 31 10 31L0 29 2 24Z',ink,1.9);
  line(c,'#de8553',1,10,12,15,13,9,24,12,27);
  line(c,ink,1.65,-4,0,-1,24,3,31,10,31);
  c.restore();
  // Flying black braid behind the lamp keeper.
  const drift = sin(t*.86 + 1)*3;
  curl(c,color.hair,8,-5,-35,-17,-39,-19,-26,-30-run*10,-32+drift);
  curl(c,color.hair,4,-27,-31,-37,-27,-38-run*9,-37+drift,-44-run*13,-34+drift);
  curl(c,'#974760',1,-8,-39,-22,-38,-25,-23,-47-run*9,-37+drift);
  path(c,'#ffd59a','M4 -22L12 -22 19 -15 25 -14 22 -7 11 -8 6 -11Z',ink,1.7);
  path(c,'#c7734c','M22 -13L29 -10 33 -8 30 -4 24 -7 20 -7Z',ink,1.3);
  // Printed poncho, cut on the bias. Fringe follows a second, slower wave.
  const hem = -27 - 10*run;
  const base = 1 + drift * .86 - run*7;
  poly(c,color.cape,[1,-33,-11,-31,-23,-21,hem-4,-16+drift,hem+2,base, -15,4,6,1,12,-13,11,-24], ink,2.1);
  poly(c,color.border,[hem-2,-9+drift, -18,-12,-12,-17,-3,-15,8,-24,10,-19,-2,-9,-11,-12,-16,-7,hem+1,-4+drift]);
  poly(c,color.border,[hem,base-4,-13,-4,6,-13,7,-9,-10,0,hem+2,base]);
  poly(c,'#ffd073',[-14,-21,-9,-27,0,-28,4,-23,-1,-20,-7,-21,-9,-19]);
  for (let j=0;j<9;j++) {
    const f=j/9, x=mix(hem+1,4,f), y=mix(base,1,f)+sin(Math.PI*f)*2;
    line(c,j%3 ? color.cape : color.border,1.4,x,y-1,x-2-run*4,y+3+sin(j+t)*1.5);
  }
  path(c,color.hair,'M-10 -37Q-7 -47 4 -44L10 -42 8 -34 2 -27 -11 -28Z',ink,1.4);
  if (!rear) {
    path(c,'#e48855','M-2 -32L-3 -40 9 -41 10 -36 13 -33 10 -32 9 -28 4 -28 3 -24 -4 -27Z',ink,1.45);
    path(c,'#9b453e','M-3 -36L3 -37 2 -33 5 -32 3 -28 -1 -26Z');
    line(c,ink,1.4,4.5,-35.9,9.3,-35.5);
    oval(c,ink,7.8,-34.6,1.15,1.4);
    oval(c,cream,8.1,-35,.36,.42);
    line(c,'#923037',.78,6.6,-30,10.2,-30);
    oval(c,sun,.6,-31,1.1,1.1);
  }
  path(c,color.hat,'M-11 -29 Q-3 -24 7 -27 L5 -21 -3 -21 -13 -26Z',ink,1.3);
  place(c,0,-40,1,.04+.075*sin(t)*run);
  path(c,color.hat,'M-12 -1L-9 -10 Q-8 -15 -3 -13Q0 -11 6 -13Q10 -14 10 -8 L11 -2Z',ink,1.65);
  path(c,color.band,'M-11 -6Q0 -2 10 -6L11 -1 -11 0Z');
  path(c,color.hat,'M-24 -6Q-16 -3 -8 -3 L6 -3 Q20 -3 23 -1 Q24 2 9 2 L-8 3 Q-22 2 -24 -6Z',ink,1.75);
  path(c,null,'M-22 -5Q-18 0 -11 0M-8 -10Q-5 -13 0 -10M10 -2L20 -1', '#ff9755',1.05);
  c.restore();
  if (!id) {
    // Coil and lariat held in the near hand.
    for (let k=0;k<3;k++) oval(c,null,6+k*1.9,-4,6+k*.4,10,jade,1.1,.46);
    path(c,'#f3ba79','M-9 -22 L-14 -12 -5 -8 -2 -14 -2 -19Z',ink,1.2);
    path(c,'#df8151','M-11 -12L-2 -12 3 -10 8 -12 9 -8 4 -6 -5 -7 -12 -9Z',ink,1.35);
  }
  c.restore();
}

// Straight up- and down-trail poses. The mare's shoulders pass behind
// her rider on the away stride, while the stirrups stay either side.
function straight(c, horse, time, id, sign, run, t, vertical, plume) {
  const color = coats[id], away = vertical < 0;
  const side = cos(horse.heading) * 28;
  const up = -run*(2.2+2*sin(t-.25)) + sin(time*2.7)*.81*(1-run);
  const headY = (away ? -81 : -62) + sin(t+1.1)*run*4;
  c.save();
  c.lineJoin = c.lineCap = 'round';
  // Far legs fall on opposite beats to the near pair.
  for (let far=1;far>=0;far--) {
    for (const s of [-1,1]) {
      const b = t + (far ? 3.2 : 0) + s * .61;
      const hoof = -2 - far*21 - (1+sin(b))*10*run;
      const x = s * (far ? 11 : 8) + side*(far ? -.6 : .77);
      const knee = x + s*3*sin(b)*run;
      const ankle = x - 3*run*cos(b);
      const mid = min(-18,hoof-11);
      poly(c,far ? color.low : color.hide,[x-6,-47, x+7,-47, knee+3,mid, knee-3,mid],ink,2);
      poly(c,color.sock,[knee-3,mid-5,knee+3,mid-6,ankle+2,hoof-6,ankle+4,hoof,ankle-4,hoof],ink,1.6);
      line(c,color.chest,1,ankle-2,hoof-5,ankle+2,hoof-5);
    }
  }
  place(c,0,up,1,horse.turn*.07);
  if (!away) { place(c,-side*.9,-51,.86,-.83+sin(t)*.18); tail(c,t,.15);c.restore(); }
  oval(c,color.chest,0,-49,23,27,ink,2);
  function head() {
    place(c,side + sin(t)*run*1.9,headY,1,horse.turn*.07);
    for (const s of [-1,1]) {
      place(c,s*7,-8,s,0,1);
      path(c,color.hide,'M-3 4 Q-4 -7 5 -14 Q6 -3 2 3Z',ink,1.6);
      poly(c,color.low,[-1,1,4,-10,1,0]);
      c.restore();
    }
    path(c,color.hide,'M-13 -3Q-14 -12 0 -11Q14 -12 13 -2L11 8 8 19 7 24 -7 24 -9 16 -12 8Z',ink,2);
    if (away) {
      poly(c,ink,[-10,-9,-4,-13,5,-12,10,-9,2,-10,7,-5,3,10,-7,15]);
    } else {
      poly(c,color.light,[-4,-6,6,-7,2,1,4,6,1,17,-2,17,-1,4]);
      for(const s of [-1,1]) {
        oval(c,ink,s*9,1,2,2.7);
        oval(c,cream,s*8.8,.3,.77,.9);
        line(c,ink,1.8,s*13,-5,s*6,-.5);
        line(c,ink,2.3,s*12,6,s*6,15);
      }
      oval(c,color.sock,0,19,9,6,ink,1.6);
      oval(c,ink,-5,18,2,1.5); oval(c,ink,5,18,2,1.5);
      line(c,ink,2,-9,13,9,13);
      path(c,ink,'M-12 -8Q-6 -16 6 -10L10 -6 2 -8 -7 -1 -4 -7Z');
    }
    c.restore();
  }
  if (away) head();
  for(const s of [-1,1]) {
    place(c,s*16,-54,s,.04*s,1);
    path(c,'#4a2a47','M-5 -3Q8 -7 10 3L10 17 5 20 3 8Z',ink,2);
    path(c,'#79393a','M4 14L11 13 10 24 13 27 3 27 2 20Z',ink,1.8);
    line(c,sun,1,4,16,10,15);
    c.restore();
  }
  place(c,side*.42,-64,1,horse.turn*.12);
  const wave = sin(t-.72)*2*run;
  poly(c,color.cape,[-8,-23,-22,-16,-30,-3+wave,-13,6,5,9,27,-3-wave,19,-17,7,-23],ink,2);
  poly(c,color.border,[-25,-10,-5,0,0,-3,5,0,22,-11,24,-7,4,5,0,1,-5,5,-26,-6]);
  for(let i=-4;i<=4;i++) {
    let y=8-abs(i)*2.26;
    line(c,color.cape,1.3,i*6,y,i*6+sin(t+i),y+4);
  }
  if (!id) {
    for(let i=0;i<3;i++) oval(c,null,22+i*1.8,-1,7,9,jade,1.25,.32);
  }
  oval(c,color.hair,0,-27,13,14,ink,1.6);
  if (away) {
    curl(c,color.hair,7,-3,-30,-7,-16,6,-14,-8+4*sin(t),-5);
  } else {
    path(c,'#df8151','M-9 -32L9 -32 8 -21 3 -17 -2 -17 -9 -22Z',ink,1.4);
    line(c,ink,1.8,-8,-28,-3,-27); line(c,ink,1.8,8,-28,3,-27);
    oval(c,ink,-5,-26,1,1.6); oval(c,ink,5,-26,1,1.6);
    line(c,'#923037',1,-2,-20,3,-20);
  }
  path(c,color.hat,'M-11 -33L-8 -45Q-7 -49 0 -46Q7 -49 9 -45L11 -33Z',ink,1.8);
  path(c,color.band,'M-10 -38L10 -38 11 -33 -11 -33Z');
  path(c,color.hat,'M-24 -36Q0 -30 24 -36Q22 -28 0 -29Q-23 -28 -24 -36Z',ink,1.8);
  line(c,'#ff9659',1,-20,-34,-9,-32,9,-32,20,-34);
  c.restore();
  const dx = side*(away ? -.52 : .61);
  oval(c,color.hide,dx,-44,20,18,ink,1.7);
  if (!away) {
    path(c,null,'M-19 -54 Q0 -25 19 -54',ink,3.2);
    head();
  } else {
    place(c,dx,-44,.8,-.9+sin(t)*run*.27);
    tail(c,t,.28);c.restore();
  }
  lantern(c,-20+dx,-47,.93,sin(t+.5)*.23,!!id);
  if (!id && plume>0) star(c,-20+dx,-40,plume*8,cream);
  c.restore();c.restore();
}
export function drawMount(c, horse, time, id = 0, faceSign = 1, plume = 0) {
  const color = coats[id];
  const speed = hypot(horse.vel.x,horse.vel.y);
  const run = clamp(speed/178,0,1);
  const t = (horse.stride / 116 * TAU + id * 2.71) % TAU;
  const vertical = sin(horse.heading);
  const rear = vertical < 0;
  const yaw = abs(vertical) ** 2;
  if (yaw > .84) {
    straight(c,horse,time,id,faceSign,run,t,vertical,plume);
    return;
  }
  const lift = sin(time*2.7)*.72*(1-run) + (-1.8 - 2.8 * sin(t-.2))*run;
  const pitch = .047*cos(t-.3)*run-.025*horse.effort;
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.scale(faceSign*(1-.22*yaw),1);
  leg(c,color,true,true,t,run,lift,pitch,yaw);
  leg(c,color,false,true,t,run,lift,pitch,yaw);
  place(c,-32,-54+lift,1,-.11*run);
  tail(c,t*.91+time*.5,run); c.restore();
  place(c,0,-48+lift,1,pitch);
  path(c,color.hide,'M-39 1 Q-39 -15 -26 -16 Q-13 -17 -4 -13 L14 -15 Q27 -15 34 -6 Q42 5 30 14 Q22 19 8 18 L-14 15 -26 19 Q-41 15 -39 1Z',ink,2.2);
  path(c,color.chest,'M-37 5 Q-25 8 -20 1 Q-16 12 -7 12 L22 12 8 17 -14 15 -25 18 -35 14Z');
  path(c,color.light,'M-36 -7 Q-31 -17 -18 -14 L-10 -11 -24 -12Z');
  path(c,'#452337','M-22 -13L12 -17 17 6 -17 8Z',ink,2);
  path(c,'#b64f38','M-20 -11L11 -10 13 3 -15 6Z');
  path(c,null,'M-19 -6L-14 3 6 0 10 -5M-16 -5L-11 0 -7 -4 -4 -1',sun,1.4);
  horseHead(c,color,time*1.6*(1-run) + t,run,yaw,rear);
  c.restore();
  leg(c,color,false,false,t,run,lift,pitch,yaw);
  leg(c,color,true,false,t,run,lift,pitch,yaw);
  place(c,0,-48+lift,1,pitch);
  path(c,color.hide,'M-37 -5Q-30 -18 -18 -9 L-17 -2 -12 8 -19 14 -29 12ZM16 -6L27 -9 32 1 26 9 14 10Z');
  path(c,null,'M-20 -5Q-23 2 -18 8M19 9Q26 7 28 -1M-36 -5Q-34 -11 -27 -12',color.light,1.16);
  path(c,null,'M18 -13L28 7 36 -1M-4 -7L-3 12',ink,3.25);
  path(c,null,'M18 -13L28 7 36 -1M-4 -7L-3 12','#a4533b',1.4);
  oval(c,ink,28,7,2.25,2.25,sun,1.1);
  rider(c,color,t,run,horse.turn,id,time,rear && yaw>.88);
  lantern(c,-21,-5,.84,sin(t+.4)*.29*run+sin(time*2)*.055,!!id);
  if (!id && plume>0) star(c,-21,1,plume*8,cream);
  c.restore(); c.restore();
}
