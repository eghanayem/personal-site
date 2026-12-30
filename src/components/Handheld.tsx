// An original little console, drawn on a 20 x 30 grid: [color, ...[x, y, width, height]]
const PIXELS: [string, ...number[][]][] = [
  ['var(--shell)', [1, 0, 18, 30], [0, 1, 20, 28]],
  ['color-mix(in srgb, var(--shell) 65%, #fff)', [1, 0, 17, 1], [0, 1, 1, 26]],
  ['color-mix(in srgb, var(--shell) 65%, #000)', [2, 29, 17, 1], [19, 3, 1, 26], [13, 26, 1, 1], [15, 26, 1, 1], [17, 26, 1, 1], [14, 24, 1, 1], [16, 24, 1, 1]],
  ['#25242c', [2, 2, 16, 13], [4, 18, 2, 6], [2, 20, 6, 2]],
  ['#b9d07a', [4, 4, 12, 9]],
  ['#d8405a', [3, 3, 1, 1], [15, 18, 3, 3], [11, 20, 3, 3]],
  ['#8d8a98', [7, 26, 2, 1], [10, 26, 2, 1]],
]

export const Handheld = () => (
  <svg data-handheld="" viewBox="0 0 20 30" aria-hidden="true">
    {PIXELS.map(([fill, ...boxes]) => boxes.map(([x, y, w, h]) => <rect key={`${x} ${y} ${w}`} x={x} y={y} width={w} height={h} style={{ fill }} />))}
  </svg>
)
