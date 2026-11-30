'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

import { ballWithHooks, beanie, disposeTree, miniYarn, pompom, softShadow, yarn } from '@/lib/three/models';
import { createStage, frame, prefersReducedMotion, runWhileVisible, webglWorks } from '@/lib/three/stage';
import { plyMaps } from '@/lib/three/textures';

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** A little overshoot, like something soft landing. */
const easeBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

/**
 * The welcome. A red yarn ball with its two hooks (like the logo). On arrival
 * the yarn unwinds from the ball, runs across, and a beanie pops out of the
 * end of it. Small pom-poms and yarn balls drift behind. It turns slowly,
 * leans towards the pointer and swings round as the page scrolls.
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

    /* ------------------------------------------------ the main pieces */
    const all = new THREE.Group();
    scene.add(all);
    const ball = ballWithHooks('#c8283b');
    all.add(ball);
    const hatPivot = new THREE.Group();
    const hat = beanie('#f3e9d8', '#c8283b');
    hatPivot.add(hat);
    all.add(hatPivot);

    // From the bottom of the ball (on its spin axis, so it stays put) into the hat.
    const strandGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.95, 0.02),
        new THREE.Vector3(0.15, -1.45, 0.25),
        new THREE.Vector3(0.75, -1.85, 0.55),
        new THREE.Vector3(1.5, -1.75, 0.55),
        new THREE.Vector3(2.0, -1.5, 0.4),
        new THREE.Vector3(2.15, -1.3, 0.35),
      ]),
      120,
      0.032,
      8
    );
    const strandIndices = strandGeo.index!.count;
    const perSegment = 8 * 6;
    all.add(new THREE.Mesh(strandGeo, yarn('#c8283b', plyMaps(60, 1), 1.2)));

    const ballShadow = softShadow(1.45, 0.2);
    ballShadow.position.set(0.1, -2.05, 0);
    all.add(ballShadow);
    const hatShadow = softShadow(1.0, 0.2);
    all.add(hatShadow);

    /* ------------------------------------------------ the drifting bits behind */
    const drift = new THREE.Group();
    scene.add(drift);
    const pastel = ['#f2b8c2', '#8ec5e8', '#a8dcc6', '#f6c945', '#b9a3de', '#f3e9d8', '#f2b8c2'];
    const spots: [number, number, number][] = [
      [-3.6, 1.9, -3.2], [4.4, 2.2, -4], [-4.2, -1.6, -3.6], [4.8, -0.6, -3.4], [-1.6, 2.9, -4.4], [2.2, 2.9, -3.8], [0.8, -2.9, -4.2],
    ];
    const bits = spots.map(([x, y, z], i) => {
      const piece = i % 2 === 0 ? pompom(pastel[i], 0.26, 110, 40 + i) : miniYarn(pastel[i], 0.24);
      piece.position.set(x, y, z);
      piece.userData = { y, phase: i * 1.3, spin: (i % 3) * 0.15 + 0.12 };
      drift.add(piece);
      return piece;
    });

    /* ------------------------------------------------ pointer and size */
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    let base = { centre: new THREE.Vector3(), dist: 8 };
    let narrow = false;
    const placeHat = () => {
      hatPivot.position.set(narrow ? 1.45 : 2.15, narrow ? -1.25 : -1.05, 0.35);
      hatShadow.position.set(hatPivot.position.x, -2.05, hatPivot.position.z);
    };
    const resize = () => {
      const w = holder.clientWidth, h = holder.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Narrow screens: the hat tucks in under the ball.
      narrow = camera.aspect < 0.95;
      placeHat();
      camera.fov = narrow ? 36 : 32;
      camera.updateProjectionMatrix();
      // Framed with everything in its final place.
      hat.scale.setScalar(0.62);
      strandGeo.setDrawRange(0, Infinity);
      base = frame(camera, all, narrow ? 1.08 : 1.15);
      view.dirty = true;
    };

    /* ------------------------------------------------ the arrival */
    const UNWIND = 1.5, POP = 0.7, START = 0.35;
    let shown = false;

    const view = {
      animating: true,
      dirty: true,
      update(dt: number, t: number) {
        // Arrival: the yarn runs out of the ball, then the hat pops out of its end.
        const u = reduce ? 1 : Math.min(1, Math.max(0, (t - START) / UNWIND));
        const p = reduce ? 1 : Math.min(1, Math.max(0, (t - START - UNWIND * 0.85) / POP));
        strandGeo.setDrawRange(0, Math.max(0, Math.floor((strandIndices / perSegment) * easeOut(u))) * perSegment);
        hat.scale.setScalar(0.62 * (p === 0 ? 0.0001 : easeBack(p)));
        hatShadow.scale.setScalar(Math.max(0.0001, Math.min(1, p * 1.2)));

        pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
        pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
        const progress = hero ? Math.min(1, window.scrollY / Math.max(1, hero.offsetHeight)) : 0;
        if (!reduce) {
          ball.rotation.y += dt * 0.35;
          hat.rotation.y = Math.sin(t * 0.7) * 0.5;
          all.position.y = Math.sin(t * 0.9) * 0.06 + progress * 0.8;
          for (const b of bits) {
            const d = b.userData as { y: number; phase: number; spin: number };
            b.position.y = d.y + Math.sin(t * 0.6 + d.phase) * 0.18;
            b.rotation.y += dt * d.spin;
            b.rotation.x += dt * d.spin * 0.5;
          }
        }
        all.rotation.y = pointer.x * 0.35 + progress * 0.9;
        all.rotation.x = pointer.y * 0.12 + progress * 0.25;
        // The background moves less than the front: depth.
        drift.position.set(-pointer.x * 0.35, pointer.y * 0.2 + progress * 1.4, 0);
        camera.position.set(base.centre.x, base.centre.y + 0.2, base.centre.z + base.dist);
        camera.lookAt(base.centre);
        // After the arrival, nothing moves under reduced motion.
        if (reduce && t > 0.1) view.animating = false;
      },
      render() {
        renderer.render(scene, camera);
        if (!shown) {
          shown = true;
          holder.classList.add('live');
        }
      },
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
      disposeTree(drift);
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
