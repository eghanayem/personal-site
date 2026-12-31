import { expect, test } from 'vite-plus/test'
import { SCREENS, makeLevel } from './helpers/tengen'

test.each(SCREENS)('every tengen level can be finished on a %s', (_, w, h) => {
  for (let i = 0; i < 40; i++) expect(makeLevel(w, h)).toMatchObject({ finishable: true, winnable: true, safeStart: true })
}, 30_000)

test('enemies and walls come in every size', () => {
  const levels = Array.from({ length: 60 }, () => makeLevel(1280, 664).level)
  const enemies = levels.flatMap((l) => l.enemies.map((e) => e.size))
  const walls = levels.flatMap((l) => l.barriers.map((b) => Math.max(...b.points.map(([x]) => x)) - Math.min(...b.points.map(([x]) => x))))
  for (const sizes of [enemies, walls]) {
    expect(Math.min(...sizes)).toBeLessThan(20)
    expect(Math.max(...sizes)).toBeGreaterThan(200)
  }
}, 30_000)
