import test from 'node:test';
import assert from 'node:assert/strict';
import { AssemblyPlayer } from '../site/js/AssemblyPlayer.js';

function harness() {
  let id=0;const frames=new Map(),values=[],finished=[];
  const player=new AssemblyPlayer({onUpdate:v=>values.push(v),onFinish:v=>finished.push(v),
    now:()=>0, request:fn=>{frames.set(++id,fn);return id;},cancel:key=>frames.delete(key)});
  return {player,frames,values,finished,tick(time){const callbacks=[...frames.values()];frames.clear();callbacks.forEach(fn=>fn(time));}};
}
test('Play moves to fully assembled state and completes once',()=>{
  const h=harness();h.player.play({duration:100});h.tick(50);
  assert.equal(h.values.at(-1),.5);h.tick(100);
  assert.equal(h.values.at(-1),0);assert.deepEqual(h.finished,[0]);assert.equal(h.frames.size,0);
});
test('restarting and stopping cancel outstanding animation frames',()=>{
  const h=harness();h.player.play();h.player.play();assert.equal(h.frames.size,1);
  h.player.stop();h.tick(5000);assert.deepEqual(h.finished,[]);
});
test('reduced-motion playback completes immediately',()=>{
  const h=harness();h.player.play({duration:0});h.tick(0);
  assert.equal(h.values.at(-1),0);assert.deepEqual(h.finished,[0]);
});
