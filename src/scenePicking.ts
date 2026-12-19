import type { Object3D, Raycaster } from 'three';

// The nearest opaque surface wins, even when it is not a project cube.
export function pickProjectObject(raycaster: Raycaster, surfaces: Object3D[]): Object3D | undefined {
  const nearest = raycaster.intersectObjects(surfaces, false)[0]?.object;
  return nearest?.userData.project ? nearest : undefined;
}
