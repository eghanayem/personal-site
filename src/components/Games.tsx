import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { loadSound } from '../lib/sound'
import { Handheld } from './Handheld'

const GAMES = [
  { name: 'dodger!', page: '/games/dodger/index.html' },
  { name: 'tengen', page: '/games/tengen/index.html' },
]
const ZOOMING = 550 // matches the .console transition in styles.css
const CLOSING = 700 // matches the "surface" animation in styles.css

/** Opens the console from a point on the screen */
export const openGames = (x: number, y: number) => dispatchEvent(new CustomEvent('opengames', { detail: { x, y } }))

export function Games() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [from, setFrom] = useState({ x: 0, y: 0 })
  const [page, setPage] = useState('')
  const [closing, setClosing] = useState(false)
  const [zoom, setZoom] = useState('')
  const [sound, setSound] = useState<boolean>() // unknown until the sounds have loaded

  useEffect(() => {
    const open = (e: Event) => {
      setFrom((e as CustomEvent).detail)
      setPage('')
      if (!dialog.current!.open) dialog.current!.showModal()
      void loadSound().then((s) => {
        if (!s || !dialog.current?.open) return
        setSound(s.on)
        s.changed = setSound
        s.play('open')
        s.tune('gamepad')
      })
    }
    addEventListener('opengames', open)
    return () => removeEventListener('opengames', open)
  }, [])

  // The gamepad's screen grows until it fills the window, then the game starts
  const play = (next: string) => {
    if (zoom) return
    window.Sound?.play('pick')
    window.Sound?.tune(null) // the game has its own
    const s = dialog.current!.querySelector('.screen')!.getBoundingClientRect()
    // 5% bigger than needed, so the screen's rounded corners end up outside the window
    const scale = Math.max(innerWidth / s.width, innerHeight / s.height) * 1.05
    setZoom(`translate(${innerWidth / 2 - s.left - s.width / 2}px, ${innerHeight / 2 - s.top - s.height / 2}px) scale(${scale})`)
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    setTimeout(() => { if (dialog.current?.open) setPage(next); setZoom('') }, still ? 0 : ZOOMING)
  }

  // The way in, backwards: the page comes back around the point it opened from
  useEffect(() => {
    if (!closing) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(() => { dialog.current?.close(); setClosing(false) }, still ? 0 : CLOSING)
    return () => clearTimeout(timer)
  }, [closing])

  // One step at a time: a game goes back to the gamepad, and the gamepad goes back to the site
  const back = () => {
    window.Sound?.play('back')
    window.Sound?.tune(page ? 'gamepad' : null)
    if (!page) return setClosing(true)
    setPage('')
    requestAnimationFrame(() => dialog.current?.querySelector<HTMLElement>('.screen button')?.focus())
  }

  return (
    <dialog
      ref={dialog} aria-label="games" className={closing ? 'closing' : undefined}
      style={{ '--x': `${from.x}px`, '--y': `${from.y}px` } as CSSProperties}
      onCancel={(e) => { e.preventDefault(); back() }}
      onClose={() => { window.Sound?.tune(null); setPage(''); setClosing(false) }}
    >
      <button className="leave" type="button" onClick={back}>{page ? 'back to the gamepad' : 'back to the site'}</button>
      {sound !== undefined && (
        <button
          className="hush" type="button" aria-pressed={sound}
          // Hands the keyboard back to the game, if there is one
          onClick={() => { window.Sound?.set(!sound); dialog.current?.querySelector('iframe')?.contentWindow?.focus() }}
        >{sound ? 'sound on' : 'sound off'}</button>
      )}
      {page ? (
        <iframe
          id="frame" title="game" src={page}
          onLoad={(e) => {
            const game = e.currentTarget.contentWindow
            game?.focus()
            // Keys pressed inside the game don't reach this page, so listen for Escape in there too
            game?.addEventListener('keydown', (key) => { if (key.key === 'Escape') back() })
          }}
        />
      ) : (
        <div className={zoom ? 'shelf zoomed' : 'shelf'}><div className="console" style={zoom ? { transform: zoom } : undefined}>
          <Handheld />
          <div className="screen">
            <p>pick a game</p>
            {GAMES.map((g) => <button key={g.name} type="button" onClick={() => play(g.page)}>{g.name}</button>)}
          </div>
        </div>
        <p className="history">
          talk about retro. i made these my sophomore year of high school, 2022 to 2023, while taking ap computer science principles.
          they were my first personal projects. 'dodger!' got so popular in my ap us history class that i got in trouble, because
          everyone was playing it instead of learning. whoops!
        </p>
        </div>
      )}
    </dialog>
  )
}
