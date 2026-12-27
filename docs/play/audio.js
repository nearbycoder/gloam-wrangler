import {sounds} from './sounds.js';

import {Segment,level,soundFile as path} from './media.js';
const clamp = (v,min,max) => Math.min(max,Math.max(min,v));
export class Mixer {
  constructor(prefs) {
    this.prefs=prefs;
    this.loaded={};this.loading={};
    this.ready=false;this.zone='';this.lastStep=-1;
    this.nextCall=0;this.lastChime=-4;
    this.offsets={};this.revision=0;
  }
  unlock() {
    if (!this.ctx) {
      try {
        const Audio=window.AudioContext || window.webkitAudioContext;
        const ctx=this.ctx=new Audio();
        this.main=ctx.createGain();
        const soft=ctx.createDynamicsCompressor();
        soft.threshold.value=-8;soft.knee.value=6;soft.ratio.value=7;
        soft.attack.value=.007;soft.release.value=.18;
        this.main.connect(soft);soft.connect(ctx.destination);
        for(const key of ['music','fx','speech']) {
          this[key]=ctx.createGain();this[key].connect(this.main);
        }
        this.apply();
        this.load('foley');this.load('voice');this.load('wind');
        this.ready=true;
      } catch {this.ctx=null;return;}
    }
    if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
  }
  apply() {
    if(!this.ctx)return;
    const p=this.prefs,t=this.ctx.currentTime;
    this.main.gain.setTargetAtTime(p.mute?0:p.volume/100,t,.035);
    this.music.gain.cancelScheduledValues(t);
    this.music.gain.setTargetAtTime((this.talking?.27:.61)*p.music/100,t,.05);
    this.fx.gain.setTargetAtTime(p.effects/100,t,.05);
    this.speech.gain.setTargetAtTime(p.speech/100,t,.05);
  }
  load(name) {
    if(!this.ctx)return Promise.resolve(null);
    if(this.loading[name])return this.loading[name];
    return this.loading[name]=fetch(path(name)).then(r=>{
      if(!r.ok) throw Error(name);
      return r.arrayBuffer();
    }).then(b=>this.ctx.decodeAudioData(b)).then(data=>this.loaded[name]=data).catch(()=>null);
  }
  node(buffer,channel,volume,rate,pan) {
    const ctx=this.ctx;
    const src=ctx.createBufferSource();
    src.buffer=buffer;
    const g=ctx.createGain();g.gain.value=volume;
    src.playbackRate.value=rate;src.connect(g);
    if(pan && ctx.createStereoPanner) {
      const stereo=ctx.createStereoPanner();
      stereo.pan.value=clamp(pan,-.93,.93);
      g.connect(stereo);stereo.connect(channel);
    }else g.connect(channel);
    return {src,g};
  }
  cue(name,gain=.72,rate=1,pan=0) {
    if(!this.ready||this.prefs.mute||!sounds[name])return;
    const [bank,start,len]=sounds[name];
    if(!this.loaded[bank])return;
    const {src}=this.node(this.loaded[bank],this.fx,gain,rate,pan);
    src.start(this.ctx.currentTime,start,len);
    return src;
  }
  silenceVoice() {
    if(this.talking) {
      this.talking.stop();this.talking=null;
      this.music.gain.setTargetAtTime(.61*this.prefs.music/100,this.ctx.currentTime,.18);
    }
    this.pendingVoice=null;
  }
  async speak(key,offset=0) {
    this.silenceVoice();
    if(!this.ready||this.prefs.mute||!sounds[key])return;
    const pending=this.pendingVoice={key,when:performance.now()};
    const bank=await this.load('voice');
    if(!bank||this.pendingVoice!==pending || performance.now()-pending.when>850) return;
    const [,start,len]=sounds[key];
    const {src}=this.node(bank,this.speech,.96,1,0);
    this.talking=src;
    src.onended=()=>{
      if(this.talking!==src)return;
      this.talking=null;
      this.music.gain.setTargetAtTime(.61*this.prefs.music/100,this.ctx.currentTime,.3);
    };
    src.start(this.ctx.currentTime,start+offset,len-offset);
    const gain=this.music.gain, now=this.ctx.currentTime;
    gain.cancelScheduledValues(now);gain.setTargetAtTime(.27*this.prefs.music/100,now,.048);
  }
  async weather(wet) {
    this.raining=wet;
    if(!this.ready)return;
    if(wet&&!this.rain){
      const buffer=await this.load('sprinkle');
      if(!buffer||!this.raining||this.rain)return;
      this.rain=this.node(buffer,this.fx,0,1,0);
      this.rain.src.loop=true;this.rain.src.start();
    }
    if(this.rain)this.rain.g.gain.setTargetAtTime(wet?.47:0,this.ctx.currentTime,.42);
  }
  async scene(next) {
    if(!this.ready||this.zone===next)return;
    const prior=this.zone, id=++this.revision;
    this.zone=next;
    if(this.playing) {
      const {g,src}=this.playing,now=this.ctx.currentTime;
      this.offsets[prior]=(now-this.playing.began)%src.buffer.duration;
      g.gain.cancelScheduledValues(now);g.gain.setTargetAtTime(.001,now,.24);
      src.stop(now+1.45);this.playing=null;
    }
    if(!next){this.silenceVoice();return;}
    const music=await this.load(next);
    if(this.revision!==id||!music)return;
    const now=this.ctx.currentTime;
    const loop=this.node(music,this.music,0,1,0);
    loop.src.loop=true;
    // Continue the same journey across short rides and visits to camp.
    const offset=this.offsets[next]||0;
    loop.began=now-offset;
    loop.src.start(now,offset);loop.g.gain.linearRampToValueAtTime(1,now+1.25);
    this.playing=loop;
    if(!this.breeze) {
      const wind=await this.load('wind');
      if(!wind||this.breeze)return;
      this.breeze=this.node(wind,this.fx,.19,1,0);
      this.breeze.src.loop=true;this.breeze.src.start();
    }
  }
  steps(p,wet) {
    if(!this.ready||p.speed<32)return;
    const stride=Math.floor(p.player.stride/116*4);
    if(stride!==this.lastStep) {
      this.lastStep=stride;
      const j=stride%4;
      const beat=[.64,.46,.51,.38][j];
      this.cue('hoof'+j,beat*((wet?.43:.64)+.37*p.player.effort),.91+.062*j,(j%2-.5)*.35);
      if(wet)this.cue('wet'+j,.56+.13*p.player.effort,1+.047*j,(j%2-.5)*.5);
      if(stride%11===5)this.cue('buckle',.13,1.16);
    }
  }
  get now(){return this.ctx.currentTime;}
  event(tag,n,pan=0) {
    if(!this.ready)return;
    const t=this.now;
    if (tag===1 && t>this.nextCall) {
      this.cue(['low','chirp','horn','bark'][n],.53,1,pan);
      this.nextCall=t+.7;
    }
    if(tag===2){this.cue('snap',.84);this.cue('spark',.87,1+Math.min(.24,n*.047));}
    if(tag===3)this.cue('chime',.73,.93,pan);
    if(tag===4)this.cue('swish',.42,.7);
    if(tag>=5&&tag<=7 && t-this.lastChime>.28){
      this.cue('chime',.71,1.17,pan);this.cue('gate',.53);this.lastChime=t;
    }
    if(tag===8||tag===17)this.cue('call',tag===8?.55:.29,tag===8?1:1.36,pan);
    if(tag===9)this.cue('hit',.74,1,pan);
    if(tag===10)this.cue('spark',.66,1.16);
    if(tag===11)this.cue('burst',.86,.71+n*.12);
    if(tag===12)this.cue('chime',.78,.81);
    if(tag===13)this.cue('low',.72,.72);
    if(tag===14||tag===15)this.cue('buckle',.29,1.08,pan);
    if(tag===18){this.cue('spark',.81,.76,pan);this.cue('buckle',.62,.91,pan);}
  }
  suspend() {
    if(this.ctx?.state==='running')this.ctx.suspend().catch(()=>{});
  }
}


// The element path shares every game event and all user volume controls.
// It has no spatial panner, so one-shot sounds play in the centre.
class ElementMixer extends Mixer {
  get now(){return performance.now()/1000;}
  unlock(){
    if(!this.ready){
      this.voice=new Segment('voice');
      this.effects=Array.from({length:5},()=>new Segment('foley'));
      this.cursor=0;
      this.ready=true;
    }
    if(this.asleep){
      this.asleep=false;
      this.scene(this.zone);
      this.weather(this.raining);
    }
  }
  amount(bus){
    return this.prefs.mute?0:this.prefs.volume*this.prefs[bus]/10000;
  }
  apply(){
    if(!this.ready)return;
    const fx=this.amount('effects');
    for(const [id,el] of Object.entries(this.loaded)){
      const gain=id==='wind'?.19*fx:id==='sprinkle'?.47*fx:(this.talking?.27:.61)*this.amount('music');
      level(el,gain);
    }
    level(this.voice.el,this.amount('speech')*.96);
    for(const cue of this.effects)level(cue.el,(cue.gain||0)*fx);
  }
  cue(name,gain=.72,rate=1){
    if(!this.ready||this.asleep||this.prefs.mute||!sounds[name])return;
    const [,offset,length]=sounds[name];
    const cue=this.effects[this.cursor++%this.effects.length];
    cue.gain=gain;
    cue.start(offset,length,gain*this.amount('effects'),rate);
    return cue;
  }
  silenceVoice(){
    this.voice?.stop();
    this.talking=false;
    this.apply();
  }
  speak(key,skip=0){
    this.silenceVoice();
    if(!this.ready||this.asleep||this.prefs.mute||!sounds[key])return;
    const [,offset,length]=sounds[key];
    this.talking=true;
    this.apply();
    this.voice.start(offset+skip,length-skip,.96*this.amount('speech'),1,()=>{
      this.talking=false;this.apply();
    });
  }
  loop(id,on){
    if(!on||this.asleep){this.loaded[id]?.pause();return;}
    const tape=this.loaded[id]??=new Audio(path(id));
    tape.loop=true;
    this.apply();
    if(tape.paused)tape.play().catch(()=>{});
  }
  weather(wet){
    this.raining=wet;
    if(this.ready)this.loop('sprinkle',wet);
  }
  scene(next){
    if(!this.ready)return;
    if(this.zone&&this.zone!==next)this.loop(this.zone,false);
    this.zone=next;
    if(next)this.loop(next,true);
    this.loop('wind',Boolean(next));
  }
  suspend(){
    if(!this.ready)return;
    this.asleep=true;
    this.silenceVoice();
    this.effects.forEach(clip=>clip.stop());
    Object.values(this.loaded).forEach(el=>el.pause());
  }
}

export function makeMixer(prefs){
  return window.AudioContext||window.webkitAudioContext?new Mixer(prefs):new ElementMixer(prefs);
}
