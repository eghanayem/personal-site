import { env } from 'cloudflare:workers'
import type { Test, Typing } from '../lib/types'
import { read, write } from './store'

const PROFILE = 'https://api.monkeytype.com/users/eghan/profile'
const FRESH = 900_000
type Best = { wpm: number; acc: number; timestamp: number }

/** The newest test. Monkeytype only shares it with a key, so without MONKEYTYPE_KEY there isn't one. */
async function lastTest(): Promise<Test | null> {
  const key = (env as { MONKEYTYPE_KEY?: string }).MONKEYTYPE_KEY
  if (!key) return null
  const response = await fetch('https://api.monkeytype.com/results/last', { headers: { Authorization: `ApeKey ${key}`, 'User-Agent': 'personal-site' } })
  if (!response.ok) throw new Error(`last test answered ${response.status}`)
  const { data } = (await response.json()) as { data: Best & { mode: string; mode2: string } }
  return { wpm: Math.round(data.wpm), acc: Math.round(data.acc), seconds: data.mode === 'time' ? data.mode2 : '', when: data.timestamp }
}

/** The fastest 15 second test and the newest one. Checked at most every 15 minutes. If Monkeytype can't be reached, the last score we saw. */
export async function typing(): Promise<Typing | null> {
  const saved = await read<Typing | null>('typing')
  if (saved && Date.now() - saved.saved < FRESH) return saved.value
  let now = saved?.value ?? null
  try {
    const old = now?.last
    // The two are asked for together. If only the newest test fails, the old one is kept and the best score still updates.
    const [response, last] = await Promise.all([
      fetch(PROFILE, { headers: { 'User-Agent': 'personal-site' } }),
      lastTest().catch((error: Error) => { console.warn('monkeytype:', error.message); return old }),
    ])
    if (!response.ok) throw new Error(`answered ${response.status}`)
    const { data } = (await response.json()) as { data: { personalBests: { time: Record<string, Best[]> } } }
    const best = (data.personalBests.time['15'] ?? []).sort((a, b) => b.wpm - a.wpm)[0]
    if (best) now = { wpm: Math.round(best.wpm), acc: Math.round(best.acc), when: best.timestamp, last }
  } catch (error) {
    console.warn('monkeytype:', (error as Error).message)
  }
  await write('typing', now)
  return now
}
