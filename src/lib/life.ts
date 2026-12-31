// The 404 page's little world: a grid of squares that plays Conway's Game of Life and can walk back into "404".
// Nothing here touches the screen, so the tests and benchmarks can run it too. Lost.tsx does the drawing.

export const W = 92, H = 36
const FOUR = ['#...#', '#...#', '#...#', '#####', '....#', '....#', '....#']
const ZERO = ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.']

export function spell() {
  const cells = new Uint8Array(W * H), size = 4
  ;[FOUR, ZERO, FOUR].forEach((digit, i) =>
    digit.forEach((row, y) => [...row].forEach((dot, x) => {
      if (dot !== '#') return
      for (let a = 0; a < size; a++) for (let b = 0; b < size; b++) cells[(4 + y * size + a) * W + 10 + i * 26 + x * size + b] = 1
    })),
  )
  return cells
}

export type Move = { x: number; y: number; dx: number; dy: number; steps: number }

const apart = (a: number, b: number) => ((a % W) - (b % W)) ** 2 + (Math.floor(a / W) - Math.floor(b / W)) ** 2

/**
 * Gives each of `few` its own place among `many`, so that all the squared distances add up to as little as possible.
 * Squaring them counts one long walk as worse than several short ones.
 *
 * This is the Hungarian algorithm. `u` and `v` are running prices for the squares and the places. Each new square
 * follows the cheapest chain of swaps until it reaches a free place, so earlier squares move over when that lowers
 * the total. Index 0 stands for "nobody", which is why everything counts from 1.
 */
export function match(few: number[], many: number[]) {
  const n = few.length, m = many.length
  const u = new Float64Array(n + 1), v = new Float64Array(m + 1), owner = new Int32Array(m + 1), way = new Int32Array(m + 1)
  for (let i = 1; i <= n; i++) {
    const least = new Float64Array(m + 1).fill(Infinity), used = new Uint8Array(m + 1)
    // Start from nobody's place, which this square holds for now, and look for a better one
    let j = 0
    owner[0] = i
    do {
      used[j] = 1
      const row = owner[j]
      // The cheapest place this chain hasn't visited, and how much prices must change to reach it
      let delta = Infinity, to = 0
      for (let k = 1; k <= m; k++) {
        if (used[k]) continue
        const cost = apart(few[row - 1], many[k - 1]) - u[row] - v[k]
        if (cost < least[k]) { least[k] = cost; way[k] = j }
        if (least[k] < delta) { delta = least[k]; to = k }
      }
      for (let k = 0; k <= m; k++) if (used[k]) { u[owner[k]] += delta; v[k] -= delta } else least[k] -= delta
      j = to
    } while (owner[j])
    // Follow the chain backwards, moving each square along it over by one place
    do { const back = way[j]; owner[j] = owner[back]; j = back } while (j)
  }
  return owner // owner[k + 1] is which of `few` (from 1) got many[k], or 0
}

/** The shortest way for the squares alive now to spell 404. When there are too few, the nearest ones split. */
export function plan(now: Uint8Array): Move[] {
  const alive = (cells: Uint8Array) => [...cells.keys()].filter((i) => cells[i])
  const goals = alive(spell()), here = alive(now)
  // If every square has died, all of 404 grows out of one in the middle
  if (!here.length) here.push(Math.floor(H / 2) * W + W / 2)
  const nearest = (to: number, from: number[]) => from.reduce((best, i) => (apart(i, to) < apart(best, to) ? i : best))
  // `few` and `many` depend on which side is smaller. Whatever is left over in `many` shares its nearest partner,
  // so squares split when there are too few and merge when there are too many.
  const short = here.length <= goals.length
  const [few, many] = short ? [here, goals] : [goals, here]
  const owner = match(few, many)
  return many.map((cell, k) => {
    const partner = owner[k + 1] ? few[owner[k + 1] - 1] : nearest(cell, few)
    const [from, to] = short ? [partner, cell] : [cell, partner]
    const x = from % W, y = Math.floor(from / W), dx = (to % W) - x, dy = Math.floor(to / W) - y
    return { x, y, dx, dy, steps: Math.max(Math.abs(dx), Math.abs(dy)) }
  })
}

/** One turn of Conway's Game of Life. The edges wrap around. */
export function next(old: Uint8Array) {
  return old.map((alive, i) => {
    const x = i % W, y = (i - x) / W
    let near = 0
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b) near += old[((y + a + H) % H) * W + ((x + b + W) % W)]
    return near === 3 || (alive && near === 2) ? 1 : 0
  })
}
