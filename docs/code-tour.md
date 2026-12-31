# A tour of the code

Five things the site does, followed through the files that do them. For the big picture first, see [how it works](architecture.md).

## 1. A song becomes a color

*[spotify.ts](../src/server/spotify.ts) → [Cards.tsx](../src/components/Cards.tsx) → [hue.ts](../src/lib/hue.ts) → [styles.css](../src/styles.css)*

The page asks `/api/song`. The server answers from its saved copy if it's under 20 seconds old, and asks Spotify if not. `Cards.tsx` then finds the cover's average color.

Averaging a color sounds easy, but hue is an angle. 350° and 10° are both red, and their plain average is 180°, which is blue-green. So each pixel becomes an arrow pointing at its hue, longer when the color is stronger, and the arrows are added up:

```ts
x += Math.cos(h) * k
y += Math.sin(h) * k
```

The direction of the total is the average hue. The page gets that hue and its strength, and never a finished color. CSS decides how light or dark to make it:

```css
--accent: hsl(var(--h, 44) var(--s, 45%) 28%);   /* day */
--accent: hsl(var(--h, 44) var(--s, 45%) 76%);   /* night */
```

That's why a black album cover and a neon one both leave the text readable.

## 2. One frame of the skyline

*[scenes.ts](../src/lib/scenes.ts) → [skyline.ts](../src/lib/skyline.ts) → [Picture.tsx](../src/components/Picture.tsx)*

`scenes.ts` runs once and draws the buildings into two lists with one entry per pixel: `solid` says which shade a pixel is, and `glass` says whether it's a window. No colors yet, only numbers.

`skyline.ts` turns those into a picture about 24 times a second, back to front:

1. The sky, mixed from two colors at a time with a 4 x 4 checkerboard pattern, the way old games did it
2. Stars, then the sun or moon, then clouds
3. Buildings, with each window as bright as its cell in the Game of Life
4. The lake, which copies rows from above and shifts them sideways in a wave

Everything takes `t`, which goes from 0 for day to 1 for night. Changing the theme only changes where `t` is headed, so the sun sets on its own:

```ts
t = goal > t ? Math.min(goal, t + dt / 900) : Math.max(goal, t - dt / 900)
```

It stops drawing when the picture is off screen, the tab is hidden, or you've asked your device for less motion.

## 3. A level that can always be finished

*[level.js](../public/games/tengen/level.js), [barrier.js](../public/games/tengen/barrier.js), [sketch.js](../public/games/tengen/sketch.js)*

`createLevel()` places the goal, then `makePath()` picks a few random corners between the start and the goal and marks a point every 6 pixels along the way. The player never sees it. A wall is only added if it stays far enough from every point:

```js
this.path.some(([x, y]) => barrier.distanceTo(x, y) < room)
```

Walls can be rectangles, tilted rectangles, triangles or ovals. Writing a check for each shape would be a lot of code, so every wall is a list of corners, and `distanceTo()` works for any of them. An oval is a shape with 24 corners.

Enemies can be any size too, and they move, so an open path isn't enough. `wayThrough()` plays the level ahead of time. Turn by turn, it keeps every point on the path where a player could be standing: ahead, back or waiting, minus the ones an enemy touches. If that reaches the goal, the level can be won. If it doesn't, the enemy most in the way gets a new, smaller size, and it tries again.

It works out where each enemy will be only once, and again only for the one that changed. That's what keeps it short enough to do between levels.

The [tests](../tests/tengen.test.ts) check this two ways. One searches each level's walls without knowing the path exists. The other is a robot that presses the same keys a player would and plays to the end.

## 4. A score gets saved, or doesn't

*[board.js](../public/games/board.js) → [api/scores.ts](../src/routes/api/scores.ts) → [scores.ts](../src/server/scores.ts)*

When dodger! starts, `Board.begin()` asks the server for an id, and the server notes the time. When the game ends, the id comes back with the score. The server deletes that id and asks when it was made, in one step:

```sql
DELETE FROM runs WHERE id = ? AND game = 'dodger' RETURNING started
```

Doing both at once matters. If it looked first and deleted after, two copies of the same score sent together could both get through. Then one second is one point, so a score higher than the time played is refused.

tengen works the other way around: the game never sends its score. It says "finished a level", and the server adds one, as long as the last one wasn't impossibly recent.

## 5. The 404 finds its way back

*[life.ts](../src/lib/life.ts) → [Lost.tsx](../src/components/Lost.tsx)*

The number 404 is the starting position for Conway's Game of Life, so it falls apart. The button has to bring it back, and there are usually more or fewer squares than it started with.

`plan()` pairs up squares with places in the number. `match()` picks the pairs that keep the total walking lowest, using the Hungarian algorithm. Whoever is left over shares: with too few squares, some split in two, and with too many, some merge.

```ts
const short = here.length <= goals.length
const [few, many] = short ? [here, goals] : [goals, here]
```

`Lost.tsx` then moves every square along its line one step at a time, so near ones arrive first and wait for the rest. If every square has died, the whole number grows out of one in the middle.

## Reading further

- Why each of these was built this way, and what it cost: [design notes](design.md)
- Whether they helped: [benchmarks](benchmarks.md)
