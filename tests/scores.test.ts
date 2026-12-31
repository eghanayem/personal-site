import { beforeEach, expect, test, vi } from 'vite-plus/test'
import { fakeD1 } from './helpers/d1'

const env = vi.hoisted(() => ({}) as { DB: ReturnType<typeof fakeD1> })
vi.mock('cloudflare:workers', () => ({ env }))
const { addScore, finishLevel, startRun, top } = await import('../src/server/scores')

beforeEach(() => {
  env.DB = fakeD1()
  vi.useFakeTimers({ now: new Date('2026-12-31T12:00:00Z') })
  return () => { vi.useRealTimers() }
})
const later = (seconds: number) => vi.advanceTimersByTime(seconds * 1000)

test('a dodger! score that fits the time played is saved', async () => {
  const { run } = await startRun('dodger', {})
  later(30)
  expect(await addScore('dodger', { run, name: ' EJG ', score: 30 })).toBe('ok')
  expect(await top('dodger')).toMatchObject([{ name: 'ejg', score: 30 }])
})

test('a dodger! score higher than the seconds played is refused', async () => {
  const { run } = await startRun('dodger', {})
  later(10)
  expect(await addScore('dodger', { run, name: 'ejg', score: 500 })).toBe('bad')
  expect(await top('dodger')).toEqual([])
})

test('one game can only be scored once', async () => {
  const { run } = await startRun('dodger', {})
  later(30)
  await addScore('dodger', { run, name: 'ejg', score: 20 })
  expect(await addScore('dodger', { run, name: 'ejg', score: 20 })).toBe('bad')
  expect(await top('dodger')).toHaveLength(1)
})

test('made up games, scores and names are refused', async () => {
  const { run } = await startRun('dodger', {})
  later(30)
  expect(await addScore('dodger', { run: 'made-up', name: 'ejg', score: 5 })).toBe('bad')
  for (const score of [0, -5, 1.5, '20', null]) expect(await addScore('dodger', { run, name: 'ejg', score }), String(score)).toBe('bad')
  for (const name of ['', 'four', 'a b', '<b>']) expect(await addScore('dodger', { run, name, score: 5 }), name).toBe('name')
  expect(await addScore('dodger', { run, name: 'a55', score: 5 })).toBe('rude')
  expect(await top('dodger')).toEqual([])
})

test('tengen counts levels itself and ignores ones finished impossibly fast', async () => {
  const { run } = await startRun('tengen', {})
  later(5)
  expect(await finishLevel({ run })).toMatchObject({ done: 1 })
  expect(await finishLevel({ run })).toMatchObject({ done: 1 }) // the same moment again
  later(5)
  expect(await finishLevel({ run })).toMatchObject({ done: 2 })
  // The score sent along is not the one that's saved
  expect(await addScore('tengen', { run, name: 'ejg', score: 9999 })).toBe('ok')
  expect(await top('tengen')).toMatchObject([{ name: 'ejg', score: 2 }])
})

test('a tengen player who comes back keeps their count and their one row', async () => {
  const { run } = await startRun('tengen', {})
  later(5); await finishLevel({ run }); await addScore('tengen', { run, name: 'ejg' })
  later(86_400 * 30)
  expect(await startRun('tengen', { run })).toMatchObject({ run, done: 1 })
  await finishLevel({ run }); await addScore('tengen', { run, name: 'ejg' })
  expect(await top('tengen')).toMatchObject([{ name: 'ejg', score: 2 }])
})

test('the board shows the best five, and the two games are kept apart', async () => {
  for (const score of [3, 9, 1, 7, 5, 8]) {
    const { run } = await startRun('dodger', {})
    later(10)
    await addScore('dodger', { run, name: 'ejg', score })
  }
  expect((await top('dodger')).map((row) => row.score)).toEqual([9, 8, 7, 5, 3])
  expect(await top('tengen')).toEqual([])
})

test('starting a game clears out abandoned ones and keeps the rest', async () => {
  const abandoned = await startRun('dodger', {}), saved = await startRun('tengen', {})
  later(86_400 * 2)
  const playing = await startRun('dodger', {})
  await startRun('dodger', {})
  const left = env.DB.sqlite.prepare('SELECT id FROM runs').all().map((row) => row.id)
  expect(left).not.toContain(abandoned.run)
  expect(left).toEqual(expect.arrayContaining([saved.run, playing.run])) // tengen counts last half a year
  later(86_400 * 181)
  await startRun('dodger', {})
  expect(env.DB.sqlite.prepare('SELECT id FROM runs').all()).toHaveLength(1)
})

test('nothing the games ask of the database reads a whole table', async () => {
  const asked = new Set<string>(), prepare = env.DB.prepare
  env.DB.prepare = (sql) => { asked.add(sql); return prepare(sql) }
  const dodger = await startRun('dodger', {}), tengen = await startRun('tengen', {})
  later(10)
  await startRun('tengen', tengen); await finishLevel(tengen); await top('dodger')
  await addScore('dodger', { ...dodger, name: 'ejg', score: 5 }); await addScore('tengen', { ...tengen, name: 'ejg' })
  expect(asked.size).toBeGreaterThan(7)
  for (const sql of asked) {
    const values = Array<null>(sql.split('?').length - 1).fill(null)
    const plan = env.DB.sqlite.prepare(`EXPLAIN QUERY PLAN ${sql}`).all(...values).map((row) => String(row.detail))
    expect(plan.filter((step) => /^SCAN (?!CONSTANT)/.test(step)), sql).toEqual([])
  }
})
