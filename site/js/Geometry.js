/** Geometry primitives use millimetres in the enclosure coordinate system. */
export class Geometry {
  static box(x, y, z, width, height, depth, color) {
    const points = [
      [x, y, z], [x + width, y, z],
      [x + width, y + height, z], [x, y + height, z],
      [x, y, z + depth], [x + width, y, z + depth],
      [x + width, y + height, z + depth], [x, y + height, z + depth],
    ];
    const triangles = [
      [0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7],
      [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5],
      [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7],
    ];
    return triangles.map(indices => ({ p: indices.map(index => points[index]), color }));
  }

  static cylinder(start, end, radius, color, segments = 12) {
    const direction = end.map((v, i) => v - start[i]);
    const length = Math.hypot(...direction);
    if (!length || radius <= 0) throw new Error('Cylinder dimensions must be positive');
    const axis = direction.map(v => v / length);
    const reference = Math.abs(axis[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0];
    const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
    const raw = cross(axis, reference);
    const u = raw.map(v => v / Math.hypot(...raw));
    const v = cross(axis, u);
    const ring = center => Array.from({length: segments}, (_, i) => center.map((c, j) => c + radius * (u[j]*Math.cos(i*2*Math.PI/segments) + v[j]*Math.sin(i*2*Math.PI/segments))));
    const a = ring(start), b = ring(end), faces = [];
    for (let i=0; i<segments; i++) {
      const next=(i+1)%segments;
      for (const p of [[a[i], a[next], b[next]], [a[i], b[next], b[i]], [start, a[next], a[i]], [end, b[i], b[next]]]) faces.push({p, color});
    }
    return faces;
  }

  static bounds(faces) {
    const min=[Infinity, Infinity, Infinity], max=[-Infinity, -Infinity, -Infinity];
    for (const face of faces) for (const p of face.p) p.forEach((value, i) => {
      min[i]=Math.min(min[i], value); max[i]=Math.max(max[i], value);
    });
    return {min, max, center:min.map((v,i)=>(v+max[i])/2)};
  }
}
