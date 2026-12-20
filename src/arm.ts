import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { pose } from './pose';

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

function shaft(
  parent: T.Group,
  material: T.Material,
  radius: number,
  length: number,
  y: number,
  bevel = 0.012,
  top = radius,
) {
  const b = Math.min(bevel, length / 3);
  const profile = [
    [0, 0],
    [radius - b, 0],
    [radius - b * 0.3, b * 0.3],
    [radius, b],
    [top, length - b],
    [top - b * 0.3, length - b * 0.3],
    [top - b, length],
    [0, length],
  ];
  return part(
    parent,
    new T.LatheGeometry(
      profile.map(([x, y]) => new T.Vector2(x, y)),
      64,
    ),
    material,
    0,
    y - length / 2,
    0,
  );
}

function cable(parent: T.Group, material: T.Material, r: number, points: Point[]) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  return part(parent, new T.TubeGeometry(curve, 56, r, 12, false), material, 0, 0, 0);
}

// Batch fixed details by finish within each moving assembly.
function batch(node: T.Group) {
  const batches = new Map<T.Material, T.BufferGeometry[]>();
  for (const child of node.children.slice()) {
    if (child instanceof T.Group) {
      batch(child);
      continue;
    }
    if (!(child instanceof T.Mesh) || child.material.transparent || child.userData.project) continue;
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

function decal(parent: T.Group, width: number, height: number, position: Point) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = Math.round((512 * height) / width);
  const ctx = canvas.getContext('2d')!;
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const material = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
  const label = part(parent, new T.PlaneGeometry(width, height), material, ...position);
  return { ctx, label, map };
}

export function buildArm() {
  const root = new T.Group();
  const finish = (color: number, metalness: number, roughness: number) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const porcelain = finish(0xf4f5f6, 0.28, 0.26);
  const carbon = finish(0x1d2025, 0.45, 0.34);
  const rubber = finish(0x0c0d10, 0.08, 0.57);
  const silver = finish(0xbcc1c8, 0.93, 0.23);
  const gunmetal = finish(0x55585e, 0.88, 0.32);
  const orange = finish(0xff5000, 0.15, 0.27);
  const light = new T.MeshBasicMaterial({ color: 0xff6417 });

  function bolts(parent: T.Group, radius: number, height: number, count: number, r = 0.038) {
    for (let i = 0; i < count; i++) {
      const angle = (i * Math.PI * 2) / count;
      const x = Math.cos(angle) * radius,
        z = Math.sin(angle) * radius;
      part(parent, new T.CylinderGeometry(r, r, 0.018, 12), silver, x, height, z);
      part(parent, new T.CylinderGeometry(r * 0.58, r * 0.58, 0.012, 6), rubber, x, height + 0.006, z);
    }
  }

  function gearbox(parent: T.Group, r: number, depth: number) {
    const axis = group(parent, 0, 0, 0);
    axis.rotation.x = halfPi;
    axis.scale.setScalar(r);
    const d = depth / r;
    shaft(axis, carbon, 1, d * 2, 0, 0.07);
    shaft(axis, gunmetal, 0.96, 0.09, -d, 0.02);
    shaft(axis, rubber, 0.82, 0.11, -d - 0.05);
    shaft(axis, silver, 0.952, 0.092, d);
    shaft(axis, rubber, 0.955, 0.09, d + 0.08);
    shaft(axis, porcelain, 0.957, 0.25, d + 0.225, 0.045, 0.92);
    shaft(axis, carbon, 0.765, 0.11, d + 0.33, 0.02);
    shaft(axis, gunmetal, 0.687, 0.05, d + 0.4);
    shaft(axis, orange, 0.603, 0.064, d + 0.423);
    shaft(axis, light, 0.575, 0.06, d + 0.437);
    shaft(axis, rubber, 0.526, 0.066, d + 0.45);
    shaft(axis, carbon, 0.46, 0.058, d + 0.473, 0.022);
    shaft(axis, gunmetal, 0.3, 0.01, d + 0.505);
    shaft(axis, carbon, 0.278, 0.02, d + 0.51);
    bolts(axis, 0.83, d + 0.351, 10, 0.037);
    bolts(axis, 0.382, d + 0.504, 6, 0.03);
  }

  const base = group(root, 1.06, 0, 0);
  shaft(base, rubber, 1.2, 0.13, 0.07, 0.03);
  shaft(base, gunmetal, 1.25, 0.12, 0.17, 0.025);
  shaft(base, carbon, 1.21, 0.13, 0.278, 0.026, 1.12);
  bolts(base, 1.02, 0.35, 12, 0.064);
  shaft(base, porcelain, 0.94, 0.53, 0.588, 0.047, 0.81);
  shaft(base, rubber, 0.82, 0.09, 0.855);
  shaft(base, orange, 0.829, 0.066, 0.925);
  shaft(base, carbon, 0.832, 0.14, 1, 0.025);
  shaft(base, silver, 0.807, 0.034, 1.077);
  shaft(base, porcelain, 0.8, 0.33, 1.245, 0.053, 0.71);
  const jointY = 1.69;
  box(base, porcelain, [1.31, 0.75, 1.13], [0, 1.48, 0], 0.18);
  for (let i = -3; i <= 3; i++) {
    const slit = box(base, carbon, [0.026, 0.19, 0.012], [0.07 * i, 0.62, 0.886], 0.005);
    slit.rotation.x = -0.24;
  }

  const shoulder = group(base, 0, jointY, 0);
  const upperLength = 3.14;
  gearbox(shoulder, 0.695, 0.62);
  box(shoulder, carbon, [1.04, upperLength, 0.89], [0, upperLength / 2, 0], 0.23);
  box(shoulder, porcelain, [1.24, upperLength - 0.23, 1.08], [0, upperLength / 2, 0], 0.26);
  box(shoulder, carbon, [0.83, 1.96, 0.08], [0, 1.59, 0.52], 0.04);
  box(shoulder, porcelain, [0.78, 1.91, 0.086], [0, 1.59, 0.528], 0.04);
  for (const x of [-0.29, 0.29]) {
    for (const y of [0.79, 2.39]) {
      const bolt = part(shoulder, new T.CylinderGeometry(0.035, 0.035, 0.01, 8), gunmetal, x, y, 0.573);
      bolt.rotation.x = halfPi;
    }
  }
  for (let i = 0; i < 6; i++) box(shoulder, carbon, [0.4, 0.028, 0.015], [0, 0.92 + 0.067 * i, 0.57], 0.007);
  for (const sign of [-1, 1]) {
    cable(shoulder, rubber, 0.094, [
      [0.34, 0.24, sign * 0.22],
      [0.97, 0.67, sign * 0.22],
      [1.06, 1.7, sign * 0.22],
      [0.92, 2.68, sign * 0.22],
      [0.44, 2.97, sign * 0.22],
    ]);
  }
  box(shoulder, gunmetal, [0.6, 0.17, 0.76], [0.82, 1.55, 0]);
  const elbow = group(shoulder, 0, upperLength, 0);
  const reach = 3.95;
  gearbox(elbow, 0.65, 0.57);
  box(elbow, carbon, [0.99, 2.88, 0.84], [0, 1.42, 0], 0.2);
  box(elbow, porcelain, [1.075, 2.37, 1.014], [0, 1.52, 0], 0.19);
  box(elbow, silver, [0.928, 0.1, 0.875], [0, 2.7, 0]);
  box(elbow, carbon, [0.886, 0.71, 0.81], [0, 3.07, 0], 0.12);
  box(elbow, orange, [0.89, 0.091, 0.83], [0, 2.86, 0]);
  box(elbow, porcelain, [0.78, 0.84, 0.72], [0, 3.65, 0], 0.125);
  for (const z of [-0.21, 0.13]) {
    cable(elbow, rubber, 0.083, [
      [0.22, 0.1, z],
      [0.94, 0.36, z],
      [1.12, 1.05, z],
      [0.78, 2.0, z],
      [0.71, 2.6, z],
      [0.35, 3.29, z],
    ]);
  }
  cable(elbow, orange, 0.032, [
    [0.27, 0.08, 0.23],
    [0.85, 0.42, 0.27],
    [0.96, 1.11, 0.28],
    [0.72, 1.93, 0.28],
    [0.63, 2.4, 0.28],
    [0.31, 3, 0.28],
  ]);
  for (const y of [0.52, 2.39]) box(elbow, carbon, [0.29, 0.135, 0.81], [0.58, y, 0], 0.028);
  const logo = decal(elbow, 1.55, 0.51, [0, 1.59, 0.509]);
  logo.label.rotation.z = -halfPi;
  const ink = logo.ctx;
  ink.fillStyle = '#17191b';
  ink.font = 'bold 105px Arial';
  ink.fillText('KA-01', 20, 120);
  ink.fillStyle = '#ff5100';
  for (let i = 0; i < 3; i++) {
    ink.beginPath();
    const x = 355 + 46 * i;
    ink.moveTo(x, 120);
    ink.lineTo(x + 30, 120);
    ink.lineTo(x + 60, 46);
    ink.lineTo(x + 30, 46);
    ink.fill();
  }

  const wrist = group(elbow, 0, reach, 0);
  gearbox(wrist, 0.455, 0.41);
  shaft(wrist, porcelain, 0.405, 0.56, -0.41, 0.055, 0.433);
  shaft(wrist, silver, 0.392, 0.1, -0.72);
  shaft(wrist, rubber, 0.376, 0.25, -0.87);
  shaft(wrist, orange, 0.381, 0.072, -0.855);
  const tool = group(wrist, 0, 0, 0);
  shaft(tool, gunmetal, 0.408, 0.108, -1.025);
  box(tool, carbon, [1.5, 0.235, 0.59], [0, -1.19, 0], 0.054);
  box(tool, silver, [1.24, 0.08, 0.48], [0, -1.34, 0]);
  const payload = group(tool, 0, -2.05, 0);
  for (const sign of [-1, 1]) {
    box(tool, gunmetal, [0.245, 0.84, 0.48], [sign * 0.753, -1.67, 0], 0.045);
    box(tool, silver, [0.14, 0.65, 0.314], [sign * 0.811, -1.676, 0], 0.034);
    box(tool, rubber, [0.114, 0.47, 0.54], [sign * 0.652, -1.88, 0]);
    for (const y of [-1.5, -1.875]) {
      const pin = part(tool, new T.CylinderGeometry(0.056, 0.056, 0.025, 12), silver, sign * 0.753, y, 0.24);
      pin.rotation.x = halfPi;
    }
  }
  const cube = box(payload, orange, [1.2, 1.2, 1.2], [0, 0, 0], 0.072);
  cube.userData.project = true;
  cube.castShadow = cube.receiveShadow = true;
  const faces = [0, 2].map((i) => {
    const face = decal(payload, 0.972, 0.972, [0, 0, 0]);
    face.label.rotation.y = i * halfPi;
    face.label.translateZ(0.602);
    face.label.userData.project = true;
    return face;
  });
  function setProject(index: number) {
    for (const { ctx, map } of faces) {
      ctx.clearRect(0, 0, 512, 512);
      ctx.fillStyle = '#191b1f';
      ctx.font = 'bold 326px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(String(index + 1).padStart(2, '0'), 256, 365);
      ctx.fillRect(40, 41, 423, 7);
      for (let i = 0; i < 60; i++) ctx.fillRect(40 + 7 * i, 433, (i % 3) + 2, 34);
      map.needsUpdate = true;
    }
  }

  batch(root);
  const surfaces: T.Mesh[] = [];
  root.traverse((child) => {
    if (child instanceof T.Mesh) surfaces.push(child);
  });
  return {
    root,
    surfaces,
    setProject,
    update(seconds: number, pickup: number) {
      const angles = pose(seconds, pickup);
      shoulder.rotation.z = angles.shoulder;
      elbow.rotation.z = angles.elbow;
      wrist.rotation.z = angles.wrist;
      tool.rotation.y = pickup * 0.68;
    },
  };
}
