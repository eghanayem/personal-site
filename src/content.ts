// The words on the site that you'll want to change by hand. Anything left empty is not shown.

export const about = {
  intro: "i'm a computer science student at the university of illinois urbana-champaign, class of 2029.",
  more: '', // one or two sentences: what you like building, and what you're looking for
  into: '', // whatever has your attention this month
  outside: '', // a sentence or two about you when you're not at a computer
}

// Where you work and have worked. `is` explains the place, `line` says what you do there.
// Icons are small square pictures in public/places.
type Role = { what: string; place: string; icon: string; link: string; is: string; line: string }
export const currently: Role[] = [
  {
    what: 'software engineering intern', place: 'illini media', icon: '/places/illini-media.png', link: 'https://illinimedia.org/',
    is: "uiuc's student-run media company, home of the daily illini newspaper, wpgu 107.1 fm and the illio yearbook.",
    line: 'i work on software projects across the company, including professor guide.',
  },
  {
    what: 'undergraduate researcher', place: 'saint lab', icon: '/places/illinois.png', link: 'https://mashfiqui-rabbi.github.io/',
    is: 'a mobile health lab at uiuc. it uses smartphones and watches to understand health behaviors and provide "the right intervention at the right time for the right person."',
    line: "i'm working on activity recognition: training a neural network to tell how someone is moving, then getting it to run on an apple watch. advised by mashfiqui rabbi.",
  },
  {
    what: 'tech and infrastructure committee', place: 'b[u]ilt', icon: '/places/built.png', link: 'https://built-illinois.org/',
    is: "black, indigenous and latinx in tech, uiuc's chapter of colorstack. it supports underrepresented students in computing.",
    line: 'we made project lago at nasa space apps and air canvas for engineering open house.',
  },
]
export const previously: Role[] = []

// Jobs outside of tech, shown under "outside cs"
export const otherJobs = [
  { what: 'summer camp counselor', place: 'plainfield park district', icon: '/places/plainfield-parks.png', link: 'https://www.plfdparks.org/', note: 'summers of 2025 and 2026' },
  { what: 'private event server', place: "hu's assisting", icon: '', link: '', note: '' },
  { what: 'crew member', place: 'little caesars', icon: '/places/little-caesars.png', link: 'https://littlecaesars.com/en-us/', note: '' },
]

// Your latest place on Beli. Beli has no public feed, so this one is typed in.
// Example: { name: 'a restaurant', score: '8.7' }
export const lastPlace: { name: string; score: string } | null = null

type Project = { name: string; year: string; line: string; when: string; about: string; points: string[]; stack: string; code: string; site?: string; event?: { name: string; is: string; link: string } }
export const projects: Project[] = [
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
    name: 'project lago',
    year: '2026',
    line: 'a map of mexico city sinking, made from nasa radar data',
    when: 'november 2026 · nasa space apps, chicago · team of five from b[u]ilt',
    about: 'parts of mexico city are sinking, and a new lake has formed where the ground dropped. the map shows a year of that movement as measured from space. i handled the data, the api and getting it online:',
    points: [
      'wrote the pipeline that downloads satellite radar scenes and turns them into map layers',
      "built the api that serves the map's data",
      'set up automatic tests and publishing to two hosts, azure and cloudflare',
    ],
    event: { name: 'nasa space apps', is: 'a free weekend hackathon held around the world, where teams answer challenges using open data from nasa and its partners.', link: 'https://www.spaceappschallenge.org/' },
    stack: 'python · typescript · react · azure · cloudflare',
    code: 'https://github.com/BUILT-Illinois/built-to-last-nasa-space-apps-2026',
    site: 'https://built-to-last-6or.pages.dev',
  },
  {
    name: 'professor guide',
    year: '2026',
    line: "the daily illini's search for uiuc courses and professors",
    when: 'october to november 2026 · with a team at illini media',
    about: 'students can look up a course or professor and see grades and ratings in one place. my part is the grade data:',
    points: [
      'wrote the importer that turns a public grade dataset into 18,624 checked records',
      'added gpa sorting for courses, by semester',
      'tested both, and fixed a bug that broke published files on windows',
    ],
    stack: 'python · react · javascript · vite · github actions',
    code: 'https://github.com/illini-media-company/professor-guide',
    site: 'https://illini-media-company.github.io/professor-guide/',
  },
  {
    name: 'air canvas',
    year: '2026',
    line: 'draw in the air with your hands, using a camera',
    when: 'spring 2026 · engineering open house · with a team from b[u]ilt',
    about: 'a camera follows your fingers and draws where they go. my part was the live stream, which ran at the event so people could watch the drawings on youtube:',
    points: [
      'added live streaming to youtube',
      'reworked it after early versions froze and skipped, so the video stays smooth',
      'added microphone sound that works across operating systems',
    ],
    event: { name: 'engineering open house', is: "uiuc's free, student-run engineering fair. thousands of visitors come each spring to try what students have built.", link: 'https://eoh.ec.illinois.edu/' },
    stack: 'python · opencv · mediapipe · ffmpeg',
    code: 'https://github.com/BUILT-Illinois/built-air-canvas-cv',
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
