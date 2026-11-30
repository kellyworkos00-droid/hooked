'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { buildModel, disposeTree, softShadow, type ModelKey } from '@/lib/three/models';
import { createStage, frame, prefersReducedMotion, runWhileVisible, webglWorks } from '@/lib/three/stage';

type Api = { rebuild: (style: ModelKey, main: string, accent: string) => void; setScale: (scale: number) => void };

/** The hat being designed, in 3D. Drag to turn it; it turns by itself when left alone. */
export function MakerView({ style, main, accent, scale, label }: { style: ModelKey; main: string; accent: string; scale: number; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef<Api | null>(null);
  const latest = useRef({ style, main, accent, scale });
  latest.current = { style, main, accent, scale };

  useEffect(() => {
    const canvas = canvasRef.current;
    const holder = canvas?.parentElement;
    if (!canvas || !holder) return;
    if (!webglWorks()) {
      document.documentElement.classList.add('no-webgl');
      return;
    }
    const reduce = prefersReducedMotion();
    const { renderer, scene, camera, dispose } = createStage(canvas);

    const controls = new OrbitControls(camera, canvas);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.autoRotate = !reduce;
    controls.autoRotateSpeed = 1.6;
    let idle: ReturnType<typeof setTimeout> | undefined;
    controls.addEventListener('start', () => {
      controls.autoRotate = false;
      clearTimeout(idle);
    });
    controls.addEventListener('end', () => {
      clearTimeout(idle);
      if (!reduce) idle = setTimeout(() => (controls.autoRotate = true), 4000);
    });

    let model: THREE.Object3D | null = null;
    let fitted = { centre: new THREE.Vector3(0, 0.1, 0), dist: 7 };
    let size = latest.current.scale;
    let pop = 1;

    // Framed at the largest size, so the sizes read as bigger and smaller.
    const refit = () => {
      if (!model) return;
      const s = model.scale.x;
      model.scale.setScalar(1.06);
      fitted = frame(camera, model, 1.22);
      model.scale.setScalar(s);
      const dir = camera.position.clone().sub(controls.target);
      if (dir.lengthSq() < 0.01) dir.set(0.35, 0.45, 1);
      dir.setLength(fitted.dist);
      controls.target.copy(fitted.centre);
      camera.position.copy(fitted.centre).add(dir);
    };

    const view = {
      animating: true,
      dirty: true,
      update(dt: number) {
        if (model && pop < 1) {
          pop = Math.min(1, pop + dt * 1.8);
          model.scale.setScalar(size * (0.86 + 0.14 * pop) * (1 + Math.sin(pop * Math.PI) * 0.06));
        }
        controls.update(dt);
      },
      render() {
        renderer.render(scene, camera);
        holder.classList.add('live');
      },
    };
    controls.addEventListener('change', () => (view.dirty = true));

    let built = '';
    api.current = {
      rebuild(styleKey, mainHex, accentHex) {
        // The first render asks twice (mount and the props effect): build once.
        const key = `${styleKey}|${mainHex}|${accentHex}`;
        if (key === built) return;
        built = key;
        if (model) {
          scene.remove(model);
          disposeTree(model);
        }
        model = buildModel(styleKey, mainHex, accentHex);
        // A soft shadow under it, as part of the model so it grows and shrinks with the size.
        const box = new THREE.Box3().setFromObject(model);
        const shadow = softShadow(Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * 0.55, 0.26);
        shadow.position.set((box.min.x + box.max.x) / 2 - model.position.x, box.min.y - model.position.y - 0.02, (box.min.z + box.max.z) / 2 - model.position.z);
        model.add(shadow);
        model.scale.setScalar(size);
        scene.add(model);
        refit();
        pop = reduce ? 1 : 0;
        view.dirty = true;
      },
      setScale(next) {
        size = next;
        pop = reduce ? 1 : 0;
        if (model && reduce) model.scale.setScalar(size);
        view.dirty = true;
      },
    };

    const resize = () => {
      const w = holder.clientWidth, h = holder.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      refit();
      view.dirty = true;
    };

    camera.position.set(2.45, 3.15, 7);
    const now = latest.current;
    api.current.rebuild(now.style, now.main, now.accent);
    resize();
    const sized = new ResizeObserver(resize);
    sized.observe(holder);
    const stop = runWhileVisible(holder, view);

    return () => {
      stop();
      sized.disconnect();
      clearTimeout(idle);
      controls.dispose();
      if (model) disposeTree(model);
      dispose();
      api.current = null;
    };
  }, []);

  useEffect(() => {
    api.current?.rebuild(style, main, accent);
  }, [style, main, accent]);

  useEffect(() => {
    api.current?.setScale(scale);
  }, [scale]);

  return <canvas ref={canvasRef} role="img" aria-label={label} />;
}
