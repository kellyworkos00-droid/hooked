import * as THREE from 'three';

/**
 * Yarn surfaces, worked out from three small height patterns:
 *   stitch: offset rows of crochet "V"s
 *   rib:    the raised ridges of a folded brim
 *   ply:    the twist of a strand of yarn
 * Each pattern gives a normal map (the light catches every stitch) and a
 * shade map (the gaps between stitches are darker), and the same pattern
 * pushes real bumps into the hat shapes (see relief() in models.ts).
 *
 * Built in the browser the first time they are needed, never on the server.
 */

export type Pattern = (u: number, v: number) => number;

const fract = (x: number) => x - Math.floor(x);

/** One crochet stitch per unit cell, rows offset by half a stitch. 0 = gap, 1 = top of the yarn. */
export const stitchHeight: Pattern = (u, v) => {
  const row = Math.floor(v);
  const fy = v - row;
  const fx = fract(u + (row & 1 ? 0.5 : 0));
  let h = 0;
  for (const side of [-1, 1]) {
    const dx = fx - (0.5 + side * 0.17);
    const dy = fy - 0.5;
    const a = side * 0.5;
    const rx = dx * Math.cos(a) + dy * Math.sin(a);
    const ry = -dx * Math.sin(a) + dy * Math.cos(a);
    const d = Math.sqrt((rx / 0.18) ** 2 + (ry / 0.46) ** 2);
    if (d < 1) h = Math.max(h, Math.cos((d * Math.PI) / 2));
  }
  return h;
};

/** Ribbing: one ridge per unit across, with soft rows down it. */
export const ribHeight: Pattern = (u, v) => (0.5 + 0.5 * Math.cos(fract(u) * Math.PI * 2)) * (0.82 + 0.18 * Math.cos(fract(v * 2) * Math.PI * 2));

/** Two plies twisting round each other. */
export const plyHeight: Pattern = (u, v) => 0.5 + 0.5 * Math.cos(fract(u * 2 + v) * Math.PI * 2);

/** Tiny fibre fuzz, so nothing looks plastic. */
function fuzz(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

type Maps = { map: THREE.CanvasTexture; normalMap: THREE.CanvasTexture };

/** Shade and normal maps for a pattern, `cells` repeats across one texture. */
function bake(pattern: Pattern, cells: [number, number], size = 256, strength = 2.4): Maps {
  const [cu, cv] = cells;
  const shade = document.createElement('canvas');
  const normal = document.createElement('canvas');
  shade.width = shade.height = normal.width = normal.height = size;
  const sctx = shade.getContext('2d')!;
  const nctx = normal.getContext('2d')!;
  const sImg = sctx.createImageData(size, size);
  const nImg = nctx.createImageData(size, size);
  const e = 1 / size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Canvas rows run down; texture v runs up.
      const u = (x / size) * cu;
      const v = ((size - 1 - y) / size) * cv;
      const h = pattern(u, v);
      const du = (pattern(u + e * cu, v) - pattern(u - e * cu, v)) / 2;
      const dv = (pattern(u, v + e * cv) - pattern(u, v - e * cv)) / 2;
      let nx = -du * strength * 8, ny = -dv * strength * 8, nz = 1;
      const len = Math.hypot(nx, ny, nz);
      nx /= len; ny /= len; nz /= len;
      const i = (y * size + x) * 4;
      const f = (fuzz(x, y) - 0.5) * 0.06;
      const s = Math.round(255 * Math.min(1, 0.62 + 0.38 * h + f));
      sImg.data[i] = sImg.data[i + 1] = sImg.data[i + 2] = s;
      sImg.data[i + 3] = 255;
      nImg.data[i] = Math.round((nx * 0.5 + 0.5) * 255);
      nImg.data[i + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      nImg.data[i + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      nImg.data[i + 3] = 255;
    }
  }
  sctx.putImageData(sImg, 0, 0);
  nctx.putImageData(nImg, 0, 0);
  const map = new THREE.CanvasTexture(shade);
  map.colorSpace = THREE.SRGBColorSpace;
  const normalMap = new THREE.CanvasTexture(normal);
  for (const t of [map, normalMap]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
  }
  return { map, normalMap };
}

let stitch: Maps | null = null;
let rib: Maps | null = null;
let ply: Maps | null = null;

/** The base maps hold `cells` repeats, so the repeat asked for is divided by them. */
function repeat(base: Maps, cells: [number, number], rx: number, ry: number): Maps {
  const out = { map: base.map.clone(), normalMap: base.normalMap.clone() };
  for (const t of [out.map, out.normalMap]) {
    t.repeat.set(rx / cells[0], ry / cells[1]);
    t.needsUpdate = true;
  }
  return out;
}

export const stitchMaps = (rx: number, ry: number) => repeat((stitch ??= bake(stitchHeight, [4, 4])), [4, 4], rx, ry);
export const ribMaps = (rx: number, ry: number) => repeat((rib ??= bake(ribHeight, [4, 2], 128, 1.6)), [4, 2], rx, ry);
export const plyMaps = (rx: number, ry: number) => repeat((ply ??= bake(plyHeight, [2, 2], 64, 1.2)), [2, 2], rx, ry);

/** Stripes of two colours, for the scarf (multiplied with the stitch shade). */
export function stripesTex(a: string, b: string) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 128;
  const g = c.getContext('2d')!;
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? b : a;
    g.fillRect(0, (i * 128) / 8, 16, 128 / 8);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 2.5);
  return t;
}

/** The little sewn-on label: "Hooked ♥" on cream, with a stitched border. */
export function labelTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 112;
  const g = c.getContext('2d')!;
  g.fillStyle = '#f7efe2';
  g.fillRect(0, 0, 256, 112);
  g.setLineDash([9, 7]);
  g.strokeStyle = '#c8283b';
  g.lineWidth = 4;
  g.strokeRect(10, 10, 236, 92);
  g.setLineDash([]);
  g.fillStyle = '#1c1a19';
  g.font = '600 46px Fraunces, Georgia, "Times New Roman", serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('Hooked', 116, 58);
  g.fillStyle = '#c8283b';
  g.font = '700 34px Georgia, serif';
  g.fillText('♥', 206, 58);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
