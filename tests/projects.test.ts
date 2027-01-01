import { existsSync } from 'node:fs'
import { expect, test } from 'vite-plus/test'
import { projects } from '../src/projects'

test('every project has its own address, and its picture exists', () => {
  expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length)
  for (const p of projects) {
    expect(p.slug).toMatch(/^[a-z]+(-[a-z]+)*$/)
    if (p.picture) expect(existsSync(`public${p.picture.src}`), p.picture.src).toBe(true)
  }
})

test('on a team, the parts that were mine are marked', () => {
  for (const p of projects) expect(p.how.some((step) => step.mine), p.name).toBe(Boolean(p.team))
})
