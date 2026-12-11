/** One cancellable animation timeline, independent of DOM and geometry. */
export class AssemblyPlayer {
  constructor({onUpdate,onFinish,request=callback=>requestAnimationFrame(callback),cancel=id=>cancelAnimationFrame(id),now=()=>performance.now()}) {
    Object.assign(this,{onUpdate,onFinish,request,cancel,now});this.frame=null;
  }
  stop() { if(this.frame!==null) this.cancel(this.frame); this.frame=null; }
  play({from=1,to=0,duration=2400}={}) {
    this.stop();const started=this.now();
    const tick=time=>{
      const progress=duration?Math.min(Math.max((time-started)/duration,0),1):1;
      const eased=progress*progress*(3-2*progress);
      this.onUpdate(from+(to-from)*eased);
      if(progress<1) this.frame=this.request(tick);
      else {this.frame=null;this.onFinish(to);}
    };
    this.onUpdate(from);this.frame=this.request(tick);
  }
}
