import test from 'node:test';
import assert from 'node:assert/strict';
import { focusOffset, smoothGesture } from '../src/scroll.ts';

test('keyboard focus stays between the pinned About header and the viewport edge', () => {
  assert.equal(focusOffset({ top: 30, bottom: 74 }, 58, 568), -40);
  assert.equal(focusOffset({ top: 80, bottom: 124 }, 58, 568), 0);
  assert.equal(focusOffset({ top: 540, bottom: 584 }, 58, 568), 28);
  assert.equal(focusOffset({ top: 70, bottom: 556 }, 58, 568), 0);
});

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
