# Running and changing it

## Running it

Put `SPOTIFY_CLIENT_ID=` and `SPOTIFY_CLIENT_SECRET=` in a file named `.dev.vars`, then:

```
npm install
npm run dev
```

It's built with [Vite+](https://viteplus.dev). `npm run check` looks for mistakes in the code, `npm run bench` measures the parts that do real work, and `npm run speed` measures the live site.

`MONKEYTYPE_KEY=` is optional and shows my newest typing test instead of my best. If Spotify stops working, `src/server/listenbrainz.ts` can take over.

Open http://127.0.0.1:3000. To connect Spotify, visit `/connect`. Sign-ins last 6 months.

## Changing things

- **Words, projects and links:** `src/content.ts`
- **Blog posts:** one Markdown file each in `posts/`. Unfinished ones go in `posts/drafts/`, which stays on your computer and never reaches the site or GitHub
- **Pixel art:** `src/lib/scenes.ts`
- **Games:** `public/games/`

## Publishing

Every push to `main` is built and published by Cloudflare, which also sets the "last updated" date. `npm run live` says whether the live site has the newest commit. New files in `migrations/` also need `npm run db:live`.
