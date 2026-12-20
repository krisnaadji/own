import test from 'node:test';
import assert from 'node:assert/strict';
import { createProjectDialogHistory } from '../src/projectDialogHistory.ts';

test('opening keeps the current URL and adds an entry; Back and Forward sync selection',()=>{
  const state = { other: 'preserved' };
  let selected: string | null = null;
  const history = {
    state,
    pushState(next: typeof state, _title: string, url?: string | URL | null) {
      assert.equal(url, undefined);
      assert.equal(next.other, 'preserved');
      this.state = next;
    },
    back() { assert.fail('popstate should not navigate again'); },
  };
  const dialog = createProjectDialogHistory(history, id=>{ selected=id; });
  dialog.open('loop');
  assert.equal(selected, 'loop');
  const dialogEntry = history.state;
  history.state = state;
  dialog.sync();
  assert.equal(selected, null);
  history.state = dialogEntry;
  dialog.sync();
  assert.equal(selected, 'loop');
});

test('explicit close navigates back at most once and only from a dialog entry',()=>{
  let backs = 0;
  let selected: string | null = null;
  const history = {
    state: {},
    pushState(next: object) { this.state=next; },
    back() { backs++; },
  };
  const dialog = createProjectDialogHistory(history, id=>{ selected=id; });
  dialog.open('loop');
  dialog.close();
  dialog.close();
  assert.equal(backs, 1);
  history.state = {};
  dialog.sync();
  assert.equal(selected, null);
  dialog.open('loop');
  history.state = {};
  dialog.close();
  assert.equal(backs, 1);
  assert.equal(selected, null);
});
