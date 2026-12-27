import { TAU, PI, abs, min, max, hypot, sin, cos, clamp, mix, random, ink, cream, jade, sun, oval, line, curl, glow, poly, star, place, rounded, grad, distance } from './ink.js';
import {drawMount} from './mount.js';
import {breeds, drawShade} from './shades.js';
import {Camera, Country} from './country.js';
import {silhouette, gate, corridor, post, rift, falseSun, glowingTrail, lariat} from './light.js';
import {drawKeepsake} from './keepsakes.js';
import {Shadows} from './shadows.js';

function label(c,text,x,y,color,scale=1) {
  c.save();
  c.font='600 '+Math.max(12,15*scale)+'px Barlow, sans-serif';
  c.textBaseline='middle'; c.textAlign='center';
  const w=c.measureText(text).width;
  rounded(c,x-w/2-8,y-11*scale,w+16,22*scale,4,'#1b1534e6');
  c.fillStyle=color;c.fillText(text,x,y-.4);c.restore();
}

export class Range {
  constructor(engine,options) {
    this.engine=engine;
    this.options=options;
    this.cam=new Camera();
    this.effects=[];this.sign=1;this.signs=[1,1];
    this.country=null;
    this.t=0;this.shake=0;this.flash=0;this.step=0;
    this.sunrise=0;
    this.rng=random(851);
    this.specks=Array.from({length:104},()=>({x:this.rng()*1500,y:this.rng()*880,f:TAU*this.rng()}));
  }
  reset() {
    this.cam.reset=true; this.sign=1; this.signs=[1,1];
    this.effects.length=0; this.shake=0;this.flash=0;this.step=0;
    this.sunrise=0;
  }
  event(tag,pt,extra) {
    const quiet=this.options.reduced;
    const point = {x:pt.x,y:pt.y};
    const burst=(color,n,r=104) => {
      if(!quiet)for(let i=0;i<n;i++){
        const a=this.rng()*TAU;
        const m=r*(.23+this.rng()*.77);
        this.effects.push({color,point,angle:a,vx:cos(a)*m,vy:sin(a)*m-61,size:this.rng()*3.7+1.8,type:'star',life:0,ttl:.49+this.rng()*.44});
      }
    };
    const ring=(color,rad,duration=.65)=>this.effects.push({color,point,rad,type:'wave',life:0,ttl:duration});
    if(tag===1)burst(breeds[extra].tint,16);
    if(tag===2){ring(jade,96);burst(jade,14);this.shake=quiet?0:.08;}
    if(tag===3){burst(sun,38,155);ring('#ffc162',151);}
    if(tag>=5&&tag<=7){burst(sun,17);ring('#ffdf95',63);}
    if(tag===8) {ring('#8addff',316,.72);ring('#fff4d0',240,.84);}
    if(tag===9) {this.shake=quiet?0:.28;this.flash=quiet?0:.34;burst('#ff6691',24,139);}
    if(tag===10||tag===14)burst('#ffdc80',12,61);
    if(tag===11){
      burst('#ffdf91',69,240);ring('#ffe9a9',290,.95);this.shake=quiet?0:.16;
      if(extra===3&&!quiet)this.sunrise=.001;
    }
    if(tag===17)ring('#cbb4ff',160);
    if(tag===18){burst('#fff2bb',30,118);ring('#ffbe6f',106);}
  }
  draw(c,dt,route=[],drawing=false) {
    const {engine,cam,options}=this, p=engine.p;
    const simple=options.simple, reduce=options.reduced;
    if(!this.country || this.country.stage!==p.stage || this.country.simple!==simple) {
      this.country=new Country(p.stage,simple,engine);
    }
    const {w,h,s,sy,size:k}=cam;
    this.t+=dt; const time=this.t, t=reduce ? 2.3:time;
    const guided=p.stage===0 && !p.following && p.delivered===0;
    const center = guided && cam.w < cam.h && p.player.pos.x>232 && p.player.pos.x<685
      ? { x: 466, y: p.player.pos.y } : p.player.pos;
    cam.follow(center,dt,reduce,drawing);
    this.shake=max(0,this.shake-dt);this.flash=max(0,this.flash-dt);
    c.save();
    c.lineCap=c.lineJoin='round';
    if(this.shake>0)c.translate(11*this.shake*sin(time*88),14*this.shake*cos(time*93));
    this.country.paint(c,cam,t,reduce);
    const long=1.14+.17*sin(t*.25);
    corridor(c,cam,p,engine,t);
    gate(c,cam,p,t,false);
    for(let i=0;i<p.hazardCount;i++){
      const loc=cam.point(p.faults[i].pos);
      if(loc.x<-95||loc.x>w+95)continue;
      place(c,loc.x,loc.y,s,0,sy/.83);
      rift(c,p.faults[i],t,p.assist===1);
      c.restore();
    }
    if(p.stage===9&&p.strikes<3)falseSun(c,cam,p,t);
    const hero=cam.point(p.player.pos);
    if(guided&&options.guide&&route.length<3) this.lesson(c,p,t);
    if(route.length) this.prediction(c,route);
    const actors=[];
    if(p.stage!==9 && !p.album.kept[p.stage] && p.keepsake.x>0){
      const q=cam.point(p.keepsake);
      if(q.x>-44&&q.x<w+44) actors.push({q,keepsake:true});
    }
    for(let i=0;i<p.contract.opens;i++){
      const l=p.ranch.lamps[i],q=cam.point(l.pos);
      if(q.x<-46||q.x>w+46)continue;
      actors.push({q,post:l});
    }
    const rider=p.player;
    if(abs(rider.vel.x)>21) this.sign=Math.sign(rider.vel.x);
    if(p.burning===0)glow(c,p.shelter?'#ffb75356':'#fc985b39',hero.x,hero.y-k*22,123*k,.78);
    if(simple)silhouette(c,hero.x,hero.y,k,this.sign,long,true);
    else oval(c,'#1a0d308a',hero.x,hero.y,46*k,7*k);
    for(let i=0;i<p.ranch.kit[0];i++){
      const hand=p.seats[i],q=cam.point(hand.horse.pos);
      if(q.x<-80||q.x>w+80)continue;
      if(abs(hand.horse.vel.x)>16)this.signs[i]=Math.sign(hand.horse.vel.x);
      if(simple)silhouette(c,q.x,q.y,k*.68,this.signs[i],long,true);
      else oval(c,'#1a0d3087',q.x,q.y,31*k,5*k);
      actors.push({q,hand,index:i});
    }
    for(let i=0;i<p.count;i++){
      const a=p.herd[i]; if(a.state===2)continue;
      const q=cam.point(a.pos);
      if(q.x<-85||q.x>w+85)continue;
      if(simple)silhouette(c,q.x,q.y,k*(a.kind===1?.6:.91),a.face,long);
      else oval(c,'#180d3287',q.x,q.y,(a.kind===1?16:26)*k,4.6*k);
      if(!simple || a.state!==0)glow(c,breeds[a.kind].tint+(a.state?'4d':'21'),q.x,q.y-8*k,68*k,.65);
      if(a.state!==0&&p.stage!==9) {
        const source=a.state===1 ? hero:cam.point(p.seats[a.state-3].horse.pos);
        const d=distance(q,source);
        if(d<460) {
          const mid=mix(source.x,q.x,.5);
          curl(c,'#6ffdef84',1.45*k,source.x,source.y-10*k,mid,source.y+18*k,mid,q.y+11*k,q.x,q.y-17*k);
        }
      }
      const kin=i===2&&p.stage===4?1:i===0&&p.stage===5?2:0;
      actors.push({q,shade:a,kin});
    }
    if(!simple){
      this.shadows??=new Shadows();
      this.shadows.draw(c,cam,p,actors,hero,this.sign,this.signs,t,reduce);
    }
    glowingTrail(c,cam,p,t,simple);
    actors.push({q:hero,main:true});
    actors.sort((a,b)=>a.q.y-b.q.y);
    for(const actor of actors){
      const {q,main,shade,hand,index}=actor;
      if(main) {
        place(c,q.x,q.y,k);
        if(p.burning>0) c.globalAlpha=reduce?.85:.68+.22*cos(t*21);
        drawMount(c,rider,t,0,this.sign,1);
        c.restore();
        lariat(c,cam,p,t,this.sign);
        if(p.shelter && p.hearts<p.capacity) {
          star(c,q.x+9*k,q.y-119*k,7*k,'#ffdf81');
        }
      }else if(actor.keepsake) {
        place(c,q.x,q.y,k);
        if(distance(q,hero)<k*40)c.globalAlpha=.6;
        drawKeepsake(c,p.stage,t,clamp(1/k,.92,1.35));
        c.restore();
      }else if (hand){
        place(c,q.x,q.y,k*(.69+p.ranch.veteran[index]*.016));
        drawMount(c,hand.horse,t,index+1,this.signs[index]);
        c.restore();
        if(hand.state===2)star(c,q.x,q.y-92*k,6*k,sun);
        for(let j=0;j<p.ranch.veteran[index];j++)star(c,q.x+(j-1.5)*6*k,q.y-85*k,3*k,jade);
      }else if (shade){
        place(c,q.x,q.y,k);
        drawShade(c,shade,t,reduce,actor.kin);
        if(shade.tucked>0){
          star(c,-11,-65,3.6,'#ddebff');
          star(c,4,-70,2.8,'#ddebff');
        }
        c.restore();
      }else {
        place(c,q.x,q.y,k);
        const active=p.ranch.light<p.contract.lamps;
        if(distance(q,hero)<k*53)c.globalAlpha=.45;
        post(c,actor.post,t,active);
        c.restore();
        if(active&&!actor.post.lit&&distance(q,hero)>98*k)label(c,'KINDLE',q.x,q.y-76*k,sun,max(.82,min(k,1.12)));
      }
    }
    gate(c,cam,p,t,true);
    if(!simple&&!reduce)this.wind(c,t,p,dt);
    this.paintEffects(c,dt);
    if(this.flash>0) {
      const grad=c.createRadialGradient(hero.x,hero.y,36,hero.x,hero.y,max(w,h)*.76);
      grad.addColorStop(0,'#ff446500');grad.addColorStop(1,'#ff426980');
      c.globalAlpha=this.flash*2.5;c.fillStyle=grad;c.fillRect(0,0,w,h);c.globalAlpha=1;
    }
    const home=cam.point(p.home);
    if(p.stage!==9&&(p.following||p.stage<2) && distance(hero,home)>k*80) {
      label(c,p.following?'BRING THEM HOME':'PASTURE',home.x,home.y+29*k,'#ffe29b',clamp(k,.82,1.12));
    }
    c.fillStyle=grad(c,0,h*.83,0,h,[[0,'#100d2300'],[1,'#100c297a']]);
    c.fillRect(0,h*.83,w,h*.17);
    if(!this.sunrise)this.bearings(c,p,hero);
    else this.daybreak(c,dt,p);
    c.restore();
  }
  daybreak(c,dt,p){
    const {w,h,size}=this.cam,q=this.cam.point(p.spark);
    const u=clamp((this.sunrise+=dt)/1.53,0,1);
    const open=u*u*(3-2*u);
    c.save();
    c.translate(q.x,q.y-12*size);
    const r=size*(36+open*135);
    glow(c,'#ffd46fd9',0,0,r*4);
    for(let i=0;i<24;i++){
      c.rotate(TAU/24);
      const span=(1.4+.41*sin(i*14.7))*r;
      poly(c,'#ffd99e9c',[-.11*r,-r*.74,0,-span,.09*r,-r*.75]);
    }
    oval(c,'#fff3b7',0,0,r,r);
    star(c,0,0,r*.87,'#ffffff');
    c.restore();
    c.globalAlpha=open*.93;
    c.fillStyle='#ffe2a4';
    c.fillRect(0,0,w,h);
    c.globalAlpha=1;
  }
  wind(c,t,p,dt) {
    const cam=this.cam;
    for(const a of this.specks) {
      const x=((a.x+t*8)%1500-70)*cam.s+cam.ox;
      const y=a.y*cam.sy+cam.oy+sin(a.f+t)*6;
      if(x<0||x>cam.w||y<cam.roof) continue;
      const r=(sin(t*2+a.f)+1)*cam.s*.78;
      if(r>.2)oval(c,'#e1c0ed94',x,y,r,r*.72);
    }
    if(p.speed>48 && p.player.stride-this.step>12 && dt>0) {
      this.step=p.player.stride;
      const q={x:p.player.pos.x+this.rng()*28-14,y:p.player.pos.y};
      if(this.engine.inWater){
        this.effects.push({type:'wave',point:q,color:'#a0e5fd96',life:0,ttl:.43,rad:23});
        for(let i=0;i<4;i++)this.effects.push({type:'star',point:q,color:'#c0f7fc',life:0,ttl:.35+this.rng()*.14,size:2+this.rng()*2,vx:this.rng()*94-47,vy:-this.rng()*51-20});
      }else for(let i=0;i<3;i++)this.effects.push({type:'dust',point:q,life:0,ttl:.436+this.rng()*.19,size:4+this.rng()*7,vx:this.rng()*54-27,vy:-this.rng()*33-5});
    }
  }
  paintEffects(c,dt) {
    const cam=this.cam;
    for(let i=this.effects.length-1;i>=0;i--){
      const f=this.effects[i];f.life+=dt;
      if(f.life>=f.ttl) {this.effects.splice(i,1);continue;}
      const u=f.life/f.ttl,q=cam.point(f.point);
      c.save();c.globalAlpha=1-u;
      if(f.type==='wave'){
        const r=(.01+1-(1-u)**2)*f.rad;
        oval(c,null,q.x,q.y,r*cam.s,r*cam.sy,f.color,max(.8,3.6*(1-u)));
      }else if(f.type==='star') {
        star(c,q.x+f.vx*f.life*cam.s,q.y+(f.vy*f.life+114*f.life*f.life)*cam.sy,f.size*(1-u*.61)*cam.size,f.color);
      }else{
        const r=f.size*(.35+u)*cam.size;
        oval(c,'#c395b480',q.x+f.vx*f.life,q.y+f.vy*f.life,r,r*.53);
      }
      c.restore();
    }
  }
  lesson(c,p,t) {
    const {s,sy,size:k,ox,oy}=this.cam;
    const x=466*s+ox,y=400*sy+oy;
    c.save(); c.globalAlpha=clamp(1.2-p.length/1250,.34,.85);
    c.setLineDash([5*k,10*k]);c.lineDashOffset=-t*16;
    oval(c,null,x,y,177*s,177*sy,'#b3fff7c9',2.35*k);
    c.setLineDash([]);
    for(let j=0;j<3;j++){
      const a=j*TAU/3+4.01+t*.43;
      place(c,x+177*s*cos(a),y+177*sy*sin(a),k,Math.atan2(cos(a)*sy,-sin(a)*s));
      poly(c,'#b4fff9',[-7,-6,7,0,-7,6,-4,0]);c.restore();
    }
    c.restore();
  }
  prediction(c,route) {
    const cam=this.cam, k=cam.size;
    c.save();c.setLineDash([5*k,9*k]);
    c.beginPath();
    const hero=cam.point(this.engine.p.player.pos);
    c.moveTo(hero.x,hero.y);
    for (const p of route) {const a=cam.point(p);c.lineTo(a.x,a.y);}
    c.strokeStyle='#321d4064';c.lineWidth=4*k;c.stroke();
    c.strokeStyle='#edfff4db';c.lineWidth=Math.max(1.48,2*k);c.stroke();c.setLineDash([]);
    const end=cam.point(route[route.length-1]);
    oval(c,null,end.x,end.y,8*k,5*k,'#ffffc9',1.5*k);
    star(c,end.x,end.y,4*k);c.restore();
  }
  bearings(c,p,hero) {
    const cam=this.cam,w=cam.w,h=cam.h;
    const targets=[];
    const left=22,right=w-22,top=h<510?74:94,bottom=h-(w<h?127:65);
    const add=(pos,color,icon)=> {
      const q=cam.point(pos);
      if(q.x>0 && q.x<w && q.y>top-30 && q.y<bottom+49)return;
      const angle=Math.atan2(q.y-hero.y,q.x-hero.x);
      const dx=cos(angle),dy=sin(angle);
      const d=min((dx>0?right-hero.x:left-hero.x)/dx,(dy>0?bottom-hero.y:top-hero.y)/dy);
      const x=clamp(hero.x+dx*d,left,right),y=clamp(hero.y+dy*d,top,bottom);
      if(targets.some(a=>hypot(a.x-x,a.y-y)<37))return;
      targets.push({x,y,angle,color,icon});
    };
    if(p.stage===9) add(p.spark,'#ffb563','☼');
    if(p.following>0 && p.stage!==9)add(p.home,sun,'⌂');
    if(p.contract.lamps>p.ranch.light)for(const l of p.ranch.lamps.slice(0,p.contract.opens))if(!l.lit)add(l.pos,sun,'◆');
    if(p.stage || p.delivered || p.following)for(const a of p.herd.slice(0,p.count))if(a.state===0)add(a.pos,breeds[a.kind].tint,'✦');
    for(const mark of targets.slice(0,6)){
      const {x,y,color,angle,icon}=mark;
      place(c,x,y,1,angle);oval(c,'#201832dd',0,0,13,13,color,1.25);
      poly(c,color,[12,-5,20,0,12,5]);c.restore();
      if(icon==='⌂') {
        line(c,color,1.9,x-6,y,x,y-6,x+6,y,x+6,y+6,x-6,y+6,x-6,y);
      } else if(icon==='◆') {
        poly(c,null,[x,y-8,x+5,y,x,y+8,x-5,y,x,y-8],color,1.9);
      } else {
        if(icon==='☼')oval(c,null,x,y,8,8,color,1.15);
        star(c,x,y,7,color);
      }
    }
  }
}
