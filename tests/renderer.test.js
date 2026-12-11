import test from 'node:test';
import assert from 'node:assert/strict';
import { CanvasRenderer } from '../site/js/CanvasRenderer.js';

test('depth buffer preserves near screen pixels regardless of face order', () => {
  const renderer = Object.create(CanvasRenderer.prototype);
  const pixels = new Uint8ClampedArray(4*4*4);
  const depth = new Float32Array(16).fill(-Infinity);
  const triangle = z => [[0,0,z],[4,0,z],[0,4,z]];
  renderer.triangle(triangle(2), [0,255,255], pixels, depth, 4, 4);
  renderer.triangle(triangle(1), [0,0,0], pixels, depth, 4, 4);
  assert.deepEqual([...pixels.slice(0,4)], [0,255,255,255]);
  renderer.triangle(triangle(3), [255,0,0], pixels, depth, 4, 4);
  assert.deepEqual([...pixels.slice(0,4)], [255,0,0,255]);
});
