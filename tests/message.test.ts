import assert from 'node:assert/strict';
import test from 'node:test';
import { draftLink, email } from '../src/mailto.ts';

test('a draft only addresses Krisna, even with reserved characters and newlines', () => {
  const url = new URL(draftLink('Q&A #1?\nBcc: example', 'Hi Krisna,\nA+B &cc=someone\nTerima kasih!'));
  assert.equal(url.protocol, 'mailto:');
  assert.equal(url.pathname, email);
  assert.deepEqual([...url.searchParams], [
    ['subject', 'Q&A #1? Bcc: example'],
    ['body', 'Hi Krisna,\r\nA+B &cc=someone\r\nTerima kasih!'],
  ]);
});

test('empty messages do not launch email, and a subject is optional', () => {
  assert.equal(draftLink('Hi', ' \n\t'), '');
  assert.equal(new URL(draftLink('', 'Hello!')).searchParams.get('subject'), 'Hello from the Workbench');
});
