import type { Race, Wii } from '../lib/types'
import { read, write } from './store'

// Retro Rewind's public api: github.com/Retro-Rewind-Team/rwfc-web#api-reference
const API = 'https://rwfc.net/api'
const PLAYER = `${API}/leaderboard/player/3526-5399-9859`
const RACES = `${API}/racestats/player/466681587?pageSize=1`
const FRESH = 900_000

type Finish = { trackName: string; finishPos: number; playerCount: number; finishTimeDisplay: string; timestamp: string; roomId: string; raceNumber: number; isPublic: boolean }

async function lastRace(): Promise<Race | null> {
  const response = await fetch(RACES, { headers: { 'User-Agent': 'personal-site' } })
  if (!response.ok) throw new Error(`races answered ${response.status}`)
  const race = ((await response.json()) as { recentRaces: Finish[] }).recentRaces[0]
  if (!race) return null
  return {
    track: race.trackName.split(' / ')[0], // some tracks have two names, like "Wii DK Summit / Tour DK Summit"
    place: race.finishPos, players: race.playerCount, time: race.finishTimeDisplay, when: race.timestamp,
    // Races with friends in a private room aren't linked. The card links to my profile instead.
    link: race.isPublic && race.roomId ? `https://rwfc.net/races?roomId=${encodeURIComponent(race.roomId)}&raceNumber=${race.raceNumber}` : undefined,
  }
}

/** My rating and last race. Checked at most every 15 minutes. If Retro Rewind can't be reached, the last numbers we saw. */
export async function wii(): Promise<Wii | null> {
  const saved = await read<Wii | null>('wii')
  if (saved && Date.now() - saved.saved < FRESH) return saved.value
  let now = saved?.value ?? null
  try {
    const old = now?.race
    const [response, race] = await Promise.all([
      fetch(PLAYER, { headers: { 'User-Agent': 'personal-site' } }),
      lastRace().catch((error: Error) => { console.warn('retro rewind:', error.message); return old }),
    ])
    if (!response.ok) throw new Error(`answered ${response.status}`)
    const p = (await response.json()) as { vr: number; lastSeen: string; vrStats?: { lastWeek: number }; miiImageBase64?: string }
    now = { vr: p.vr, week: p.vrStats?.lastWeek ?? 0, seen: p.lastSeen, mii: p.miiImageBase64 ?? now?.mii ?? '', race }
  } catch (error) {
    console.warn('retro rewind:', (error as Error).message)
  }
  await write('wii', now)
  return now
}
