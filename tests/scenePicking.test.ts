import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, Mesh, MeshBasicMaterial, Raycaster, SphereGeometry, Vector3 } from 'three';
import { pickProjectObject } from '../src/scenePicking.ts';

test('an opaque globe blocks project cubes behind it, but a visible cube is selectable',()=>{
  const globe=new Mesh(new SphereGeometry(1),new MeshBasicMaterial());
  const cube=new Mesh(new BoxGeometry(.3,.3,.3),new MeshBasicMaterial());
  cube.userData.project={id:'loop'};
  // Avoid the tessellated sphere's exact equatorial triangle seam.
  const ray=new Raycaster(new Vector3(0,.01,5),new Vector3(0,0,-1));
  cube.position.z=-2; globe.updateMatrixWorld();cube.updateMatrixWorld();
  assert.equal(pickProjectObject(ray,[cube,globe]),undefined,'do not select a cube hidden by the globe');
  cube.position.z=2;cube.updateMatrixWorld();
  assert.equal(pickProjectObject(ray,[globe,cube]),cube,'a cube in front of the globe remains selectable');
  cube.position.x=3;cube.updateMatrixWorld();
  assert.equal(pickProjectObject(ray,[globe,cube]),undefined,'globe clicks alone do not select a project');
  for(const mesh of [globe,cube]){mesh.geometry.dispose();mesh.material.dispose();}
});
