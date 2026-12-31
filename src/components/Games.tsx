import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Handheld } from './Handheld'

const GAMES = [
  { name: 'dodger!', page: '/games/dodger/index.html' },
  { name: 'tengen', page: '/games/tengen/index.html' },
]
const CLOSING = 700 // matches the "surface" animation in styles.css

/** Opens the console from a point on the screen */
export const openGames = (x: number, y: number) => dispatchEvent(new CustomEvent('opengames', { detail: { x, y } }))

export function Games() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [from, setFrom] = useState({ x: 0, y: 0 })
  const [page, setPage] = useState('')
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    const open = (e: Event) => { setFrom((e as CustomEvent).detail); setPage(''); if (!dialog.current!.open) dialog.current!.showModal() }
    addEventListener('opengames', open)
    return () => removeEventListener('opengames', open)
  }, [])

  // The way in, backwards: the page comes back around the point it opened from
  useEffect(() => {
    if (!closing) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(() => { dialog.current?.close(); setClosing(false) }, still ? 0 : CLOSING)
    return () => clearTimeout(timer)
  }, [closing])

  // One step at a time: a game goes back to the gamepad, and the gamepad goes back to the site
  const back = () => {
    if (!page) return setClosing(true)
    setPage('')
    requestAnimationFrame(() => dialog.current?.querySelector<HTMLElement>('.screen button')?.focus())
  }

  return (
    <dialog
      ref={dialog} aria-label="games" className={closing ? 'closing' : undefined}
      style={{ '--x': `${from.x}px`, '--y': `${from.y}px` } as CSSProperties}
      onCancel={(e) => { e.preventDefault(); back() }}
      onClose={() => { setPage(''); setClosing(false) }}
    >
      <button className="leave" type="button" onClick={back}>{page ? 'back to the gamepad' : 'back to the site'}</button>
      {page ? (
        <iframe
          id="frame" title="game" src={page}
          onLoad={(e) => {
            const game = e.currentTarget.contentWindow
            game?.focus()
            game?.addEventListener('keydown', (key) => { if (key.key === 'Escape') back() })
          }}
        />
      ) : (
        <div className="shelf"><div className="console">
          <Handheld />
          <div className="screen">
            <p>pick a game</p>
            {GAMES.map((g) => <button key={g.name} type="button" onClick={() => setPage(g.page)}>{g.name}</button>)}
          </div>
        </div>
        <p className="history">
          talk about retro. i made these my sophomore year of high school, 2022 to 2023, while taking ap computer science principles.
          they were my first personal projects. dodger! got so popular in my apush class that i got in trouble, because
          everyone was playing it instead of learning history. whoops!
        </p>
        </div>
      )}
    </dialog>
  )
}
