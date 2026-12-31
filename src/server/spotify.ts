import { env } from 'cloudflare:workers'
import type { Song } from '../lib/types'
import { lastListen } from './listenbrainz'
import { forget, read, write } from './store'

const OWNER = 'cx66v13x4yy0mfvlbo0ydhjf7' // only this account can connect
const SCOPES = 'user-read-currently-playing user-read-recently-played'
const FRESH = 20_000

type Track = {
  type: string
  name: string
  explicit: boolean
  artists: { name: string }[]
  album: { images: { url: string }[] }
  external_urls: { spotify: string }
}

const callback = (request: Request) => new URL('/callback', request.url).href

async function askForToken(fields: Record<string, string>) {
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { Authorization: `Basic ${btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`)}` },
    body: new URLSearchParams(fields),
  })
  const body = await response.json<{ access_token: string; expires_in: number; refresh_token?: string; error?: string }>()
  if (!response.ok) throw new Error(body.error ?? 'spotify refused')
  return body
}

async function ask<T>(path: string, access: string): Promise<T | null> {
  const response = await fetch(`https://api.spotify.com/v1${path}`, { headers: { Authorization: `Bearer ${access}` } })
  if (response.status === 204) return null
  if (!response.ok) throw new Error(`spotify answered ${response.status}`)
  return response.json<T>()
}

async function accessToken() {
  const saved = await read<{ token: string; until: number }>('spotify-access')
  if (saved && saved.value.until > Date.now()) return saved.value.token
  const signIn = await read<string>('spotify-refresh')
  if (!signIn) throw new Error('not connected')
  try {
    const t = await askForToken({ grant_type: 'refresh_token', refresh_token: signIn.value })
    // Counted as expired a minute early, so it can't run out halfway through a request
    await write('spotify-access', { token: t.access_token, until: Date.now() + (t.expires_in - 60) * 1000 })
    if (t.refresh_token) await write('spotify-refresh', t.refresh_token)
    return t.access_token
  } catch (error) {
    // Sign-ins run out after 6 months. Visit /connect to sign in again.
    if ((error as Error).message === 'invalid_grant') await forget('spotify-refresh')
    throw error
  }
}

const tidy = (track: Track, playing: boolean): Song => ({
  playing,
  title: track.name,
  artist: track.artists.map((a) => a.name).join(', '),
  explicit: track.explicit,
  link: track.external_urls.spotify,
  // Covers are listed from biggest to smallest. The second to last is the middle size, sharp enough without being slow.
  cover: (track.album.images.at(-2) ?? track.album.images[0])?.url ?? '',
})

/** The song playing now, or the last one played. If Spotify can't be reached, asks ListenBrainz, then the last one we saw. */
export async function currentSong(): Promise<Song | null> {
  const last = await read<Song>('song')
  if (last && Date.now() - last.saved < FRESH) return last.value
  try {
    const access = await accessToken()
    const now = await ask<{ is_playing: boolean; item: Track | null }>('/me/player/currently-playing', access)
    let song: Song | null = null
    if (now?.is_playing && now.item?.type === 'track') song = tidy(now.item, true)
    else {
      const recent = await ask<{ items: { track: Track }[] }>('/me/player/recently-played?limit=1', access)
      if (recent?.items[0]) song = tidy(recent.items[0].track, false)
    }
    song ??= last ? { ...last.value, playing: false } : null
    if (song) await write('song', song)
    return song
  } catch (error) {
    const backup = await lastListen()
    if (backup) { await write('song', backup); return backup }
    // The test site isn't signed in to Spotify, so it borrows the live site's song.
    if (import.meta.env.DEV) return fetch('https://me.eghan.workers.dev/api/song').then((r) => r.json<Song | null>()).catch(() => null)
    console.warn('spotify:', (error as Error).message)
    return last ? { ...last.value, playing: false } : null
  }
}

const COOKIE = 'spotify_state'

export function startSignIn(request: Request) {
  // A random value goes to Spotify and into a cookie. They have to match on the way back, which proves this browser
  // started the sign-in and nobody was tricked into finishing someone else's.
  const state = crypto.randomUUID()
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  const query = new URLSearchParams({ client_id: env.SPOTIFY_CLIENT_ID, response_type: 'code', redirect_uri: callback(request), scope: SCOPES, state })
  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://accounts.spotify.com/authorize?${query}`,
      'Set-Cookie': `${COOKIE}=${state}; Path=/callback; HttpOnly; SameSite=Lax; Max-Age=600${secure}`,
    },
  })
}

export async function finishSignIn(request: Request) {
  const query = new URL(request.url).searchParams
  const state = request.headers.get('Cookie')?.match(new RegExp(`${COOKIE}=([\\w-]+)`))?.[1]
  const code = query.get('code')
  if (!state || state !== query.get('state')) return new Response('that sign-in link is old. open /connect to try again.', { status: 400 })
  if (!code) return new Response('spotify was not connected.', { status: 400 })
  try {
    const t = await askForToken({ grant_type: 'authorization_code', code, redirect_uri: callback(request) })
    const me = await ask<{ id: string }>('/me', t.access_token)
    if (me?.id !== OWNER) return new Response('this site only shows its owner’s songs.', { status: 403 })
    if (t.refresh_token) await write('spotify-refresh', t.refresh_token)
    await write('spotify-access', { token: t.access_token, until: Date.now() + (t.expires_in - 60) * 1000 })
    await forget('song')
    return new Response('spotify is connected. you can close this tab.')
  } catch (error) {
    return new Response(`spotify was not connected: ${(error as Error).message}`, { status: 502 })
  }
}
