import { H, PEOPLE, SCENES, SHORE, W, at, hex, lawn, rand } from './scenes'

type RGB = number[]
const pair = (day: string, night: string): [RGB, RGB] => [hex(day), hex(night)]
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const SKY = [pair('#8fcdea', '#0b1030'), pair('#a9daee', '#141742'), pair('#c4e6f0', '#232056'), pair('#e0eff0', '#3a2a66'), pair('#f5efdf', '#573469')];
const SHADE = [null, pair('#b3cbd6', '#241f4d'), pair('#7fa3b5', '#1b1a42'), pair('#5b8299', '#131435'), pair('#dcebee', '#3b3a72'), pair('#48697d', '#6b6aa0'), pair('#a3c3d1', '#3b3a72'),
  pair('#a9583f', '#33203f'), pair('#e9e0cb', '#5a5490'), pair('#56697a', '#1c1f45'), pair('#7f9aa0', '#2e3b66'), pair('#4d8a45', '#14283c'), pair('#7db557', '#1f3b4c'), pair('#3f332d', '#0e0d26'),
  pair('#35693c', '#0d1c30'), pair('#7d3d30', '#231735'), pair('#c3b99f', '#403c72'), pair('#4fa38c', '#2b5a68'), pair('#a3bcbd', '#3f4f7d'), pair('#79a67c', '#1c2c4c')];
const LAWN = [pair('#7fb653', '#17303c'), pair('#71a94b', '#132a38'), pair('#ddd2b6', '#38365f')];
const WINDOW = pair('#a5c3d0', '#24234f'), LAKE = pair('#4f9fc0', '#10153a');
// A 4 x 4 checkerboard of thresholds. Comparing each pixel with its number mixes two colors without blending them,
// which is how old games faked a smooth sky. The same grid dissolves one picture into the other.
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const starsAt = Array.from({ length: 46 }, () => [Math.floor(rand() * W), Math.floor(rand() * 34)]);
const clouds = [[14, 8, 17], [96, 5, 22], [140, 13, 14]];

export type SceneName = keyof typeof SCENES
export type Skyline = ReturnType<typeof createSkyline>

/** Color from hue (0-360), saturation (0-1) and lightness (0-1) */
function hsl(h: number, s: number, l: number): RGB {
  const f = (n: number) => { const k = (n + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) }
  return [f(0), f(8), f(4)]
}

export function createSkyline(canvas: HTMLCanvasElement) {
  const root = document.documentElement
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const ctx = canvas.getContext('2d')!
  let mirror: CanvasRenderingContext2D | null = null // a second canvas to copy to, used when arriving from the menu
  let scene: SceneName = 'chicago'
  let { solid, glass } = SCENES.chicago
  let LIT = hex('#ffd46b') // color of the lit windows

  /* ---------- Conway's Game of Life, one cell per window ---------- */
  // Each cell covers 2 x 2 pixels, so the pattern is big enough to see
  const CW = W / 2, CH = 30;
  let cells = Uint8Array.from({ length: CW * CH }, () => Math.random() < .38 ? 1 : 0);
  // Cells are only on or off. `glow` follows them a little each frame, so windows fade instead of blinking.
  const glow = Float32Array.from(cells);
  const cell = (x: number, y: number) => (Math.floor(y / 2) % CH) * CW + Math.floor(x / 2);
  function generation() {
    const next = new Uint8Array(cells.length); let alive = 0;
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++)
        if (dx || dy) n += cells[((y + dy + CH) % CH) * CW + (x + dx + CW) % CW];
      // The whole rule: 3 neighbors turns a light on, 2 or 3 keeps it on, anything else turns it off.
      alive += next[y * CW + x] = n === 3 || (n === 2 && cells[y * CW + x]) ? 1 : 0;
    }
    cells = next;
    // Left alone, the city slowly goes dark, so drop in new lights when it gets quiet.
    for (let i = 0; alive < cells.length * .2 && i < 5; i++) spark(Math.floor(Math.random() * CW), Math.floor(Math.random() * CH), 2);
  }
  function spark(cx: number, cy: number, r: number) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++)
      if (Math.random() < .5) cells[((cy + y + CH) % CH) * CW + (cx + x + CW) % CW] = 1;
  }

  let t = root.dataset.theme === 'night' ? 1 : 0, drift = 0 // t runs from 0 (day) to 1 (night)
  const round = (r: number, size: number, dot: (x: number, y: number) => void) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= size) dot(x, y);
  };
  const image = ctx.createImageData(W, H)
  // While the picture changes, `before` is a copy of the old one and `fade` goes from 0 to 1
  let fade = 1, before: Uint8ClampedArray | null = null
  function draw() {
    const sky = SKY.map(p => mix(...p, t)), shade = SHADE.map(p => (p ? mix(...p, t) : []));
    const win = mix(...WINDOW, t), lake = mix(...LAKE, t), px = image.data;
    const set = (x: number, y: number, c: RGB) => { if (x < 0 || x >= W || y < 0 || y >= H) return; const i = at(x, y) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255; };
    for (let y = 0; y < SHORE; y++) for (let x = 0; x < W; x++) {
      const p = y / SHORE * 4, band = Math.min(3, Math.floor(p));
      set(x, y, sky[band + (p - band > (BAYER[y % 4][x % 4] + .5) / 16 ? 1 : 0)]);
    }
    const blend = (x: number, y: number, c: RGB, a: number) => { if (x < 0 || x >= W || y < 0) return; const i = at(x, y) * 4; set(x, y, mix([px[i], px[i + 1], px[i + 2]], c, a)); };
    if (t > 0) starsAt.forEach(([x, y]) => blend(x, y, [235, 232, 255], t * .75));
    // The sun sinks as the moon comes up
    if (t < 1) round(5, 26, (x, y) => { const cy = Math.round(10 + t * 60) + y; if (cy < SHORE) set(54 + x, cy, [255, 214, 92]); });
    // A thick crescent, with the rest of the moon faintly showing so it reads as round
    if (t > 0) round(6, 40, (x, y) => {
      const cy = Math.round(70 - t * 60) + y;
      if (cy < SHORE) blend(136 + x, cy, [246, 236, 200], (x - 3) ** 2 + (y + 2.5) ** 2 > 24 ? 1 : .09);
    });
    if (t < 1) clouds.forEach(([x, y, w]) => [[3, w - 7], [1, w - 2], [0, w]].forEach(([o, len], row) => {
      for (let i = 0; i < len; i++) blend((x + o + i + Math.floor(drift)) % W, y + row, [255, 255, 255], .85 * (1 - t));
    }));
    for (let y = 0; y < SHORE; y++) for (let x = 0; x < W; x++) {
      const i = at(x, y); if (!solid[i]) continue;
      // The auditorium has few windows, so they borrow light from a neighbor and never go fully dark
      const lit = scene === 'quad' ? Math.max(.25, glow[cell(x, y)], glow[cell((x + 2) % W, y)]) : glow[cell(x, y)];
      set(x, y, glass[i] ? mix(win, LIT, lit * t) : shade[solid[i]]);
    }
    if (scene === 'quad') {
      const ground = LAWN.map(p => mix(...p, t));
      lawn.forEach((s, i) => set(i % W, SHORE + Math.floor(i / W), ground[s]));
      PEOPLE.forEach(({ x, y, shirt }) => { set(x, y, mix([201, 150, 115], [58, 48, 88], t)); set(x, y + 1, mix(shirt, [44, 42, 84], t)); set(x, y + 2, mix([48, 52, 74], [14, 14, 38], t)); });
    }
    // Lake Michigan: a rippling mirror of the rows above
    if (scene === 'chicago') for (let y = SHORE; y < H; y++) for (let x = 0; x < W; x++) {
      // Each row of water copies the row three times as far above the shore, which squeezes the tall city into the short lake.
      // The sine wave shifts rows sideways, more the closer they are to you.
      const d = y - SHORE, sx = Math.max(0, Math.min(W - 1, x + Math.round(Math.sin(d * 1.7 + drift * 1.5) * (d / 5))));
      const i = at(sx, SHORE - 1 - d * 3) * 4;
      set(x, y, mix(lake, [px[i], px[i + 1], px[i + 2]], .42 - d * .02));
    }
    // Changing pictures dissolves one into the other, pixel by pixel
    if (fade < 1) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
      if ((BAYER[y % 4][x % 4] + .5) / 16 > fade) { const i = at(x, y) * 4; px.set(before!.subarray(i, i + 4), i); }
    ctx.putImageData(image, 0, 0);
    mirror?.putImageData(image, 0, 0)
  }

  let paused = false, visible = true, last = 0, lastLife = 0, raf = 0
  function frame(now: number) {
    raf = 0
    const dt = Math.min(100, now - last)
    if (dt >= 40) { // about 24 frames a second is plenty for pixel art
      last = now
      const goal = root.dataset.theme === 'night' ? 1 : 0
      t = goal > t ? Math.min(goal, t + dt / 900) : Math.max(goal, t - dt / 900)
      if (!paused) {
        drift += dt / 900
        if (t > .5 && now - lastLife > 280) { lastLife = now; generation() }
      }
      fade = Math.min(1, fade + dt / 450)
      for (let i = 0; i < glow.length; i++) glow[i] += (cells[i] - glow[i]) * .35
      draw()
    }
    run()
  }
  // Stops asking for frames when the picture is off screen, the tab is hidden or the visitor wants less motion
  function run() { if (!raf && visible && !document.hidden && !still.matches) raf = requestAnimationFrame(frame) }
  function snap() { t = root.dataset.theme === 'night' ? 1 : 0; glow.set(cells); fade = 1; draw() }
  const settle = () => { if (still.matches) snap() }

  const watcher = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run() })
  watcher.observe(canvas)
  document.addEventListener('visibilitychange', run)
  snap(); run()

  return {
    setScene(name: SceneName) {
      if (name === scene) return
      before = image.data.slice(); fade = 0; scene = name;
      ({ solid, glass } = SCENES[name])
      settle()
    },
    setColor(h: number, s: number) { LIT = hsl(h, Math.min(1, s / 100 + .25), .74); if (still.matches) draw() },
    setPaused(value: boolean) { paused = value },
    themeChanged: settle,
    /** Drops new lights where you click */
    light(x: number, y: number) { spark(Math.floor(x / 2), Math.min(CH - 1, Math.floor(y / 2)), 4); settle() },
    copyTo(other: HTMLCanvasElement | null) { mirror = other?.getContext('2d') ?? null; draw() },
    stop() { cancelAnimationFrame(raf); raf = -1; /* not 0, so run() can't start again */ watcher.disconnect(); document.removeEventListener('visibilitychange', run) },
  }
}
