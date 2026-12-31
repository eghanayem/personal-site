import { useCallback, useEffect, useState } from 'react'
import { links, places } from '../content'
import { hueOf } from '../lib/hue'
import { longDate } from '../lib/posts'
import type { Film, Race, Song, Typing, Wii } from '../lib/types'

type Card = {
  id: 'song' | 'race' | 'typing' | 'film' | 'food'
  kicker: string
  title: string
  detail: string
  link: string
  img: string
  h: number
  s: number
  live?: boolean
  explicit?: boolean
}

const ORDER: Card['id'][] = ['song', 'film', 'typing', 'race', 'food']
const ICONS = { song: '/places/spotify.png', race: '/places/wii.png', typing: '/places/monkeytype.svg', film: '/places/letterboxd.svg', food: '/places/beli.png' }

const plate =
  'data:image/svg+xml,' +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 120"><path fill="#2f7d6b" d="M0 0h88v120H0z"/><circle cx="44" cy="60" r="30" fill="#fff"/><circle cx="44" cy="60" r="20" fill="none" stroke="#2f7d6b" stroke-width="2"/></svg>')

const get = <T,>(url: string): Promise<T | null> => fetch(url).then((r) => (r.ok ? (r.json() as Promise<T>) : null)).catch(() => null)
const color = (src: string) => hueOf(src).catch(() => ({ h: 44, s: 30 }))

const note =
  'data:image/svg+xml,' +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 66 66"><path fill="#8a6d3b" d="M0 0h66v66H0z"/><g fill="#fff"><circle cx="24" cy="46" r="7"/><path d="M27 16h4v30h-4zM31 16l14 8v7l-14-8z"/></g></svg>')

const day = (when: string | number) => new Date(when).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toLowerCase()
// 1st, 2nd, 3rd, 4th, but 11th, 12th and 13th
const nth = (n: number) => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? 'th')

async function raceCard(race: Race, mii: string): Promise<Card> {
  const img = mii ? `data:image/png;base64,${mii}` : ICONS.race
  return {
    id: 'race', kicker: `last race · ${day(race.when)}`, title: race.track.toLowerCase(),
    detail: `${nth(race.place)} of ${race.players} in ${race.time.replace(/\.\d+$/, '')}`, link: race.link ?? links.wii, img, ...(await color(img)),
  }
}
async function typingCard(typing: Typing): Promise<Card> {
  const test = typing.last ?? { ...typing, seconds: '15' }
  return {
    id: 'typing', kicker: (typing.last ? 'last typing test' : 'best typing test') + (test.when ? ` · ${day(test.when)}` : ''), title: `${test.wpm} wpm`,
    detail: `${test.acc}% accurate${test.seconds && ` in ${test.seconds}s`}`, link: links.monkeytype, img: ICONS.typing, ...(await color(ICONS.typing)),
  }
}
async function songCard(song: Song): Promise<Card> {
  const site = song.from ?? 'spotify', img = song.cover || note
  return {
    id: 'song', kicker: song.playing ? `now playing on ${site}` : `last played on ${site}`, live: song.playing,
    title: song.title.toLowerCase(), detail: song.artist.toLowerCase(), explicit: song.explicit, link: song.link, img, ...(await color(img)),
  }
}
async function filmCard(film: Film): Promise<Card> {
  // The browser keeps posters for a day. Adding the film's link to the address gives each film its own, so a new one shows right away.
  const img = `/api/poster?for=${encodeURIComponent(film.link)}`
  return {
    id: 'film', kicker: `last watched · ${longDate(film.watched).split(',')[0].replace(/^(\w{3})\w*/, '$1')}`, title: `${film.title.toLowerCase()} (${film.year})`,
    detail: `${film.stars} on letterboxd`.trim(), link: film.link, img, ...(await color(img)),
  }
}

/** Song, film, typing test, race and food, one at a time. The one showing gives the site its color. */
export function Cards({ onColor }: { onColor: (h: number, s: number) => void }) {
  const [cards, setCards] = useState<Card[]>(
    places[0] ? [{ id: 'food', kicker: 'last ate at', title: places[0].name, detail: `${places[0].score} on beli`, link: links.beli, img: plate, h: 166, s: 45 }] : [],
  )
  const [id, setId] = useState<Card['id']>('song')
  const [turned, setTurned] = useState(0)

  const put = useCallback((card: Card) => {
    setCards((old) => [...old.filter((c) => c.id !== card.id), card].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)))
  }, [])

  useEffect(() => {
    let heard = '', gone = false
    get<Film>('/api/film').then(async (film) => { if (film) { const c = await filmCard(film); if (!gone) put(c) } })
    get<Wii>('/api/wii').then(async (wii) => { if (wii?.race) { const c = await raceCard(wii.race, wii.mii); if (!gone) put(c) } })
    get<Typing>('/api/typing').then(async (typing) => { if (typing) { const c = await typingCard(typing); if (!gone) put(c) } })
    const listen = async () => {
      if (document.hidden) return
      const song = await get<Song>('/api/song')
      // Same song as last time, so there's nothing to redraw
      if (!song || heard === song.link + song.playing) return
      heard = song.link + song.playing
      const c = await songCard(song)
      if (!gone) put(c)
    }
    listen()
    const timer = setInterval(listen, 30_000)
    document.addEventListener('visibilitychange', listen)
    return () => { gone = true; clearInterval(timer); document.removeEventListener('visibilitychange', listen) }
  }, [put])

  const at = Math.max(0, cards.findIndex((c) => c.id === id))
  const card = cards[at]
  useEffect(() => {
    if (!card) return
    // Every accent color in styles.css is worked out from these two numbers
    const style = document.documentElement.style
    style.setProperty('--h', String(card.h))
    style.setProperty('--s', `${card.s}%`)
    onColor(card.h, card.s)
  }, [card?.h, card?.s])

  const flip = (step: number) => { setId(cards[(at + step + cards.length) % cards.length].id); setTurned(turned + 1) }

  if (!card) return <div className="cards" aria-hidden="true"><div className="waiting" /></div>
  // The keys below make React replace the card instead of changing it, which plays the turning animation again
  const turn = turned ? ' turn' : ''
  return (
    <div className="cards">
      <a id="cover" key={`c${card.id}`} className={(card.id === 'film' || card.id === 'food' ? '' : `square ${card.id}`) + turn} href={card.link} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true">
        <img src={card.img} alt="" />
      </a>
      <div key={`n${card.id}`} className={`now${turn}`} aria-live="polite">
        <span id="kicker" className={card.live ? 'live' : undefined}><img src={ICONS[card.id]} alt="" width={16} height={16} />{card.kicker}</span>
        <span className="name">
          <a id="title" href={card.link} target="_blank" rel="noopener">{card.title}</a>
          {card.explicit && <span id="explicit" role="img" aria-label="explicit">e</span>}
        </span>
        <span id="detail">{card.detail}</span>
      </div>
      {cards.length > 1 && (
        <div className="flip">
          <button type="button" aria-label="previous card" onClick={() => flip(-1)}>‹</button>
          <button type="button" aria-label="next card" onClick={() => flip(1)}>›</button>
        </div>
      )}
    </div>
  )
}
