import { readFileSync } from 'node:fs'

// The game is plain script files that use p5.js, so this loads them with small stand-ins for the p5 functions they need
const files = ['barrier', 'enemy', 'goal', 'player', 'level', 'sketch'].map((f) => readFileSync(`public/games/tengen/${f}.js`, 'utf8'))
const p5 = `
  const { PI, min, max, abs, sin, cos, sqrt, floor, ceil } = Math, TWO_PI = 2 * PI
  const dist = (a, b, x, y) => Math.hypot(a - x, b - y), lerp = (a, b, t) => a + (b - a) * t
  const constrain = (v, a, b) => min(b, max(a, v)), color = (...v) => v
  const random = (a, b) => Array.isArray(a) ? a[floor(Math.random() * a.length)] : b === undefined ? Math.random() * a : a + Math.random() * (b - a)
  let width = 0, height = 0
`
const check = `
  player = new Player(0, 0, 30, 'skyblue', 3)
  // Spreads outward from the start without knowing about the level's secret path
  function finishable() {
    const step = 10, seen = new Set(['0,0']), queue = [[0, 0]]
    for (const [a, b] of queue) {
      if (dist(level.startingX + a * step, level.startingY + b * step, level.goal.x, level.goal.y) <= 40) return true
      for (const [c, d] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
        if (seen.has(c + ',' + d)) continue
        seen.add(c + ',' + d)
        if (level.canMove(level.startingX + c * step, level.startingY + d * step, 15)) queue.push([c, d])
      }
    }
    return false
  }
  // Ten seconds of enemies moving while the player waits at the start
  function safeStart() {
    for (let i = 0; i < 600; i++) { level.enemies.forEach((e) => e.moveEnemy()); if (level.enemyCollision()) return false }
    return true
  }
  // The benchmark can make a level without checking it, or without the secret path that keeps it finishable
  const makePath = Level.prototype.makePath
  return (w, h, check = true, path = true) => { width = w; height = h; Level.prototype.makePath = path ? makePath : () => {}; createLevel(); if (check) return { finishable: finishable(), safeStart: safeStart() } }
`
export const makeLevel = new Function(p5 + files.join('\n') + check)() as (w: number, h: number, check?: boolean, path?: boolean) => { finishable: boolean; safeStart: boolean }

export const SCREENS: [string, number, number][] = [['laptop', 1280, 664], ['phone', 375, 756], ['phone sideways', 812, 319], ['tablet', 768, 968]]
