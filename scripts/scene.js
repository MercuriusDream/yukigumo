// Draws the snow scene as pixel art: one PNG for dusk (light scheme), one for night (dark scheme).
// Each PNG pixel is one cell; the page scales cells to whole screen pixels.
// The sky is transparent, so the page's own sky colour shows through and the picture has no edge.
import { TITLE } from '../src/pixel-text.js';
import { encodePng } from './png.js';

export const W = 640; // cells; the picture is anchored to the right edge of the page
export const H = 152;
export const GROUND = 26; // cells of snow at the bottom
export const SPAN = 58; // cells between catenary poles; also the width of the repeating track tile
export const TILE_H = 48;

export const DUSK = {
  ridge: '#a59dcb',
  far: '#7f88a6', farTree: '#6f7a9a', farSnow: '#b9b6d6',
  forest: '#34545f', tree: '#436770', treeLight: '#527983', treeDark: '#2b4653',
  snow: '#f6f4fb', snowShade: '#d5d1e8',
  ground: '#f7f6fc', groundShade: '#e6e3f1', groundDeep: '#d3cfe6',
  ballast: '#9a9bb6', rail: '#3c4b67', sleeper: '#5f6884',
  pole: '#5a6480', poleLight: '#9da0ba', wire: '#58608a',
  wall: '#7d829f', wallDark: '#5f6685', window: '#2b3b57', roofShade: '#a9a8c8',
};

export const NIGHT = {
  ridge: '#2a2947',
  far: '#232a45', farTree: '#1d243c', farSnow: '#3b4064',
  forest: '#11222c', tree: '#183039', treeLight: '#1f3d47', treeDark: '#0c1a23',
  snow: '#9a9dc6', snowShade: '#6d7199',
  ground: '#33324c', groundShade: '#2c2b44', groundDeep: '#26253c',
  ballast: '#2a2d4a', rail: '#15182c', sleeper: '#1e2138',
  pole: '#4d5273', poleLight: '#70759a', wire: '#3d4166',
  wall: '#1c2036', wallDark: '#14172a', window: '#f2e3b6', roofShade: '#585c84',
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(width, height, palette) {
  const buf = new Uint8Array(width * height * 4);
  const colors = Object.fromEntries(
    Object.entries(palette).map(([name, hex]) => [name, [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))]),
  );
  const px = (x, y, name) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    buf.set([...colors[name], 255], (y * width + x) * 4);
  };
  const rect = (x, y, w, h, name) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, name);
  };
  return { buf, px, rect, width, height };
}

// Smooth mound: height above the ground at column x.
const mound = (x, center, half, height, power = 1) => {
  const t = Math.min(1, Math.abs(x - center) / half);
  return height * (0.5 + 0.5 * Math.cos(Math.PI * t)) ** power;
};
const wobble = (x, a, b, c) => Math.sin(x / a) * b + Math.sin(x / (a * 0.37) + 1.7) * c;
const ramp = (x, from, to) => Math.min(1, Math.max(0, (x - from) / (to - from)));

// Soft shadows lying across the snow.
function shadows({ rect, width }, top, rand, count) {
  for (let i = 0; i < count; i++) {
    const y = top + 2 + Math.floor(rand() * (GROUND - 4));
    const x = Math.floor(rand() * width);
    const len = 6 + Math.floor(rand() * 22);
    rect(x, y, Math.min(len, width - x), 1, y > top + 14 && rand() < 0.4 ? 'groundDeep' : 'groundShade');
  }
}

// The railway: a low bank, a rail, and catenary poles holding one wire.
// `first` is the x of any one pole; the rest follow every SPAN cells in both directions.
function railway({ px, rect, width }, top, first) {
  const bank = top + 5;
  rect(0, bank, width, 1, 'groundShade');
  rect(0, bank + 1, width, 2, 'ballast');
  rect(0, bank + 1, width, 1, 'rail');
  for (let x = ((first % 4) + 4) % 4; x < width; x += 4) px(x, bank + 2, 'sleeper');
  rect(0, bank + 3, width, 1, 'groundDeep');

  const poleH = 24;
  const wireY = bank - 15;
  const start = first - Math.ceil((first + SPAN) / SPAN) * SPAN;
  const poles = [];
  for (let x = start; x < width + SPAN; x += SPAN) poles.push(x);

  // Wires first, so the poles stand in front of them.
  for (const a of poles) {
    for (let x = a; x <= a + SPAN; x++) {
      const t = (x - a) / SPAN;
      px(x, wireY - 5 + Math.round(12 * t * (1 - t)), 'wire'); // messenger, sagging
      px(x, wireY, 'wire'); // contact wire, level
    }
    for (let x = a + 10; x < a + SPAN - 4; x += 12) {
      const t = (x - a) / SPAN;
      for (let y = wireY - 4 + Math.round(12 * t * (1 - t)); y < wireY; y++) px(x, y, 'wire');
    }
  }
  for (const x of poles) {
    const y = bank - poleH;
    rect(x, y, 2, poleH + 1, 'pole');
    rect(x, y, 1, poleH + 1, 'poleLight');
    rect(x - 1, bank, 4, 1, 'pole');
    rect(x + 2, wireY - 6, 7, 1, 'pole'); // arm
    px(x + 8, wireY - 5, 'pole');
    for (let i = 0; i < 5; i++) px(x + 2 + i, wireY - 1 - Math.round(i * 0.9), 'pole'); // brace
    rect(x, y - 1, 2, 1, 'snow');
    rect(x + 2, wireY - 7, 6, 1, 'snow');
  }
}

// Where the first pole stands, counted from the right edge. The tile uses the same offset,
// so tiles laid from the right edge line up with the picture's own poles.
const POLE_FROM_RIGHT = 31;

export function drawScene(palette) {
  const canvas = makeCanvas(W, H, palette);
  const { px, rect } = canvas;
  const rand = mulberry32(20261116);
  const top = H - GROUND; // y of the first ground row

  // 1. The far ridge: one pale silhouette, low and long. It sinks away before the picture's left edge.
  const ridge = (x) => (11 + wobble(x, 47, 5, 2.2) + mound(x, W - 300, 260, 9)) * ramp(x, 6, 110);
  for (let x = 0; x < W; x++) rect(x, top - Math.round(ridge(x)), 1, Math.round(ridge(x)), 'ridge');

  // 2. The middle hill, bluer with distance, with small flat trees.
  const farHill = (x) => mound(x, W - 150, 92, 46, 1.25) + (x > W - 242 ? wobble(x, 13, 1.1, 0.8) : 0);
  for (let x = 0; x < W; x++) {
    const h = Math.round(farHill(x));
    if (h > 0) rect(x, top - h, 1, h, 'far');
  }
  for (let row = 0; row < 12; row++) {
    for (let x = W - 244 + (row % 2) * 3; x < W - 40; x += 6) {
      const tx = x + Math.floor(rand() * 3) - 1;
      const base = top - Math.round(farHill(tx)) + 3 + row * 4 + Math.floor(rand() * 2);
      if (base >= top || farHill(tx) < 4) continue;
      const snowy = rand() < 0.22;
      for (let j = 0; j < 4; j++) {
        const half = j >> 1;
        for (let i = -half; i <= half; i++) px(tx + i, base - 4 + j, snowy && j < 2 ? 'farSnow' : 'farTree');
      }
    }
  }

  // 3. The forested hill. Trees are drawn far to near, so the ridge comes out jagged.
  const hill = (x) => {
    const body = Math.max(mound(x, W - 34, 132, 80, 0.85), mound(x, W - 118, 62, 38, 0.9));
    return body > 7 ? body + wobble(x, 21, 1.8, 1.1) : 0;
  };
  for (let x = 0; x < W; x++) {
    const h = Math.round(hill(x));
    if (h > 1) rect(x, top - h, 1, h, 'forest');
  }

  // A conifer: three tiers, lit from the upper left, snow lying on the lit side.
  const conifer = (cx, base, size, snow) => {
    let y = base - 3 * size - 1;
    px(cx, y, snow > 0 ? 'snow' : 'treeLight');
    y++;
    for (let t = 0; t < 3; t++) {
      for (let j = 0; j < size; j++, y++) {
        const half = 1 + t + Math.floor((j * (t + 2)) / (size * 1.6));
        for (let i = -half; i <= half; i++) {
          let name = i > half * 0.35 ? 'treeDark' : i < -half * 0.3 ? 'treeLight' : 'tree';
          const lit = i <= 0 || (i === 1 && j === 0);
          if (snow >= 2 && lit && j <= 1) name = i < -half + 1 && j === 1 ? 'snowShade' : 'snow';
          else if (snow >= 1 && j === 0 && i <= 0 && i > -half) name = 'snowShade';
          if (snow >= 2 && j === size - 1 && i === -half) name = 'snowShade';
          px(cx + i, y, name);
        }
      }
    }
    px(cx, y, 'treeDark');
  };

  const trees = [];
  for (let row = 0; row < 24; row++) {
    for (let x = W - 190 + (row % 2) * 4; x < W + 6; x += 8) {
      const tx = x + Math.floor(rand() * 5) - 2;
      const h = hill(tx);
      if (h < 7) continue;
      const base = top - Math.round(h) + 5 + row * 5 + Math.floor(rand() * 3);
      if (base > top + 1) continue;
      const depth = (base - (top - h)) / h; // 0 at the ridge, 1 at the foot
      const r = rand();
      const snow = r < 0.16 + depth * 0.2 ? 2 : r < 0.55 ? 1 : 0;
      trees.push({ tx, base, size: rand() < 0.3 ? 4 : 3, snow });
    }
  }
  trees.sort((a, b) => a.base - b.base);
  for (const t of trees) conifer(t.tx, t.base, t.size, t.snow);

  // 4. Snow ground, drifted where the hills meet it and level by the left edge.
  rect(0, top, W, GROUND, 'ground');
  for (let x = 0; x < W; x++) {
    const loose = 1.2 + wobble(x, 9, 0.9, 0.6) + mound(x, W - 60, 150, 2.4);
    const drift = Math.round(1 + (loose - 1) * ramp(x, 8, 70));
    rect(x, top - drift, 1, drift, 'ground');
    if (hill(x) > 6 || farHill(x) > 6) px(x, top - drift, 'groundShade');
  }
  shadows(canvas, top, rand, 46);

  // 5. A few houses, roofs heavy with snow, and small stands of trees kept lower than the poles.
  const house = (x, w, h) => {
    const y = top - h - 1;
    rect(x, y, w, h, 'wall');
    rect(x + w - 2, y, 2, h, 'wallDark');
    for (let j = 0; j < 4; j++) rect(x - 3 + (3 - j), y - 4 + j, w + 6 - (3 - j) * 2, 1, 'snow');
    rect(x - 3, y, w + 6, 1, 'roofShade');
    for (let wx = x + 2; wx + 3 < x + w - 2; wx += 5) rect(wx, y + 2, 3, 3, 'window');
    rect(x - 2, top - 1, w + 5, 1, 'groundShade');
  };
  const grove = (x, n) => {
    for (let i = 0; i < n; i++) conifer(x + i * 6 + (i % 2), top - (i % 2), i % 3 === 1 ? 4 : 3, i % 2 ? 2 : 1);
  };
  house(W - 232, 15, 7);
  house(W - 206, 10, 6);
  house(W - 96, 13, 7);
  grove(W - 262, 3);
  house(W - 372, 12, 6);
  grove(W - 352, 2);
  grove(W - 476, 4);
  house(W - 560, 14, 7);

  railway(canvas, top, W - POLE_FROM_RIGHT);

  return canvas.buf;
}

// One span of open track. Repeated to the left of the picture on screens wider than it.
export function drawTrack(palette) {
  const canvas = makeCanvas(SPAN, TILE_H, palette);
  const top = TILE_H - GROUND;
  canvas.rect(0, top - 1, SPAN, GROUND + 1, 'ground');
  shadows(canvas, top, mulberry32(7), 4);
  railway(canvas, top, SPAN - POLE_FROM_RIGHT);
  return canvas.buf;
}

// The link-preview card: the name in dots over the right-hand end of the dusk picture.
function drawCard() {
  const SCALE = 5;
  const cols = 240;
  const rows = 126; // 1200 by 630 at five pixels a cell
  const scene = drawScene(DUSK);
  const sky = [0xb4, 0xab, 0xd6];
  const ink = [0x16, 0x19, 0x2b];
  const snow = [0xf6, 0xf4, 0xfb];
  const cells = new Uint8Array(cols * rows * 3);
  const put = (x, y, c) => {
    if (x >= 0 && y >= 0 && x < cols && y < rows) cells.set(c, (y * cols + x) * 3);
  };
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = ((y + H - rows) * W + x + W - cols) * 4;
      put(x, y, scene[i + 3] ? scene.subarray(i, i + 3) : sky);
    }
  }
  const rand = mulberry32(88);
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(rand() * cols);
    const y = Math.floor(rand() * (rows - GROUND));
    const big = rand() < 0.1 ? 2 : 1;
    for (let j = 0; j < big * big; j++) put(x + (j % big), y + Math.floor(j / big), snow);
  }
  // Each run in the path is "M x y h width": one row of dots. A dot is two cells.
  for (const [, x, y, w] of TITLE.d.matchAll(/M(\d+) (\d+)h(\d+)/g)) {
    for (let j = 0; j < 2; j++) for (let i = 0; i < w * 2; i++) put(14 + x * 2 + i, 14 + y * 2 + j, ink);
  }
  const out = new Uint8Array(cols * SCALE * rows * SCALE * 4);
  for (let y = 0; y < rows * SCALE; y++) {
    for (let x = 0; x < cols * SCALE; x++) {
      const i = (Math.floor(y / SCALE) * cols + Math.floor(x / SCALE)) * 3;
      out.set([cells[i], cells[i + 1], cells[i + 2], 255], (y * cols * SCALE + x) * 4);
    }
  }
  return encodePng(cols * SCALE, rows * SCALE, out);
}

if (import.meta.main) {
  const root = new URL('../', import.meta.url).pathname;
  for (const [name, palette] of [['dusk', DUSK], ['night', NIGHT]]) {
    await Bun.write(`${root}src/assets/scene-${name}.png`, encodePng(W, H, drawScene(palette)));
    await Bun.write(`${root}src/assets/track-${name}.png`, encodePng(SPAN, TILE_H, drawTrack(palette)));
  }
  await Bun.write(`${root}public/og.png`, drawCard());
  console.log(`Wrote scene (${W}x${H} cells), track tile (${SPAN}x${TILE_H} cells) and og.png.`);
}
