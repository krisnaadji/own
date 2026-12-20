import test from 'node:test';
import assert from 'node:assert/strict';
import { pose } from '../src/pose.ts';

test('the gripper stays level and both articulated links move during a pickup', () => {
  const home = pose(0, 0);
  const pickup = pose(0, 1);
  assert.notEqual(home.shoulder, pickup.shoulder);
  assert.notEqual(home.elbow, pickup.elbow);
  for (const time of [0, 1, 2, 5]) {
    for (const cycle of [0, 0.5, 1]) {
      const { shoulder, elbow, wrist } = pose(time, cycle);
      assert.ok(Math.abs(shoulder + elbow + wrist) < 1e-8);
    }
  }
});
