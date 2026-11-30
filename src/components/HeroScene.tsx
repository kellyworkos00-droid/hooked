'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

import { ballWithHooks, beanie, disposeTree, yarn } from '@/lib/three/models';
import { createStage, frame, prefersReducedMotion, runWhileVisible, webglWorks } from '@/lib/three/stage';
import { plyTex } from '@/lib/three/textures';

/**
 * The welcome: a red yarn ball with its two hooks (like the logo), and a loose
 * strand running into a cream beanie. It turns slowly, leans towards the
 * pointer, and swings round as the page scrolls.
 */
export function HeroScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const holder = canvas?.parentElement;
    if (!canvas || !holder) return;
    if (!webglWorks()) {
      document.documentElement.classList.add('no-webgl');
      return;
    }
    const reduce = prefersReducedMotion();
    const hero = holder.closest('section');
    const { renderer, scene, camera, dispose } = createStage(canvas);

    const all = new THREE.Group();
    scene.add(all);
    const ball = ballWithHooks('#c8283b');
    all.add(ball);
    const hat = beanie('#f3e9d8', '#c8283b');
    hat.scale.setScalar(0.62);
    all.add(hat);
    // From the bottom of the ball (on its spin axis, so it stays put) into the hat.
    const strand = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.95, 0.02),
      new THREE.Vector3(0.15, -1.45, 0.25),
      new THREE.Vector3(0.75, -1.85, 0.55),
      new THREE.Vector3(1.5, -1.75, 0.55),
      new THREE.Vector3(2.0, -1.5, 0.4),
      new THREE.Vector3(2.15, -1.3, 0.35),
    ]);
    all.add(new THREE.Mesh(new THREE.TubeGeometry(strand, 120, 0.032, 8), yarn('#c8283b', plyTex(60, 1), 2)));

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    let base = { centre: new THREE.Vector3(), dist: 8 };
    const resize = () => {
      const w = holder.clientWidth, h = holder.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Narrow screens: the hat tucks in under the ball.
      const narrow = camera.aspect < 0.95;
      hat.position.set(narrow ? 1.45 : 2.15, narrow ? -1.25 : -1.05, 0.35);
      camera.fov = narrow ? 36 : 32;
      camera.updateProjectionMatrix();
      base = frame(camera, all, narrow ? 1.08 : 1.15);
      view.dirty = true;
    };

    const view = {
      animating: !reduce,
      dirty: true,
      update(dt: number, t: number) {
        pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
        pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
        const progress = hero ? Math.min(1, window.scrollY / Math.max(1, hero.offsetHeight)) : 0;
        if (!reduce) {
          ball.rotation.y += dt * 0.35;
          hat.rotation.y = Math.sin(t * 0.7) * 0.5;
          all.position.y = Math.sin(t * 0.9) * 0.06 + progress * 0.8;
        }
        all.rotation.y = pointer.x * 0.35 + progress * 0.9;
        all.rotation.x = pointer.y * 0.12 + progress * 0.25;
        camera.position.set(base.centre.x, base.centre.y + 0.2, base.centre.z + base.dist);
        camera.lookAt(base.centre);
      },
      render: () => renderer.render(scene, camera),
    };

    resize();
    const sized = new ResizeObserver(resize);
    sized.observe(holder);
    const stop = runWhileVisible(holder, view);

    return () => {
      stop();
      sized.disconnect();
      window.removeEventListener('pointermove', onPointer);
      disposeTree(all);
      dispose();
    };
  }, []);

  return (
    <div className="stage" aria-hidden="true">
      <canvas ref={canvasRef} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="fallback" src="/logo.png" alt="" />
      <span className="hint">Move your finger or mouse ✦</span>
    </div>
  );
}
