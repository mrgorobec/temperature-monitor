import { DeviceModel, PART_NAMES, ENCLOSURE_COLORS } from './DeviceModel.js';
import { CanvasRenderer } from './CanvasRenderer.js';
import { AssemblyPlayer } from './AssemblyPlayer.js';

/** Connects accessible UI controls to the model, renderer and animation. */
export class ViewerController {
  constructor(root) {
    this.root=root;this.canvas=root.querySelector('canvas');
    this.status=root.querySelector('#model-status');this.slider=root.querySelector('#explode');
    this.playButton=root.querySelector('#play');this.mode='assembly';this.amount=.65;this.powered=false;
    this.palette=root.parentElement.querySelector('.model-palette');
    this.model=new DeviceModel();this.renderer=new CanvasRenderer(this.canvas);
    this.player=new AssemblyPlayer({onUpdate:value=>{this.amount=value;this.draw();},onFinish:value=>{
      this.powered=value===0;this.playButton.textContent='▶ Play';this.draw();
    }});
    this.events=new AbortController();
  }
  listen(target,event,handler) { target.addEventListener(event,handler,{signal:this.events.signal}); }
  async start() {
    try { await this.model.load();this.bind();this.draw(); }
    catch(error) { this.status.textContent='Не вдалося завантажити модель. Оновіть сторінку.'; console.error(error); }
  }
  stop() {this.player.stop();this.playButton.textContent='▶ Play';}
  select(mode) {this.stop();this.mode=mode;this.powered=false;this.draw();}
  draw() {
    this.renderer.draw(this.model.faces(this.mode,this.amount,this.powered),this.mode==='assembly');
    this.slider.value=Math.round(this.amount*100);
    this.palette.querySelectorAll('[data-color]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.color === this.model.enclosureColor));
    });
    this.palette.querySelector('[data-color-name]').textContent = ENCLOSURE_COLORS[this.model.enclosureColor].label;
    this.root.querySelectorAll('[data-part]').forEach(button=>{
      const selected=button.dataset.part===this.mode;
      button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));
    });
    this.root.querySelector('.explode-controls').hidden=this.mode!=='assembly';
    const label=this.mode==='assembly'?`Збірка · ${Math.round(this.amount*100)}% рознесення`:PART_NAMES[this.mode];
    this.status.textContent=label+(this.powered?' · OLED: 23.5 °C (демо)':'');
    this.canvas.setAttribute('aria-label',this.powered?'Зібраний пристрій, демонстраційна температура 23,5 градуса':'Інтерактивна модель Temperature Monitor');
  }
  animate(from,to,play=false) {
    this.stop();this.mode='assembly';this.powered=false;
    if(play) {this.renderer.reset();this.playButton.textContent='▶ Відтворення…';}
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.player.play({from,to,duration:reduced?0:play?2800:700});
  }
  bind() {
    this.palette.querySelectorAll('[data-color]').forEach(button => {
      this.listen(button, 'click', () => {
        this.model.setEnclosureColor(button.dataset.color);
        this.draw();
      });
    });
    this.root.querySelectorAll('[data-part]').forEach(b=>this.listen(b,'click',()=>this.select(b.dataset.part)));
    this.listen(this.playButton,'click',()=>this.animate(1,0,true));
    this.listen(this.slider,'input',()=>{this.stop();this.amount=+this.slider.value/100;this.powered=false;this.draw();});
    this.listen(this.root.querySelector('#assemble'),'click',()=>this.animate(this.amount,this.amount>.01?0:1));
    this.listen(this.root.querySelector('#reset'),'click',()=>{this.stop();this.renderer.reset();this.draw();});
    let drag=null;
    this.listen(this.canvas,'pointerdown',event=>{drag=[event.clientX,event.clientY];this.canvas.setPointerCapture(event.pointerId);});
    this.listen(this.canvas,'pointermove',event=>{
      if(!drag)return;
      this.renderer.ry+=(event.clientX-drag[0])*.01;this.renderer.rx+=(event.clientY-drag[1])*.01;
      drag=[event.clientX,event.clientY];this.draw();
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture']) this.listen(this.canvas,event,()=>drag=null);
    this.listen(this.canvas,'keydown',event=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
      event.preventDefault();
      this.renderer.ry+=event.key==='ArrowLeft'?-.12:event.key==='ArrowRight'?.12:0;
      this.renderer.rx+=event.key==='ArrowUp'?-.12:event.key==='ArrowDown'?.12:0;this.draw();
    });
    this.resize=new ResizeObserver(()=>this.draw());this.resize.observe(this.canvas);
  }
  destroy() {this.stop();this.events.abort();this.resize?.disconnect();}
}
