import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { labelTex, plyMaps, ribHeight, ribMaps, stitchHeight, stitchMaps, stripesTex, type Pattern } from './textures';

/**
 * Every 3D piece on the site, built in code: no model files to download.
 * Hats are lathed (a profile spun round) and then pushed out stitch by stitch,
 * so the yarn has real relief and catches the light. Yarn is tubes, pom-poms
 * are hundreds of fibres in one draw, ties are three strands braided.
 */

export type ModelKey = 'beanie' | 'bear' | 'earflap' | 'bucket' | 'scarf' | 'ball';
type Maps = { map: THREE.Texture; normalMap: THREE.Texture };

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

/** Soft, slightly fuzzy yarn. The shade map darkens the gaps between stitches. */
export function yarn(color: string, maps: Maps | null, normal = 1) {
  const c = new THREE.Color(color);
  return new THREE.MeshPhysicalMaterial({
    color: c,
    map: maps?.map ?? null,
    normalMap: maps?.normalMap ?? null,
    normalScale: new THREE.Vector2(normal, normal),
    roughness: 0.92,
    metalness: 0,
    sheen: 0.8,
    sheenRoughness: 0.55,
    sheenColor: c.clone().lerp(new THREE.Color('#ffffff'), 0.55),
    side: THREE.DoubleSide,
  });
}

/** A profile spun round, with enough rows for the stitches to have shape. */
function lathe(pts: [number, number][], segs = 160, rows = 3) {
  // Each span of the profile is split into `rows` so relief has vertices to move.
  const dense: THREE.Vector2[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    for (let k = 0; k < rows; k++) {
      const t = k / rows;
      dense.push(new THREE.Vector2(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t));
    }
  }
  dense.push(new THREE.Vector2(...pts[pts.length - 1]));
  return new THREE.LatheGeometry(dense, segs);
}

/**
 * Pushes the surface out along its normals, following a stitch pattern, so the
 * hat has real bumps at the edges and not just painted ones. Faded out near
 * the top, where every row meets in a point.
 */
function relief(geo: THREE.BufferGeometry, pattern: Pattern, rx: number, ry: number, amount: number) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const nor = geo.attributes.normal as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const r = Math.hypot(pos.getX(i), pos.getZ(i));
    const fade = Math.min(1, r / 0.3);
    const h = (pattern(uv.getX(i) * rx, uv.getY(i) * ry) - 0.5) * amount * fade;
    pos.setXYZ(i, pos.getX(i) + nor.getX(i) * h, pos.getY(i) + nor.getY(i) * h, pos.getZ(i) + nor.getZ(i) * h);
  }
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------ yarn ball and hooks */

export function yarnBall(color: string, R = 1, seed = 7) {
  const rnd = seeded(seed);
  const g = new THREE.Group();
  const core = yarn(color, plyMaps(12, 8), 0.8);
  core.color.offsetHSL(0, 0, -0.06);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.9, 48, 32), core));
  // Bands of parallel wraps, each band going round a different way: how a real ball looks.
  const strands: THREE.BufferGeometry[] = [];
  for (let b = 0; b < 12; b++) {
    const axis = unit(rnd);
    const helper = Math.abs(axis.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const u = new THREE.Vector3().crossVectors(axis, helper).normalize();
    const v = new THREE.Vector3().crossVectors(axis, u);
    for (let k = -2; k <= 2; k++) {
      const off = k * R * 0.075;
      const rr = Math.sqrt(Math.max(0.01, (R * 0.955) ** 2 - off * off)) + rnd() * R * 0.025;
      const centre = axis.clone().multiplyScalar(off);
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        pts.push(centre.clone().addScaledVector(u, Math.cos(a) * rr).addScaledVector(v, Math.sin(a) * rr));
      }
      strands.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, R * 0.038, 7, true));
    }
  }
  // One shape for all the strands: one draw on the phone instead of sixty.
  g.add(new THREE.Mesh(mergeGeometries(strands), yarn(color, plyMaps(80, 1), 1.2)));
  strands.forEach((geo) => geo.dispose());
  return g;
}

let metal: THREE.MeshPhysicalMaterial | null = null;
let grip: THREE.MeshPhysicalMaterial | null = null;
export function hook(handle = '#e8b4bd') {
  metal ??= new THREE.MeshPhysicalMaterial({ color: '#d4d7dc', metalness: 1, roughness: 0.22, clearcoat: 0.6 });
  grip ??= new THREE.MeshPhysicalMaterial({ color: handle, roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3 });
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 2.6, 20), metal));
  // A soft-grip handle, like the hooks crocheters love.
  const handlePart = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.75, 6, 18), grip);
  handlePart.position.y = -0.62;
  g.add(handlePart);
  const rest = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.3, 0.06), grip);
  rest.position.y = -0.1;
  g.add(rest);
  const tip = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.036, 10, 20, Math.PI), metal);
  tip.position.set(0.052, 1.3, 0);
  g.add(tip);
  const end = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), metal);
  end.position.set(0.104, 1.3, 0);
  g.add(end);
  return g;
}

/* ------------------------------------------------------------ pom-poms */

export function pompom(color: string, r = 0.34, count = 640, seed = 3) {
  const rnd = seeded(seed);
  const base = new THREE.Color(color);
  const g = new THREE.Group();
  const core = yarn(color, null);
  core.color.offsetHSL(0, 0, -0.08);
  g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(r * 0.7, 3), core));
  // White material: each fibre carries its own colour, a shade lighter or darker.
  const fibreMat = yarn('#ffffff', null);
  const fibre = new THREE.CylinderGeometry(0.006, 0.016, r * 0.7, 4, 1);
  fibre.translate(0, r * 0.35, 0);
  const fibres = new THREE.InstancedMesh(fibre, fibreMat, count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const s = new THREE.Vector3();
  const p = new THREE.Vector3();
  const shade = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const d = unit(rnd);
    const tilt = unit(rnd).multiplyScalar(0.28);
    q.setFromUnitVectors(up, d.clone().add(tilt).normalize());
    s.set(1, 0.6 + rnd() * 0.65, 1);
    p.copy(d).multiplyScalar(r * 0.4);
    m.compose(p, q, s);
    fibres.setMatrixAt(i, m);
    fibres.setColorAt(i, shade.copy(base).offsetHSL((rnd() - 0.5) * 0.02, 0, (rnd() - 0.5) * 0.14));
  }
  g.add(fibres);
  return g;
}

/* ------------------------------------------------------------ hat parts */

function dome(main: string, down = 0.22, rx = 22, ry = 9) {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 28; i++) {
    const phi = (i / 28) * (Math.PI / 2);
    pts.push([Math.max(0.0001, Math.sin(phi)), 0.98 * Math.cos(phi)]);
  }
  pts.push([1, -down * 0.5], [1, -down]);
  const geo = relief(lathe(pts, 176, 2), stitchHeight, rx, ry, 0.045);
  return new THREE.Mesh(geo, yarn(main, stitchMaps(rx, ry), 1.1));
}

/** A folded brim with raised ribs all the way round. */
function band(color: string, top: number, bottom: number, t = 0.085, ribs = 48) {
  const pts: [number, number][] = [
    [0.99, top],
    [1 + t * 0.6, top - 0.012],
    [1 + t, top - 0.05],
    [1 + t, (top + bottom) / 2],
    [1 + t, bottom + 0.05],
    [1 + t * 0.6, bottom + 0.012],
    [0.98, bottom],
  ];
  const geo = relief(lathe(pts, ribs * 5, 3), ribHeight, ribs, 6, 0.03);
  return new THREE.Mesh(geo, yarn(color, ribMaps(ribs, 6), 1));
}

/** The sewn-on "Hooked ♥" label, curved to sit on the brim. */
function label(radius: number, y: number) {
  const tex = labelTex();
  const geo = new THREE.CylinderGeometry(radius, radius, 0.17, 16, 1, true, -0.19, 0.38);
  const mat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.7, sheen: 0.4, sheenRoughness: 0.6 });
  const m = new THREE.Mesh(geo, mat);
  m.position.y = y;
  return m;
}

export function beanie(main: string, accent: string) {
  const g = new THREE.Group();
  g.add(dome(main));
  g.add(band(accent, -0.08, -0.64));
  g.add(label(1.106, -0.36));
  const pom = pompom(accent, 0.38);
  pom.position.y = 1.2;
  g.add(pom);
  return g;
}

function bearHat(main: string, accent: string) {
  const g = new THREE.Group();
  g.add(dome(main));
  g.add(band(main, -0.08, -0.64));
  g.add(label(1.106, -0.36));
  for (const side of [-1, 1]) {
    const ear = new THREE.Group();
    const outerGeo = relief(new THREE.SphereGeometry(0.3, 48, 32), stitchHeight, 8, 5, 0.03);
    const outer = new THREE.Mesh(outerGeo, yarn(main, stitchMaps(8, 5), 1.1));
    outer.scale.set(1, 1, 0.48);
    ear.add(outer);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.19, 32, 20), yarn(accent, stitchMaps(5, 3), 1));
    inner.scale.set(1, 1, 0.3);
    inner.position.z = 0.1;
    ear.add(inner);
    ear.position.set(side * 0.62, 0.8, 0.12);
    ear.rotation.z = -side * 0.55;
    g.add(ear);
  }
  return g;
}

/** Three strands braided down a curve, for the earflap ties. */
function braid(curve: THREE.Curve<THREE.Vector3>, color: string, turns = 5, spread = 0.032, r = 0.024) {
  const frames = curve.computeFrenetFrames(80, false);
  const strands: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 3; k++) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 80; i++) {
      const t = i / 80;
      const a = t * turns * Math.PI * 2 + (k * Math.PI * 2) / 3;
      pts.push(curve.getPointAt(t).addScaledVector(frames.normals[i], Math.cos(a) * spread).addScaledVector(frames.binormals[i], Math.sin(a) * spread));
    }
    strands.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, r, 7));
  }
  const merged = mergeGeometries(strands);
  strands.forEach((s) => s.dispose());
  return new THREE.Mesh(merged, yarn(color, plyMaps(40, 1), 1.2));
}

function earflapHat(main: string, accent: string) {
  const g = new THREE.Group();
  g.add(dome(main, 0.42));
  g.add(band(accent, -0.34, -0.52, 0.055, 56));
  for (const side of [-1, 1]) {
    const flapGeo = relief(new THREE.SphereGeometry(0.42, 48, 32), stitchHeight, 9, 7, 0.03);
    const flap = new THREE.Mesh(flapGeo, yarn(main, stitchMaps(9, 7), 1.1));
    flap.scale.set(0.2, 1.05, 0.95);
    flap.position.set(side * 0.99, -0.5, 0.02);
    g.add(flap);
    const tie = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 1.0, -0.88, 0.05),
      new THREE.Vector3(side * 1.05, -1.2, 0.14),
      new THREE.Vector3(side * 0.98, -1.5, 0.08),
      new THREE.Vector3(side * 1.02, -1.74, 0.12),
    ]);
    g.add(braid(tie, accent));
    const pom = pompom(accent, 0.16, 220, 11 + side);
    pom.position.set(side * 1.02, -1.86, 0.12);
    g.add(pom);
  }
  const top = pompom(accent, 0.22, 300, 19);
  top.position.y = 1.1;
  g.add(top);
  return g;
}

function bucketHat(main: string, accent: string) {
  const g = new THREE.Group();
  const pts: [number, number][] = [
    [0.0001, 0.66], [0.5, 0.66], [0.72, 0.64], [0.84, 0.58], [0.9, 0.45], [0.93, 0.2],
    [0.95, 0], [0.98, -0.06], [1.15, -0.12], [1.38, -0.2], [1.56, -0.3], [1.6, -0.34],
  ];
  g.add(new THREE.Mesh(relief(lathe(pts, 192, 3), stitchHeight, 26, 12, 0.04), yarn(main, stitchMaps(26, 12), 1.1)));
  g.add(new THREE.Mesh(relief(lathe([[0.93, 0.25], [0.962, 0.24], [0.972, 0.14], [0.968, 0.04], [0.95, 0.02]], 240, 3), ribHeight, 52, 3, 0.02), yarn(accent, ribMaps(52, 3), 1)));
  const tag = label(0.986, 0.13);
  tag.scale.set(1, 0.8, 1);
  g.add(tag);
  g.position.y = 0.15;
  return g;
}

function scarf(main: string, accent: string) {
  const geo = new THREE.BoxGeometry(0.55, 0.07, 4, 8, 1, 120);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i), t = z / 2, x = pos.getX(i), y = pos.getY(i);
    // A gentle S-drape, with knitted rows rippling across it.
    const ripple = Math.cos(z * 22) * 0.008 * Math.sign(y || 1);
    pos.setXYZ(i, x + Math.sin(t * Math.PI) * 0.55, y + ripple + Math.cos(t * Math.PI * 1.2) * 0.22, z * 0.85);
  }
  geo.computeVertexNormals();
  const stitches = stitchMaps(3, 30);
  const mat = new THREE.MeshPhysicalMaterial({
    map: stripesTex(main, accent),
    normalMap: stitches.normalMap,
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughness: 0.92,
    sheen: 0.7,
    sheenRoughness: 0.55,
    side: THREE.DoubleSide,
  });
  stitches.map.dispose();
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, mat));
  const fringe = yarn(accent, plyMaps(1, 12), 1);
  for (const end of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.38, 7), fringe);
      f.rotation.x = Math.PI / 2;
      f.rotation.z = (i - 3.5) * 0.04;
      f.position.set(-0.245 + i * 0.07, 0.22 * Math.cos(end * Math.PI * 1.2), end * 1.89);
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
  const h1 = hook('#f2b8c2');
  h1.position.set(-0.3, 1.05, -0.25);
  h1.rotation.z = 0.38;
  g.add(h1);
  const h2 = hook('#f2b8c2');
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

/** Frees the GPU memory of a model (the shared hook materials are kept). */
export function disposeTree(object: THREE.Object3D) {
  object.traverse((o) => {
    const mesh = o as THREE.Mesh;
    mesh.geometry?.dispose();
    const materials = ([] as THREE.Material[]).concat((mesh.material as THREE.Material | THREE.Material[] | undefined) ?? []);
    for (const m of materials) {
      if (m === metal || m === grip) continue;
      const pm = m as THREE.MeshPhysicalMaterial;
      pm.map?.dispose();
      pm.normalMap?.dispose();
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

/** A small ball of yarn for the background: a sphere with the twist of the yarn on it. */
export function miniYarn(color: string, r = 0.22) {
  return new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), yarn(color, plyMaps(10, 6), 1.4));
}
