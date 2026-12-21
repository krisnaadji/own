import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldDismissBackdrop } from '../src/dialogDismissal.ts';

test('a second click during a double-click cannot dismiss the newly opened project index', () => {
  assert.equal(shouldDismissBackdrop(true, 0, 1), false);
  assert.equal(shouldDismissBackdrop(true, 299, 1), false);
  assert.equal(shouldDismissBackdrop(true, 300, 1), true);
  assert.equal(shouldDismissBackdrop(false, 1000, 1), false);
  assert.equal(shouldDismissBackdrop(true, 360, 2), false);
  assert.equal(shouldDismissBackdrop(true, 360, 3), false);
  assert.equal(shouldDismissBackdrop(true, 360, 1), true);
});
