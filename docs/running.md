# Running and changing it

## What you need

- [Node](https://nodejs.org) 26 or newer. Version 22 works from 22.19 on, and 24 from 24.11 on. `node -v` says which one you have
- [Git](https://git-scm.com)

You don't need a Cloudflare account, a database or any keys to try it.

## Running it

```
git clone https://github.com/eghanayem/site.git
cd site
npm install
npm run dev
```

Then open http://127.0.0.1:3000. Installing takes about a minute. `npm run dev` also makes a small database on your computer, so scores you save there never reach the real leaderboard.

Without keys, the song card borrows the song from the live site. Everything else works as usual.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| "Port 3000 is already in use" | Something else is using it. Stop that, or run `npm run dev -- --port 3001` |
| An error about your Node version, or odd errors while installing | Check `node -v` against the versions above |
| A warning that install scripts were blocked | Nothing. The site runs without them |
| The leaderboard doesn't load | Run `npm run db:local`, which sets up the database again without erasing it |
| `localhost:3000` doesn't open | Use `127.0.0.1:3000`. Spotify only allows that one, so the site uses it too |

## Using your own accounts

The site is set up for me, so a copy of it shows my songs, films and races until you change these:

| For | Change |
| --- | --- |
| Letterboxd | `FEED` in `src/server/letterboxd.ts` |
| Monkeytype | `NAME` in `src/server/monkeytype.ts` |
| Retro Rewind | `PLAYER` and `RACES` in `src/server/wii.ts` |
| ListenBrainz | `USER` in `src/server/listenbrainz.ts` |
| Spotify | `OWNER` in `src/server/spotify.ts`, then the steps below |

### Connecting Spotify

1. Make an app in the [Spotify developer dashboard](https://developer.spotify.com/dashboard). Add `http://127.0.0.1:3000/callback` as a redirect URI.
2. Put its two keys in a file named `.dev.vars`, next to `package.json`. Git ignores this file, so the keys stay on your computer.

   ```
   SPOTIFY_CLIENT_ID=
   SPOTIFY_CLIENT_SECRET=
   ```

3. Start the site again and open http://127.0.0.1:3000/connect.

Only the account in `OWNER` can connect. Sign-ins last 6 months, then it's `/connect` again. If Spotify stops answering, ListenBrainz takes over.

`MONKEYTYPE_KEY=` can go in the same file. It's optional, and shows the newest typing test instead of the best one. For the live site, run `npx wrangler secret put MONKEYTYPE_KEY` and paste the key when it asks. The key also has to be switched on in Monkeytype's settings.

## Changing things

- **Words and links:** `src/content.ts`
- **Projects:** `src/projects.ts`. Pictures go in `public/projects/`, 1200 by 750
- **Blog posts:** one Markdown file each in `posts/`. Unfinished ones go in `posts/drafts/`, which stays on your computer and never reaches the site or GitHub. `posts/drafts/_example.md` shows how one starts
- **Pixel art:** `src/lib/scenes.ts`
- **Games:** `public/games/`

## Commands

It's built with [Vite+](https://viteplus.dev).

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site on your computer |
| `npm run check` | Looks for mistakes in the code |
| `npm test` | Runs the [tests](testing.md) |
| `npm run coverage` | Shows how much of the code the tests reach |
| `npm run bench` | Measures the parts that do [real work](benchmarks.md) |
| `npm run speed` | Measures [the live site](performance.md) |
| `npm run live` | Says whether the live site has the newest commit |

## Publishing

Every push to `main` is built and published by Cloudflare, which also sets the "last updated" date. GitHub runs the tests at the same time, but a failed test doesn't stop the site from publishing, so run `npm test` first. New files in `migrations/` need `npm run db:live` first.
