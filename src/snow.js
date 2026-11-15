// Falling snow on a canvas one pixel per cell, scaled up, so every flake sits on the scene's grid.
// Background only: it never takes input, and it holds still when the reader asks for less motion.

const TICK = 1000 / 15; // flakes move a whole cell at a time, a few times a second
const CELLS_PER_FLAKE = 520;
const GROUND = 26; // rows of snow at the foot of the picture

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

export function startSnow(canvas) {
  const app = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const looks = [matchMedia('(prefers-color-scheme: dark)'), matchMedia('(prefers-contrast: more)')];
  const rand = mulberry32(1116);

  let cell = 4;
  let cols = 0;
  let rows = 0;
  let flakes = [];
  let shelters = [];
  let groundRow = Infinity; // first row of the picture's snow
  let colors = { near: '#fff', far: '#fff', behind: '#fff' };
  let frame = 0;
  let last = 0;
  let owed = 0;
  let clock = 0;

  function readColors() {
    const style = getComputedStyle(canvas);
    const read = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
    cell = parseFloat(read('--cell', '4px')) || 4;
    colors = {
      near: read('--snow', '#fff'),
      far: read('--snow-far', '#ddd'),
      behind: read('--snow-behind', '#ccc'),
    };
  }

  function newFlake(anywhere) {
    const kind = rand();
    const far = kind < 0.55;
    const big = kind > 0.92;
    return {
      x: rand() * cols,
      y: anywhere ? rand() * rows : -2,
      size: big ? 2 : 1,
      far,
      fall: far ? 2 + rand() * 1.6 : big ? 6.5 + rand() * 2 : 3.8 + rand() * 2.4, // cells per second
      sway: 0.6 + rand() * 1.6,
      pace: 0.25 + rand() * 0.35,
      phase: rand() * Math.PI * 2,
    };
  }

  // Fit the canvas to the page, and note where the text is. Flakes that pass behind text are
  // drawn close to the sky's own colour, so they never cut into the letters.
  function layout() {
    readColors();
    const width = app.clientWidth;
    const height = app.clientHeight;
    const nextCols = Math.ceil(width / cell);
    const nextRows = Math.ceil(height / cell);
    if (nextCols !== cols || nextRows !== rows) {
      cols = nextCols;
      rows = nextRows;
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.width = `${cols * cell}px`;
      canvas.style.height = `${rows * cell}px`;
      const want = Math.round((cols * rows) / CELLS_PER_FLAKE);
      flakes = flakes.filter((flake) => flake.x < cols && flake.y < rows).slice(0, want);
      while (flakes.length < want) flakes.push(newFlake(true));
    }
    const box = canvas.getBoundingClientRect();
    const scene = app.querySelector('.scene');
    groundRow = scene ? Math.round((scene.getBoundingClientRect().bottom - box.top) / cell) - GROUND : Infinity;
    shelters = [...app.querySelectorAll('[data-shelter]')].map((el) => {
      const r = el.getBoundingClientRect();
      return [
        Math.floor((r.left - box.left) / cell) - 1,
        Math.floor((r.top - box.top) / cell) - 1,
        Math.ceil((r.right - box.left) / cell) + 1,
        Math.ceil((r.bottom - box.top) / cell) + 1,
      ];
    });
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, cols, rows);
    for (const flake of flakes) {
      const x = Math.floor(flake.x + Math.sin(flake.phase + clock * flake.pace) * flake.sway);
      const y = Math.floor(flake.y);
      const sheltered = shelters.some(([l, t, r, b]) => x + flake.size > l && x < r && y + flake.size > t && y < b);
      // On the ground the sky's colour would show as a mark, so a flake behind the footer is left out.
      if (sheltered && y >= groundRow) continue;
      ctx.fillStyle = sheltered ? colors.behind : flake.far ? colors.far : colors.near;
      ctx.fillRect(x, y, flake.size, flake.size);
    }
  }

  function step(now) {
    frame = requestAnimationFrame(step);
    owed += Math.min(250, now - last);
    last = now;
    if (owed < TICK) return;
    const seconds = owed / 1000;
    owed = 0;
    clock += seconds;
    for (let i = 0; i < flakes.length; i++) {
      flakes[i].y += flakes[i].fall * seconds;
      if (flakes[i].y > rows) flakes[i] = newFlake(false);
    }
    draw();
  }

  function run() {
    cancelAnimationFrame(frame);
    if (reduced.matches || document.hidden) return draw();
    last = performance.now();
    frame = requestAnimationFrame(step);
  }

  const relook = () => {
    readColors();
    draw();
  };
  // The page, and each block of text: when one changes size the rest may have moved.
  const observer = new ResizeObserver(layout);
  observer.observe(app);
  app.querySelectorAll('[data-shelter]').forEach((el) => observer.observe(el));
  reduced.addEventListener('change', run);
  looks.forEach((query) => query.addEventListener('change', relook));
  document.addEventListener('visibilitychange', run);
  document.fonts?.ready.then(layout);

  layout();
  run();

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    reduced.removeEventListener('change', run);
    looks.forEach((query) => query.removeEventListener('change', relook));
    document.removeEventListener('visibilitychange', run);
  };
}
