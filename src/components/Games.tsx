import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Handheld } from './Handheld'

const GAMES = [
  { name: 'dodger!', page: '/games/dodger/index.html' },
  { name: 'tengen', page: '/games/tengen/index.html' },
]

/** Opens the console from a point on the screen */
export const openGames = (x: number, y: number) => dispatchEvent(new CustomEvent('opengames', { detail: { x, y } }))

export function Games() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [from, setFrom] = useState({ x: 0, y: 0 })
  const [page, setPage] = useState('')

  useEffect(() => {
    const open = (e: Event) => { setFrom((e as CustomEvent).detail); setPage(''); if (!dialog.current!.open) dialog.current!.showModal() }
    addEventListener('opengames', open)
    return () => removeEventListener('opengames', open)
  }, [])

  return (
    <dialog ref={dialog} aria-label="games" style={{ '--x': `${from.x}px`, '--y': `${from.y}px` } as CSSProperties} onClose={() => setPage('')}>
      <form method="dialog" onSubmit={() => setPage('')}><button>back to the site</button></form>
      {page ? (
        <iframe id="frame" title="game" src={page} onLoad={(e) => e.currentTarget.contentWindow?.focus()} />
      ) : (
        <div className="console">
          <Handheld />
          <div className="screen">
            <p>pick a game</p>
            {GAMES.map((g) => <button key={g.name} type="button" onClick={() => setPage(g.page)}>{g.name}</button>)}
          </div>
        </div>
      )}
    </dialog>
  )
}
