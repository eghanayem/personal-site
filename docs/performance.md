# Performance and scaling

How fast the live site is, and how far it could grow. The code's own speed is in [benchmarks](benchmarks.md).

## The live site

Measured December 31, 2026 from one laptop with `npm run speed`. Each time covers the whole answer, over a connection that was already open. Someone farther away or on a phone will wait longer.

| 25 requests each, one at a time | Typical | Slow (95th percentile) |
| --- | --- | --- |
| `/home` | 30 ms | 56 ms |
| `/projects` | 29 ms | 55 ms |
| `/menu/` | 27 ms | 37 ms |
| `/api/song` | 39 ms | 58 ms |
| `/api/film` | 36 ms | 44 ms |
| `/api/scores` | 37 ms | 44 ms |

| `/home`, many at once | Typical | Slow (95th percentile) | Answered |
| --- | --- | --- | --- |
| 1 at a time | 28 ms | 58 ms | 31 a second |
| 10 at a time | 37 ms | 148 ms | 204 a second |
| 50 at a time | 73 ms | 146 ms | 546 a second |

None of the 575 requests failed. This was a short burst and not a stress test, so it shows the site handles at least this much, not where it breaks.

## What happens with more visitors

- **Pages:** Cloudflare runs copies of the worker near visitors and starts more when it's busy. The worker keeps nothing in its own memory between requests, so any copy can answer anyone.
- **Menu, games, pictures and scripts:** plain files, served without running the worker at all.
- **Outside services:** they're asked on a timer and not once per visitor. A thousand visitors in an hour still means about one question to Letterboxd and four each to Monkeytype and Retro Rewind. If several people arrive at the moment an answer runs out, each of them may ask.
- **Leaderboard:** finding the top five takes the same time with a hundred scores or a million, because of an index.

## The limits

The site runs on Cloudflare's free plan, which allows [100,000 worker requests a day](https://developers.cloudflare.com/workers/platform/pricing/), and [5 million database rows read and 100,000 written a day](https://developers.cloudflare.com/d1/platform/pricing/).

A visit to the home page uses 6 worker requests: the page, four cards and a film poster. It then checks the song twice a minute. A one minute visit is about 8, so the plan covers **roughly 12,000 visits a day**.

**The games would reach a limit first.** Starting a game also clears out abandoned ones, and that cleanup reads every row in the `runs` table. With 2,000 games in the table, each new game reads 2,000 rows, so somewhere **around 2,000 to 3,000 games a day** would use up the day's reads. An index on the start time, or cleaning up less often, would fix it. At today's size it makes no difference.
