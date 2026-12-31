import { beforeAll, expect, test, vi } from 'vite-plus/test'
import { H, W } from '../src/lib/scenes'
import type { createSkyline as Create } from '../src/lib/skyline'

// A stand-in browser: just enough for the drawing to run, with the finished pixels kept in `shown`
const html = { dataset: { theme: 'day' } }
let shown = new Uint8ClampedArray(), createSkyline: typeof Create
const canvas = {
  getContext: () => ({
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: (image: { data: Uint8ClampedArray<ArrayBuffer> }) => { shown = image.data.slice() },
  }),
} as unknown as HTMLCanvasElement
beforeAll(async () => {
  vi.stubGlobal('document', { documentElement: html, addEventListener() {}, removeEventListener() {}, hidden: false })
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('cancelAnimationFrame', () => {})
  createSkyline = (await import('../src/lib/skyline')).createSkyline
  return () => { vi.unstubAllGlobals() }
})
const brightness = () => shown.reduce((sum, value, i) => (i % 4 === 3 ? sum : sum + value), 0)

test.each(['chicago', 'quad'] as const)('%s fills every pixel, and night is darker than day', (scene) => {
  html.dataset.theme = 'day'
  const skyline = createSkyline(canvas)
  skyline.setScene(scene)
  expect(shown).toHaveLength(W * H * 4)
  expect(shown.filter((_, i) => i % 4 === 3).every((alpha) => alpha === 255)).toBe(true)
  const day = brightness()
  html.dataset.theme = 'night'
  skyline.themeChanged()
  expect(brightness()).toBeLessThan(day / 2)
  skyline.stop()
})

test('the card changes the color of the lit windows', () => {
  html.dataset.theme = 'night'
  const skyline = createSkyline(canvas)
  skyline.setColor(0, 60)
  const red = shown.slice()
  skyline.setColor(220, 60)
  expect(shown).not.toEqual(red)
  skyline.stop()
})
