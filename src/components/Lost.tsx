import { useEffect, useRef, type PointerEvent } from 'react'

const W = 92, H = 36, STEP = 130, HOLD = 1800, MORPH = 1100
const FOUR = ['#...#', '#...#', '#...#', '#####', '....#', '....#', '....#']
const ZERO = ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.']

function spell() {
  const cells = new Uint8Array(W * H), size = 4
  ;[FOUR, ZERO, FOUR].forEach((digit, i) =>
    digit.forEach((row, y) => [...row].forEach((dot, x) => {
      if (dot !== '#') return
      for (let a = 0; a < size; a++) for (let b = 0; b < size; b++) cells[(4 + y * size + a) * W + 10 + i * 26 + x * size + b] = 1
    })),
  )
  return cells
}

type Move = { x: number; y: number; dx: number; dy: number; steps: number }

const apart = (a: number, b: number) => ((a % W) - (b % W)) ** 2 + (Math.floor(a / W) - Math.floor(b / W)) ** 2

/** Gives each of `few` its own place among `many`, keeping the total travel as short as it can be (the Hungarian algorithm). */
function match(few: number[], many: number[]) {
  const n = few.length, m = many.length
  const u = new Float64Array(n + 1), v = new Float64Array(m + 1), owner = new Int32Array(m + 1), way = new Int32Array(m + 1)
  for (let i = 1; i <= n; i++) {
    const least = new Float64Array(m + 1).fill(Infinity), used = new Uint8Array(m + 1)
    let j = 0
    owner[0] = i
    do {
      used[j] = 1
      const row = owner[j]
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
    do { const back = way[j]; owner[j] = owner[back]; j = back } while (j)
  }
  return owner // owner[k + 1] is which of `few` (from 1) got many[k], or 0
}

/** The shortest way for the squares alive now to spell 404. When there are too few, the nearest ones split. */
function plan(now: Uint8Array): Move[] {
  const alive = (cells: Uint8Array) => [...cells.keys()].filter((i) => cells[i])
  const goals = alive(spell()), here = alive(now)
  if (!here.length) here.push(Math.floor(H / 2) * W + W / 2)
  const nearest = (to: number, from: number[]) => from.reduce((best, i) => (apart(i, to) < apart(best, to) ? i : best))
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
function next(old: Uint8Array) {
  return old.map((alive, i) => {
    const x = i % W, y = (i - x) / W
    let near = 0
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b) near += old[((y + a + H) % H) * W + ((x + b + W) % W)]
    return near === 3 || (alive && near === 2) ? 1 : 0
  })
}

/** The 404 page: the number falls apart into the same Game of Life as the skyline's windows */
export function Lost() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const cells = useRef<Uint8Array>(new Uint8Array(0))
  const startAt = useRef(0)
  const flying = useRef(0)

  const draw = () => {
    const c = canvas.current
    if (!c) return
    const g = c.getContext('2d')!, k = c.width / W
    g.clearRect(0, 0, c.width, c.height)
    g.fillStyle = getComputedStyle(c).color
    cells.current.forEach((alive, i) => { if (alive) g.fillRect((i % W) * k, Math.floor(i / W) * k, k - 1, k - 1) })
  }
  const land = () => { flying.current = 0; cells.current = spell(); startAt.current = Date.now() + HOLD; draw() }

  /** The squares walk back into place, one square of the grid at a time, and spell 404 again */
  const gather = () => {
    if (flying.current) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return land()
    const moves = plan(cells.current)
    const far = Math.max(...moves.map((m) => m.steps)), tick = Math.min(70, Math.max(28, MORPH / Math.max(1, far)))
    let began = 0, shown = -1
    const walk = (time: number) => {
      began ||= time
      const step = Math.floor((time - began) / tick)
      if (step > far) return land()
      if (step !== shown) {
        shown = step
        const grid = new Uint8Array(W * H)
        for (const { x, y, dx, dy, steps } of moves) {
          const t = steps ? Math.min(1, step / steps) : 1
          grid[Math.round(y + dy * t) * W + Math.round(x + dx * t)] = 1
        }
        cells.current = grid
        draw()
      }
      flying.current = requestAnimationFrame(walk)
    }
    flying.current = requestAnimationFrame(walk)
  }

  useEffect(() => {
    land()
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setInterval(() => {
      if (flying.current) return
      if (!still && !document.hidden && Date.now() > startAt.current) cells.current = next(cells.current)
      draw()
    }, STEP)
    return () => { clearInterval(timer); cancelAnimationFrame(flying.current); flying.current = 0 }
  }, [])

  const light = (e: PointerEvent<HTMLCanvasElement>) => {
    if (flying.current) return
    const b = e.currentTarget.getBoundingClientRect()
    const x = Math.floor(((e.clientX - b.left) / b.width) * W), y = Math.floor(((e.clientY - b.top) / b.height) * H)
    for (const [a, c] of [[0, 0], [1, 0], [-1, 0], [0, 1], [1, -1]]) cells.current[((y + c + H) % H) * W + ((x + a + W) % W)] = 1
    draw()
  }

  return (
    <div className="lost">
      <canvas ref={canvas} width={W * 8} height={H * 8} role="img" aria-label="404" onPointerMove={light} onPointerDown={light} />
      <p className="lead">there's nothing at this address.</p>
      <p>so it's playing conway's game of life. move over it to light a few more.</p>
      <p className="links"><button type="button" onClick={gather}>bring back the 404</button></p>
    </div>
  )
}
