# Testing

`npm test` runs 36 tests, and all of them pass. `npm run coverage` shows how much of the code they reach.

| | Lines tested |
| --- | --- |
| Server code: scores, live data, Spotify sign-in | 91% |
| Server and browser logic together | 70% |

What they make sure of:

- **Leaderboards** refuse impossible scores, made up games, repeats and rude initials. These run against a real SQLite database
- **Live data** is remembered, and the last answer is kept when a service is down
- **Spotify** can only be connected by me, from the browser that started the sign-in
- **Games and drawings:** 160 random tengen levels can all be finished, the 404 can always be put back together, and both skylines fill every pixel

The tests don't cover the pages themselves, sounds or page transitions. Measured December 31, 2026.
