import { Geometry } from './Geometry.js';

/** Orthographic Canvas renderer with a per-pixel depth buffer. */
export class CanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.reset();
  }

  reset() { this.rx = -0.45; this.ry = 0.3; }

  rotate([x, y, z]) {
    const a = x * Math.cos(this.ry) + z * Math.sin(this.ry);
    const b = -x * Math.sin(this.ry) + z * Math.cos(this.ry);
    return [a, y * Math.cos(this.rx) - b * Math.sin(this.rx),
      y * Math.sin(this.rx) + b * Math.cos(this.rx)];
  }

  draw(faces, assembly) {
    const { canvas, ctx } = this;
    const width = Math.round(canvas.clientWidth);
    const height = Math.round(canvas.clientHeight);
    if (!width || !height || !faces.length) return;
    canvas.width = width;
    canvas.height = height;
    const { center } = Geometry.bounds(faces);
    const scale = Math.min(width / (assembly ? 205 : 145), (height - 180) / (assembly ? 175 : 115));
    const image = ctx.createImageData(width, height);
    const depth = new Float32Array(width * height).fill(-Infinity);
    for (const face of faces) {
      const vertices = face.p.map(point => this.rotate(point.map((v, i) => v - center[i])));
      const [a, b, c] = vertices;
      const u = b.map((v, i) => v - a[i]);
      const v = c.map((v, i) => v - a[i]);
      const normal = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
      const light = .58 + .42 * Math.abs((normal[0]*.3-normal[1]*.6+normal[2]*.74)/(Math.hypot(...normal)||1));
      const color = face.color.map(channel => Math.round(channel * light));
      const screen = vertices.map(([x,y,z]) => [width/2+x*scale, (height-160)/2+35-y*scale, z]);
      this.triangle(screen, color, image.data, depth, width, height);
    }
    ctx.putImageData(image, 0, 0);
  }

  triangle([a,b,c], color, pixels, depth, width, height) {
    const denominator = (b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
    if (Math.abs(denominator) < 1e-8) return;
    const minX = Math.max(0, Math.floor(Math.min(a[0],b[0],c[0])));
    const maxX = Math.min(width-1, Math.ceil(Math.max(a[0],b[0],c[0])));
    const minY = Math.max(0, Math.floor(Math.min(a[1],b[1],c[1])));
    const maxY = Math.min(height-1, Math.ceil(Math.max(a[1],b[1],c[1])));
    for (let y=minY; y<=maxY; y++) {
      for (let x=minX; x<=maxX; x++) {
        const first = ((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/denominator;
        const second = ((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/denominator;
        const third = 1-first-second;
        if (first < -1e-8 || second < -1e-8 || third < -1e-8) continue;
        const z = first*a[2]+second*b[2]+third*c[2];
        const index = y*width+x;
        if (z <= depth[index]) continue;
        depth[index] = z;
        const offset = index*4;
        pixels[offset] = color[0]; pixels[offset+1] = color[1];
        pixels[offset+2] = color[2]; pixels[offset+3] = 255;
      }
    }
  }
}
