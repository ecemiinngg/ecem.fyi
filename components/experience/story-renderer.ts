import * as THREE from "three";
import { acquisitionArt, attributionArt, eventsArt, reportArt } from "./chapter-art";

const arrangements = [
  { x: 0.47, y: 0.05, smallY: -2.30, mobileExtent: 4.80, scale: 1.34, rotation: [0.20, -0.44, -0.12] },
  { x: -0.42, y: -0.05, smallY: 3.05, mobileExtent: 5.15, scale: 1.28, rotation: [0.35, -0.31, -0.09] },
  { x: 0.46, y: 0.02, smallY: 3.13, mobileExtent: 4.70, scale: 1.28, rotation: [0.14, -0.35, -0.12] },
  { x: 0.43, y: 0.04, smallY: 2.92, mobileExtent: 4.90, scale: 1.50, rotation: [0.20, -0.41, -0.10] },
];

export function mountStory(canvas: HTMLCanvasElement, onReady: () => void, onUnavailable: () => void) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) throw new Error("WebGL 2 is unavailable");

  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 70);
  camera.position.z = 16;
  const fill = new THREE.DirectionalLight("#dbe7ff", 1.1);
  fill.position.set(-5, 3, 4);
  const key = new THREE.DirectionalLight("#fff8f1", 2.3);
  key.position.set(5, 5, 6);
  const edge = new THREE.DirectionalLight("#c9c1ff", 0.9);
  edge.position.set(7, -3, -5);
  scene.add(new THREE.HemisphereLight("#f5f4ff", "#888bbd", 1.24), fill, key, edge);

  const artworks = [acquisitionArt(), attributionArt(), reportArt(), eventsArt()];
  artworks.forEach((art) => scene.add(art));

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let progress = 0;
  let goal = 0;
  let width = 0;
  let height = 0;
  let halfWidth = 1;
  let frame = 0;
  let hasDrawn = false;
  const halfHeight = 5.2;
  const cursor = new THREE.Vector2();
  const cursorGoal = cursor.clone();

  function draw() {
    frame = 0;
    if (!width || !height) return;
    const reduced = motion.matches;
    progress += (goal - progress) * (reduced ? 1 : 0.17);
    cursor.lerp(cursorGoal, reduced ? 1 : 0.14);
    const chapter = THREE.MathUtils.clamp(Math.round(progress), 0, artworks.length - 1);
    const local = reduced ? 0 : progress - chapter;
    const art = artworks[chapter];
    const place = arrangements[chapter];
    const compact = width <= 760;
    const layoutScale = compact
      ? Math.min(0.62, halfWidth / place.mobileExtent)
      : Math.min(1, halfWidth / 7.9);
    artworks.forEach((item, index) => { item.visible = chapter === index; });
    art.position.set(
      (compact ? 0 : halfWidth * place.x) - local * (compact ? 0.65 : 1.25) + cursor.x * 0.13,
      (compact ? place.smallY : place.y) + local * 1.53 + cursor.y * 0.12,
      local * -1.7,
    );
    art.scale.setScalar(place.scale * layoutScale * (1 - Math.abs(local) * 0.30));
    art.rotation.set(
      place.rotation[0] + local * 0.40 - cursor.y * 0.09,
      place.rotation[1] + local * 1.57 + cursor.x * 0.16,
      place.rotation[2] - local * 0.30,
    );
    canvas.style.opacity = String(reduced ? 1 : 1 - THREE.MathUtils.smoothstep(Math.abs(local), 0.32, 0.51));
    renderer.render(scene, camera);

    if (!hasDrawn) {
      hasDrawn = true;
      onReady();
    }
    if (Math.abs(progress - goal) > 0.002 || cursor.distanceToSquared(cursorGoal) > 0.00004) queueDraw();
  }

  function queueDraw() {
    if (!frame) frame = window.requestAnimationFrame(draw);
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    if (!width || !height) return;
    halfWidth = halfHeight * (width / height);
    camera.left = -halfWidth;
    camera.right = halfWidth;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    queueDraw();
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  canvas.addEventListener("webglcontextlost", onUnavailable);
  motion.addEventListener("change", queueDraw);
  resize();

  return {
    setProgress(position: number) {
      if (!hasDrawn) progress = position;
      goal = position;
      queueDraw();
    },
    movePointer(x: number, y: number) {
      if (motion.matches) return;
      cursorGoal.set(x, y);
      queueDraw();
    },
    dispose() {
      resizeObserver.disconnect();
      window.cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", onUnavailable);
      motion.removeEventListener("change", queueDraw);
      const materials = new Set<THREE.Material>();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach((material) => materials.add(material));
          } else {
            materials.add(object.material);
          }
        }
      });
      materials.forEach((material) => material.dispose());
      renderer.dispose();
    },
  };
}
