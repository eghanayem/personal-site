// The two pixel drawings, each 184 x 72. Shade numbers match the SHADE list in skyline.ts.

export const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
/* ---------- Skyline: a 184 x 72 pixel drawing ---------- */
export const W = 184, H = 72, SHORE = 59
let solid = new Uint8Array(W * H);   // which shade each building pixel uses (0 = sky)
let glass = new Uint8Array(W * H);   // 1 where a pixel is a window
export const at = (x: number, y: number) => y * W + x;
const put = (x: number, y: number, s: number) => { if (x >= 0 && x < W && y >= 0 && y < SHORE) { solid[at(x, y)] = s; glass[at(x, y)] = 0; } };

// A block standing on the shore: left edge, width, height, shade.
function block(x: number, w: number, h: number, s: number, windows = true) {
  for (let y = SHORE - h; y < SHORE; y++) for (let i = 0; i < w; i++) {
    put(x + i, y, s);
    if (windows && i % 2 === 1 && i < w - 1 && (SHORE - y) % 2 === 0 && y > SHORE - h) glass[at(x + i, y)] = 1;
  }
}
const mast = (x: number, from: number, to: number, s = 5) => { for (let h = from; h < to; h++) put(x, SHORE - 1 - h, s); };

// Random numbers that come out the same every time, so everyone sees the same city
let seed = 7;
export const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
for (let x = 0; x < W;) { const w = 5 + Math.floor(rand() * 6); block(x, w, 8 + Math.floor(rand() * 13), 1); x += w; }

// Willis Tower: tubes that stop at different heights, two antennas
block(30, 15, 21, 3); block(30, 13, 28, 3); block(33, 9, 38, 3); block(33, 7, 45, 3);
mast(34, 45, 54); mast(38, 45, 54);
block(17, 9, 26, 2); block(48, 8, 24, 2); block(8, 8, 18, 3);
// Aon Center: one plain tall slab
block(66, 9, 36, 2); block(57, 8, 19, 3);
// Two Prudential Plaza: pointed top and spire
block(79, 9, 26, 3);
for (let i = 0; i < 5; i++) for (let j = i; j < 9 - i; j++) put(79 + j, SHORE - 27 - i, 3);
mast(83, 31, 38);
// Crain Communications Building: sliced, slanted face
for (let i = 0; i < 11; i++) for (let h = 0; h < 24 - i; h++) {
  put(90 + i, SHORE - 1 - h, h > 15 - i ? 6 : 2);
  if (h < 14 - i && i % 2 && h % 2) glass[at(90 + i, SHORE - 1 - h)] = 1;
}
// Trump Tower: rounded setbacks and a spire
block(119, 13, 15, 2); block(119, 11, 23, 2); block(121, 7, 36, 2); mast(124, 36, 44);
// St. Regis: three rippling stems
[[104, 23], [109, 31], [114, 38]].forEach(([x, h], n) => {
  block(x, 5, h, 3);
  for (let y = 0; y < h; y++) if (Math.floor((y + n * 3) / 4) % 2) put(x + 4, SHORE - 1 - y, 4);
});
// Marina City: the two corncobs
[135, 142].forEach(x => { block(x, 6, 19, 3); for (let y = 6; y < 19; y += 2) { put(x, SHORE - 1 - y, 4); put(x + 5, SHORE - 1 - y, 4); } });
// 875 North Michigan (the Hancock): tapered, X braces, two antennas
for (let h = 0; h < 36; h++) {
  const inset = Math.floor(h / 9), l = 151 + inset, r = 166 - inset;
  for (let x = l; x <= r; x++) {
    put(x, SHORE - 1 - h, 2);
    if (x > l && x < r && x % 2 && h % 2 && h < 35) glass[at(x, SHORE - 1 - h)] = 1;
  }
  const f = (h % 12) / 11, a = Math.round(l + f * (r - l)), b = Math.round(r - f * (r - l));
  put(a, SHORE - 1 - h, 4); put(b, SHORE - 1 - h, 4);
}
mast(156, 36, 47); mast(161, 36, 47);
// Navy Pier and its wheel
block(167, 17, 3, 3, false);
// 40 dots around a circle make the wheel, and the cross in the middle is its spokes. Clicking it opens the games (Picture.tsx).
for (let a = 0; a < 40; a++) put(Math.round(175 + 6 * Math.cos(a / 40 * 6.283)), Math.round(49 + 6 * Math.sin(a / 40 * 6.283)), 5);
for (let i = -5; i <= 5; i++) { put(175 + i, 49, 5); put(175, 49 + i, 5); }

export const SCENES: Record<'chicago' | 'quad', { solid: Uint8Array; glass: Uint8Array }> = { chicago: { solid, glass }, quad: { solid, glass } };

/* ---------- The main quad: foellinger auditorium straight on, framed by trees ---------- */
solid = new Uint8Array(W * H); glass = new Uint8Array(W * H);
SCENES.quad = { solid, glass };
const BRICK = 7, STONE = 8, SLATE = 9, DOME = 10, LEAF = 11, LIGHT = 12, DARK = 13, SHADE_LEAF = 14, SHADE_BRICK = 15, SHADE_STONE = 16, COPPER = 17, SHINE = 18, FAR = 19;
const box = (x: number, y: number, w: number, h: number, s: number) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, s); };
const wide = (half: number, y: number, h: number, s: number) => box(92 - half, y, half * 2, h, s);                          // centered on the building
const both = (a: number, y: number, w: number, h: number, s: number) => { box(92 + a, y, w, h, s); box(92 - a - w, y, w, h, s); };  // the same thing on both sides
const lamp = (x: number, y: number) => { put(x, y, 1); glass[at(x, y)] = 1; };
const lamps = (a: number, y: number, w: number, h: number) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { lamp(92 + a + i, y + j); lamp(91 - a - i, y + j); } };
// A crown of leaves made of round clumps, lit from the upper left
const tree = (cx: number, base: number, clumps: number[][], trunk = 2) => {
  box(cx - (trunk >> 1), base - 14, trunk, 14, DARK);
  clumps.forEach(([dx, dy, r]) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      // Distance from the middle of the clump. The random part roughs up its edge, so it looks like leaves and not a ball.
      const d = x * x + y * y * 1.25; if (d > r * r + (rand() - .4) * r * 1.6) continue;
      // Higher on the upper left, lower on the bottom right
      const lit = (-x - y * 1.4) / r + (rand() - .5) * .5;
      put(cx + dx + x, base + dy + y, lit > .75 ? LIGHT : lit < -.55 ? SHADE_LEAF : LEAF);
    }
  });
};
// Far treeline
for (let x = 0; x < W; x++) { const top = 45 - Math.round(2.4 * Math.sin(x / 6) + 1.8 * Math.sin(x / 2.7 + 1)); box(x, top, 1, SHORE - top, FAR); }
// Low wings
both(36, 37, 11, 20, BRICK); both(36, 35, 12, 2, STONE); both(36, 34, 9, 1, SLATE); both(36, 45, 11, 1, SHADE_STONE);
both(40, 39, 3, 4, STONE); lamps(40, 48, 3, 5);
// Dome: wide and shallow, with ribs, a railing and a little cap
for (let j = 0; j < 13; j++) {
  // Half the dome's width on this row. A power below 1 widens fast at the top and slowly after, which is what makes it look round.
  const half = Math.round(9 + 25 * ((j + .5) / 13) ** .62); wide(half, 13 + j, 1, DOME);
  for (let x = -half; x < -half * .25; x++) if (x > -half * .62) put(92 + x, 13 + j, SHINE);
  [.2, .42, .63, .83].forEach(f => both(Math.round(half * f), 13 + j, 1, 1, SLATE));
}
wide(9, 12, 1, SLATE); wide(10, 10, 1, SLATE); for (let x = -10; x < 10; x += 2) put(92 + x, 11, SLATE); wide(6, 9, 1, DOME); wide(3, 8, 1, DOME); wide(1, 5, 3, SLATE);
// Copper cornice, brick attic with stone panels, stone band
wide(35, 26, 1, SLATE); wide(37, 27, 2, COPPER); [2, 11, 20, 29, 36].forEach(a => both(a, 26, 1, 1, COPPER));
wide(36, 29, 4, BRICK); both(0, 30, 4, 2, STONE); both(10, 30, 6, 2, STONE); both(20, 30, 5, 2, STONE); both(29, 30, 4, 2, STONE);
wide(37, 33, 3, STONE); wide(37, 36, 1, SHADE_STONE);
// Front wall and the windows either side of the porch
wide(36, 37, 20, BRICK); both(23, 45, 13, 1, STONE); both(34, 37, 2, 20, SHADE_BRICK);
both(26, 39, 5, 5, STONE); lamps(27, 40, 3, 4); lamps(27, 48, 3, 5); both(26, 53, 5, 1, STONE);
// Porch: three arched doors behind six columns
wide(22, 37, 20, SHADE_BRICK);
both(0, 39, 3, 4, STONE); both(0, 40, 2, 2, SHADE_STONE); both(12, 39, 6, 4, STONE); both(13, 40, 4, 2, SHADE_STONE);
both(0, 47, 4, 10, DARK); both(0, 46, 3, 1, DARK); both(11, 47, 7, 10, DARK); both(12, 46, 5, 1, DARK);
lamps(0, 47, 3, 2); lamps(12, 47, 5, 2); lamps(1, 51, 1, 4); lamps(12, 51, 1, 4); lamps(14, 51, 1, 4); lamps(16, 51, 1, 4);
[5, 8, 19].forEach(a => { both(a, 37, 2, 20, STONE); both(a + 1, 38, 1, 18, SHADE_STONE); both(a - (a === 8 ? 0 : 1), 37, 3, 1, STONE); });
// Steps, railing, hedge and lamp posts
wide(24, 56, 1, STONE); wide(25, 57, 1, SHADE_STONE); wide(27, 58, 1, STONE);
both(28, 56, 30, 1, STONE); for (let a = 28; a < 58; a += 2) both(a, 57, 1, 1, STONE); both(28, 58, 32, 1, SHADE_LEAF); for (let a = 29; a < 60; a += 4) both(a, 57, 2, 1, LEAF);
both(24, 50, 1, 6, DARK); lamps(24, 48, 1, 2);
// Trees, tallest at the edges
tree(48, 59, [[0, -14, 6], [-3, -10, 5], [3, -9, 5]]); tree(137, 59, [[0, -13, 6], [3, -9, 5], [-3, -8, 4]]);
tree(33, 59, [[0, -22, 8], [-6, -16, 7], [6, -15, 7], [0, -12, 7]]); tree(152, 59, [[0, -23, 8], [-6, -16, 7], [6, -15, 7], [0, -12, 7]]);
tree(10, 59, [[0, -36, 10], [-9, -27, 10], [9, -27, 9], [-2, -18, 11], [10, -17, 8]], 3); tree(174, 59, [[0, -37, 10], [9, -27, 10], [-9, -27, 9], [2, -18, 11], [-10, -17, 8]], 3);

// The lawn, back to front. The real quad has no walk straight up to the doors. Near the building two walks slant in
// and meet one that runs side to side, and closer to you two long ones cross in a wide X.
export const lawn = Array.from({ length: (H - SHORE) * W }, (_, i) => {
  // d is how many rows toward you, off is how far from the center, and far is the same from 0 to 1
  const x = i % W, d = Math.floor(i / W), off = x - 91.5, far = Math.abs(off) / 92;
  if (d === 3 || d === Math.round(2.4 - far * 2.2)) return 2;
  // The X, as its two far arms and its two near ones. Near ones drop faster and get wider, because they come toward you.
  if (Math.abs(d - (8 - far * 3)) < .8 || Math.abs(d - (8 + far * 6)) < 1 + far) return 2;
  // Mown stripes. Adding 400 keeps the number positive, so left and right alternate the same way.
  return Math.floor((off / (1 + d * .16) + 400) / 11) % 2;
});
const people: [number, number, string][] = [[66, 61, '#f2f0e8'], [71, 62, '#e8743b'], [118, 61, '#3f5fae'], [33, 66, '#e8743b'], [37, 66, '#f2f0e8'], [146, 65, '#f0c84b'], [124, 67, '#3f5fae']]
export const PEOPLE = people.map(([x, y, c]) => ({ x, y, shirt: hex(c) }))
