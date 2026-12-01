import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const colors = {
  cream: "#fff1d7",
  floor: "#e4c49d",
  wall: "#c8d4b7",
  sage: "#7d997b",
  moss: "#435c45",
  pine: "#25372d",
  red: "#bd5b42",
  clay: "#cf795a",
  lilac: "#af9ec2",
  walnut: "#845941",
  brass: "#d6a861",
  charcoal: "#333d39",
};

export const hotspots = {
  projects: new THREE.Vector3(-0.55, 3.34, -0.28),
  blog: new THREE.Vector3(1.84, 2.98, -1.52),
  sandbox: new THREE.Vector3(2.43, 1.72, 1.14),
};

type Point = [number, number, number];
type Surface = string | THREE.Material;

export function createWorkspace() {
  const group = new THREE.Group();
  const materials = new Map<string, THREE.MeshStandardMaterial>();

  function material(surface: Surface) {
    if (typeof surface !== "string") return surface;
    const existing = materials.get(surface);
    if (existing) return existing;
    const next = new THREE.MeshStandardMaterial({ color: surface, roughness: 0.81 });
    materials.set(surface, next);
    return next;
  }

  function mesh(geometry: THREE.BufferGeometry, surface: Surface, point: Point, parent = group) {
    const object = new THREE.Mesh(geometry, material(surface));
    object.position.set(...point);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }

  function box(size: Point, point: Point, surface: Surface, radius = 0.035, parent = group) {
    const geometry = radius
      ? new RoundedBoxGeometry(...size, 1, Math.min(radius, ...size.map((value) => value / 2)))
      : new THREE.BoxGeometry(...size);
    return mesh(geometry, surface, point, parent);
  }

  function cylinder(top: number, bottom: number, height: number, point: Point, surface: Surface, parent = group) {
    return mesh(new THREE.CylinderGeometry(top, bottom, height, 20), surface, point, parent);
  }

  function ellipsoid(size: Point, point: Point, surface: Surface, parent = group) {
    const object = mesh(new THREE.SphereGeometry(1, 16, 10), surface, point, parent);
    object.scale.set(...size);
    return object;
  }

  function rod(start: Point, end: Point, radius: number, surface: Surface, parent = group) {
    const from = new THREE.Vector3(...start);
    const to = new THREE.Vector3(...end);
    const delta = to.clone().sub(from);
    const center = from.add(to).multiplyScalar(0.5);
    const object = cylinder(radius, radius, delta.length(), center.toArray(), surface, parent);
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
    return object;
  }

  // Cutaway room and timber floor.
  box([8, 0.28, 5], [0, -0.15, 0], colors.walnut, 0.1);
  box([7.98, 0.13, 4.98], [0, 0.02, 0], colors.floor, 0.045);
  box([8, 3.48, 0.17], [0, 1.84, -2.41], colors.wall);
  box([0.18, 3.48, 2.05], [-3.90, 1.84, -1.43], "#b7c6a7");
  box([7.76, 0.16, 0.10], [0.02, 0.17, -2.29], colors.cream);
  box([0.10, 0.16, 1.92], [-3.77, 0.17, -1.38], colors.cream);
  for (let row = 0; row < 8; row++) {
    const z = -2.10 + row * 0.62;
    box([7.84, 0.006, 0.012], [0, 0.088, z], "#bc956f", 0).castShadow = false;
    for (const x of (row % 2 === 0 ? [-1.7, 1.7] : [-2.74, 0, 2.74])) {
      box([0.014, 0.006, 0.62], [x, 0.089, z + 0.31], "#bc956f", 0).castShadow = false;
    }
  }

  // Window with a deep sill, distant hills and glazing dividers.
  box([2.28, 1.52, 0.11], [-2.43, 2.47, -2.28], colors.cream);
  box([2.06, 1.3, 0.04], [-2.43, 2.47, -2.21], new THREE.MeshBasicMaterial({ color: "#c5d9dc" }));
  const hills = new THREE.Shape();
  hills.moveTo(-1, -0.62);
  hills.lineTo(1, -0.62);
  hills.lineTo(1, -0.09);
  hills.quadraticCurveTo(0.53, -0.1, 0.31, -0.02);
  hills.quadraticCurveTo(-0.05, 0.16, -0.33, -0.13);
  hills.quadraticCurveTo(-0.70, -0.39, -1, -0.14);
  hills.closePath();
  mesh(new THREE.ShapeGeometry(hills), new THREE.MeshBasicMaterial({ color: "#a4bfa6" }), [-2.43, 2.47, -2.179]);
  ellipsoid([0.16, 0.16, 0.008], [-1.91, 2.77, -2.17], new THREE.MeshBasicMaterial({ color: "#fff3cb" }));
  box([0.075, 1.37, 0.045], [-2.43, 2.47, -2.15], colors.cream);
  box([2.12, 0.075, 0.045], [-2.43, 2.47, -2.15], colors.cream);
  box([2.38, 0.10, 0.31], [-2.43, 1.68, -2.20], colors.cream);

  // Wall shelf and diagrams sit behind the main workbench.
  box([2.92, 0.13, 0.49], [1.55, 2.65, -2.04], colors.walnut);
  for (const x of [0.49, 2.58]) {
    box([0.09, 0.21, 0.26], [x, 2.51, -2.17], colors.walnut);
  }
  [colors.lilac, colors.red, colors.cream, colors.moss, colors.brass].forEach((color, index) => {
    const height = 0.44 + (index % 3) * 0.075;
    const x = 0.42 + index * 0.18;
    box([0.15, height, 0.31], [x, 2.72 + height / 2, -1.99], color, 0.018);
    box([0.10, 0.025, 0.008], [x, 2.82, -1.829], colors.cream, 0).castShadow = false;
  });
  box([0.62, 0.22, 0.33], [1.7, 2.83, -1.98], colors.moss);
  box([0.19, 0.045, 0.014], [1.7, 2.84, -1.805], colors.brass);
  box([1.66, 1.1, 0.09], [2.58, 1.92, -2.27], colors.walnut);
  box([1.53, 0.97, 0.04], [2.58, 1.92, -2.21], colors.cream);
  const chartPoints: Point[] = [[1.99, 1.66, -2.179], [2.24, 1.84, -2.179], [2.48, 1.79, -2.179], [2.75, 2.10, -2.179], [3.09, 2.21, -2.179]];
  for (let index = 1; index < chartPoints.length; index++) {
    rod(chartPoints[index - 1], chartPoints[index], 0.019, colors.moss);
  }
  chartPoints.forEach((point) => ellipsoid([0.046, 0.046, 0.022], point, colors.red));
  box([1.25, 0.014, 0.012], [2.55, 1.55, -2.177], colors.sage, 0);

  // Rug, desk frame, and cabinets.
  box([4.28, 0.036, 2.07], [-0.62, 0.113, 1.03], "#aa856c", 0.016);
  box([4.16, 0.028, 1.95], [-0.62, 0.134, 1.03], "#b9ab8e", 0.012);
  for (let index = 0; index < 11; index++) {
    box([3.99, 0.004, 0.021], [-0.62, 0.151, 0.18 + index * 0.17], "#d1c3a5", 0).castShadow = false;
  }
  box([4.83, 0.17, 1.88], [-0.44, 1.62, -0.60], colors.walnut, 0.07);
  box([4.78, 0.07, 1.83], [-0.44, 1.73, -0.60], "#ac7b58", 0.028);
  for (const x of [-2.58, 1.72]) {
    for (const z of [-1.33, 0.1]) {
      box([0.13, 1.47, 0.14], [x, 0.82, z], colors.pine);
    }
    box([0.14, 0.12, 1.57], [x, 0.28, -0.61], colors.pine);
  }
  box([0.86, 1.34, 1.25], [1.16, 0.80, -0.60], colors.moss, 0.07);
  for (let index = 0; index < 3; index++) {
    const y = 0.39 + index * 0.39;
    box([0.76, 0.33, 0.06], [1.16, y, 0.058], colors.sage);
    box([0.25, 0.043, 0.07], [1.16, y + 0.045, 0.11], colors.brass);
  }

  // Chart drawn directly onto the monitor texture.
  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 512;
  screenCanvas.height = 320;
  const ctx = screenCanvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#172f2a";
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = "#22433b";
    ctx.fillRect(0, 0, 512, 48);
    ctx.fillStyle = "#e5f4d8";
    ctx.font = "bold 19px monospace";
    ctx.fillText("ECEM.FYI / ANALYTICS", 24, 31);
    ctx.strokeStyle = "#416359";
    ctx.lineWidth = 2;
    for (let y = 105; y <= 247; y += 35) {
      ctx.beginPath(); ctx.moveTo(32, y); ctx.lineTo(481, y); ctx.stroke();
    }
    ctx.fillStyle = "#365b4d";
    [40, 61, 54, 80, 71, 96, 110, 121, 112, 136].forEach((height, index) => {
      ctx.fillRect(37 + index * 44, 246 - height, 22, height);
    });
    ctx.strokeStyle = "#b9e59c";
    ctx.lineWidth = 5;
    ctx.beginPath();
    [200, 182, 185, 143, 156, 122, 130, 100, 108, 76].forEach((y, index) => {
      const x = 47 + index * 44;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.fillStyle = "#e2ad79";
    ctx.font = "17px monospace";
    ctx.fillText("events → models → decisions", 31, 284);
  }
  const screen = new THREE.CanvasTexture(screenCanvas);
  screen.colorSpace = THREE.SRGBColorSpace;
  const monitor = new THREE.Group();
  monitor.position.set(-0.66, 0, -0.86);
  monitor.rotation.y = 0.13;
  group.add(monitor);
  box([0.89, 0.08, 0.54], [0, 1.82, 0.03], colors.charcoal, 0.03, monitor);
  box([0.20, 0.36, 0.18], [0, 2.00, -0.07], colors.charcoal, 0.025, monitor);
  box([2.15, 1.37, 0.19], [0, 2.62, 0], colors.pine, 0.09, monitor);
  box([2.01, 1.23, 0.018], [0, 2.63, 0.10], colors.charcoal, 0.025, monitor);
  mesh(new THREE.PlaneGeometry(1.91, 1.12), new THREE.MeshBasicMaterial({ map: screen }), [0, 2.64, 0.112], monitor).castShadow = false;
  ellipsoid([0.023, 0.023, 0.01], [0.91, 2.02, 0.11], colors.brass, monitor);

  // Keyboard, lab notebook, trackpad and coffee on the workbench.
  const keyboard = new THREE.Group();
  keyboard.position.set(-0.61, 1.79, -0.12);
  keyboard.rotation.y = 0.13;
  group.add(keyboard);
  box([1.41, 0.07, 0.50], [0, 0, 0], colors.cream, 0.04, keyboard);
  const keyGrid = new THREE.InstancedMesh(new THREE.BoxGeometry(0.087, 0.025, 0.068), material("#d9cab3"), 42);
  const keyPosition = new THREE.Matrix4();
  for (let index = 0; index < 42; index++) {
    keyPosition.makeTranslation(-0.58 + (index % 14) * 0.089, 0.046, -0.145 + Math.floor(index / 14) * 0.087);
    keyGrid.setMatrixAt(index, keyPosition);
  }
  keyboard.add(keyGrid);
  box([0.58, 0.027, 0.068], [0, 0.046, 0.133], colors.sage, 0.012, keyboard);
  box([0.27, 0.019, 0.37], [0.52, 1.78, -0.01], colors.moss);
  ellipsoid([0.105, 0.056, 0.155], [0.52, 1.82, -0.01], colors.cream);
  const notebook = new THREE.Group();
  notebook.position.set(1.36, 1.80, -0.33);
  notebook.rotation.y = -0.25;
  group.add(notebook);
  box([0.61, 0.065, 0.77], [0, 0, 0], colors.cream, 0.022, notebook);
  box([0.65, 0.032, 0.81], [0, 0.04, 0], colors.lilac, 0.016, notebook);
  box([0.11, 0.008, 0.75], [-0.23, 0.058, 0], "#937ba8", 0.003, notebook);
  box([0.33, 0.009, 0.13], [0.08, 0.058, -0.16], colors.cream, 0.004, notebook);
  rod([0.26, 0.072, 0.31], [0.28, 0.072, -0.21], 0.016, colors.brass, notebook);
  cylinder(0.16, 0.12, 0.27, [-1.72, 1.90, -0.05], colors.lilac);
  cylinder(0.137, 0.137, 0.008, [-1.72, 2.038, -0.05], "#684638");
  const handle = mesh(new THREE.TorusGeometry(0.085, 0.027, 8, 16), colors.lilac, [-1.53, 1.91, -0.05]);
  handle.rotation.y = 0.28;

  // Articulated desk lamp.
  cylinder(0.24, 0.28, 0.08, [-2.40, 1.81, -1.12], colors.red);
  rod([-2.40, 1.85, -1.12], [-2.48, 2.53, -1.09], 0.043, colors.red);
  rod([-2.48, 2.53, -1.09], [-1.95, 2.92, -0.94], 0.039, colors.red);
  ellipsoid([0.075, 0.075, 0.075], [-2.48, 2.53, -1.09], colors.brass);
  const shade = cylinder(0.13, 0.31, 0.26, [-1.82, 2.90, -0.91], colors.red);
  shade.rotation.z = -0.32;
  ellipsoid([0.19, 0.043, 0.19], [-1.86, 2.77, -0.91], new THREE.MeshBasicMaterial({ color: "#fff0ba" }));

  // Chair faces the screen. The open side keeps the desk surface visible.
  const chair = new THREE.Group();
  chair.position.set(-1.11, 0, 1.06);
  chair.rotation.y = 0.28;
  group.add(chair);
  cylinder(0.065, 0.095, 0.55, [0, 0.46, 0], colors.pine, chair);
  for (let index = 0; index < 5; index++) {
    const angle = index * Math.PI * 2 / 5;
    const tip: Point = [Math.cos(angle) * 0.49, 0.21, Math.sin(angle) * 0.49];
    rod([0, 0.25, 0], tip, 0.036, colors.pine, chair);
    ellipsoid([0.08, 0.07, 0.08], tip, colors.charcoal, chair);
  }
  box([0.95, 0.22, 0.83], [0, 0.82, 0], colors.clay, 0.105, chair);
  rod([0, 0.80, 0.31], [0, 1.32, 0.44], 0.05, colors.pine, chair);
  const backrest = box([0.89, 0.62, 0.17], [0, 1.38, 0.43], colors.clay, 0.084, chair);
  backrest.rotation.x = -0.14;
  for (const x of [-0.48, 0.48]) {
    rod([x, 0.79, 0.04], [x, 1.07, 0.10], 0.039, colors.pine, chair);
    box([0.13, 0.06, 0.48], [x, 1.1, 0.03], colors.charcoal, 0.03, chair);
  }

  // Side table and live event console.
  box([1.01, 0.12, 1.02], [2.31, 1.08, 0.93], colors.walnut, 0.055);
  for (const x of [1.93, 2.69]) {
    for (const z of [0.55, 1.31]) {
      box([0.095, 0.94, 0.095], [x, 0.55, z], colors.walnut);
    }
  }
  const console = new THREE.Group();
  console.position.set(2.28, 0, 0.94);
  console.rotation.y = -0.14;
  group.add(console);
  box([0.70, 0.56, 0.53], [0, 1.43, 0], colors.sage, 0.075, console);
  box([0.58, 0.32, 0.033], [0, 1.48, 0.267], colors.pine, 0.028, console);
  const waveform: Point[] = [[-0.23, 1.45, 0.289], [-0.16, 1.45, 0.289], [-0.11, 1.56, 0.289], [-0.050, 1.39, 0.289], [0.02, 1.55, 0.289], [0.08, 1.46, 0.289], [0.23, 1.46, 0.289]];
  const signal = new THREE.MeshBasicMaterial({ color: "#c7ec9d" });
  for (let index = 1; index < waveform.length; index++) {
    rod(waveform[index - 1], waveform[index], 0.011, signal, console);
  }
  for (const x of [-0.19, -0.07, 0.21]) {
    ellipsoid([0.028, 0.028, 0.013], [x, 1.253, 0.273], colors.brass, console);
  }

  // Stacked books on the lower sideboard.
  box([1.02, 1.09, 0.92], [3.22, 0.64, -1.34], colors.moss, 0.055);
  box([1.12, 0.13, 0.97], [3.22, 1.22, -1.34], colors.walnut, 0.06);
  [colors.red, colors.sage, colors.lilac].forEach((color, index) => {
    const book = new THREE.Group();
    book.position.set(3.20, 1.31 + index * 0.106, -1.31);
    book.rotation.y = [0.15, -0.21, 0.24][index];
    group.add(book);
    box([0.71, 0.09, 0.54], [0, 0, 0], color, 0.022, book);
    box([0.61, 0.052, 0.012], [0.024, 0, 0.271], colors.cream, 0, book);
  });

  function plant(x: number, y: number, z: number, scale: number) {
    const pot = new THREE.Group();
    pot.position.set(x, y, z);
    pot.scale.setScalar(scale);
    group.add(pot);
    cylinder(0.25, 0.175, 0.29, [0, 0.145, 0], colors.clay, pot);
    cylinder(0.263, 0.263, 0.066, [0, 0.275, 0], colors.red, pot);
    cylinder(0.232, 0.232, 0.015, [0, 0.309, 0], colors.walnut, pot);
    for (let index = 0; index < 7; index++) {
      const angle = index * 2.39;
      const tip: Point = [Math.cos(angle) * 0.35, 0.55 + (index % 3) * 0.19, Math.sin(angle) * 0.35];
      rod([0, 0.29, 0], tip, 0.018, colors.moss, pot);
      const leaf = ellipsoid([0.10, 0.24, 0.046], tip, index % 2 ? colors.sage : colors.moss, pot);
      leaf.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(...tip).sub(new THREE.Vector3(0, 0.29, 0)).normalize(),
      );
    }
  }
  plant(2.51, 2.72, -1.99, 0.65);
  plant(-3.31, 0.09, 0.53, 1.26);

  return group;
}
