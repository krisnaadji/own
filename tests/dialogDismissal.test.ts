import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldDismissBackdrop } from '../src/dialogDismissal.ts';

test('a second click during a cube double-click cannot dismiss the newly opened dialog',()=>{
  assert.equal(shouldDismissBackdrop(true,0),false);
  assert.equal(shouldDismissBackdrop(true,299),false);
  assert.equal(shouldDismissBackdrop(true,300),true);
  assert.equal(shouldDismissBackdrop(false,1000),false);
});
