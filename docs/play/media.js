// Some embedded browsers can play the MP3 files but expose no AudioContext.
// A small pool of seekable elements uses the very same cue sheet in that case.
export const soundFile = id => new URL('../media/audio/'+id+'.mp3',import.meta.url);
export function level(el,amount){
  el.muted=amount<=0;
  el.volume=Math.min(1,Math.max(0,amount));
}

export class Segment {
  constructor(bank){
    this.el=new Audio(soundFile(bank));
    this.el.preload='auto';
    this.serial=0;
  }
  stop(){
    this.serial++;
    clearTimeout(this.timer);
    this.el.pause();
    this.el.onloadedmetadata=null;
    this.el.onended=this.el.onerror=null;
  }
  start(offset,length,gain,rate=1,done=()=>{}){
    this.stop();
    const id=this.serial;
    const el=this.el;
    const end=offset+length;
    const finish=()=>{
      if(this.serial!==id)return;
      this.stop();done();
    };
    const check=()=>{
      if(this.serial!==id)return;
      const left=(end-el.currentTime)/rate;
      if(left<=.01){finish();return;}
      this.timer=setTimeout(check,Math.max(12,Math.min(130,left*990)));
    };
    const seek=()=>{
      if(this.serial!==id)return;
      el.currentTime=offset;
      el.playbackRate=rate;
      level(el,gain);
      el.play().then(check,finish);
    };
    el.onended=el.onerror=finish;
    if(el.readyState>=1)seek();
    else {el.onloadedmetadata=seek;el.load();}
  }
}
