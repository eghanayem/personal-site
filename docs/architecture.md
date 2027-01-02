# How it works

The site is one [Cloudflare Worker](https://developers.cloudflare.com/workers/) and one small database. The worker sends the pages, answers the page's questions about songs, films, races and scores, and serves the games and channel menu as plain files.

```mermaid
flowchart LR
  visitor([visitor])
  subgraph cloudflare
    files["plain files<br>public/"]
    worker["worker<br>src/"]
    db[("d1 database")]
  end
  visitor -->|"/menu/, /games/, pictures"| files
  visitor -->|"pages, /api/..."| worker
  worker <--> db
  worker --> spotify & letterboxd & monkeytype & rwfc["retro rewind"]
  worker -. "if spotify stops" .-> listenbrainz
```

## Where things are

| Folder | What's in it |
| --- | --- |
| `src/content.ts` | Most of the words: about me, jobs, links |
| `src/projects.ts` | The projects. Each one fills a row on `/projects` and its own page, with its pictures and videos in `public/projects/` |
| `src/routes/` | One file per page. `src/routes/api/` has one file per question the page can ask |
| `src/components/` | The parts of the pages |
| `src/lib/` | Code that runs in the browser: pixel art, the Game of Life, colors |
| `src/server/` | Code that only runs on the worker: the outside services, scores, the database |
| `public/menu/` | The channel menu. Plain HTML, CSS and JavaScript, and [separately licensed](../public/menu/LICENSE) |
| `public/games/` | dodger! and tengen, in p5.js. They share `board.js`, the leaderboard, and `sound.js`, which the gamepad and menu use too |
| `migrations/` | Changes to the database, in order |

## Loading a page

1. The worker builds the page's HTML, so the words are there before any JavaScript runs.
2. A few lines in the page's head pick day or night before anything is drawn, so it never flashes the wrong one (`src/routes/__root.tsx`).
3. React takes over. The skyline's code loads separately, because the page is readable without it.
4. The page asks `/api/song`, `/api/wii`, `/api/typing` and `/api/film`. Each becomes a card, in whatever order they arrive.
5. The card on screen gives the site its color. `src/lib/hue.ts` averages the picture's colors, and CSS works out every accent, including the lit windows, from that one hue.

It asks for the song again every 30 seconds while the tab is open and showing.

## Live data

Every outside service goes through the same steps in `src/server/`:

```mermaid
flowchart TD
  ask["a visitor's page asks"] --> fresh{"saved answer<br>still fresh?"}
  fresh -->|yes| send["send the saved answer"]
  fresh -->|no| fetch["ask the service"]
  fetch -->|it answers| save["save it"] --> send
  fetch -->|it fails| old["use the last good answer"] --> send
```

| Service | Counts as fresh for | Sign-in |
| --- | --- | --- |
| Spotify | 20 seconds | OAuth, limited to one account. Only reads what's playing and recently played |
| Letterboxd | 1 hour | None, it's a public feed |
| Monkeytype | 15 minutes | Optional key, for the newest test and a request limit of our own |
| Retro Rewind | 15 minutes | None |
| ListenBrainz | Only used when Spotify fails | None |

The saved answers live in one table, `store`, with a key, a value and the time it was saved.

## Leaderboards

A game runs in the visitor's browser, so anything it says could be made up. The server keeps its own record of each run and only accepts what that record allows.

```mermaid
sequenceDiagram
  participant game
  participant server
  participant db as database
  game->>server: PUT, a game is starting
  server->>db: save a run and the time it began
  server-->>game: the run's id
  Note over game: the player plays
  game->>server: POST the id, initials and score
  server->>db: take the run back out, so it only counts once
  server->>server: is the score possible in that time?
  server-->>game: the new top five
```

- **dodger!** One second is one point, so a score can't be higher than the seconds since the run began.
- **tengen** The score is how many levels you've completed. The server does the counting, one `PATCH` per level, and ignores levels finished faster than anyone could cross one. The game's own number is never used.
- **Initials** go through `src/server/initials.ts`. Rude ones lead to the 404 page. That list stays on the server and is never sent to the browser.
- Anyone can read the boards, but changes that don't come from the site's own pages are turned away.

This stops casual cheating. It can't stop someone who writes a program that waits before sending a score, and for a board of initials that's a fair place to stop.

## Publishing

Every push to `main` is built and published by Cloudflare. The build stamps the page with the date and commit, which is what "last updated" shows. `npm run live` compares that commit with the one on your computer. Changes to the database are the one manual step: `npm run db:live`, before pushing code that needs them.
