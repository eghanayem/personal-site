import { env } from 'cloudflare:workers'
import { isRude } from './initials'

// Games run in the visitor's browser, so nothing they send is trusted by itself.
// Each game starts a run here first, and its score has to fit what the run says. See docs/architecture.md.

const SIZE = 5
const DAY = 86_400_000
const FASTEST_LEVEL = 1500 // no tengen level can be crossed in less time than this

export type Game = 'dodger' | 'tengen'
type Input = Record<string, unknown>

export async function top(game: Game) {
  const { results } = await env.DB.prepare('SELECT name, score FROM scores WHERE game = ? ORDER BY score DESC, made LIMIT ?').bind(game, SIZE).all<{ name: string; score: number }>()
  return results
}

/** Called when a game starts. The id is handed back with the score. A tengen player who comes back keeps their run. */
export async function startRun(game: Game, { run }: Input) {
  const now = Date.now()
  if (game === 'tengen' && typeof run === 'string') {
    const old = await env.DB.prepare("SELECT id AS run, done FROM runs WHERE id = ? AND game = 'tengen'").bind(run).first<{ run: string; done: number }>()
    if (old) return old
  }
  const id = crypto.randomUUID()
  // Clears out abandoned runs on the way: a day for dodger!, half a year for tengen, where the count is meant to last
  // Both look at `last`, which for dodger! is when the game started, so one index finds the old ones without reading the rest.
  await env.DB.batch([
    env.DB.prepare("DELETE FROM runs WHERE (game = 'dodger' AND last < ?) OR (game = 'tengen' AND last < ?)").bind(now - DAY, now - 180 * DAY),
    env.DB.prepare('INSERT INTO runs (id, started, game, last) VALUES (?, ?, ?, ?)').bind(id, now, game, now),
  ])
  return { run: id, done: 0 }
}

/** Counts one completed tengen level. The site keeps the count, so it can't be made up. */
export async function finishLevel({ run }: Input) {
  if (typeof run !== 'string') return null
  const now = Date.now()
  // The time check is inside the update itself, so sending many at once still counts only one
  await env.DB.prepare("UPDATE runs SET done = done + 1, last = ? WHERE id = ? AND game = 'tengen' AND last <= ?").bind(now, run, now - FASTEST_LEVEL).run()
  return env.DB.prepare("SELECT done FROM runs WHERE id = ? AND game = 'tengen'").bind(run).first<{ done: number }>()
}

/** Puts a score on the board if it's real. */
export async function addScore(game: Game, { run, name, score }: Input) {
  if (typeof run !== 'string' || typeof name !== 'string') return 'bad'
  const initials = name.trim().toLowerCase()
  if (!/^[a-z0-9]{1,3}$/.test(initials)) return 'name'
  if (isRude(initials)) return 'rude' // the game sends them to the 404 page

  if (game === 'tengen') {
    // One row per run, which moves up as its count grows
    const saved = await env.DB.prepare(
      `INSERT INTO scores (name, score, made, game, run) SELECT ?, done, ?, 'tengen', id FROM runs WHERE id = ? AND game = 'tengen' AND done > 0
       ON CONFLICT (run) DO UPDATE SET name = excluded.name, score = excluded.score, made = excluded.made`,
    ).bind(initials, Date.now(), run).run()
    return saved.meta.changes ? 'ok' : 'bad'
  }

  // One score per game, and never more seconds than the game lasted. Deleting the run is what makes it count once.
  // The 2 extra seconds are for rounding and slow connections.
  if (!Number.isInteger(score) || (score as number) < 1) return 'bad'
  const played = await env.DB.prepare("DELETE FROM runs WHERE id = ? AND game = 'dodger' RETURNING started").bind(run).first<{ started: number }>()
  if (!played || (score as number) > (Date.now() - played.started) / 1000 + 2) return 'bad'
  await env.DB.prepare('INSERT INTO scores (name, score, made) VALUES (?, ?, ?)').bind(initials, score, Date.now()).run()
  return 'ok'
}
