import { useRef, useState } from 'react'
import { about, links } from '../content'
import { Games, openGames } from './Games'
import { Handheld } from './Handheld'

// Cloudflare builds the site each time it's published, so these always match what's live. Set in vite.config.ts
declare const __UPDATED__: string
declare const __COMMIT__: string
const updated = new Date(__UPDATED__).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/Chicago' }).toLowerCase()

// The address is stored scrambled and only put together on a click, so bots reading the page never see it.
// Each number is a letter's code XORed with KEY. Doing the same thing again gives the letter back.
const MAIL = [114, 112, 127, 118, 121, 87, 126, 123, 123, 126, 121, 120, 126, 100, 57, 114, 115, 98]
const KEY = 23

/** Copies my address */
function Email() {
  const [text, setText] = useState('email')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const copy = async () => {
    const address = String.fromCharCode(...MAIL.map((n) => n ^ KEY))
    const ok = await navigator.clipboard.writeText(address).then(() => true, () => false)
    setText(ok ? 'copied' : address)
    clearTimeout(timer.current)
    if (ok) timer.current = setTimeout(() => setText('email'), 1500)
  }
  return (
    <button type="button" onClick={copy}>
      <span role="status">{text}</span>
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={text === 'copied' ? 'M5 12.5l5 5L20 7' : 'M9 9h11v11H9zM5 15H4V4h11v1'} /></svg>
    </button>
  )
}

export function Footer() {
  return (
    <footer>
      <p className="contact">{about.contact}</p>
      <div className="icons" id="contact">
        <Email />
        <span aria-hidden="true">·</span>
        <a href={links.github} aria-label="github"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8z" /></svg></a>
        <span aria-hidden="true">·</span>
        <a href={links.linkedin} aria-label="linkedin"><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d="M1.5 0h13A1.5 1.5 0 0 1 16 1.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 0 14.5v-13A1.5 1.5 0 0 1 1.5 0zM2.6 6.2v7.2H5V6.2zM3.8 2.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM6.6 6.2v7.2H9V9.6c0-1 .4-1.6 1.2-1.6.8 0 1.1.6 1.1 1.6v3.8h2.4V9.1c0-2-1-3.1-2.6-3.1-1 0-1.7.4-2.1 1.1v-.9z" /></svg></a>
        <span aria-hidden="true">·</span>
        <button
          id="play" type="button" aria-label="play my games" title="play my games"
          onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(); openGames(b.left + b.width / 2, b.top + b.height / 2) }}
        >
          <Handheld />
        </button>
        <span aria-hidden="true">·</span>
        <a href="/menu/#home">channel menu</a>
      </div>
      <p>© {updated.slice(-4)} elias ghanayem. last updated on <time dateTime={__UPDATED__} data-commit={__COMMIT__}>{updated}</time>.</p>
      <Games />
    </footer>
  )
}
