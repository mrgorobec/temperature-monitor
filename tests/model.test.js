import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { StlLoader } from '../site/js/StlLoader.js';
import { Geometry } from '../site/js/Geometry.js';
import { DeviceModel } from '../site/js/DeviceModel.js';

const loader = { async load(url, color, transform) {
  return StlLoader.parse(await readFile(new URL('../site/'+url,import.meta.url),'utf8'),color,transform);
}};

test('rejects malformed and nonfinite ASCII STL coordinates',()=>{
  for(const text of ['', 'vertex 1 2 3','vertex 1e999 2 3\nvertex 0 1 2\nvertex 3 4 5']) {
    assert.throws(()=>StlLoader.parse(text,[1,2,3]));
  }
});
test('original enclosure and flipped lid close at 50 mm',async()=>{
  const model=new DeviceModel(loader);await model.load();
  const body=Geometry.bounds(model.parts.body),lid=Geometry.bounds(model.parts.lid);
  assert.equal(body.min[2],0);assert.equal(body.max[2],45);
  assert.equal(lid.max[2],50);assert.ok(lid.min[2]<45);
  assert.deepEqual(body.max.slice(0,2),[100,60]);
});
test('assembly includes a probe, separates without changing source and lights OLED',async()=>{
  const model=new DeviceModel(loader);await model.load();
  const original=JSON.stringify(model.parts);
  const joined=model.faces('assembly',0,false),spread=model.faces('assembly',1,false);
  assert.ok(Geometry.bounds(spread).max[2]>Geometry.bounds(joined).max[2]);
  assert.ok(Geometry.bounds(model.faces('sensor',0,false)).max[0]>=150);
  assert.ok(model.faces('oled',0,true).length>model.faces('oled',0,false).length);
  assert.deepEqual(model.faces('assembly',-1,false),joined);
  assert.equal(JSON.stringify(model.parts),original);
  assert.throws(()=>model.faces('missing',0,false));
});
