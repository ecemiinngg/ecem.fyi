import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type Point = [number, number, number];

const palette = {
  paper: "#f5f5ff",
  body: "#c9cdf1",
  line: "#a9acd5",
  ink: "#322e72",
  purple: "#6752e9",
  lilac: "#a397f3",
  mint: "#53c5ab",
  sand: "#f3ac60",
};

function surface(color: string) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.03 });
}

function solid(parent: THREE.Group, geometry: THREE.BufferGeometry, at: Point, material: THREE.Material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...at);
  parent.add(mesh);
  return mesh;
}

function box(parent: THREE.Group, size: Point, at: Point, material: THREE.Material, radius = 0.08) {
  return solid(parent, new RoundedBoxGeometry(...size, 2, Math.min(radius, ...size.map((value) => value / 2))), at, material);
}

function path(parent: THREE.Group, points: Point[], radius: number, material: THREE.Material) {
  // Use straight runs for chart and circuit segments so corners keep their shape.
  for (let index = 1; index < points.length; index++) {
    const start = new THREE.Vector3(...points[index - 1]);
    const end = new THREE.Vector3(...points[index]);
    const delta = end.clone().sub(start);
    const center = start.add(end).multiplyScalar(0.5);
    const segment = solid(parent, new THREE.CylinderGeometry(radius, radius, delta.length(), 8), center.toArray(), material);
    segment.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  }
  for (const point of points) dot(parent, radius, point, material);
}

function dot(parent: THREE.Group, radius: number, at: Point, material: THREE.Material) {
  return solid(parent, new THREE.SphereGeometry(radius, 12, 8), at, material);
}

function panel(parent: THREE.Group, width: number, height: number, at: Point) {
  const group = new THREE.Group();
  group.position.set(...at);
  parent.add(group);
  box(group, [width, height, 0.28], [0, 0, 0], surface(palette.body), 0.15);
  box(group, [width - 0.09, height - 0.09, 0.10], [0, 0, 0.135], surface(palette.paper));
  return group;
}

function rule(parent: THREE.Group, width: number, x: number, y: number, material: THREE.Material) {
  box(parent, [width, 0.045, 0.042], [x, y, 0.205], material, 0.019);
}

function donut(parent: THREE.Group, radius: number, at: Point, colors: string[]) {
  const slices = [0.46, 0.28, 0.16, 0.10];
  let angle = Math.PI / 2;
  for (const [index, share] of slices.entries()) {
    const span = share * Math.PI * 2;
    const shape = new THREE.Shape();
    shape.absarc(0, 0, radius, angle, angle + span - 0.038, false);
    shape.absarc(0, 0, radius * 0.60, angle + span - 0.038, angle, true);
    shape.closePath();
    solid(
      parent,
      new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.017, bevelSize: 0.012, bevelSegments: 2, curveSegments: 40 }),
      at,
      surface(colors[index]),
    );
    angle += span;
  }
}

export function acquisitionArt() {
  const group = new THREE.Group();
  const ink = surface(palette.ink);
  const purple = surface(palette.purple);
  const lilac = surface(palette.lilac);
  const mint = surface(palette.mint);
  const grid = surface(palette.line);

  const board = panel(group, 5.35, 3.64, [0, 0.29, 0]);
  rule(board, 1.30, -1.65, 1.38, ink);
  rule(board, 0.72, -1.94, 1.19, grid);
  for (const [index, material] of [lilac, mint, purple].entries()) {
    dot(board, 0.068, [1.86 + index * 0.19, 1.38, 0.22], material);
  }
  for (let row = 0; row < 5; row++) {
    rule(board, 4.48, 0, -1.20 + row * 0.47, grid);
  }

  const heights = [0.46, 0.80, 0.69, 1.05, 0.96, 1.42, 1.71];
  heights.forEach((height, index) => {
    const x = -1.88 + index * 0.62;
    box(board, [0.37, height, 0.26], [x, -1.17 + height / 2, 0.31], index % 3 === 0 ? lilac : purple);
  });
  const points: Point[] = [-0.66, -0.33, -0.45, -0.03, -0.14, 0.43, 0.66].map((value, index) => [-1.88 + index * 0.62, value, 0.63]);
  path(board, points, 0.048, mint);
  points.forEach((point) => dot(board, 0.085, point, mint));

  const breakdown = panel(group, 1.65, 1.46, [2.03, -0.98, 0.79]);
  breakdown.rotation.z = -0.10;
  donut(breakdown, 0.45, [0, 0.06, 0.23], [palette.purple, palette.mint, palette.lilac, palette.sand]);
  rule(breakdown, 0.61, 0, -0.51, grid);

  const growth = panel(group, 1.53, 1.10, [-1.93, -1.69, 0.64]);
  growth.rotation.z = 0.11;
  path(growth, [[-0.40, -0.21, 0.26], [0.34, 0.25, 0.26]], 0.058, purple);
  path(growth, [[0.03, 0.26, 0.26], [0.34, 0.25, 0.26], [0.28, -0.07, 0.26]], 0.058, purple);
  return group;
}

export function attributionArt() {
  const group = new THREE.Group();
  const ink = surface(palette.ink);
  const purple = surface(palette.purple);
  const lilac = surface(palette.lilac);
  const mint = surface(palette.mint);

  // The column narrows as acquisition channels feed into the conversion stage.
  const stages = [
    { top: 1.44, bottom: 1.17, y: 1.21, material: lilac },
    { top: 1.09, bottom: 0.83, y: 0.46, material: purple },
    { top: 0.75, bottom: 0.50, y: -0.29, material: mint },
    { top: 0.43, bottom: 0.28, y: -1.04, material: purple },
  ];
  for (const { top, bottom, y, material } of stages) {
    solid(group, new THREE.CylinderGeometry(top, bottom, 0.54, 64, 1, true), [0.80, y, 0], material);
    const rim = solid(group, new THREE.TorusGeometry(top - 0.02, 0.045, 10, 64), [0.80, y + 0.265, 0], material);
    rim.rotation.x = Math.PI / 2;
  }

  for (const [index, material] of [purple, mint, lilac].entries()) {
    const y = 1.26 - index * 0.94;
    const tile = panel(group, 1.14, 0.76, [-2.12, y, 0.32]);
    box(tile, [0.27, 0.27, 0.12], [-0.28, 0, 0.24], material, 0.06);
    rule(tile, 0.34, 0.15, 0.07, ink);
    rule(tile, 0.28, 0.12, -0.09, material);
    path(group, [[-1.53, y, 0.47], [-1.18, y, 0.47], [-0.75, 1.49 - index * 0.17, 0.32], [-0.44, 1.49 - index * 0.17, 0.32]], 0.029, material);
  }

  const result = panel(group, 1.23, 0.72, [0.80, -1.85, 0.18]);
  path(result, [[-0.24, -0.03, 0.25], [-0.06, -0.18, 0.25], [0.24, 0.17, 0.25]], 0.048, mint);
  return group;
}

export function reportArt() {
  const group = new THREE.Group();
  const ink = surface(palette.ink);
  const grid = surface(palette.line);
  const purple = surface(palette.purple);
  const mint = surface(palette.mint);

  const behind = panel(group, 3.44, 4.16, [-0.47, 0.26, -0.43]);
  behind.rotation.z = 0.20;
  const report = panel(group, 3.45, 4.22, [0.08, 0.07, 0.04]);
  report.rotation.z = -0.12;
  rule(report, 1.58, -0.56, 1.56, ink);
  rule(report, 0.92, -0.89, 1.34, grid);
  donut(report, 0.65, [-0.61, 0.24, 0.24], [palette.purple, palette.mint, palette.lilac, palette.sand]);
  for (const [index, material] of [purple, mint, grid].entries()) {
    const y = 0.59 - index * 0.28;
    dot(report, 0.054, [0.35, y, 0.25], material);
    rule(report, 0.62, 0.83, y, grid);
  }

  for (let index = 0; index < 3; index++) {
    rule(report, 2.58, 0, -0.92 - index * 0.32, grid);
  }
  const points: Point[] = [-1.38, -1.19, -1.34, -0.97, -1.16, -0.82, -0.70]
    .map((y, index) => [-1.22 + index * 0.40, y, 0.29]);
  path(report, points, 0.043, purple);

  const check = panel(group, 1.21, 0.80, [1.72, 0.35, 0.83]);
  check.rotation.z = -0.16;
  path(check, [[-0.30, -0.01, 0.28], [-0.07, -0.20, 0.28], [0.31, 0.19, 0.28]], 0.048, mint);
  return group;
}

export function eventsArt() {
  const group = new THREE.Group();
  const ink = surface(palette.ink);
  const purple = surface(palette.purple);
  const lilac = surface(palette.lilac);
  const mint = surface(palette.mint);
  const grid = surface(palette.line);

  const console = panel(group, 4.35, 2.76, [0.35, 0.79, 0]);
  rule(console, 0.75, -1.49, 0.95, ink);
  for (const [index, material] of [purple, lilac, mint].entries()) {
    const y = 0.36 - index * 0.49;
    dot(console, 0.084, [-1.52, y, 0.24], material);
    rule(console, 1.04, -0.73, y, material);
    rule(console, 0.60, 0.54, y, grid);
    rule(console, 0.20, 1.35, y, material);
  }

  const icons = [
    [[-0.33, -0.14, 0.28], [-0.33, 0.20, 0.28], [0.33, 0.20, 0.28], [0.33, -0.14, 0.28], [-0.33, -0.14, 0.28]],
    [[-0.33, 0.19, 0.28], [-0.19, 0.19, 0.28], [-0.11, -0.05, 0.28], [0.27, -0.05, 0.28], [0.34, 0.11, 0.28], [-0.15, 0.11, 0.28]],
    [[-0.29, 0.00, 0.28], [-0.09, -0.17, 0.28], [0.29, 0.21, 0.28]],
  ] satisfies Point[][];

  for (const [index, material] of [purple, lilac, mint].entries()) {
    const x = -1.88 + index * 1.68;
    const z = 0.61 + index * 0.12;
    const tile = panel(group, 1.24, 1.04, [x, -1.21, z]);
    path(tile, icons[index], 0.043, material);
    if (index === 0) dot(tile, 0.064, [0.03, 0.03, 0.29], purple);
    if (index === 1) {
      dot(tile, 0.055, [-0.06, -0.21, 0.28], lilac);
      dot(tile, 0.055, [0.22, -0.21, 0.28], lilac);
    }
    path(group, [[x, -0.67, z], [x, -0.43, z], [x + 0.20, -0.21, 0.29]], 0.023, material);
  }
  return group;
}
