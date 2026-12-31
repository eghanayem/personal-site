# elias ghanayem

My personal site, live at https://me.eghan.workers.dev. TanStack Start, React and TypeScript, running on Cloudflare Workers.

The pixel drawings at the top are drawn in code. Their lit windows are Conway's Game of Life, and their color comes from
the last song I played, film I watched or place I ate at.

## Changing things

- **Words, projects and links:** `src/content.ts`
- **Blog posts:** one Markdown file each in `posts/`. Unfinished ones go in `posts/drafts/`, which never reaches the site
- **Pixel art:** `src/lib/scenes.ts`
- **Games:** `public/games/`

## Running it

Put `SPOTIFY_CLIENT_ID=` and `SPOTIFY_CLIENT_SECRET=` in a file named `.dev.vars`, then:

```
npm install
npm run dev
```

It's built with [Vite+](https://viteplus.dev). `npm run check` looks for mistakes in the code, and `npm test` makes sure every tengen level can be finished and bad initials are caught.

`MONKEYTYPE_KEY=` is optional and shows my newest typing test instead of my best. If Spotify stops working, `src/server/listenbrainz.ts` can take over.

Open http://127.0.0.1:3000. To connect Spotify, visit `/connect`. Sign-ins last 6 months.

## Publishing

Every push to `main` is built and published by Cloudflare, which also sets the "last updated" date. `npm run live` says whether the live site has the newest commit. New files in `migrations/` also need `npm run db:live`.

## License

`public/menu` is based on [Wii.JS](https://github.com/andrewplus/Wii.JS) and is GPL-3.0. See `public/menu/LICENSE`. The hand cursor is from [Wii Homebrew Cursors](https://www.wiibrew.org/wiki/Wii_Homebrew_Cursors) by drmr, public domain.
