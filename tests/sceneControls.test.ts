import test from 'node:test';
import assert from 'node:assert/strict';
import { projects } from '../src/projects.ts';
import { adjustZoom, cancelsSelection, projectIndex, dampingFactor, MAX_ZOOM, MIN_ZOOM, nearestYaw, orbitDelta, traversalStep } from '../src/sceneControls.ts';

test('orbit and zoom damping settle equally over the same elapsed time',()=>{
  const remaining=(hz:number)=>Array.from({length:hz},()=>1-dampingFactor(1/hz)).reduce((value,factor)=>value*factor,1);
  assert.ok(Math.abs(remaining(30)-remaining(60))<1e-12);
  assert.ok(Math.abs(remaining(120)-remaining(60))<1e-12);
  assert.ok(Math.abs(dampingFactor(1/60)-.08)<1e-12);
  assert.equal(dampingFactor(0),0);
});

test('reset uses the nearest yaw equivalent in both directions',()=>{
  const home=-.3, turn=2*Math.PI;
  for(const turns of [-5,-1,0,1,5]){
    const equivalent=home+turns*turn;
    for(const offset of [-.4,.4]){
      assert.ok(Math.abs(nearestYaw(equivalent+offset,home)-equivalent)<1e-12);
    }
  }
  assert.ok(nearestYaw(Math.PI,home)>Math.PI,'cross the wrap if it is shorter');
});

test('the rover wraps around the complete catalog in both directions', () => {
  const count = projects.length;
  assert.equal(projectIndex(0, -1, count), count - 1);
  assert.equal(projectIndex(count - 1, 1, count), 0);
  assert.equal(projectIndex(3, 1, count), 4);
});

test('wheel increments and button steps share exact zoom limits',()=>{
  assert.equal(adjustZoom(1,.035),1.035);
  assert.equal(adjustZoom(1,2),MAX_ZOOM);
  assert.equal(adjustZoom(1,-2),MIN_ZOOM);
  const zoomOut=[.1,.1,.1,.1].reduce((zoom,step)=>adjustZoom(zoom,-step),MAX_ZOOM);
  assert.equal(zoomOut,MIN_ZOOM);
});

test('orbit starts beyond the drag threshold and keeps tracking small deltas once started',()=>{
  assert.equal(orbitDelta(3,4,false),undefined);
  assert.deepEqual(orbitDelta(6,0,false),{pitch:0,yaw:.048});
  assert.deepEqual(orbitDelta(1,1,true),{pitch:.004,yaw:.008});
});

test('vertical touch pans do not start an orbit before the browser takes over', () => {
  assert.equal(orbitDelta(1, 14, false, 'touch'), undefined);
  assert.equal(orbitDelta(0, -12, false, 'touch'), undefined);
  assert.deepEqual(orbitDelta(10, 1, false, 'touch'), { pitch: .004, yaw: .08 });
  assert.deepEqual(orbitDelta(0, 10, true, 'touch'), { pitch: .04, yaw: 0 });
  assert.deepEqual(orbitDelta(0, 10, false, 'mouse'), { pitch: .04, yaw: 0 });
});

test('a small movement cancels selection without starting orbit',()=>{
  assert.equal(cancelsSelection(3,0,false),false);
  const canceled=cancelsSelection(4.5,0,false);
  assert.equal(canceled,true);
  assert.equal(orbitDelta(4.5,0,false),undefined);
  assert.equal(cancelsSelection(0,0,canceled),true);
});

test('arrow keys traverse the repository list in both directions',()=>{
  assert.equal(traversalStep('ArrowRight'),1);
  assert.equal(traversalStep('ArrowDown'),1);
  assert.equal(traversalStep('ArrowLeft'),-1);
  assert.equal(traversalStep('ArrowUp'),-1);
  assert.equal(traversalStep('Tab'),0);
});
