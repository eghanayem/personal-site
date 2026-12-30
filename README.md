# elias ghanayem

My personal site. TanStack Start, React and TypeScript, running on Cloudflare Workers.

The pixel drawings at the top are drawn in code. Their lit windows are Conway's Game of Life, and their color comes from
the last song I played, film I watched or place I ate at.

## Changing things

- **Words, projects and links:** `src/content.ts`
- **Blog posts:** one Markdown file each in `posts/` (see `posts/_example.md`)
- **Pixel art:** `src/lib/scenes.ts`
- **Games:** `public/games/`

## Running it

Put `SPOTIFY_CLIENT_ID=` and `SPOTIFY_CLIENT_SECRET=` in a file named `.dev.vars`, then:

```
npm install
npm run dev
```

Open http://127.0.0.1:3000. To connect Spotify, visit `/connect`. Sign-ins last 6 months.

## License

`public/menu` is based on [Wii.JS](https://github.com/andrewplus/Wii.JS) and is GPL-3.0. See `public/menu/LICENSE`.
