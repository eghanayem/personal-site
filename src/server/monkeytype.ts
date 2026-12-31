import type { Typing } from '../lib/types'
import { read, write } from './store'

const PROFILE = 'https://api.monkeytype.com/users/eghan/profile'
const HOUR = 3_600_000
type Best = { wpm: number; acc: number }

/** The fastest 15 second test. Checked at most once an hour. If Monkeytype can't be reached, the last score we saw. */
export async function typing(): Promise<Typing | null> {
  const saved = await read<Typing | null>('typing')
  if (saved && Date.now() - saved.saved < HOUR) return saved.value
  let now = saved?.value ?? null
  try {
    const response = await fetch(PROFILE, { headers: { 'User-Agent': 'personal-site' } })
    if (!response.ok) throw new Error(`answered ${response.status}`)
    const { data } = (await response.json()) as { data: { personalBests: { time: Record<string, Best[]> } } }
    const best = (data.personalBests.time['15'] ?? []).sort((a, b) => b.wpm - a.wpm)[0]
    if (best) now = { wpm: Math.round(best.wpm), acc: Math.round(best.acc) }
  } catch (error) {
    console.warn('monkeytype:', (error as Error).message)
  }
  await write('typing', now)
  return now
}
