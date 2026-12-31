import type { Wii } from '../lib/types'
import { read, write } from './store'

// Retro Rewind's public api: github.com/Retro-Rewind-Team/rwfc-web#api-reference
const PLAYER = 'https://rwfc.net/api/leaderboard/player/3526-5399-9859'
const HOUR = 3_600_000

/** Checked at most once an hour. If Retro Rewind can't be reached, the last numbers we saw. */
export async function wii(): Promise<Wii | null> {
  const saved = await read<Wii | null>('wii')
  if (saved && Date.now() - saved.saved < HOUR) return saved.value
  let now = saved?.value ?? null
  try {
    const response = await fetch(PLAYER, { headers: { 'User-Agent': 'personal-site' } })
    if (!response.ok) throw new Error(`answered ${response.status}`)
    const p = (await response.json()) as { vr: number; lastSeen: string; vrStats?: { lastWeek: number }; miiImageBase64?: string }
    now = { vr: p.vr, week: p.vrStats?.lastWeek ?? 0, seen: p.lastSeen, mii: p.miiImageBase64 ?? now?.mii ?? '' }
  } catch (error) {
    console.warn('retro rewind:', (error as Error).message)
  }
  await write('wii', now)
  return now
}
