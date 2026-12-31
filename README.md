# elias ghanayem

**This is the code for my personal website, [me.eghan.workers.dev](https://me.eghan.workers.dev).**

I'm Elias, a computer science student at UIUC. The site is where recruiters, collaborators and anyone curious can see what I've built, where I've worked and what I'm interested in.

I also wanted it to feel like mine, so it opens on a Wii-style menu, has two games I made in high school, and takes its colors from the last song I played.

[![The home page at night: a pixel art Chicago skyline above the last song I played](docs/images/home.png)](https://me.eghan.workers.dev/home)

## Try it

| [Channel menu](https://me.eghan.workers.dev/menu/) | [tengen, a game](https://me.eghan.workers.dev/games/tengen/index.html) | [404 page](https://me.eghan.workers.dev/nope) |
| --- | --- | --- |
| [![A Wii-style menu with two channels](docs/images/menu.png)](https://me.eghan.workers.dev/menu/) | [![The title screen of tengen](docs/images/tengen.png)](https://me.eghan.workers.dev/games/tengen/index.html) | [![The number 404 falling apart in the Game of Life](docs/images/404.png)](https://me.eghan.workers.dev/nope) |

## What was hard

- **Fake scores.** Games run in the visitor's browser, so the server keeps its own record and refuses scores that couldn't have happened.
- **Impossible levels.** tengen's levels are random, so each one starts from a secret path that always stays open.
- **Services going down.** Songs, films and races come from other sites. The last good answer is saved and shown until they're back.

There are more, with results, in the [design notes](docs/design.md#the-hard-parts).

## Built with

TypeScript, React and TanStack Start, on Cloudflare Workers with a D1 (SQLite) database.

All 36 tests pass and reach [91% of the server code](docs/testing.md). The home page [answers in about 30 ms](docs/performance.md).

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
