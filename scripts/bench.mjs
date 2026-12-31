// Measures the parts of the site that do real work. Run it with: npm run bench (takes about 20 seconds)
// The results in docs/benchmarks.md came from this script.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { registerHooks } from 'node:module'
import os from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

// The site's files import each other without ".ts", which Vite understands and Node doesn't
registerHooks({ resolve: (name, context, next) => next(/^\.\.?\/[^.]+$/.test(name) && context.parentURL?.endsWith('.ts') ? `${name}.ts` : name, context) })

const sorted = (list) => [...list].sort((a, b) => a - b)
const at = (list, share) => sorted(list)[Math.min(list.length - 1, Math.floor(list.length * share))]
const show = (name, times) => console.log(`${name.padEnd(46)} ${at(times, 0.5).toFixed(2).padStart(7)} ms typical ${at(times, 0.95).toFixed(2).padStart(7)} ms slow (95th percentile)`)
function time(times, work, warmup = 20) {
  for (let i = 0; i < warmup; i++) work(i)
  return Array.from({ length: times }, (_, i) => { const from = performance.now(); work(i); return performance.now() - from })
}

console.log(`node ${process.version}, ${os.cpus()[0].model.trim()}\n`)

/* The skyline. A stand-in canvas skips the last step, handing the finished pixels to the screen. */
const html = { dataset: { theme: 'night' } }
Object.assign(globalThis, {
  document: { documentElement: html, addEventListener() {}, removeEventListener() {}, hidden: false },
  matchMedia: () => ({ matches: true }), // reduced motion: every call below draws exactly one frame
  IntersectionObserver: class { observe() {} disconnect() {} },
})
const { createSkyline } = await import('../src/lib/skyline.ts')
const canvas = { getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} }) }
const skyline = createSkyline(canvas)
console.log('one frame of the pixel art (it has 40 ms before the next one)')
for (const scene of ['chicago', 'quad']) { skyline.setScene(scene); show(`  ${scene}, night`, time(500, () => skyline.themeChanged())) }

/* The 404 */
const { W, match, next, plan, spell } = await import('../src/lib/life.ts')
const worlds = [20, 60, 120, 200, 300].map((turns) => { let cells = spell(); for (let i = 0; i < turns; i++) cells = next(cells); return cells })
console.log('\nthe 404 page')
show('  one turn of the game of life', time(500, (i) => next(worlds[i % 5])))
show('  planning the walk back to 404', time(100, (i) => plan(worlds[i % 5]), 5))
// The same walk if each square just grabbed the nearest free spot, over 60 pictures from turn 5 to turn 300
const alive = (cells) => [...cells.keys()].filter((i) => cells[i])
const apart = (a, b) => Math.hypot((a % W) - (b % W), Math.floor(a / W) - Math.floor(b / W))
const total = { planned: 0, nearest: 0 }, longest = { planned: 0, nearest: 0 }
let picture = spell(), shorter = 0
for (let turn = 1; turn <= 300; turn++) {
  picture = next(picture)
  if (turn % 5) continue
  const here = alive(picture), goals = alive(spell()), few = here.length <= goals.length ? here : goals, free = new Set(few === here ? goals : here)
  const nearest = few.map((from) => { const to = [...free].reduce((a, b) => (apart(from, b) < apart(from, a) ? b : a)); free.delete(to); return apart(from, to) })
  const planned = [...match(few, few === here ? goals : here)].flatMap((owner, k) => (k && owner ? [apart(few[owner - 1], (few === here ? goals : here)[k - 1])] : []))
  for (const [name, walks] of Object.entries({ planned, nearest })) { total[name] += walks.reduce((a, b) => a + b, 0) / 60; longest[name] += Math.max(...walks) / 60 }
  if (Math.max(...planned) < Math.max(...nearest)) shorter++
}
console.log(`  all the walking added up: ${total.planned.toFixed(0)} squares planned, ${total.nearest.toFixed(0)} if each takes the nearest free spot`)
console.log(`  the longest single walk:  ${longest.planned.toFixed(1)} planned, ${longest.nearest.toFixed(1)} nearest (planned was shorter in ${shorter} of 60)`)

/* tengen */
const { SCREENS, makeLevel } = await import('../tests/helpers/tengen.ts')
console.log('\ntengen')
show('  making a random level', time(500, (i) => makeLevel(...SCREENS[i % 4].slice(1), false)))
const tally = (path) => { let good = 0; for (let i = 0; i < 200; i++) good += makeLevel(...SCREENS[i % 4].slice(1), true, path).finishable; return good }
console.log(`  levels that can be finished: ${tally(true)} of 200 with the secret path, ${tally(false)} of 200 without it`)

/* The leaderboard as it grows, with the site's own tables and the same queries as src/server/scores.ts */
const { fakeD1 } = await import('../tests/helpers/d1.ts')
console.log('\nthe leaderboard as it grows (sqlite, in memory)')
for (const rows of [100, 10_000, 1_000_000]) {
  const { sqlite } = fakeD1()
  const many = (count, sql) => sqlite.exec(`WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < ${count}) ${sql}`)
  many(rows, "INSERT INTO scores (name, score, made, game) SELECT 'abc', abs(random() % 300), i, 'dodger' FROM n")
  const best = sqlite.prepare("SELECT name, score FROM scores WHERE game = 'dodger' ORDER BY score DESC, made LIMIT 5")
  show(`  top five of ${rows.toLocaleString('en-US')} scores`, time(200, () => best.all()))
  sqlite.close()
}

/* What a visitor downloads */
const files = (folder) => readdirSync(folder, { recursive: true }).map((f) => join(folder, f)).filter((f) => statSync(f).isFile())
const kb = (list) => `${(list.reduce((sum, f) => sum + gzipSync(readFileSync(f)).length, 0) / 1024).toFixed(1)} KB`
try {
  const built = files('dist/client/assets')
  console.log('\ndownload size, compressed (from the last npm run build)')
  console.log(`  all of the site's javascript ${kb(built.filter((f) => f.endsWith('.js')))}, css ${kb(built.filter((f) => f.endsWith('.css')))}`)
  console.log(`  the channel menu's html, css and javascript ${kb(['index.html', 'menu.css', 'menu.js'].map((f) => `public/menu/${f}`))}`)
} catch { console.log('\nrun npm run build first to see download sizes') }
