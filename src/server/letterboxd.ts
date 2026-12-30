import type { Film } from '../lib/types'
import { read, write } from './store'

const FEED = 'https://letterboxd.com/eejaythegoat/rss/'
const HOUR = 3_600_000

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
const plain = (s: string) =>
  s.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, dec, hex, name) =>
    dec ? String.fromCodePoint(+dec) : hex ? String.fromCodePoint(parseInt(hex, 16)) : (ENTITIES[name] ?? all))

/** The first diary entry in a Letterboxd feed. Lists in the feed have no film title, so they are skipped. */
export function latestFilm(xml: string): Film | null {
  for (const [, item] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const get = (tag: string) => plain(item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1].trim() ?? '')
    const title = get('letterboxd:filmTitle')
    if (!title) continue
    const rating = Number(get('letterboxd:memberRating'))
    return {
      title,
      year: get('letterboxd:filmYear'),
      watched: get('letterboxd:watchedDate'),
      stars: '★'.repeat(Math.floor(rating)) + (rating % 1 ? '½' : ''),
      link: get('link'),
      poster: plain(item.match(/<img src="(https:\/\/a\.ltrbxd\.com\/[^"]+)"/)?.[1] ?? ''),
    }
  }
  return null
}

/** Checked at most once an hour. If Letterboxd can't be reached, the last film we saw. */
export async function lastFilm(): Promise<Film | null> {
  const saved = await read<Film | null>('film')
  if (saved && Date.now() - saved.saved < HOUR) return saved.value
  let film = saved?.value ?? null
  try {
    const response = await fetch(FEED, { headers: { 'User-Agent': 'personal-site' } })
    if (!response.ok) throw new Error(`answered ${response.status}`)
    film = latestFilm(await response.text()) ?? film
  } catch (error) {
    console.warn('letterboxd:', (error as Error).message)
  }
  await write('film', film) // also after a failure, so a blocked feed is retried hourly and not on every visit
  return film
}

/** The poster, passed through this site so the browser is allowed to read its color. */
export async function poster() {
  const film = await lastFilm()
  if (!film?.poster) return new Response(null, { status: 404 })
  const image = await fetch(film.poster)
  if (!image.ok) return new Response(null, { status: 502 })
  return new Response(image.body, {
    headers: { 'Content-Type': image.headers.get('Content-Type') ?? 'image/jpeg', 'Cache-Control': 'public, max-age=86400' },
  })
}
