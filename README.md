# elias ghanayem

**My personal website: who I am, what I've built and what I'm into, in one place. Live at https://me.eghan.workers.dev.**

It's my experience, projects and hobbies on a few short pages, with a Wii-style menu and two playable games for anyone who wants to look around. It changes with me: the colors come from the last song I played or film I watched.

**Who it's for**

- **Recruiters and people who want to work together:** start with [the site](https://me.eghan.workers.dev/home), then [my projects](https://me.eghan.workers.dev/projects)
- **Developers curious how it's made:** start with [how it works](#how-it-works)
- **Anyone else:** start with [the channel menu](https://me.eghan.workers.dev/menu/) and play something

**What's worth a look**

- Pixel art of Chicago and the UIUC main quad, drawn in code, with windows that play Conway's Game of Life
- Live data from Spotify, Letterboxd, Monkeytype and Retro Rewind that keeps showing the last answer when a service is down
- Two games from high school, with leaderboards that check every score on the server
- A 404 page that falls apart and can be put back together

Built with TypeScript, React and TanStack Start, running on Cloudflare Workers with a D1 (SQLite) database.

## How it works

- [Architecture](docs/architecture.md): the parts, how live data and leaderboards work, how it's published
- [Design notes](docs/design.md): why it's built this way, and what each choice cost
- [Benchmarks](docs/benchmarks.md): how fast it is, and whether the clever parts helped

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

It's built with [Vite+](https://viteplus.dev). `npm run check` looks for mistakes in the code, and `npm test` makes sure every tengen level can be finished, bad initials are caught and the 404 can always be put back together. `npm run bench` measures the parts that do real work.

`MONKEYTYPE_KEY=` is optional and shows my newest typing test instead of my best. If Spotify stops working, `src/server/listenbrainz.ts` can take over.

Open http://127.0.0.1:3000. To connect Spotify, visit `/connect`. Sign-ins last 6 months.

## Publishing

Every push to `main` is built and published by Cloudflare, which also sets the "last updated" date. `npm run live` says whether the live site has the newest commit. New files in `migrations/` also need `npm run db:live`.

## License

`public/menu` is based on [Wii.JS](https://github.com/andrewplus/Wii.JS) and is GPL-3.0. See `public/menu/LICENSE`. The hand cursor is from [Wii Homebrew Cursors](https://www.wiibrew.org/wiki/Wii_Homebrew_Cursors) by drmr, public domain.
