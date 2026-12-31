import { useEffect, useRef, type PointerEvent } from 'react'
import { H, W, next, plan, spell } from '../lib/life'

const STEP = 130, HOLD = 1800, MORPH = 1100 // milliseconds: one turn, how long 404 stays, and the walk back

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
    // The longest walk sets the pace: quicker ticks when it's far, but never too fast or slow to follow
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
          // Everyone moves one square per tick, so near squares arrive first and wait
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
