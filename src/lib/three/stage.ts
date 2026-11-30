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
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environment = environment;
  scene.environmentIntensity = 0.55;
  // Studio light, warm: a soft sky, a key from above right, a fill from the
  // left so the shadow side still shows its stitches, and a rose rim behind.
  scene.add(new THREE.HemisphereLight(0xfff4e6, 0xd9c4ad, 1.0));
  const key = new THREE.DirectionalLight(0xfff3e8, 2.3);
  key.position.set(3.5, 5, 4.5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xe8f0ff, 0.7);
  fill.position.set(-5, 1.5, 3);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffc9c0, 1.4);
  rim.position.set(-3, 3, -5);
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
