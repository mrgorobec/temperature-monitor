/** Loads the project's ASCII OpenSCAD STL exports; rejects malformed geometry. */
export class StlLoader {
  static parse(text, color, transform = point => point) {
    const vertices = [...text.matchAll(/vertex\s+([-\d.e+]+)\s+([-\d.e+]+)\s+([-\d.e+]+)/gi)]
      .map(match => match.slice(1).map(Number));
    if (!vertices.length || vertices.length % 3 || vertices.some(p => p.some(v => !Number.isFinite(v)))) {
      throw new Error('Invalid ASCII STL');
    }
    const faces=[];
    for (let i=0; i<vertices.length; i+=3) faces.push({p:vertices.slice(i,i+3).map(transform), color});
    return faces;
  }
  async load(url, color, transform) {
    const response=await fetch(url);
    if (!response.ok) throw new Error(`STL request failed: ${response.status}`);
    return StlLoader.parse(await response.text(), color, transform);
  }
}
