import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, Mesh, MeshBasicMaterial, Raycaster, SphereGeometry, Vector3 } from 'three';
import { pickProjectObject } from '../src/scenePicking.ts';

test('the arm occludes the project block from behind, but a visible block is selectable',()=>{
  const arm=new Mesh(new SphereGeometry(1),new MeshBasicMaterial());
  const cube=new Mesh(new BoxGeometry(.3,.3,.3),new MeshBasicMaterial());
  cube.userData.project={id:'loop'};
  // Avoid the tessellated sphere's exact equatorial triangle seam.
  const ray=new Raycaster(new Vector3(0,.01,5),new Vector3(0,0,-1));
  cube.position.z=-2; arm.updateMatrixWorld();cube.updateMatrixWorld();
  assert.equal(pickProjectObject(ray,[cube,arm]),undefined,'do not select a cube hidden by the arm');
  cube.position.z=2;cube.updateMatrixWorld();
  assert.equal(pickProjectObject(ray,[arm,cube]),cube,'a cube in front of the arm remains selectable');
  cube.position.x=3;cube.updateMatrixWorld();
  assert.equal(pickProjectObject(ray,[arm,cube]),undefined,'arm clicks alone do not select a project');
  for(const mesh of [arm,cube]){mesh.geometry.dispose();mesh.material.dispose();}
});
