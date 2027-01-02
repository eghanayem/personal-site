import { existsSync } from 'node:fs'
import { expect, test } from 'vite-plus/test'
import { projects } from '../src/projects'

test('every project has its own address, and every picture and video exists and has a caption', () => {
  expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length)
  for (const p of projects) {
    expect(p.slug).toMatch(/^[a-z]+(-[a-z]+)*$/)
    for (const shot of p.shots ?? []) {
      expect(shot.says && shot.alt, shot.src).toBeTruthy()
      expect(existsSync(`public${shot.src}`), shot.src).toBe(true)
      if (shot.video) expect(existsSync(`public${shot.src.replace('.webp', '.mp4')}`), shot.src).toBe(true)
    }
  }
})

test('on a team, the parts that were mine are marked', () => {
  for (const p of projects) expect(p.how.some((step) => step.mine), p.name).toBe(Boolean(p.team))
})
