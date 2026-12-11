import { Geometry } from './Geometry.js';
import { StlLoader } from './StlLoader.js';

export const COLORS = {body:[215,217,221],lid:[225,227,231],esp:[31,102,80],oled:[29,66,103],metal:[173,184,192],black:[23,31,37],gold:[196,160,82],screen:[92,230,247]};
export const ENCLOSURE_COLORS = {
  white: {label:'Білий', rgb:[235,237,240]},
  black: {label:'Чорний', rgb:[48,51,57]},
  green: {label:'Зелений', rgb:[61,130,94]},
  red: {label:'Червоний', rgb:[190,62,67]},
  gray: {label:'Сірий', rgb:[137,144,154]},
};

export const PART_NAMES = {assembly:'Збірка', body:'Корпус', lid:'Кришка', esp:'ESP32', oled:'OLED', sensor:'DS18B20'};

/** Approximate electronics are positioned using the original v4 SCAD dimensions. */
export class DeviceModel {
  constructor(loader = new StlLoader()) { this.loader=loader; this.parts={}; this.enclosureColor='white'; }
  setEnclosureColor(name) {
    if (!Object.hasOwn(ENCLOSURE_COLORS, name)) throw new Error('Unknown enclosure color');
    this.enclosureColor = name;
  }

  async load() {
    const [body,lid]=await Promise.all([
      this.loader.load('assets/body.stl',COLORS.body),
      this.loader.load('assets/lid.stl',COLORS.lid,p=>[p[0],p[1],50-p[2]])
    ]);
    this.parts.body=body; this.parts.lid=lid;
    this.createElectronics();
    this.parts.sensor=[
      ...Geometry.cylinder([83,30,3],[83,30,-12],1.2,COLORS.black),
      ...Geometry.cylinder([83,30,-12],[120,30,-12],1.2,COLORS.black),
      ...Geometry.cylinder([120,30,-12],[125,30,-12],2.6,COLORS.black),
      ...Geometry.cylinder([125,30,-12],[150,30,-12],3,COLORS.metal)
    ];
    this.display=this.createDisplay();
  }
  createElectronics() {
    const box = Geometry.box;
    this.parts.esp = [
      ...box(8, 15.85, 24, 53, 28.3, 1.6, COLORS.esp),
      ...box(32, 20, 25.6, 22, 20, 3, COLORS.metal),
      ...box(5, 25.5, 25.6, 9, 9, 3, COLORS.metal),
      ...box(17, 25, 25.6, 8, 9, 1.5, COLORS.black),
    ];
    for (let index = 0; index < 15; index++) {
      for (const y of [17, 42]) {
        this.parts.esp.push(...box(13 + index * 3, y, 17, 1, 1, 7, COLORS.gold));
      }
    }
    this.parts.oled = [
      ...box(57.25, 16.25, 38.2, 27.5, 27.5, 1.6, COLORS.oled),
      ...box(58, 22.25, 39.8, 26, 15.5, 3.6, COLORS.black),
      ...box(59, 23.25, 49.5, 24, 13.5, .15, COLORS.black),
    ];
    for (let index = 0; index < 4; index++) {
      this.parts.oled.push(...box(65 + index * 3, 43, 35, 1, 1, 5, COLORS.gold));
    }
  }

  createDisplay() {
    // Pixels are geometry on the OLED plane, so they rotate and occlude with it.
    const glyphs={
      '2':['111','001','111','100','111'],
      '3':['111','001','111','001','111'],
      '5':['111','100','111','001','111'],
      '.':['000','000','000','000','010'],
      'C':['111','100','100','100','111'],
      ' ':['000','000','000','000','000']
    };
    const faces=[];
    [...'23.5 C'].forEach((char,index)=>glyphs[char].forEach((row,y)=>[...row].forEach((pixel,x)=>{
      if(pixel==='1') faces.push(...Geometry.box(60+index*3.6+x*.8,33-y*.9,49.7,.65,.7,.04,COLORS.screen));
    })));
    return faces;
  }
  faces(mode, separation, powered) {
    if (!(mode in PART_NAMES)) throw new Error('Unknown model part');
    const amount=Math.max(0,Math.min(1,separation));
    const offsets={body:[0,0,0],esp:[0,0,30*amount],oled:[0,0,65*amount],lid:[0,0,100*amount],sensor:[35*amount,0,-15*amount]};
    const parts=mode==='assembly'?Object.keys(this.parts):[mode];
    return parts.flatMap(part=>{
      const source=part==='oled' && powered?[...this.parts[part],...this.display]:this.parts[part];
      return source.map(face=>({color:part==='body'||part==='lid'?ENCLOSURE_COLORS[this.enclosureColor].rgb:face.color,p:face.p.map(point=>point.map((v,i)=>v+(mode==='assembly'?offsets[part][i]:0)))}));
    });
  }
}
