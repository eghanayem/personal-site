# elias ghanayem

[![tests](https://github.com/eghanayem/site/actions/workflows/tests.yml/badge.svg)](https://github.com/eghanayem/site/actions/workflows/tests.yml)

**This is the code for my personal website, [me.eghan.workers.dev](https://me.eghan.workers.dev).**

I'm Elias, a computer science student at UIUC. The site is where recruiters, collaborators and anyone curious can see what I've built, where I've worked and what I'm interested in.

I also wanted it to feel like mine, so it opens on a Wii-style menu, has two games I made in high school, and takes its colors from the last song I played.

[![The home page at night: a pixel art Chicago skyline above the last song I played](docs/images/home.png)](https://me.eghan.workers.dev/home)

## Try it

| [Channel menu](https://me.eghan.workers.dev/menu/) | [tengen, a game](https://me.eghan.workers.dev/games/tengen/index.html) | [404 page](https://me.eghan.workers.dev/nope) |
| --- | --- | --- |
| [![A Wii-style menu with two channels](docs/images/menu.png)](https://me.eghan.workers.dev/menu/) | [![The title screen of tengen](docs/images/tengen.png)](https://me.eghan.workers.dev/games/tengen/index.html) | [![The number 404 falling apart in the Game of Life](docs/images/404.png)](https://me.eghan.workers.dev/nope) |

## What it does, and the proof

| It says | The code | The proof |
| --- | --- | --- |
| Takes its colors from the last song I played | [hue.ts](src/lib/hue.ts) | [Test](tests/skyline.test.ts): a new color changes the city's lights |
| Refuses fake scores | [scores.ts](src/server/scores.ts) | [Test](tests/scores.test.ts): 500 points in 10 seconds is turned away |
| Only makes levels you can finish | [level.js](public/games/tengen/level.js) | [Test](tests/tengen.test.ts): 160 random levels, all finished |
| Keeps showing films, races and typing scores when a service is down | [server](src/server) | [Tests](tests/services.test.ts): each service is switched off |
| Can always put the 404 back together | [life.ts](src/lib/life.ts) | [Test](tests/life.test.ts): even after every square has died |

Why these were hard is in the [design notes](docs/design.md#the-hard-parts).

## Results

GitHub [runs all 36 tests](https://github.com/eghanayem/site/actions/workflows/tests.yml) on every push. A few of them:

```
✓ a dodger! score higher than the seconds played is refused
✓ one game can only be scored once
✓ letterboxd is asked once, then remembered, then kept when the service is down
✓ nobody else's account can be connected
✓ every tengen level can be finished on a phone
  Tests  36 passed (36)
```

What the live site answers:

```
$ curl https://me.eghan.workers.dev/api/typing
{"wpm":146,"acc":100,"when":1772077291702,"last":null}
```

How fast it is, from `npm run speed` and `npm run bench`:

| | |
| --- | --- |
| The home page answers in | 30 ms |
| 50 requests at a time | 546 a second, none failed |
| One frame of the skyline | 0.6 ms |
| Levels that can be finished, with the secret path and without | 200 of 200, and 182 of 200 |

The tests reach [91% of the server code](docs/testing.md). How this was measured is in [performance](docs/performance.md) and [benchmarks](docs/benchmarks.md).

## Built with

TypeScript, React and TanStack Start, on Cloudflare Workers with a D1 (SQLite) database.

## Learn more

- [How it works](docs/architecture.md)
- [A tour of the code](docs/code-tour.md)
- [Why it's built this way](docs/design.md)
- [Testing](docs/testing.md)
- [Performance and scaling](docs/performance.md), and [benchmarks](docs/benchmarks.md)
- [Running and changing it](docs/running.md)

## Run it

With [Node](https://nodejs.org) 26 ([older ones that work](docs/running.md#what-you-need)):

```
git clone https://github.com/eghanayem/site.git
cd site
npm install
npm run dev
```

Then open http://127.0.0.1:3000. You don't need any keys or accounts. If something goes wrong, see [running and changing it](docs/running.md#if-something-goes-wrong).

## Say something

Found a bug, have an idea or want to know how a part works? [Open an issue](https://github.com/eghanayem/site/issues/new/choose). My email is at the bottom of [the site](https://me.eghan.workers.dev/home) if you'd rather write to me.

And if you make the top five in [dodger!](https://me.eghan.workers.dev/games/dodger/index.html), your initials go on the board for everyone to see.

## License

`public/menu` is based on [Wii.JS](https://github.com/andrewplus/Wii.JS) and is GPL-3.0. See `public/menu/LICENSE`. The hand cursor is from [Wii Homebrew Cursors](https://www.wiibrew.org/wiki/Wii_Homebrew_Cursors) by drmr, public domain.
