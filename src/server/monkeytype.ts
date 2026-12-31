import { env } from 'cloudflare:workers'
import type { Test, Typing } from '../lib/types'
import { read, write } from './store'

const API = 'https://api.monkeytype.com'
const NAME = 'eghan'
const FRESH = 900_000
type Best = { wpm: number; acc: number; timestamp: number }

const getKey = () => (env as { MONKEYTYPE_KEY?: string }).MONKEYTYPE_KEY

async function ask<T>(path: string, key?: string): Promise<T> {
  const response = await fetch(API + path, { headers: { 'User-Agent': 'personal-site', ...(key && { Authorization: `ApeKey ${key}` }) } })
  if (!response.ok) throw new Error(`${path} answered ${response.status}`)
  return ((await response.json()) as { data: T }).data
}

/** The newest test. Monkeytype only shares it with a key, so without MONKEYTYPE_KEY there isn't one. */
async function lastTest(): Promise<Test | null> {
  const key = getKey()
  if (!key) return null
  const test = await ask<Best & { mode: string; mode2: string }>('/results/last', key)
  return { wpm: Math.round(test.wpm), acc: Math.round(test.acc), seconds: test.mode === 'time' ? test.mode2 : '', when: test.timestamp }
}

/** The fastest 15 second test. The public profile is limited by address, and Cloudflare's sites share addresses, so it's often used up. With a key the limit is our own. */
async function bestTest() {
  const key = getKey(), open = async () => (await ask<{ personalBests: { time: Record<string, Best[]> } }>(`/users/${NAME}/profile`)).personalBests.time['15'] ?? []
  const all = key ? await ask<Best[]>('/users/personalBests?mode=time&mode2=15', key).catch(open) : await open()
  const best = all.sort((a, b) => b.wpm - a.wpm)[0]
  return best && { wpm: Math.round(best.wpm), acc: Math.round(best.acc), when: best.timestamp }
}

/** The fastest test and the newest one, checked at most every 15 minutes. If one can't be reached, the last one we saw is kept. */
export async function typing(): Promise<Typing | null> {
  const saved = await read<Typing | null>('typing')
  if (saved && Date.now() - saved.saved < FRESH) return saved.value
  const old = saved?.value ?? null
  const warn = (error: Error) => { console.warn('monkeytype:', error.message); return undefined }
  const [best, last] = await Promise.all([bestTest().catch(warn), lastTest().catch(warn)])
  const top = best ?? old
  const now = top && { wpm: top.wpm, acc: top.acc, when: top.when, last: last === undefined ? old?.last : last }
  await write('typing', now)
  return now
}
