import { expect, test } from 'vite-plus/test'
import { H, W, next, plan, spell } from '../src/lib/life'

const alive = (cells: Uint8Array) => [...cells.keys()].filter((i) => cells[i])

test('a glider moves one square down and right every four turns', () => {
  let cells = new Uint8Array(W * H)
  for (const [x, y] of [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]]) cells[y * W + x] = 1
  const before = alive(cells)
  for (let i = 0; i < 4; i++) cells = next(cells)
  expect(alive(cells)).toEqual(before.map((i) => i + W + 1))
})

test.each([1, 7, 60, 220])('after %i turns, the squares can always walk back into 404', (turns) => {
  let cells = spell()
  for (let i = 0; i < turns; i++) cells = next(cells)
  const landed = new Set(plan(cells).map((m) => (m.y + m.dy) * W + m.x + m.dx))
  expect([...landed].sort((a, b) => a - b)).toEqual(alive(spell()))
})

test('404 comes back even when every square has died', () => {
  expect(plan(new Uint8Array(W * H))).toHaveLength(alive(spell()).length)
})
