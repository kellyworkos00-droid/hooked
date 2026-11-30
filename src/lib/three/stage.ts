import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** Can this phone draw 3D at all? */
export function webglWorks() {
  try {
    const c = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A renderer, a softly lit scene and a camera. */
export function createStage(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environment = environment;
  scene.environmentIntensity = 0.45;
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0xd8c8b2, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd9cf, 1.1);
  rim.position.set(-4, 2, -3);
  scene.add(rim);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const dispose = () => {
    environment.dispose();
    renderer.dispose();
  };
  return { renderer, scene, camera, dispose };
}

/** How far back the camera must sit for an object to fill the view, whatever the screen's shape. */
export function frame(camera: THREE.PerspectiveCamera, object: THREE.Object3D, margin = 1.25) {
  const sphere = new THREE.Box3().setFromObject(object).getBoundingSphere(new THREE.Sphere());
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const fit = Math.min(vFov, 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect));
  return { centre: sphere.center.clone(), dist: (sphere.radius * margin) / Math.sin(fit / 2) };
}

export type View = {
  /** Keep drawing every frame (false: only when something changed). */
  animating: boolean;
  dirty: boolean;
  update: (dt: number, elapsed: number) => void;
  render: () => void;
};

/** Draws a view while it is on screen and the tab is open. Returns stop(). */
export function runWhileVisible(element: Element, view: View) {
  let visible = true;
  let frameId = 0;
  let elapsed = 0;
  const clock = new THREE.Clock();
  const seen = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) view.dirty = true;
    },
    { rootMargin: '80px' }
  );
  seen.observe(element);
  const tick = () => {
    frameId = requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (document.hidden || !visible) return;
    elapsed += dt;
    if (!view.animating && !view.dirty) return;
    view.update(dt, elapsed);
    view.render();
    view.dirty = false;
  };
  tick();
  return () => {
    cancelAnimationFrame(frameId);
    seen.disconnect();
  };
}
