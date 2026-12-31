import { Link } from '@tanstack/react-router'
import { useEffect, useRef, type PointerEvent } from 'react'

const W = 92, H = 36, STEP = 130, HOLD = 1800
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

  const draw = () => {
    const c = canvas.current
    if (!c) return
    const g = c.getContext('2d')!, k = c.width / W
    g.clearRect(0, 0, c.width, c.height)
    g.fillStyle = getComputedStyle(c).color
    cells.current.forEach((alive, i) => { if (alive) g.fillRect((i % W) * k, Math.floor(i / W) * k, k - 1, k - 1) })
  }
  const restart = () => { cells.current = spell(); startAt.current = Date.now() + HOLD; draw() }

  useEffect(() => {
    restart()
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setInterval(() => {
      if (!still && !document.hidden && Date.now() > startAt.current) cells.current = next(cells.current)
      draw()
    }, STEP)
    return () => clearInterval(timer)
  }, [])

  const light = (e: PointerEvent<HTMLCanvasElement>) => {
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
      <p className="links"><Link to="/home">go home</Link><button type="button" onClick={restart}>bring back the 404</button></p>
    </div>
  )
}
