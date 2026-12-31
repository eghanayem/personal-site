# Benchmarks

Measured December 31, 2026 on a laptop (Intel Core Ultra 7 155H, Node 26.15.1) with `npm run bench`. Yours will differ, and tengen's levels are random, so its numbers move a little every run.

| What | Typical | Slow (95th percentile) |
| --- | --- | --- |
| One frame of the Chicago skyline at night | 0.60 ms | 0.95 ms |
| One frame of the main quad at night | 0.57 ms | 0.98 ms |
| One turn of the 404's Game of Life | 0.20 ms | 0.34 ms |
| Planning the walk back to 404 | 11.78 ms | 20.58 ms |
| Making a random tengen level | 21.45 ms | 101.85 ms |

A tengen level takes longest because the game plays it ahead of time to be sure it can be won. That happens once, between levels.

The skyline draws about 24 times a second, which leaves 40 ms for each frame. These times don't include the browser putting the finished picture on screen.

## Did the clever parts help?

| | With it | Without it |
| --- | --- | --- |
| tengen levels that can be finished, with a secret path | 200 of 200 | 62 of 200 |
| Total walking to bring back the 404, planned instead of nearest spot first | 492 squares | 529 squares |
| Longest single walk, same comparison | 7.9 squares | 9.0 squares |

The 404 numbers are averages over 60 pictures, and planning had the shorter longest walk in 42 of them.

## What a visitor downloads

| | Compressed |
| --- | --- |
| All of the main site's JavaScript | 153.3 KB |
| All of its CSS | 3.6 KB |
| The channel menu's HTML, CSS and JavaScript | 8.4 KB |

Fonts, pictures and the games' p5.js are extra.

## The leaderboard as it grows

| Scores saved | Finding the top five |
| --- | --- |
| 100 | 0.01 ms |
| 10,000 | under 0.01 ms |
| 1,000,000 | under 0.01 ms |

It doesn't slow down, because an index keeps the scores in order and the site only reads the first five. This is SQLite in memory on a laptop, with the same tables and query as the real one. The live times are in [performance and scaling](performance.md).

## Examples

Ask the live site what it knows:

```
curl https://me.eghan.workers.dev/api/film
curl https://me.eghan.workers.dev/api/typing
curl "https://me.eghan.workers.dev/api/scores?game=dodger"
```
