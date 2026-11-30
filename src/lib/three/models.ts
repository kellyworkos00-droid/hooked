import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { plyTex, ribTex, stitchTex, stripesTex } from './textures';

/**
 * Every 3D piece on the site, built in code: no model files to download.
 * Hats are lathed (a profile spun round), yarn is tubes, pom-poms are a few
 * hundred fibres drawn in one go.
 */

export type ModelKey = 'beanie' | 'bear' | 'earflap' | 'bucket' | 'scarf' | 'ball';

/** A seeded random, so the same yarn ball and pom-poms come out every time. */
function seeded(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function unit(rnd: () => number) {
  const z = rnd() * 2 - 1;
  const a = rnd() * Math.PI * 2;
  const r = Math.sqrt(1 - z * z);
  return new THREE.Vector3(r * Math.cos(a), z, r * Math.sin(a));
}

export function yarn(color: string, bump: THREE.Texture | null, bumpScale = 1.6) {
  const c = new THREE.Color(color);
  return new THREE.MeshPhysicalMaterial({
    color: c,
    roughness: 0.9,
    metalness: 0,
    sheen: 0.6,
    sheenRoughness: 0.7,
    sheenColor: c.clone().lerp(new THREE.Color('#ffffff'), 0.5),
    bumpMap: bump,
    bumpScale,
    side: THREE.DoubleSide,
  });
}

const lathe = (pts: [number, number][], segs = 72) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), segs);

export function yarnBall(color: string, R = 1, seed = 7) {
  const rnd = seeded(seed);
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.9, 40, 28), yarn(color, plyTex(10, 6), 1)));
  // Bands of parallel wraps, each band going round a different way: how a real ball looks.
  const strands: THREE.BufferGeometry[] = [];
  for (let b = 0; b < 10; b++) {
    const axis = unit(rnd);
    const helper = Math.abs(axis.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const u = new THREE.Vector3().crossVectors(axis, helper).normalize();
    const v = new THREE.Vector3().crossVectors(axis, u);
    for (let k = -2; k <= 2; k++) {
      const off = k * R * 0.07;
      const rr = Math.sqrt(Math.max(0.01, (R * 0.955) ** 2 - off * off)) + rnd() * R * 0.02;
      const centre = axis.clone().multiplyScalar(off);
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        pts.push(centre.clone().addScaledVector(u, Math.cos(a) * rr).addScaledVector(v, Math.sin(a) * rr));
      }
      strands.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, R * 0.034, 6, true));
    }
  }
  // One shape for all 50 strands: one draw on the phone instead of fifty.
  g.add(new THREE.Mesh(mergeGeometries(strands), yarn(color, plyTex(70, 1), 2)));
  strands.forEach((geo) => geo.dispose());
  return g;
}

let metal: THREE.MeshStandardMaterial | null = null;
export function hook() {
  metal ??= new THREE.MeshStandardMaterial({ color: '#c6c9ce', metalness: 0.9, roughness: 0.28 });
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.6, 18), metal));
  const rest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.045), metal);
  rest.position.y = 0.15;
  g.add(rest);
  const tip = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.04, 10, 18, Math.PI), metal);
  tip.position.set(0.055, 1.3, 0);
  g.add(tip);
  const end = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), metal);
  end.position.set(0.11, 1.3, 0);
  g.add(end);
  return g;
}

export function pompom(color: string, r = 0.34, count = 520, seed = 3) {
  const rnd = seeded(seed);
  const mat = yarn(color, null);
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(r * 0.74, 3), mat));
  const fibre = new THREE.CylinderGeometry(0.008, 0.018, r * 0.72, 4, 1);
  fibre.translate(0, r * 0.36, 0);
  const fibres = new THREE.InstancedMesh(fibre, mat, count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const s = new THREE.Vector3();
  const p = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const d = unit(rnd);
    q.setFromUnitVectors(up, d);
    s.set(1, 0.75 + rnd() * 0.5, 1);
    p.copy(d).multiplyScalar(r * 0.42);
    m.compose(p, q, s);
    fibres.setMatrixAt(i, m);
  }
  g.add(fibres);
  return g;
}

function dome(main: string, down = 0.22) {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 26; i++) {
    const phi = (i / 26) * (Math.PI / 2);
    pts.push([Math.max(0.0001, Math.sin(phi)), 0.98 * Math.cos(phi)]);
  }
  pts.push([1, -down]);
  return new THREE.Mesh(lathe(pts), yarn(main, stitchTex(22, 8)));
}

function band(color: string, top: number, bottom: number, t = 0.08) {
  const pts: [number, number][] = [
    [0.99, top],
    [1 + t * 0.6, top - 0.01],
    [1 + t, top - 0.05],
    [1 + t, bottom + 0.05],
    [1 + t * 0.6, bottom + 0.01],
    [0.98, bottom],
  ];
  return new THREE.Mesh(lathe(pts), yarn(color, ribTex(44, 1), 2));
}

export function beanie(main: string, accent: string) {
  const g = new THREE.Group();
  g.add(dome(main));
  g.add(band(accent, -0.1, -0.62));
  const pom = pompom(accent, 0.36);
  pom.position.y = 1.18;
  g.add(pom);
  return g;
}

function bearHat(main: string, accent: string) {
  const g = new THREE.Group();
  g.add(dome(main));
  g.add(band(main, -0.1, -0.62));
  for (const side of [-1, 1]) {
    const ear = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 20), yarn(main, stitchTex(6, 4)));
    outer.scale.set(1, 1, 0.45);
    ear.add(outer);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 16), yarn(accent, stitchTex(4, 3)));
    inner.scale.set(1, 1, 0.3);
    inner.position.z = 0.1;
    ear.add(inner);
    ear.position.set(side * 0.62, 0.8, 0.12);
    ear.rotation.z = -side * 0.55;
    g.add(ear);
  }
  return g;
}

function earflapHat(main: string, accent: string) {
  const g = new THREE.Group();
  g.add(dome(main, 0.42));
  g.add(band(accent, -0.36, -0.5, 0.05));
  for (const side of [-1, 1]) {
    const flap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 18), yarn(main, stitchTex(8, 6)));
    flap.scale.set(0.2, 1.05, 0.95);
    flap.position.set(side * 0.99, -0.5, 0.02);
    g.add(flap);
    const tie = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 1.0, -0.9, 0.05),
      new THREE.Vector3(side * 1.04, -1.2, 0.12),
      new THREE.Vector3(side * 0.98, -1.5, 0.08),
      new THREE.Vector3(side * 1.02, -1.75, 0.12),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(tie, 40, 0.04, 8), yarn(accent, plyTex(30, 1), 2)));
    const pom = pompom(accent, 0.15, 160, 11 + side);
    pom.position.set(side * 1.02, -1.86, 0.12);
    g.add(pom);
  }
  const top = pompom(accent, 0.2, 220, 19);
  top.position.y = 1.08;
  g.add(top);
  return g;
}

function bucketHat(main: string, accent: string) {
  const g = new THREE.Group();
  const pts: [number, number][] = [
    [0.0001, 0.66], [0.5, 0.66], [0.72, 0.64], [0.84, 0.58], [0.9, 0.45], [0.93, 0.2],
    [0.95, 0], [0.98, -0.06], [1.15, -0.12], [1.38, -0.2], [1.56, -0.3], [1.6, -0.34],
  ];
  g.add(new THREE.Mesh(lathe(pts), yarn(main, stitchTex(26, 10))));
  g.add(new THREE.Mesh(lathe([[0.93, 0.24], [0.955, 0.23], [0.965, 0.04], [0.95, 0.02]]), yarn(accent, ribTex(44, 1), 2)));
  g.position.y = 0.15;
  return g;
}

function scarf(main: string, accent: string) {
  const geo = new THREE.BoxGeometry(0.55, 0.06, 4, 1, 1, 90);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i), t = z / 2, x = pos.getX(i), y = pos.getY(i);
    pos.setXYZ(i, x + Math.sin(t * Math.PI) * 0.55, y + Math.cos(t * Math.PI * 1.2) * 0.22, z * 0.85);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({
    map: stripesTex(main, accent),
    roughness: 0.9,
    sheen: 0.5,
    sheenRoughness: 0.7,
    bumpMap: stitchTex(3, 26),
    bumpScale: 1.6,
    side: THREE.DoubleSide,
  });
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, mat));
  const fringe = yarn(accent, null);
  for (const end of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 6), fringe);
      f.rotation.x = Math.PI / 2;
      f.position.set(-0.24 + i * 0.08, 0.22 * Math.cos(end * Math.PI * 1.2), end * 1.87);
      g.add(f);
    }
  }
  g.rotation.set(-0.9, 0.5, 0.2);
  return g;
}

/** The logo, in 3D: a ball of yarn with two crochet hooks crossed in it. */
export function ballWithHooks(main: string) {
  const g = new THREE.Group();
  g.add(yarnBall(main, 1, 21));
  const h1 = hook();
  h1.position.set(-0.3, 1.05, -0.25);
  h1.rotation.z = 0.38;
  g.add(h1);
  const h2 = hook();
  h2.position.set(0.2, 1.1, -0.3);
  h2.rotation.z = -0.16;
  g.add(h2);
  return g;
}

export function buildModel(key: ModelKey, main: string, accent: string) {
  switch (key) {
    case 'bear': return bearHat(main, accent);
    case 'earflap': return earflapHat(main, accent);
    case 'bucket': return bucketHat(main, accent);
    case 'scarf': return scarf(main, accent);
    case 'ball': return ballWithHooks(main);
    default: return beanie(main, accent);
  }
}

/** Frees the GPU memory of a model (the shared hook metal is kept). */
export function disposeTree(object: THREE.Object3D) {
  object.traverse((o) => {
    const mesh = o as THREE.Mesh;
    mesh.geometry?.dispose();
    const materials = ([] as THREE.Material[]).concat((mesh.material as THREE.Material | THREE.Material[] | undefined) ?? []);
    for (const m of materials) {
      if (m === metal) continue;
      const pm = m as THREE.MeshPhysicalMaterial;
      pm.bumpMap?.dispose();
      pm.map?.dispose();
      m.dispose();
    }
  });
}

/* ------------------------------------------------------------ grounding and decoration */

let shadowBase: THREE.CanvasTexture | null = null;

/** A soft round shadow on the floor: cheap, and it makes things look like they sit somewhere. */
export function softShadow(radius = 1, opacity = 0.22) {
  shadowBase ??= (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(70,45,35,1)');
    grad.addColorStop(0.45, 'rgba(70,45,35,0.45)');
    grad.addColorStop(1, 'rgba(70,45,35,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: shadowBase.clone(), transparent: true, opacity, depthWrite: false, toneMapped: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = -1;
  return mesh;
}

/** A small plain ball of yarn for the background (one sphere, not fifty strands). */
export function miniYarn(color: string, r = 0.22) {
  return new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), yarn(color, plyTex(6, 3), 2.4));
}
