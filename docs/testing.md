# Testing

`npm test` runs 37 tests, and all of them pass. `npm run coverage` shows how much of the code they reach.

GitHub runs both, checks the code for mistakes and makes sure it builds [on every push](https://github.com/eghanayem/site/actions/workflows/tests.yml). The steps are in [tests.yml](../.github/workflows/tests.yml).

| | Lines tested |
| --- | --- |
| Server code: scores, live data, Spotify sign-in | 91% |
| Server and browser logic together | 77% |

What they make sure of:

- **Leaderboards** refuse impossible scores, made up games, repeats and rude initials. These run against a real SQLite database
- **Live data** is remembered, and the last answer is kept when a service is down
- **Spotify** can only be connected by me, from the browser that started the sign-in
- **Games and drawings:** 160 random tengen levels can all be finished, and a robot plays each one to the end without touching an enemy, the 404 can always be put back together, and both skylines fill every pixel

The tests don't cover the pages themselves, sounds or page transitions. Measured December 31, 2026.
