# Why it's built this way

## The idea

There are two sides to the site, on purpose. The main pages are minimal: one column, few words, details folded away until you ask. Around them is a maximal side: a channel menu, games, a skyline that plays the Game of Life, music, day and night. You can read the whole site and never touch the second half, and nothing in it gets in the way of the first.

## The hard parts

| Problem | What the site does | Result |
| --- | --- | --- |
| **Games run in the visitor's browser, so any score can be faked** | The server keeps its own record of every game and only accepts [a score that record allows](../src/server/scores.ts) | A made up score of 99,999 is refused |
| **Random levels can be impossible** | tengen draws [a secret way through](../public/games/tengen/level.js) first, then adds only the walls and enemies that leave it winnable | 200 of 200 levels can be finished, up from 62 |
| **Starting a game cost more with every game saved** | An [index](../migrations/0003_cleanup.sql) finds the old games without reading the rest | 2 rows read instead of 5,000 |
| **Four outside services, and any of them can go down** | Every answer is [saved](../src/server/store.ts), and the last good one is shown until the service is back | The cards stay up when a service is down |
| **The 404 falls apart and has to find its way back** | Every square is matched to a place with [the Hungarian algorithm](../src/lib/life.ts) | 7% less walking than sending each to the nearest spot |
| **Any album cover has to give readable colors, day or night** | The page takes [one hue](../src/lib/hue.ts) from the cover and sets how light or dark each color is itself | One number colors the whole site |

## Decisions

### One hue colors everything
Picking colors from a cover usually gives several that clash or can't be read. The site takes a single hue and strength from the picture, and the lightness of each color is fixed in CSS. Any cover works in both day and night, because only the hue changes.

Hues sit on a circle, so they can't be averaged like plain numbers: the middle of 350° and 10° is red at 0°, not blue-green at 180°. `src/lib/hue.ts` adds them up as arrows instead, and stronger colors get longer arrows.

### Pixel art is code, not pictures
Both drawings are built from rectangles in `src/lib/scenes.ts`. That's what lets one drawing fade from day to night, light single windows and reflect itself in the lake. Every window is a cell in Conway's Game of Life. Left alone, that game usually settles down, so new lights are dropped in when the city gets too dark.

*Cost:* moving a building means editing numbers. *Alternative:* image files, which would need a copy for every state.

### The 404 plans its walk
"Bring back the 404" moves the living squares back into the number. Which square goes where is a matching problem, and `src/lib/life.ts` solves it exactly with the Hungarian algorithm. Letting each square grab the nearest free spot is simpler, but the last ones get whatever is left.

*Was it worth it?* A little. Over 60 pictures it cut the total walking by about 7%, and the longest walk from 9.0 squares to 7.9. It costs about 12 ms, once, on a click.

### tengen draws the way through first
Random walls can close a level off. The game picks a secret path from start to goal, then only adds walls that leave it open, so walls and enemies can be any size.

Enemies move, so an open path isn't enough. The game also plays the level ahead of time, and if there's no way past the enemies, the one most in the way gets smaller until there is. Getting hit puts the enemies back where they began, so every try is the one that was checked.

*Was it worth it?* Yes. Without the path, only about 1 level in 3 can be finished. *Cost:* about 20 ms before each level, and up to 100 for a tricky one.

### Levels fit the screen, but stay the same size
A level takes the shape of the window and always covers the same area. A tall phone and a wide laptop get different levels that are about equally hard, which matters because they share a leaderboard.

### No accounts
A tengen run is a random id in your browser. The count survives closing the tab, and nobody hands over an email to play a small game. *Cost:* a new device or cleared browser starts at zero.

### Old answers beat empty ones
Four outside services means one of them will be down sometimes. Each answer is saved, and the last good one is shown if a service fails. Failures are saved for the feeds too, so a service that's down gets asked again later and not by every visitor.

### Plain files for the menu and games
The channel menu and games don't use React. The games came first, in high school, and the menu is based on [Wii.JS](https://github.com/andrewplus/Wii.JS), which has its own license. Keeping both in `public/` leaves them simple and keeps the two licenses apart. *Cost:* the gamepad exists twice, once for the menu and once for the main pages.

### The email address isn't in the page
It's stored scrambled and put together on a click. That's not security, only enough to skip the bots that collect addresses from pages.

### Project pages are plain
Each project has its own page, without the skyline or the cards, because a recruiter who opens one came to read about the work. On team projects the parts I built are marked, so nobody has to guess.

Each part says what it's made with, how it connects to the others, and why it was picked over something else. Pictures and recordings share one small slideshow. A recording is a short, silent video and not a GIF, because the same few seconds would be many times bigger as a GIF. It only downloads when someone presses play.

### Movement is optional
If your device asks for less motion, animations are skipped, the skyline holds still and the 404 snaps into place.

### Sound stays with the games
The main pages are silent. The channel menu, the gamepad and its games make sound, and one button turns it off for all of them.

## Maybe later

- A channel for each project on the menu
