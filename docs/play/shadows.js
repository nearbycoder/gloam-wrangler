import {canvas,clamp,hypot,cos,sin,oval,line,path,place,poly,ink,TAU} from './ink.js';
import {drawMount} from './mount.js';
import {drawShade} from './shades.js';

// By the sixth night, a captured animal casts the shape of its owner.
// Feet land independently and the arm opposite a stepping leg swings forward.
function human(c,a,kin) {
  const pace=kin===1?a.gait/103*TAU+a.phase:a.gait/(a.kind===1?10:14);
  const run=clamp(hypot(a.vel.x,a.vel.y)/(kin?71:155),.1,1);
  const hitch=kin===1?Math.max(0,sin(pace+.1))**1.7*run:0;
  const stride=sin(pace)*run;
  const top=-36-2*Math.abs(stride)+hitch*4;
  place(c,0,0,a.face*(a.kind===1?.72:1),0,a.kind===1?.73:1);
  for(const s of [-1,1]){
    const x=s*stride*11+s*3,hip=s*3;
    const y=-Math.max(0,cos(pace)*s)*run*6-(s===1?hitch*6:0);
    line(c,ink,5,hip,top+9,x*.5+5,top*.34,x,y,x+4,y);
    line(c,ink,4,hip,top-13,-x*.58,top-5,-x+1,top);
  }
  poly(c,ink,[-7,top-15,6,top-17,9,top+10,-8,top+11]);
  oval(c,ink,0,top-21,6.5,8);
  if(a.kind===2||a.kind===0){
    line(c,ink,3,-14,top-24,15,top-24);
    c.fillStyle=ink;c.fillRect(-7,top-31,14,8);
  }else{
    poly(c,ink,[-5,top-24,-12,top-11,-16,top-9,-5,top-8,3,top-19]);
    poly(c,ink,[-7,top-1,5,top-4,13,top+17,-14,top+15]);
  }
  c.restore();
}

export class Shadows {
  constructor(){this.plate=canvas(1,1);this.c=this.plate.getContext('2d');}
  draw(out,cam,p,actors,hero,sign,hands,t,quiet) {
    const {w,h,size:k}=cam;
    const ratio=Math.min(1,Math.sqrt(1280000/(w*h)));
    const width=Math.ceil(w*ratio),height=Math.ceil(h*ratio);
    if(this.plate.width!==width||this.plate.height!==height){
      this.plate.width=width;this.plate.height=height;
    }
    const c=this.c;
    c.setTransform(ratio,0,0,ratio,0,0);
    c.clearRect(0,0,w+1,h+1);
    const source=p.stage===9?cam.point(p.spark):null;
    const light=w*.72+cam.ox*.08;
    const project=(q,scale,kin=0)=>{
      const dx=source?source.x-q.x:light-q.x;
      const dy=source?source.y-q.y:-h*.68;
      const mag=Math.max(118*k,hypot(dx,dy));
      const shear=source?dx*.96/mag:clamp(dx/w*.8+.27,-1,1);
      const stretch=source?dy*.73/mag:kin?-.85:-.37*(1.16+.14*sin(t*.34));
      c.save();
      c.translate(q.x,q.y);
      c.transform(scale,0,shear*scale,stretch*scale,0,0);
    };
    project(hero,k);
    drawMount(c,p.player,t,0,sign);c.restore();
    for(const {q,hand,index,shade,kin} of actors){
      if(hand){
        project(q,k*(.69+p.ranch.veteran[index]*.016));
        drawMount(c,hand.horse,t,index+1,hands[index]);c.restore();
      }else if(shade){
        project(q,k,kin);
        if(kin||(p.stage>=5&&p.stage<=9&&shade.state))human(c,shade,kin);
        else drawShade(c,shade,t,quiet);
        c.restore();
      }
    }
    c.globalCompositeOperation='source-in';
    c.fillStyle=p.stage===9?'#2a102c':'#120b30';
    c.fillRect(0,0,w+1,h+1);
    c.globalCompositeOperation='source-over';
    out.save();
    out.globalAlpha=p.stage===4||p.stage===5?.55:p.stage===9?.46:.38;
    out.drawImage(this.plate,0,0,w,h);
    out.restore();
  }
}
