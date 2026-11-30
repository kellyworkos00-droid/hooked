'use client';

import { useEffect, useState } from 'react';
import * as THREE from 'three';

import { buildModel, disposeTree, type ModelKey } from '@/lib/three/models';
import { createStage, frame, webglWorks } from '@/lib/three/stage';

/**
 * A product card's picture, drawn once by the same 3D code and kept as an
 * image. One hidden renderer draws them all in turn, then lets go of the GPU.
 */

type Job = { model: ModelKey; main: string; accent: string; done: (src: string) => void; cancelled: boolean };
const queue: Job[] = [];
let busy = false;

function drawNext(stage: ReturnType<typeof createStage>, canvas: HTMLCanvasElement) {
  const job = queue.shift();
  if (!job) {
    busy = false;
    stage.dispose();
    stage.renderer.forceContextLoss();
    return;
  }
  if (!job.cancelled) {
    const model = buildModel(job.model, job.main, job.accent);
    stage.scene.add(model);
    const fit = frame(stage.camera, model, 1.12);
    stage.camera.position.copy(fit.centre).add(new THREE.Vector3(0.45, 0.42, 1).setLength(fit.dist));
    stage.camera.lookAt(fit.centre);
    stage.renderer.render(stage.scene, stage.camera);
    job.done(canvas.toDataURL('image/png'));
    stage.scene.remove(model);
    disposeTree(model);
  }
  const later = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 60));
  later(() => drawNext(stage, canvas));
}

function draw(job: Job) {
  queue.push(job);
  if (busy) return;
  busy = true;
  const canvas = document.createElement('canvas');
  const stage = createStage(canvas);
  stage.renderer.setPixelRatio(1);
  stage.renderer.setSize(560, 420, false);
  stage.camera.aspect = 560 / 420;
  stage.camera.updateProjectionMatrix();
  const later = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
  later(() => drawNext(stage, canvas));
}

export function ProductPicture({ model, main, accent, alt }: { model: ModelKey; main: string; accent: string; alt: string }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!webglWorks()) return;
    const job: Job = { model, main, accent, done: setSrc, cancelled: false };
    draw(job);
    return () => {
      job.cancelled = true;
    };
  }, [model, main, accent]);

  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img className="ready" src={src} alt={alt} width={560} height={420} /> : <span className="sr-only">{alt}</span>;
}
