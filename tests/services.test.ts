import { beforeEach, expect, test, vi } from 'vite-plus/test'
import { fakeD1 } from './helpers/d1'

const env = vi.hoisted(() => ({}) as { DB: ReturnType<typeof fakeD1> })
vi.mock('cloudflare:workers', () => ({ env }))
const { lastFilm, latestFilm } = await import('../src/server/letterboxd')
const { tidyListen } = await import('../src/server/listenbrainz')
const { typing } = await import('../src/server/monkeytype')
const { wii } = await import('../src/server/wii')

const FEED = `<rss><item><title>A list</title></item>
<item><letterboxd:filmTitle>Fast &amp; Loud</letterboxd:filmTitle><letterboxd:filmYear>2001</letterboxd:filmYear><letterboxd:watchedDate>2026-12-20</letterboxd:watchedDate>
<letterboxd:memberRating>3.5</letterboxd:memberRating><link>https://letterboxd.com/x/</link><description><![CDATA[<img src="https://a.ltrbxd.com/p.jpg"/>]]></description></item></rss>`
const race = { trackName: 'Wii DK Summit / Tour DK Summit', finishPos: 2, playerCount: 9, finishTimeDisplay: '2:37.515', timestamp: '2026-12-30T03:29:34Z', roomId: 'ABC', raceNumber: 4, isPublic: true }
const player = { vr: 9000, lastSeen: '2026-12-30T03:37:43Z', vrStats: { lastWeek: 10 }, miiImageBase64: 'mii' }

// Every outside service, played by this one function. `down` makes them all fail.
let noProfile = false, down = false, asked = 0, lastRace: object = race
beforeEach(() => {
  env.DB = fakeD1(); down = noProfile = false; asked = 0; lastRace = race
  vi.useFakeTimers({ now: new Date('2026-12-31T12:00:00Z') })
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.stubGlobal('fetch', async (url: string) => {
    asked++
    if (down) return new Response('', { status: 503 })
    if (url.includes('letterboxd')) return new Response(FEED)
    if (url.includes('racestats')) return Response.json({ recentRaces: [lastRace] })
    if (url.includes('rwfc')) return Response.json(player)
    if (noProfile && url.includes('/profile')) return new Response('', { status: 429 })
    if (url.includes('results/last')) return Response.json({ data: { wpm: 121.6, acc: 95.2, mode: 'time', mode2: '30', timestamp: 3 } })
    if (url.includes('personalBests?')) return Response.json({ data: [{ wpm: 147.1, acc: 100, timestamp: 4 }] })
    return Response.json({ data: { personalBests: { time: { 15: [{ wpm: 100.4, acc: 97.6, timestamp: 1 }, { wpm: 146.2, acc: 100, timestamp: 2 }] } } } })
  })
  return () => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks() }
})

test('the letterboxd feed skips lists and reads the newest film', () => {
  expect(latestFilm(FEED)).toEqual({ title: 'Fast & Loud', year: '2001', watched: '2026-12-20', stars: '★★★½', link: 'https://letterboxd.com/x/', poster: 'https://a.ltrbxd.com/p.jpg' })
  expect(latestFilm('<rss></rss>')).toBeNull()
})

test.each([['letterboxd', lastFilm, 61], ['retro rewind', wii, 16], ['monkeytype', typing, 16]] as const)('%s is asked once, then remembered, then kept when the service is down', async (_, ask, minutes) => {
  const first = await ask()
  expect(first).not.toBeNull()
  const calls = asked
  expect(await ask()).toEqual(first)
  expect(asked).toBe(calls) // the second answer came from the database
  down = true
  vi.advanceTimersByTime(minutes * 60_000)
  expect(await ask()).toEqual(first)
  expect(asked).toBeGreaterThan(calls)
})

test('the race links to its own page, unless the room was private', async () => {
  expect((await wii())?.race).toMatchObject({ track: 'Wii DK Summit', link: 'https://rwfc.net/races?roomId=ABC&raceNumber=4' })
  vi.advanceTimersByTime(16 * 60_000)
  lastRace = { ...race, isPublic: false }
  expect((await wii())?.race?.link).toBeUndefined()
})

test('the fastest typing test is the one shown', async () => expect(await typing()).toMatchObject({ wpm: 146, acc: 100, last: null }))

test('with a key, the newest typing test comes along too', async () => {
  Object.assign(env, { MONKEYTYPE_KEY: 'test' })
  noProfile = true // the key has its own limit, so a used up profile doesn't matter
  try { expect(await typing()).toMatchObject({ wpm: 147, last: { wpm: 122, acc: 95, seconds: '30', when: 3 } }) }
  finally { delete (env as { MONKEYTYPE_KEY?: string }).MONKEYTYPE_KEY }
})

test('a song from listenbrainz always has a link', () => {
  const song = { track_name: 'a song', artist_name: 'someone' }
  expect(tidyListen({ track_metadata: song }, false).link).toBe('https://listenbrainz.org/user/eghan/')
  expect(tidyListen({ track_metadata: { ...song, additional_info: { spotify_id: 'https://open.spotify.com/track/1' } } }, true)).toMatchObject({ playing: true, link: 'https://open.spotify.com/track/1' })
})
