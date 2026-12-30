import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { arrive } from '../lib/arrive'
import type { SceneName, Skyline } from '../lib/skyline'
import { Cards } from './Cards'
import { openGames } from './Games'

const LABEL: Record<SceneName, string> = {
  chicago: 'pixel art of the chicago skyline seen from lake michigan',
  quad: 'pixel art of foellinger auditorium on the uiuc main quad',
}

/** The drawing at the top. Its lit windows are Conway's Game of Life, and take their color from the card below. */
export function Picture() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const skyline = useRef<Skyline>(null)
  const color = useRef<[number, number]>([44, 45])
  const [scene, setScene] = useState<SceneName>('chicago')
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    let gone = false
    const themed = () => skyline.current?.themeChanged()
    import('../lib/skyline').then(({ createSkyline }) => {
      if (gone) return
      skyline.current = createSkyline(canvas.current!)
      skyline.current.setColor(...color.current)
      addEventListener('themechange', themed)
      arrive(canvas.current!, skyline.current)
    })
    return () => {
      gone = true
      removeEventListener('themechange', themed)
      skyline.current?.stop()
      skyline.current = null
    }
  }, [])

  // Easter egg: the ferris wheel opens the games
  const spot = (e: MouseEvent) => {
    const b = canvas.current!.getBoundingClientRect()
    return { x: ((e.clientX - b.left) / b.width) * 184, y: ((e.clientY - b.top) / b.height) * 72 }
  }
  const onWheel = (p: { x: number; y: number }) => scene === 'chicago' && Math.hypot(p.x - 175, p.y - 49) < 9
  const isNight = () => document.documentElement.dataset.theme === 'night'

  return (
    <>
      <canvas
        id="city" ref={canvas} width={184} height={72} role="img" aria-label={LABEL[scene]}
        onPointerMove={(e) => { e.currentTarget.style.cursor = onWheel(spot(e)) ? 'pointer' : isNight() ? 'crosshair' : '' }}
        onClick={(e) => {
          const p = spot(e)
          if (onWheel(p)) openGames(e.clientX, e.clientY)
          else if (isNight()) skyline.current?.light(p.x, p.y)
        }}
      />
      <div className="under">
        <div className="scenes" role="group" aria-label="picture">
          {(['chicago', 'quad'] as const).map((name) => (
            <button key={name} type="button" aria-pressed={scene === name} onClick={() => { setScene(name); skyline.current?.setScene(name) }}>
              {name === 'quad' ? 'main quad' : name}
            </button>
          ))}
        </div>
        <button id="pause" type="button" onClick={() => { setPaused(!paused); skyline.current?.setPaused(!paused) }}>
          {paused ? 'play lights' : 'pause lights'}
        </button>
      </div>
      <Cards onColor={(h, s) => { color.current = [h, s]; skyline.current?.setColor(h, s) }} />
    </>
  )
}
