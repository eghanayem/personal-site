import { env } from 'cloudflare:workers'

const SIZE = 5
const DAY = 86_400_000
const NOT_ON_MY_SITE = ['ass', 'cum', 'fag', 'fuk', 'fuc', 'kkk', 'nig', 'tit', 'sex', 'jew', 'gay', 'cnt', 'dik', 'dic', 'cok', 'coc', 'wtf']

export async function top() {
  const { results } = await env.DB.prepare('SELECT name, score FROM scores ORDER BY score DESC, made LIMIT ?').bind(SIZE).all<{ name: string; score: number }>()
  return results
}

/** Called when a game starts. The id is handed back with the score. */
export async function startRun() {
  const id = crypto.randomUUID()
  await env.DB.batch([
    env.DB.prepare('DELETE FROM runs WHERE started < ?').bind(Date.now() - DAY),
    env.DB.prepare('INSERT INTO runs (id, started) VALUES (?, ?)').bind(id, Date.now()),
  ])
  return id
}

/** Saves a score if it could be real: one score per game, and never more seconds than the game lasted. */
export async function addScore(input: unknown) {
  const { run, name, score } = (input ?? {}) as Record<string, unknown>
  if (typeof run !== 'string' || typeof name !== 'string' || !Number.isInteger(score) || (score as number) < 1) return 'bad'
  const initials = name.trim().toLowerCase()
  if (!/^[a-z0-9]{1,3}$/.test(initials) || NOT_ON_MY_SITE.includes(initials)) return 'name'
  const game = await env.DB.prepare('DELETE FROM runs WHERE id = ? RETURNING started').bind(run).first<{ started: number }>()
  if (!game || (score as number) > (Date.now() - game.started) / 1000 + 2) return 'bad'
  await env.DB.prepare('INSERT INTO scores (name, score, made) VALUES (?, ?, ?)').bind(initials, score, Date.now()).run()
  return 'ok'
}
