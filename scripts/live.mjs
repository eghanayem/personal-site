// Is the live site showing my newest work? Run it with: npm run live
import { execFileSync } from 'node:child_process'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const page = await fetch('https://me.eghan.workers.dev/home', { signal: AbortSignal.timeout(15_000) }).then((r) => r.text())
const published = page.match(/<time[^>]*datetime="([^"]+)"/i)?.[1]
const commit = page.match(/<time[^>]*data-commit="([\da-f]+)"/i)?.[1]
if (!published || !commit) {
  console.log("the live site doesn't say which commit it's on. it may be from before this check existed.")
  process.exit(1)
}

console.log(`last published ${new Date(published).toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short' })}, from commit ${commit}`)
const here = git('rev-parse', 'HEAD')
if (here.startsWith(commit)) console.log('that is your newest commit. the live site is up to date.')
else {
  let waiting = ''
  try { waiting = git('log', '--format=  %h %s', `${commit}..HEAD`) } catch { /* the live commit isn't on this computer */ }
  console.log(waiting ? `not on the live site yet:\n${waiting}` : 'that is not the commit on this computer.')
  process.exitCode = 1
}
