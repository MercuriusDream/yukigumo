// Reads dot-matrix glyphs out of DotGothic16 and writes them as SVG path data, one unit per dot.
// The page draws its Japanese with these paths instead of the webfont: a 16-dot face only looks
// sharp when every dot lands on whole pixels, and text layout does not promise that. Paths do.
//
//   bun run scripts/glyphs.js path/to/DotGothic16-Regular.ttf
//
// DotGothic16 is by Fontworks Inc., SIL Open Font License 1.1:
// https://github.com/fontworks-fonts/DotGothic16
import { encodePng } from './png.js';

const DOTS = 16;

function readFont(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tables = {};
  for (let i = 0; i < view.getUint16(4); i++) {
    const o = 12 + i * 16;
    tables[String.fromCharCode(...bytes.subarray(o, o + 4))] = view.getUint32(o + 8);
  }
  const unitsPerEm = view.getUint16(tables.head + 18);
  const longLoca = view.getInt16(tables.head + 50) === 1;
  const glyphOffset = (id) =>
    tables.glyf + (longLoca ? view.getUint32(tables.loca + id * 4) : view.getUint16(tables.loca + id * 2) * 2);

  function glyphId(codePoint) {
    const cmap = tables.cmap;
    let table = 0;
    for (let i = 0; i < view.getUint16(cmap + 2); i++) {
      const sub = cmap + view.getUint32(cmap + 8 + i * 8);
      const format = view.getUint16(sub);
      if (format === 12 || (format === 4 && !table)) table = sub;
    }
    if (view.getUint16(table) === 12) {
      for (let i = 0; i < view.getUint32(table + 12); i++) {
        const start = view.getUint32(table + 16 + i * 12);
        const end = view.getUint32(table + 20 + i * 12);
        if (codePoint >= start && codePoint <= end) return view.getUint32(table + 24 + i * 12) + codePoint - start;
      }
      return 0;
    }
    const segX2 = view.getUint16(table + 6);
    const ends = table + 14;
    const starts = ends + segX2 + 2;
    const deltas = starts + segX2;
    const ranges = deltas + segX2;
    for (let i = 0; i < segX2; i += 2) {
      const start = view.getUint16(starts + i);
      if (codePoint < start || codePoint > view.getUint16(ends + i)) continue;
      const delta = view.getInt16(deltas + i);
      const range = view.getUint16(ranges + i);
      if (range === 0) return (codePoint + delta) & 0xffff;
      const id = view.getUint16(ranges + i + range + (codePoint - start) * 2);
      return id ? (id + delta) & 0xffff : 0;
    }
    return 0;
  }

  // Contours of a simple glyph, as closed polygons in font units.
  function contours(id) {
    let o = glyphOffset(id);
    const count = view.getInt16(o);
    if (count < 0) throw new Error('Composite glyphs are not handled.');
    const xMin = view.getInt16(o + 2);
    o += 10;
    const ends = [];
    for (let i = 0; i < count; i++, o += 2) ends.push(view.getUint16(o));
    const points = ends[ends.length - 1] + 1;
    o += 2 + view.getUint16(o);
    const flags = [];
    while (flags.length < points) {
      const flag = bytes[o++];
      flags.push(flag);
      if (flag & 8) for (let n = bytes[o++]; n > 0; n--) flags.push(flag);
    }
    const axis = (short, same) => {
      const out = [];
      let v = 0;
      for (const flag of flags) {
        if (flag & short) v += flag & same ? bytes[o++] : -bytes[o++];
        else if (!(flag & same)) {
          v += view.getInt16(o);
          o += 2;
        }
        out.push(v);
      }
      return out;
    };
    const xs = axis(2, 16);
    const ys = axis(4, 32);
    const polys = [];
    let start = 0;
    for (const end of ends) {
      polys.push(Array.from({ length: end - start + 1 }, (_, i) => [xs[start + i], ys[start + i]]));
      start = end + 1;
    }
    return { polys, xMin };
  }

  return { unitsPerEm, glyphId, contours };
}

// Non-zero winding test, the TrueType fill rule.
function inside(polys, x, y) {
  let winding = 0;
  for (const poly of polys) {
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i];
      const [x2, y2] = poly[(i + 1) % poly.length];
      if (y1 <= y && y2 > y) {
        if ((x2 - x1) * (y - y1) - (x - x1) * (y2 - y1) > 0) winding++;
      } else if (y1 > y && y2 <= y) {
        if ((x2 - x1) * (y - y1) - (x - x1) * (y2 - y1) < 0) winding--;
      }
    }
  }
  return winding !== 0;
}

// One glyph as 16 rows of 16 dots. The face centres each glyph in its em, so glyphs an odd number
// of dots wide sit half a dot off the grid; they are nudged left onto it.
function bitmap(font, char) {
  const dot = font.unitsPerEm / DOTS;
  const { polys, xMin } = font.contours(font.glyphId(char.codePointAt(0)));
  const offsetX = Math.round(xMin / (dot / 2)) % 2 ? dot / 2 : 0;
  const bottom = -89; // the face's lowest dot row sits 89 units under the baseline
  const rows = [];
  for (let row = 0; row < DOTS; row++) {
    const y = bottom + (DOTS - 1 - row + 0.5) * dot;
    rows.push(Array.from({ length: DOTS }, (_, col) => inside(polys, offsetX + (col + 0.5) * dot, y)));
  }
  return rows;
}

// A string of glyphs side by side, trimmed to its ink, as horizontal runs.
function setText(font, text) {
  const glyphs = [...text].map((char) => bitmap(font, char));
  const grid = Array.from({ length: DOTS }, (_, row) => glyphs.flatMap((glyph) => glyph[row]));
  const usedRows = grid.map((row) => row.some(Boolean));
  const top = usedRows.indexOf(true);
  const bottom = usedRows.lastIndexOf(true);
  const usedCols = grid[0].map((_, col) => grid.some((row) => row[col]));
  const left = usedCols.indexOf(true);
  const right = usedCols.lastIndexOf(true);
  const rows = grid.slice(top, bottom + 1).map((row) => row.slice(left, right + 1));
  let d = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (!row[x]) continue;
      let run = 1;
      while (row[x + run]) run++;
      d += `M${x} ${y}h${run}v1h${-run}z`;
      x += run;
    }
  });
  return { width: right - left + 1, height: bottom - top + 1, d, rows };
}

const fontPath = process.argv[2];
if (!fontPath) {
  console.error('Usage: bun run scripts/glyphs.js path/to/DotGothic16-Regular.ttf');
  process.exit(1);
}
const font = readFont(new Uint8Array(await Bun.file(fontPath).arrayBuffer()));
const texts = { TITLE: '雪雲', READING: 'ゆきぐも' };
const set = Object.fromEntries(Object.entries(texts).map(([name, text]) => [name, setText(font, text)]));

for (const [name, { width, height, rows }] of Object.entries(set)) {
  console.log(`${name} ${texts[name]} ${width}x${height}`);
  console.log(rows.map((row) => row.map((on) => (on ? '█' : '·')).join('')).join('\n'));
}

const root = new URL('../', import.meta.url).pathname;
const entries = Object.entries(set)
  .map(([name, { width, height, d }]) => `export const ${name} = {\n  text: '${texts[name]}',\n  width: ${width},\n  height: ${height},\n  d: '${d}',\n};\n`)
  .join('\n');
await Bun.write(
  `${root}src/pixel-text.js`,
  `// Generated by scripts/glyphs.js from DotGothic16 (Fontworks Inc., SIL Open Font License 1.1).\n// Each path unit is one dot of the 16-dot face.\n\n${entries}`,
);

// The favicon is 雪 alone: a 16-dot glyph is already a 16-pixel icon.
const yuki = bitmap(font, '雪');
const SKY = '#b4abd6';
const INK = '#16192b';
let icon = '';
yuki.forEach((row, y) => {
  for (let x = 0; x < DOTS; x++) {
    if (!row[x]) continue;
    let run = 1;
    while (row[x + run]) run++;
    icon += `M${x} ${y}h${run}v1h${-run}z`;
    x += run;
  }
});
// The glyph's ink is 13 by 14 dots; one dot right and one down centres it in the 16 by 16 square.
await Bun.write(
  `${root}src/assets/favicon.svg`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="${SKY}" d="M0 0h16v16H0z"/><path fill="${INK}" transform="translate(1 1)" d="${icon}"/></svg>\n`,
);

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const SIZE = 180;
const SCALE = 10;
const touch = new Uint8Array(SIZE * SIZE * 4);
const sky = hex(SKY);
const ink = hex(INK);
for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    const col = Math.floor((x - (SIZE - DOTS * SCALE) / 2) / SCALE) - 1;
    const row = Math.floor((y - (SIZE - DOTS * SCALE) / 2) / SCALE) - 1;
    const on = row >= 0 && row < DOTS && col >= 0 && col < DOTS && yuki[row][col];
    touch.set([...(on ? ink : sky), 255], (y * SIZE + x) * 4);
  }
}
await Bun.write(`${root}src/assets/apple-touch-icon.png`, encodePng(SIZE, SIZE, touch));
console.log('Wrote src/pixel-text.js, src/assets/favicon.svg, src/assets/apple-touch-icon.png');
