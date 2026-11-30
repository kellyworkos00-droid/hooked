// Builds every model with a fake canvas: catches errors and counts what a phone must draw.
const ctx: any = new Proxy({}, {
  get: (_t, k) => {
    if (k === 'createImageData') return (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) });
    if (k === 'createRadialGradient' || k === 'createLinearGradient') return () => ({ addColorStop() {} });
    return () => {};
  },
  set: () => true,
});
(globalThis as any).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };

const THREE = await import('three');
const { buildModel, disposeTree } = await import('../src/lib/three/models.ts');
for (const key of ['beanie', 'bear', 'earflap', 'bucket', 'scarf', 'ball'] as const) {
  const t0 = performance.now();
  const m = buildModel(key, '#c8283b', '#f3e9d8');
  const ms = performance.now() - t0;
  let draws = 0, tris = 0, bad = 0;
  m.traverse((o: any) => {
    if (!o.isMesh) return;
    draws++;
    const g = o.geometry;
    tris += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1);
    const p = g.attributes.position.array as Float32Array;
    for (let i = 0; i < p.length; i++) if (!Number.isFinite(p[i])) { bad++; break; }
  });
  const size = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3());
  console.log(key.padEnd(8), 'draws', String(draws).padStart(3), ' triangles', String(Math.round(tris)).padStart(7), ' built in', ms.toFixed(0).padStart(4), 'ms', ' size', size.toArray().map((v: number) => v.toFixed(2)).join('x'), bad ? ' NaN!' : '');
  disposeTree(m);
}
