import test from 'node:test';
import assert from 'node:assert/strict';
import { Raycaster, Vector3 } from 'three';
import { buildRover } from '../src/rover.ts';
import { projects } from '../src/projects.ts';

test('four wheels roll with the chassis as the rover advances and returns', () => {
  const rover = buildRover();
  const wheels = rover.root.children.filter((child) => child.name === 'wheel');
  assert.equal(wheels.length, 4);
  for (const change of [0, 0.5, 1, 0]) {
    rover.update(0, change);
    assert.equal(rover.root.position.z > 0, change > 0);
    for (const wheel of wheels) {
      assert.ok(Math.abs(wheel.rotation.x * wheel.position.y - rover.root.position.z) < 1e-6);
    }
  }
});

test('the display advances from 01 through all project numbers and the body is pickable', () => {
  const rover = buildRover();
  const digits = rover.root.children.filter((child) => child.name === 'digit');
  const segments = [6, 2, 5, 5, 4, 5, 6, 3, 7, 6];
  projects.forEach((_, i) => {
    rover.setProject(i);
    const number = String(i + 1).padStart(2, '0');
    assert.deepEqual(
      digits.map((d) => d.children.filter((bar) => bar.visible).length),
      [...number].map((n) => segments[Number(n)]),
    );
  });
  rover.root.updateMatrixWorld();
  const ray = new Raycaster(new Vector3(0, 3.4, 10), new Vector3(0, 0, -1));
  assert.ok(ray.intersectObject(rover.root).length);
  ray.ray.origin.x = 4;
  assert.equal(ray.intersectObject(rover.root).length, 0);
});
