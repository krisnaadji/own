import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { projects } from '../src/projects.ts';
import { takes, nextTake, framePaths, swipeDirection, diskStyle, projectIndex, diskGesture, overDrive } from '../src/workbench.ts';
import { curtainPosition } from '../src/scroll.ts';

test('before a hold, touch movement scrolls the shelf or the page', () => {
  assert.equal(diskGesture(3, -3, 'mouse'), 'pending');
  assert.equal(diskGesture(-32, 1, 'mouse'), 'drag');
  assert.equal(diskGesture(30, -5, 'touch'), 'scroll');
  assert.equal(diskGesture(-5, -20, 'touch'), 'scroll');
});

test('the drive accepts drops near the slit but not on the monitor or shelf', () => {
  for (const width of [32, 120, 220]) {
    const slot = { left: 100, top: 200, width, height: width / 5 };
    assert.ok(overDrive(slot, 100 + width, 200));
    assert.ok(overDrive(slot, 100 + width / 2, 195));
    assert.ok(!overDrive(slot, 100 + width / 2, 200 - width * 0.35));
    assert.ok(!overDrive(slot, 40, 200));
    assert.ok(!overDrive(slot, 100 + width / 2, 80));
    assert.ok(!overDrive(slot, 100 + width / 2, 400));
  }
});

test('arrow navigation wraps the shelf and galleries in both directions', () => {
  for (const count of [projects.length, 2, 3]) {
    assert.equal(projectIndex(0, -1, count), count - 1);
    assert.equal(projectIndex(count - 1, 1, count), 0);
    assert.equal(projectIndex(0, 1, count), 1);
  }
});

test('each replay advances through all three long intros and wraps', () => {
  assert.deepEqual(
    takes.map((t) => t.title),
    ['Cold boot', 'Rover run', 'Disk drive'],
  );
  assert.deepEqual(
    takes.map((t) => t.duration),
    [4500, 4250, 4750],
  );
  assert.equal(nextTake(0), 1);
  assert.equal(nextTake(1), 2);
  assert.equal(nextTake(2), 0);
});

test('the full camera orbit and final desk are bundled locally', () => {
  assert.equal(new Set(framePaths).size, 32);
  for (const path of [...framePaths, '/machine.webp', '/rover.webp']) {
    assert.ok(existsSync(new URL('../public' + path, import.meta.url)), path);
  }
});

test('all disk labels have a color and title scale', () => {
  for (const project of projects) {
    const style = diskStyle(project);
    assert.match(style['--disk'], /^#[a-f0-9]{6}$/);
    assert.match(style['--s'], /^[\d.]+cqw$/);
  }
});

test('short drags and vertical swipes do not advance a project or screenshot', () => {
  assert.equal(swipeDirection(-100, 12), 1);
  assert.equal(swipeDirection(68, 1), -1);
  assert.equal(swipeDirection(-40, 0), 0);
  assert.equal(swipeDirection(-65, 55), 0);
});

test('About waits for a tall shelf, covers it, then scrolls extra content; fully reversible', () => {
  const at = (y: number) => curtainPosition(y, 1000, 800);
  assert.deepEqual(at(120), { progress: 0, offset: 0 });
  assert.deepEqual(at(600), { progress: 0.5, offset: 0 });
  assert.deepEqual(at(1000), { progress: 1, offset: 0 });
  assert.deepEqual(at(1200), { progress: 1, offset: -200 });
  assert.deepEqual(at(600), { progress: 0.5, offset: 0 });
  assert.deepEqual(at(-10), { progress: 0, offset: 0 });
  assert.equal(curtainPosition(400, 800, 800).progress, 0.5);
});
