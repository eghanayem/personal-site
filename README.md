# elias ghanayem

**A personal website that opens on a Wii-style menu and takes its colors from the last song I played.**

I'm a computer science student at UIUC, and this is where I keep my experience, projects and interests.

**[Visit the site](https://me.eghan.workers.dev)** · [see my projects](https://me.eghan.workers.dev/projects) · [play a game](https://me.eghan.workers.dev/games/tengen/index.html) · [read how it works](#how-it-works)

[![The home page at night: a pixel art Chicago skyline above the last song I played](docs/images/home.png)](https://me.eghan.workers.dev/home)

It's for recruiters, people who want to work together and anyone who likes to look around. Built with TypeScript, React and TanStack Start on Cloudflare Workers, with a D1 (SQLite) database.

## The hard parts

| Problem | What the site does | Result |
| --- | --- | --- |
| **Games run in the visitor's browser, so any score can be faked** | The server keeps its own record of every game and only accepts [a score that record allows](src/server/scores.ts) | A made up score of 99,999 is refused |
| **Random levels can be impossible** | tengen draws [a secret way through](public/games/tengen/level.js) first, then adds only the walls that leave it open | 200 of 200 levels can be finished, up from 182 |
| **Starting a game cost more with every game saved** | An [index](migrations/0003_cleanup.sql) finds the old games without reading the rest | 2 rows read instead of 5,000 |
| **Four outside services, and any of them can go down** | Every answer is [saved](src/server/store.ts), and the last good one is shown until the service is back | The cards stay up when a service is down |
| **The 404 falls apart and has to find its way back** | Every square is matched to a place with [the Hungarian algorithm](src/lib/life.ts) | 7% less walking than sending each to the nearest spot |
| **Any album cover has to give readable colors, day or night** | The page takes [one hue](src/lib/hue.ts) from the cover and sets how light or dark each color is itself | One number colors the whole site |

And one for fun: the skyline's windows are cells in Conway's Game of Life, and clicking the city at night turns on more lights.

## Demo

Everything here is live. Click a picture to try it.

| [The channel menu](https://me.eghan.workers.dev/menu/) | [tengen, a game](https://me.eghan.workers.dev/games/tengen/index.html) | [The 404 page](https://me.eghan.workers.dev/nope) |
| --- | --- | --- |
| [![A Wii-style menu with two channels](docs/images/menu.png)](https://me.eghan.workers.dev/menu/) | [![The title screen of tengen](docs/images/tengen.png)](https://me.eghan.workers.dev/games/tengen/index.html) | [![The number 404 falling apart in the Game of Life](docs/images/404.png)](https://me.eghan.workers.dev/nope) |

The live data can be asked for directly:

```
$ curl https://me.eghan.workers.dev/api/typing
{"wpm":146,"acc":100,"when":1772077291702,"last":null}
```

## Testing

`npm test` runs 36 tests, and all of them pass. `npm run coverage` shows how much of the code they reach.

| | Lines tested |
| --- | --- |
| Server code: scores, live data, Spotify sign-in | 91% |
| Server and browser logic together | 70% |

What they make sure of:

- **Leaderboards** refuse impossible scores, made up games, repeats and rude initials. These run against a real SQLite database
- **Live data** is remembered, and the last answer is kept when a service is down
- **Spotify** can only be connected by me, from the browser that started the sign-in
- **Games and drawings:** 160 random tengen levels can all be finished, the 404 can always be put back together, and both skylines fill every pixel

The tests don't cover the pages themselves, sounds or page transitions. Measured December 31, 2026.

## Performance

| | |
| --- | --- |
| Loading the home page's HTML | 30 ms typical, 56 ms at the slow end |
| 50 requests at a time | 546 a second, none failed |
| Top five out of a million scores | under 0.01 ms |
| Drawing one frame of the skyline | 0.6 ms |

How these were measured, and how far the site can grow, is in [performance and scaling](docs/performance.md).

## How it works

- [Architecture](docs/architecture.md): the parts, how live data and leaderboards work, how it's published
- [Design notes](docs/design.md): why it's built this way, and what each choice cost
- [Performance and scaling](docs/performance.md): how fast the live site is, and what limits it
- [Benchmarks](docs/benchmarks.md): how fast the code is, and whether the clever parts helped

## Changing things

- **Words, projects and links:** `src/content.ts`
- **Blog posts:** one Markdown file each in `posts/`. Unfinished ones go in `posts/drafts/`, which stays on your computer and never reaches the site or GitHub
- **Pixel art:** `src/lib/scenes.ts`
- **Games:** `public/games/`

## Running it

Put `SPOTIFY_CLIENT_ID=` and `SPOTIFY_CLIENT_SECRET=` in a file named `.dev.vars`, then:

```
npm install
npm run dev
```

It's built with [Vite+](https://viteplus.dev). `npm run check` looks for mistakes in the code, `npm run bench` measures the parts that do real work, and `npm run speed` measures the live site.

`MONKEYTYPE_KEY=` is optional and shows my newest typing test instead of my best. If Spotify stops working, `src/server/listenbrainz.ts` can take over.

Open http://127.0.0.1:3000. To connect Spotify, visit `/connect`. Sign-ins last 6 months.

## Publishing

Every push to `main` is built and published by Cloudflare, which also sets the "last updated" date. `npm run live` says whether the live site has the newest commit. New files in `migrations/` also need `npm run db:live`.

## License

`public/menu` is based on [Wii.JS](https://github.com/andrewplus/Wii.JS) and is GPL-3.0. See `public/menu/LICENSE`. The hand cursor is from [Wii Homebrew Cursors](https://www.wiibrew.org/wiki/Wii_Homebrew_Cursors) by drmr, public domain.
