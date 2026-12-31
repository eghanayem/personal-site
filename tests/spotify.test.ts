import { beforeEach, expect, test, vi } from 'vite-plus/test'
import { fakeD1 } from './helpers/d1'

const env = vi.hoisted(() => ({ SPOTIFY_CLIENT_ID: 'id', SPOTIFY_CLIENT_SECRET: 'secret' }) as unknown as { DB: ReturnType<typeof fakeD1> })
vi.mock('cloudflare:workers', () => ({ env }))
const { currentSong, finishSignIn, startSignIn } = await import('../src/server/spotify')
const { read, write } = await import('../src/server/store')

const OWNER = 'cx66v13x4yy0mfvlbo0ydhjf7'
const track = (name: string) => ({
  type: 'track', name, explicit: false, artists: [{ name: 'one' }, { name: 'two' }],
  album: { images: [{ url: 'big' }, { url: 'middle' }, { url: 'small' }] }, external_urls: { spotify: 'https://open.spotify.com/track/1' },
})
let playing = true, down = false, who = OWNER, tokens = 0
beforeEach(() => {
  env.DB = fakeD1(); playing = true; down = false; who = OWNER; tokens = 0
  vi.useFakeTimers({ now: new Date('2026-12-31T12:00:00Z') })
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.stubGlobal('fetch', async (url: string) => {
    if (url.includes('listenbrainz')) {
      const listens = url.includes('playing-now') ? [] : [{ track_metadata: { track_name: 'from the backup', artist_name: 'someone' } }]
      return Response.json({ payload: { listens } })
    }
    if (down) return new Response('{}', { status: 503 })
    if (url.includes('/api/token')) { tokens++; return Response.json({ access_token: 'access', expires_in: 3600, refresh_token: 'refresh' }) }
    if (url.endsWith('/me')) return Response.json({ id: who })
    if (url.includes('currently-playing')) return playing ? Response.json({ is_playing: true, item: track('now') }) : new Response(null, { status: 204 })
    return Response.json({ items: [{ track: track('before') }] })
  })
  return () => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks() }
})

test('shows the song playing now, or the last one played', async () => {
  await write('spotify-refresh', 'refresh')
  expect(await currentSong()).toMatchObject({ playing: true, title: 'now', artist: 'one, two', cover: 'middle' })
  playing = false
  vi.advanceTimersByTime(21_000)
  expect(await currentSong()).toMatchObject({ playing: false, title: 'before' })
  expect(tokens).toBe(1) // the access token is reused until it runs out
})

test('listenbrainz takes over when spotify stops answering', async () => {
  await write('spotify-refresh', 'refresh')
  down = true
  expect(await currentSong()).toMatchObject({ title: 'from the backup', from: 'listenbrainz' })
})

/** Goes through the first half of a sign-in and returns what the browser would bring back */
function signIn() {
  const response = startSignIn(new Request('https://site.test/connect'))
  const cookie = response.headers.get('Set-Cookie')!
  return { cookie, state: new URL(response.headers.get('Location')!).searchParams.get('state')! }
}
const back = (state: string, cookie: string) => finishSignIn(new Request(`https://site.test/callback?code=abc&state=${state}`, { headers: { Cookie: cookie.split(';')[0] } }))

test('my own sign-in is saved', async () => {
  const { cookie, state } = signIn()
  expect(cookie).toMatch(/HttpOnly.*Secure/)
  expect((await back(state, cookie)).status).toBe(200)
  expect((await read('spotify-refresh'))?.value).toBe('refresh')
})

test("a sign-in this browser didn't start is refused", async () => {
  const { cookie } = signIn()
  expect((await back('someone-elses', cookie)).status).toBe(400)
  expect(await read('spotify-refresh')).toBeNull()
})

test("nobody else's account can be connected", async () => {
  who = 'a-stranger'
  const { cookie, state } = signIn()
  expect((await back(state, cookie)).status).toBe(403)
  expect(await read('spotify-refresh')).toBeNull()
})
