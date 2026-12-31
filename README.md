# elias ghanayem

My personal site, live at https://me.eghan.workers.dev. TanStack Start, React and TypeScript, running on Cloudflare Workers.

The pixel drawings at the top are drawn in code. Their lit windows are Conway's Game of Life, and their color comes from
the last song I played, film I watched or place I ate at.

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
