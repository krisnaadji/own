import test from 'node:test';
import assert from 'node:assert/strict';
import { smoothGesture } from '../src/scroll.ts';

test('only vertical, unconsumed gestures get page inertia', () => {
  const event = { defaultPrevented: false, shiftKey: false, ctrlKey: false };
  assert.equal(smoothGesture(event, 3, 80), true);
  assert.equal(smoothGesture({ ...event, touches: { length: 1 } }, 3, 80), true);
  assert.equal(smoothGesture({ ...event, touches: { length: 0 } }, 0, 30), true);
  assert.equal(smoothGesture(event, 80, 3), false);
  assert.equal(smoothGesture({ ...event, shiftKey: true }, 0, 80), false);
  assert.equal(smoothGesture({ ...event, ctrlKey: true }, 0, 80), false);
  assert.equal(smoothGesture({ ...event, touches: { length: 2 } }, 0, 80), false);
  assert.equal(smoothGesture({ ...event, defaultPrevented: true }, 0, 80), false);
});
