import * as THREE from 'three';

/**
 * Yarn textures, drawn on a canvas the first time they are needed (in the
 * browser only: nothing here runs while the page is rendered on the server).
 */

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!, w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

/** Crochet stitches: offset rows of little "V"s, used as a bump map. */
function drawStitches() {
  return canvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    const cols = 4, rows = 4, cw = w / cols, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + (r % 2 ? cw / 2 : 0) + cw / 2;
        const y = r * rh + rh / 2;
        for (const side of [-1, 1]) {
          g.save();
          g.translate(x + side * cw * 0.17, y);
          g.rotate(side * 0.55);
          const grad = g.createRadialGradient(0, 0, 0, 0, 0, rh * 0.46);
          grad.addColorStop(0, '#fff');
          grad.addColorStop(0.7, '#888');
          grad.addColorStop(1, '#000');
          g.fillStyle = grad;
          g.beginPath();
          g.ellipse(0, 0, cw * 0.16, rh * 0.44, 0, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
      }
    }
  });
}

/** Ribbing for brims: soft vertical ridges. */
function drawRibs() {
  return canvasTexture(64, 8, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, 0);
    for (let i = 0; i <= 4; i++) grad.addColorStop(i / 4, i % 2 ? '#fff' : '#000');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  });
}

/** The twist of a strand of yarn: diagonal plies. */
function drawPly() {
  return canvasTexture(64, 64, (g, w, h) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#fff';
    g.lineWidth = 10;
    g.lineCap = 'round';
    for (let i = -2; i < 4; i++) {
      g.beginPath();
      g.moveTo(i * 22, 0);
      g.lineTo(i * 22 + w, h);
      g.stroke();
    }
  });
}

let stitch: THREE.CanvasTexture | null = null;
let rib: THREE.CanvasTexture | null = null;
let ply: THREE.CanvasTexture | null = null;

function repeat(base: THREE.Texture, rx: number, ry: number) {
  const t = base.clone();
  t.repeat.set(rx, ry);
  t.needsUpdate = true;
  return t;
}

export const stitchTex = (rx: number, ry: number) => repeat((stitch ??= drawStitches()), rx, ry);
export const ribTex = (rx: number, ry: number) => repeat((rib ??= drawRibs()), rx, ry);
export const plyTex = (rx: number, ry: number) => repeat((ply ??= drawPly()), rx, ry);

/** Stripes of two colours, for the scarf. */
export function stripesTex(a: string, b: string) {
  const t = canvasTexture(16, 128, (g, w, h) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? b : a;
      g.fillRect(0, (i * h) / 8, w, h / 8);
    }
  });
  t.colorSpace = THREE.SRGBColorSpace;
  t.repeat.set(1, 2.5);
  return t;
}
