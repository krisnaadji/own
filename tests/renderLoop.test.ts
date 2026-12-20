import test from 'node:test';
import assert from 'node:assert/strict';
import { createRenderLoop } from '../src/renderLoop.ts';

test('renders only while unsettled, coalesces input, and wakes on demand',()=>{
  const pending=new Map<number,FrameRequestCallback>();
  let next=0, frames=0;
  const loop=createRenderLoop(()=>++frames<3,callback=>{pending.set(++next,callback);return next;},id=>{pending.delete(id);});
  const tick=()=>{const [id,callback]=pending.entries().next().value!;pending.delete(id);callback(id*16);};
  loop.invalidate();loop.invalidate();
  assert.equal(pending.size,1);
  tick();tick();tick();
  assert.equal(frames,3);
  assert.equal(pending.size,0,'Pause must leave no queued animation callbacks');
  loop.invalidate();tick();
  assert.equal(frames,4,'zoom, orbit, resize or resume can wake a settled scene');
  assert.equal(pending.size,0);
  loop.invalidate();loop.stop();
  assert.equal(pending.size,0);
  loop.invalidate();loop.dispose();loop.invalidate();
  assert.equal(pending.size,0,'a disposed or lost context must never resume');
});
