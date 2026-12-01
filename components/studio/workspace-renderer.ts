import * as THREE from "three";
import { createWorkspace, hotspots } from "./workspace-model";

const cameras = {
  overview: { angle: 0.51, pitch: 0.48, width: 10.6, focus: [0, 1.53, 0] },
  projects: { angle: 0.23, pitch: 0.39, width: 6.25, focus: [-0.63, 2.03, -0.41] },
  blog: { angle: 0.39, pitch: 0.43, width: 6.05, focus: [2.04, 2.02, -1.37] },
  sandbox: { angle: 0.57, pitch: 0.48, width: 5.45, focus: [1.43, 1.38, 0.36] },
};

export type StudioView = keyof typeof cameras;
export type Hotspot = Exclude<StudioView, "overview">;

type RenderOptions = {
  markers: Record<Hotspot, HTMLAnchorElement | null>;
  onReady: () => void;
  onUnavailable: () => void;
};

export function mountWorkspace(layer: HTMLDivElement, { markers, onReady, onUnavailable }: RenderOptions) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.setClearColor(0, 0);
  renderer.domElement.setAttribute("aria-hidden", "true");
  layer.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera();
  camera.near = 0.1;
  camera.far = 75;
  const workspace = createWorkspace();
  scene.add(workspace);

  const sky = new THREE.HemisphereLight("#fff4de", "#88816d", 2.0);
  const sun = new THREE.DirectionalLight("#fff2d9", 2.3);
  sun.position.set(-4.4, 8, 5.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -8;
  sun.shadow.camera.right = 8;
  sun.shadow.camera.top = 8;
  sun.shadow.camera.bottom = -8;
  sun.shadow.camera.far = 28;
  sun.shadow.normalBias = 0.045;
  sun.shadow.bias = -0.0003;
  sun.shadow.radius = 3;
  const fill = new THREE.DirectionalLight("#d7e8ec", 0.6);
  fill.position.set(6, 4, -2);
  scene.add(sky, sun, fill);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.ShadowMaterial({ opacity: 0.22 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.29;
  floor.receiveShadow = true;
  scene.add(floor);

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let view: StudioView = "overview";
  let angle = cameras.overview.angle;
  let targetAngle = angle;
  let pitch = cameras.overview.pitch;
  let viewWidth = cameras.overview.width;
  const focus = new THREE.Vector3().fromArray(cameras.overview.focus);
  const targetFocus = focus.clone();
  const projected = new THREE.Vector3();
  let frame = 0;
  let aspect = 1;
  let drag: { pointer: number; x: number } | null = null;
  let firstFrame = true;

  function draw() {
    frame = 0;
    const target = cameras[view];
    const ease = motion.matches ? 1 : 0.16;
    angle += (targetAngle - angle) * ease;
    pitch += (target.pitch - pitch) * ease;
    viewWidth += (target.width - viewWidth) * ease;
    focus.lerp(targetFocus, ease);
    const radius = 15;
    camera.position.set(
      focus.x + Math.sin(angle) * Math.cos(pitch) * radius,
      focus.y + Math.sin(pitch) * radius,
      focus.z + Math.cos(angle) * Math.cos(pitch) * radius,
    );
    camera.lookAt(focus);
    const halfWidth = viewWidth / 2 * Math.max(1, aspect / 1.38);
    camera.left = -halfWidth;
    camera.right = halfWidth;
    camera.top = halfWidth / aspect;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);

    for (const marker of Object.keys(markers) as Hotspot[]) {
      const element = markers[marker];
      if (!element) continue;
      projected.copy(hotspots[marker]).project(camera);
      element.style.left = `${(projected.x + 1) * 50}%`;
      element.style.top = `${(1 - projected.y) * 50}%`;
      element.hidden = (view !== "overview" && marker !== view) || Math.abs(projected.x) > 0.88 || Math.abs(projected.y) > 0.80;
    }

    if (firstFrame) {
      firstFrame = false;
      onReady();
    }

    const remaining = Math.abs(angle - targetAngle) + Math.abs(pitch - target.pitch)
      + Math.abs(viewWidth - target.width) + focus.distanceTo(targetFocus);
    if (remaining > 0.002) requestDraw();
  }

  function requestDraw() {
    if (!frame) frame = window.requestAnimationFrame(draw);
  }

  function resize() {
    const { clientWidth, clientHeight } = layer;
    if (!clientWidth || !clientHeight) return;
    aspect = clientWidth / clientHeight;
    renderer.setSize(clientWidth, clientHeight, false);
    requestDraw();
  }

  function startDrag(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { pointer: event.pointerId, x: event.clientX };
    layer.setPointerCapture(event.pointerId);
  }

  function rotate(delta: number) {
    targetAngle = THREE.MathUtils.clamp(targetAngle + delta, -0.52, 0.91);
    requestDraw();
  }

  function moveDrag(event: PointerEvent) {
    if (drag?.pointer !== event.pointerId) return;
    rotate((drag.x - event.clientX) * 0.006);
    drag.x = event.clientX;
  }

  function endDrag(event: PointerEvent) {
    if (drag?.pointer === event.pointerId) drag = null;
  }

  const observer = new ResizeObserver(resize);
  observer.observe(layer);
  layer.addEventListener("pointerdown", startDrag);
  layer.addEventListener("pointermove", moveDrag);
  layer.addEventListener("lostpointercapture", endDrag);
  renderer.domElement.addEventListener("webglcontextlost", onUnavailable);
  resize();

  function dispose() {
    observer.disconnect();
    window.cancelAnimationFrame(frame);
    layer.removeEventListener("pointerdown", startDrag);
    layer.removeEventListener("pointermove", moveDrag);
    layer.removeEventListener("lostpointercapture", endDrag);
    renderer.domElement.removeEventListener("webglcontextlost", onUnavailable);
    const surfaces = new Set<THREE.Material>();
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const material = object.material as THREE.Material | THREE.Material[];
        for (const surface of Array.isArray(material) ? material : [material]) surfaces.add(surface);
      }
    });
    for (const surface of surfaces) {
      if (surface instanceof THREE.MeshBasicMaterial) surface.map?.dispose();
      surface.dispose();
    }
    sun.shadow.map?.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }

  return {
    rotate,
    select(next: StudioView) {
      view = next;
      targetAngle = cameras[next].angle;
      targetFocus.fromArray(cameras[next].focus);
      requestDraw();
    },
    dispose,
  };
}
