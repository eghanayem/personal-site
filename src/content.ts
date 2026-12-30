// The words on the site that you'll want to change by hand. Anything left empty is not shown.

export const about = {
  intro: "i'm a computer science student at the university of illinois urbana-champaign, class of 2029.",
  more: '', // one or two sentences: what you like building, and what you're looking for
  into: '', // whatever has your attention this month
  outside: '', // a sentence or two about you when you're not at a computer
}

// Your latest place on Beli. Beli has no public feed, so this one is typed in.
// Example: { name: 'a restaurant', score: '8.7' }
export const lastPlace: { name: string; score: string } | null = null

export const projects = [
  {
    name: 'tortes',
    year: '2026',
    line: 'plan your time, track it, and see how the two compare',
    when: 'started november 2026 · in progress',
    about:
      'a time and habit tracker, named for the tortoise who beat the hare. planned work stays separate from finished work until you confirm it.',
    points: [
      'timed sessions, habits and counts, grouped into nested jobs',
      'syncs with google calendar and private calendar feeds',
      'a map of where your time was spent',
    ],
    stack: 'typescript · react · vite · postgresql · clerk',
    code: 'https://github.com/eghanayem/tortes',
  },
  {
    name: 'scarlett rivera hair',
    year: '2025',
    line: 'a website for a working hairstylist',
    when: 'started october 2025',
    about: 'services, bridal work and a photo gallery for a hairstylist, built so new photos and prices are easy to add.',
    points: [],
    stack: 'react · javascript · cloudflare pages',
    code: 'https://github.com/eghanayem/scarlettriverahair',
  },
]

export const links = {
  github: 'https://github.com/eghanayem',
  linkedin: 'https://www.linkedin.com/in/eliasghanayem',
  spotify: 'https://open.spotify.com/user/cx66v13x4yy0mfvlbo0ydhjf7',
  letterboxd: 'https://letterboxd.com/eejaythegoat/',
  beli: 'https://beliapp.co/app/eliasghanayem',
  wii: 'https://rwfc.net/player/3526-5399-9859',
}
