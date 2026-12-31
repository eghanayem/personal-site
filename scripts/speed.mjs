// How fast is the live site, and does it stay fast when many people ask at once? Run it with: npm run speed
// It sends about 575 requests, well under 1% of the free plan's day. The results in docs/performance.md came from this script.
const SITE = 'https://me.eghan.workers.dev'
const PAGES = ['/home', '/projects', '/menu/', '/api/song', '/api/film', '/api/scores?game=dodger']
const at = (list, share) => [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * share))]
const ms = (value) => `${value.toFixed(0)} ms`.padStart(8)

let failed = 0
async function ask(path) {
  const from = performance.now()
  const response = await fetch(SITE + path, { signal: AbortSignal.timeout(15_000) })
  await response.arrayBuffer()
  if (!response.ok) failed++
  return performance.now() - from
}

await ask('/home') // the first request also pays for connecting
console.log('one at a time, 25 each'.padEnd(30), ' typical', '    slow (95th percentile)')
for (const path of PAGES) {
  const times = []
  for (let i = 0; i < 25; i++) times.push(await ask(path))
  console.log(`  ${path}`.padEnd(30), ms(at(times, 0.5)), ms(at(times, 0.95)))
}
console.log('\n/home, many at once')
for (const crowd of [1, 10, 50]) {
  const times = [], total = crowd === 1 ? 25 : 200, from = performance.now()
  let left = total
  await Promise.all(Array.from({ length: crowd }, async () => { while (left-- > 0) times.push(await ask('/home')) }))
  const rate = total / ((performance.now() - from) / 1000)
  console.log(`  ${String(crowd).padEnd(3)} at a time`.padEnd(30), ms(at(times, 0.5)), ms(at(times, 0.95)), `${rate.toFixed(0)} a second`.padStart(16))
}
console.log(`\nfailed requests: ${failed}`)
