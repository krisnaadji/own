import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const halfPi = Math.PI / 2;
type Point = [number, number, number];

function group(parent: T.Group, ...position: Point) {
  const node = new T.Group();
  node.position.set(...position);
  parent.add(node);
  return node;
}

function part(parent: T.Group, shape: T.BufferGeometry, material: T.Material, ...position: Point) {
  const mesh = new T.Mesh(shape, material);
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

function box(parent: T.Group, material: T.Material, size: Point, position: Point, radius = 0.04) {
  return part(parent, new RoundedBoxGeometry(...size, 3, radius), material, ...position);
}

// Batch fixed details by finish within each moving assembly.
function batch(node: T.Group) {
  const batches = new Map<T.Material, T.BufferGeometry[]>();
  for (const child of node.children.slice()) {
    if (child instanceof T.Group) {
      batch(child);
      continue;
    }
    if (!(child instanceof T.Mesh) || child.material.transparent) continue;
    child.updateMatrix();
    const geo = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry;
    geo.applyMatrix4(child.matrix);
    if (!batches.has(child.material)) batches.set(child.material, []);
    batches.get(child.material)!.push(geo);
    node.remove(child);
    child.geometry.dispose();
  }
  for (const [mat, geos] of batches) {
    const mesh = part(node, mergeGeometries(geos), mat, 0, 0, 0);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    geos.forEach((g) => g.dispose());
  }
}

function hub(parent: T.Group, material: T.Material, radius: number, length: number, x: number) {
  const mesh = part(parent, new T.CylinderGeometry(radius, radius, length, 40), material, x, 0, 0);
  mesh.rotation.z = halfPi;
}

const wheelRadius = 0.79;

export function buildRover() {
  const root = new T.Group();
  const finish = (color: number, metalness: number, roughness: number) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const porcelain = finish(0xf4f5f6, 0.28, 0.26);
  const carbon = finish(0x1d2025, 0.45, 0.34);
  const rubber = finish(0x101217, 0.09, 0.68);
  const silver = finish(0xbcc1c8, 0.93, 0.23);
  const orange = finish(0xff5709, 0.22, 0.28);
  const glass = finish(0x071322, 0.64, 0.18);
  const light = new T.MeshBasicMaterial({ color: 0x62efff });
  const marker = new T.MeshBasicMaterial({ color: 0xff6724 });

  const wheels: T.Group[] = [];
  for (const side of [-1, 1]) {
    for (const z of [-0.97, 0.97]) {
      const wheel = group(root, side * 1.7, wheelRadius, z);
      wheel.name = 'wheel';
      wheels.push(wheel);
      hub(wheel, rubber, 0.74, 0.72, 0);
      hub(wheel, carbon, 0.55, 0.78, 0);
      hub(wheel, porcelain, 0.46, 0.82, 0);
      hub(wheel, orange, 0.32, 0.85, 0);
      hub(wheel, carbon, 0.18, 0.89, 0);
      for (let i = 0; i < 24; i++) {
        const angle = (i * Math.PI) / 12;
        const y = Math.cos(angle),
          depth = Math.sin(angle);
        box(wheel, rubber, [0.75, 0.1, 0.135], [0, y * 0.74, depth * 0.74], 0.025).rotation.x = angle;
        if (i % 4 === 0) box(wheel, silver, [0.05, 0.065, 0.065], [side * 0.41, 0.39 * y, 0.39 * depth]);
      }
    }
  }
  box(root, carbon, [3, 0.76, 2.92], [0, 1, 0], 0.24);
  box(root, orange, [3.08, 0.28, 3.08], [0, 1.35, 0], 0.12);
  box(root, porcelain, [3.1, 0.81, 3.12], [0, 1.77, 0], 0.28);
  box(root, carbon, [2.54, 0.38, 2.3], [0, 2.14, 0], 0.16);
  part(root, new T.CylinderGeometry(0.55, 0.75, 0.55, 42), silver, 0, 2.42, 0);
  for (const side of [-1, 1]) {
    box(root, carbon, [0.6, 0.29, 0.11], [side * 0.94, 1.78, 1.52], 0.055);
    box(root, light, [0.45, 0.115, 0.06], [side * 0.94, 1.78, 1.58], 0.028);
    box(root, marker, [0.62, 0.15, 0.09], [side * 0.9, 1.78, -1.55]);
    for (let vent = -2; vent <= 2; vent++)
      box(root, carbon, [0.06, 0.27, 0.07], [side * 1.54, 1.82, vent * 0.15], 0.03);
  }

  const head = group(root, 0, 3.45, 0);
  box(head, porcelain, [3.38, 1.95, 2.03], [0, 0, 0], 0.54);
  box(head, carbon, [3.16, 1.71, 0.86], [0, 0, 0.71], 0.41);
  box(head, glass, [2.91, 1.47, 0.67], [0, 0, 0.86], 0.33);
  const eyes = group(head, 0, 0, 1.2);
  for (const side of [-1, 1]) {
    box(eyes, light, [0.27, 0.65, 0.12], [side * 0.56, 0.04, 0], 0.12);
    const ear = group(head, side * 1.66, 0, -0.04);
    hub(ear, carbon, 0.46, 0.24, 0);
    hub(ear, orange, 0.36, 0.29, 0);
    hub(ear, silver, 0.16, 0.32, 0);
  }
  part(head, new T.CylinderGeometry(0.04, 0.06, 0.52, 16), carbon, -1.05, 1.14, -0.26);
  part(head, new T.SphereGeometry(0.155, 24, 16), orange, -1.05, 1.44, -0.26);

  // A pair of seven-segment digits keeps the project number legible without a font texture.
  box(root, glass, [0.9, 0.58, 0.14], [0, 1.75, 1.565], 0.07);
  batch(root);
  const digits = [-0.19, 0.19].map((x) => {
    const digit = group(root, x, 1.75, 1.65);
    digit.name = 'digit';
    const bars: T.Mesh[] = [];
    for (const y of [0.2, 0, -0.2]) bars.push(box(digit, light, [0.21, 0.042, 0.02], [0, y, 0]));
    for (const y of [0.1, -0.1])
      for (const side of [-1, 1]) bars.push(box(digit, light, [0.042, 0.16, 0.02], [side * 0.12, y, 0]));
    return bars;
  });
  // Segments 0–2 are horizontal; 3–6 are the verticals in reading order.
  const patterns = ['023456', '46', '01245', '01246', '1346', '01236', '012356', '046', '0123456', '012346'];

  return {
    root,
    setProject(index: number) {
      const number = String(index + 1).padStart(2, '0');
      digits.forEach((bars, i) =>
        bars.forEach((bar, k) => {
          bar.visible = patterns[Number(number[i])].includes(String(k));
        }),
      );
    },
    update(seconds: number, change: number) {
      const travel = 0.22 * Math.sin(seconds * 0.95) + 0.32 * change;
      root.position.z = travel;
      for (const wheel of wheels) wheel.rotation.x = travel / wheelRadius;
      head.rotation.y = 0.23 * Math.sin(seconds * 0.85);
      head.rotation.x = 0.035 * Math.sin(seconds * 1.3) - change * 0.13;
      eyes.scale.y = 1 - 0.92 * Math.pow(Math.max(0, Math.sin(seconds * 1.5)), 100);
    },
  };
}
