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

type Flight = { from: number; to: number }[]

/** Pairs every live square with a square of the 404, so each one has somewhere to fly. */
function pair(now: Uint8Array): Flight {
  const list = (cells: Uint8Array) => [...cells.keys()].filter((i) => cells[i]).sort((a, b) => (a % W) - (b % W) || a - b)
  const to = list(spell())
  let from = list(now)
  if (!from.length) from = [Math.floor(H / 2) * W + W / 2]
  const n = Math.max(from.length, to.length)
  return Array.from({ length: n }, (_, i) => ({ from: from[Math.floor((i * from.length) / n)], to: to[Math.floor((i * to.length) / n)] }))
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

  /** The squares fly back into place and spell 404 again */
  const gather = () => {
    if (flying.current) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return land()
    const flight = pair(cells.current), began = performance.now()
    const fly = (time: number) => {
      const c = canvas.current
      if (!c) return
      const t = Math.min(1, Math.max(0, (time - began) / MORPH))
      if (t === 1) return land()
      const ease = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2
      const g = c.getContext('2d')!, k = c.width / W
      g.clearRect(0, 0, c.width, c.height)
      g.fillStyle = getComputedStyle(c).color
      for (const { from, to } of flight) {
        const x = from % W, y = Math.floor(from / W)
        g.fillRect((x + ((to % W) - x) * ease) * k, (y + (Math.floor(to / W) - y) * ease) * k, k - 1, k - 1)
      }
      flying.current = requestAnimationFrame(fly)
    }
    flying.current = requestAnimationFrame(fly)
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
