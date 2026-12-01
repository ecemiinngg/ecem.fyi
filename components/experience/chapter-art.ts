import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type Position = [number, number, number];

const softWhite = "#f2eadd";
const ink = "#222b36";
const wire = "#485b65";

function surface(color: string, roughness = 0.43) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.18 });
}

function box(group: THREE.Group, size: Position, at: Position, material: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...at);
  group.add(mesh);
  return mesh;
}

function segmentGroup(vertices: number[], color: string, opacity: number) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
}

export function signalArt() {
  const group = new THREE.Group();
  const geometry: THREE.BufferGeometry[] = [];
  const indigo = new THREE.Color("#6a8ebc");
  const pale = new THREE.Color("#e7e1c4");
  const gold = new THREE.Color("#d59d5e");
  const tone = new THREE.Color();

  // Each closed filament is offset in three dimensions around the same toroidal path.
  for (let line = 0; line < 64; line++) {
    const offset = (line / 64) * Math.PI * 2;
    const points = Array.from({ length: 112 }, (_, step) => {
      const angle = (step / 112) * Math.PI * 2;
      const twist = 2 * angle + offset + 0.58 * Math.sin(3 * angle + 0.7);
      const radius = 2.43 + 0.70 * Math.cos(twist) + 0.27 * Math.cos(3 * angle + 0.83);
      return new THREE.Vector3(
        radius * Math.cos(angle),
        (radius + 0.10) * Math.sin(angle) * 1.05,
        0.83 * Math.sin(twist) + 0.31 * Math.sin(2 * angle - 0.82),
      );
    });
    const strand = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true), 124, line % 8 === 0 ? 0.019 : 0.011, 4, true);
    const colors = [];
    const vertices = strand.getAttribute("position");
    for (let index = 0; index < vertices.count; index++) {
      const angle = Math.atan2(vertices.getY(index), vertices.getX(index));
      const strength = (Math.sin(angle * 1.8 + offset * 0.62 + 1.1) + 1) / 2;
      tone.copy(indigo).lerp(strength > 0.67 ? gold : pale, strength);
      colors.push(tone.r, tone.g, tone.b);
    }
    strand.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geometry.push(strand);
  }
  const joined = mergeGeometries(geometry);
  geometry.forEach((strand) => strand.dispose());
  group.add(new THREE.Mesh(joined, new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.42,
    metalness: 0.22,
    emissive: "#243745",
    emissiveIntensity: 0.35,
  })));

  const orbit = new THREE.Mesh(
    new THREE.TorusGeometry(3.6, 0.008, 4, 152),
    new THREE.MeshBasicMaterial({ color: "#aab4bf", transparent: true, opacity: 0.32 }),
  );
  orbit.scale.y = 0.90;
  orbit.rotation.set(0.57, -0.68, 0.18);
  group.add(orbit);
  return group;
}

export function systemsArt() {
  const group = new THREE.Group();
  const edgeMaterial = new THREE.LineBasicMaterial({ color: "#b2b6af", transparent: true, opacity: 0.7 });
  const plate = surface(ink, 0.62);
  const upperPlate = surface("#37434b", 0.55);
  const copper = surface("#cb8b51", 0.39);
  const marking = new THREE.MeshBasicMaterial({ color: "#f2c68e" });

  const levels = [-1.75, -0.70, 0.35, 1.4];
  for (const [index, height] of levels.entries()) {
    const tray = new THREE.Group();
    tray.position.y = height;
    tray.rotation.y = (index - 1.5) * 0.13;
    const board = box(tray, [4.4, 0.14, 3.2], [0, 0, 0], index === 3 ? upperPlate : plate);
    const trim = new THREE.LineSegments(new THREE.EdgesGeometry(board.geometry), edgeMaterial);
    tray.add(trim);

    const grid = [];
    for (let line = -5; line <= 5; line++) {
      const x = line * 0.35;
      grid.push(x, 0.075, -1.35, x, 0.075, 1.35);
    }
    for (let line = -4; line <= 4; line++) {
      const z = line * 0.30;
      grid.push(-1.86, 0.075, z, 1.86, 0.075, z);
    }
    tray.add(segmentGroup(grid, "#899f9a", 0.35));

    const cells: [number, number, number][] = [[-1.35, -0.78, 0.48], [0.05, 0.56, 0.38], [1.35, -0.43, 0.58], [-0.67, 0.72, 0.33]];
    cells.forEach(([x, z, size], cell) => {
      const w = size + 0.07 * ((index + cell) % 3);
      box(tray, [w, 0.17, w], [x, 0.16, z], cell % 2 ? upperPlate : copper);
      box(tray, [w * 0.38, 0.01, w * 0.38], [x, 0.25, z], marking);
      const zBend = z + 0.27 * (cell % 2 ? -1 : 1);
      tray.add(segmentGroup([x, 0.084, z, x, 0.084, zBend, x, 0.084, zBend, 0, 0.084, zBend], "#f0be79", 0.65));
    });
    group.add(tray);
  }

  const channel = [];
  for (const [x, z] of [[-1.35, -0.78], [0.05, 0.56], [1.35, -0.43], [-0.67, 0.72]]) {
    channel.push(x, -1.71, z, x, 1.44, z);
  }
  group.add(segmentGroup(channel, "#a76832", 0.75));
  const chip = new THREE.Mesh(new THREE.IcosahedronGeometry(0.54, 0), surface("#cc945c", 0.28));
  chip.position.set(0.13, 2.37, 0.11);
  chip.rotation.set(0.5, 0.4, 0.4);
  group.add(chip);
  return group;
}

export function writingArt() {
  const group = new THREE.Group();
  const shades = [surface("#222c3d", 0.66), surface("#768796", 0.62), surface("#efe7d8", 0.75)];

  for (let index = 0; index < 3; index++) {
    const folio = new THREE.Group();
    folio.position.set((index - 1) * 0.69, (1 - index) * 0.49, (index - 1) * 0.51);
    folio.rotation.z = (index - 1) * 0.27;
    box(folio, [2.98, 4.04, 0.05], [0, 0, 0], shades[index]);

    const lines = [];
    const register = 1.26;
    lines.push(
      -register, 1.74, 0.031, register, 1.74, 0.031,
      -register, -1.74, 0.031, register, -1.74, 0.031,
    );
    for (let j = 0; j < 18; j++) {
      const y = 1.28 - j * 0.154;
      const lineLength = 0.47 + ((j * 31) % 53) / 45;
      lines.push(-register, y, 0.031, -register + lineLength, y, 0.031);
    }
    folio.add(segmentGroup(lines, index === 2 ? wire : softWhite, 0.44));

    const curve = [];
    for (let j = 0; j < 41; j++) {
      const x = -1.09 + j * 0.054;
      const y = -0.90 + 0.19 * Math.sin(j * 0.38) + 0.08 * Math.sin(j + index);
      curve.push(new THREE.Vector3(x, y, 0.046));
    }
    folio.add(new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curve), 44, 0.018, 6),
      new THREE.MeshBasicMaterial({ color: index === 2 ? "#9e4b36" : "#e8b78c" }),
    ));
    group.add(folio);
  }
  return group;
}

export function sandboxArt() {
  const group = new THREE.Group();
  const casing = surface("#9f503a", 0.52);
  const rim = surface("#c27e50");
  const graph = new THREE.MeshBasicMaterial({ color: "#ffda9f" });

  for (let index = 0; index < 9; index++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.32 - Math.abs(index - 4) * 0.097, index % 4 === 0 ? 0.048 : 0.023, 6, 96),
      index % 4 === 0 ? rim : casing,
    );
    ring.position.z = (index - 4) * 0.32;
    group.add(ring);
  }
  const frame = [];
  for (let index = 0; index < 12; index++) {
    const angle = index * Math.PI / 6;
    const x = 1.93 * Math.cos(angle);
    const y = 1.93 * Math.sin(angle);
    frame.push(x, y, -1.27, x, y, 1.28);
  }
  group.add(segmentGroup(frame, "#eb9b68", 0.43));

  const vertices = [];
  for (let index = -4; index <= 4; index++) {
    const x = index * 0.36;
    vertices.push(-1.45, x, 0, 1.45, x, 0, x, -1.45, 0, x, 1.45, 0);
  }
  group.add(segmentGroup(vertices, "#f0b68e", 0.28));

  const wave = [];
  for (let index = 0; index <= 120; index++) {
    const x = (index / 120 - 0.5) * 3.75;
    const pulse = Math.exp(-((x - 0.25) ** 2) / 0.34);
    const y = 0.16 * Math.sin(x * 7) + pulse * 0.82 * Math.sin(x * 13);
    wave.push(new THREE.Vector3(x, y, 0.31 + 0.22 * Math.sin(x * 2.2)));
  }
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wave), 118, 0.035, 8), graph));
  return group;
}
