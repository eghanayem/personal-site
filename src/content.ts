// The words on the site that you'll want to change by hand. Anything left empty is not shown.

export const about = {
  // {uiuc} becomes the school's name with its icon
  intro: "hey, i'm elias. i'm a first-gen computer science student at {uiuc}, class of 2029, from plainfield, illinois.",
  more: "i build software and the systems behind it. i care most about work that helps people, including the infrastructure nobody sees but everybody relies on. i also like to fail. i get back up, learn from the mistake and try again, even when i'm the underdog.",
  into: 'agentic ai, backend and infrastructure, health tech, robotics and embedded systems', // whatever has your attention this month
  looking: 'software engineering internships for summer 2027', // leave empty once you have one
  story: [
    "i played saxophone all through middle school and even won a jazz award. then i moved to a new high school that couldn't keep me on the band roster. programming met at the same time as band, so i took that instead, and i loved it. i joined byte club, the programming club, and later became its president.",
    "i already spent my time on discord, youtube and minecraft, and all of that is software. sophomore year i made two games, my first personal projects, and they showed me how cool programming could be. they live in the gamepad at the bottom of this page.",
    "i also lost 100 pounds in high school. it took from the summer before freshman year to the end of sophomore year. i found the gym, changed how i ate, and became a two-sport athlete in swim and lacrosse.",
    "my path to uiuc wasn't clear cut either. i had accepted a spot in engineering undeclared, my second choice, when i got into computer science off the waitlist. i had just got off work at the park district. i waited until family dinner that night to read the email out loud to my family.",
    "losing my spot in band led me to programming, and being waitlisted still led me here. i don't think setbacks define who i am. but i think it's important to acknowledge the past and everything that brought me here, because it empowers me to do meaningful work and care about my future.",
    "software can seem scary in the age of ai. i think we have a responsibility to make it carefully and with good intentions.",
  ], // folded under "how i got here"
  outside: "i go to the gym, love shopping for vintage clothes and trying new foods, and i'm always listening to music. lately i've been racing people online in mario kart wii.", // a sentence or two about you when you're not at a computer
}

// Where you work and have worked. `is` explains the place, `points` say what you did there.
// Icons are small square pictures in public/places.
type Role = { what: string; place: string; icon: string; link?: string; at?: { place: string; icon: string }; is: string; points: string[] }
export const currently: Role[] = [
  {
    what: 'software engineering intern', place: 'illini media', icon: '/places/illini-media.png', link: 'https://illinimedia.org/',
    is: "uiuc's student-run media company, home of the daily illini newspaper, wpgu 107.1 fm and the illio yearbook.",
    points: [
      'build tools in six-week sprints on a team of four, for websites with 2 million page views a year',
      "worked on professor guide, a course and professor search made for uiuc's 60,000+ students",
    ],
  },
  {
    what: 'undergraduate researcher', place: 'saint lab', icon: '/places/illinois.png', link: 'https://mashfiqui-rabbi.github.io/',
    is: 'a mobile health lab at uiuc. it uses smartphones and watches to understand health behaviors and provide "the right intervention at the right time for the right person."',
    points: [
      'training a neural network to recognize how someone is moving from motion sensor data',
      "the goal is a watch app that can estimate someone's general risk of falling",
      "a first step toward the lab's project on predicting recovery after spine surgery",
      'advised by mashfiqui rabbi',
    ],
  },
  {
    what: 'course associate', place: 'cs 124', icon: '/places/cs124.png', link: 'https://www.cs124.org/',
    is: "uiuc's intro to computer science class, with more than 1,000 students.",
    points: [
      'teach java and object-oriented programming in office hours every week',
      'mentored 61 students one on one as they designed and built their own software with ai coding agents',
      'promoted after one semester as a course assistant, helping students across 60+ lessons and 14 quizzes',
    ],
  },
  {
    what: 'tech and infrastructure committee member', place: 'b[u]ilt', icon: '/places/built.png', link: 'https://built-illinois.org/',
    is: "black, indigenous and latinx in tech, uiuc's chapter of colorstack, a national community for black and latinx computer science students. i'm a member of both.",
    points: [
      'helped map mexico city sinking from nasa radar data in one weekend, on a team of five at nasa space apps',
      'put live drawings on youtube for air canvas, our exhibit at engineering open house',
    ],
  },
]
export const previously: Role[] = [
  {
    what: 'president', place: 'byte club', icon: '/places/byte-club.png', at: { place: 'plainfield north', icon: '/places/plainfield-north.png' },
    is: "my high school's programming club.",
    points: [
      'led the club for two years with a team of 12 officers',
      'started its instagram, the first social media it ever had, and got the club on the school news network, seen by 2,400+ students',
      'that helped double the club to 70+ members',
      'ran its first ever fundraiser, a bake sale that raised more than $1,000',
      'that money helped pay for student-built arduino rovers, and later an arcade machine that plays games members made',
      'taught 10+ workshops in c++, java and python, and got seven rovers built and running',
      'still advise the club today',
    ],
  },
]

// Jobs outside of tech, shown under "outside cs"
export const otherJobs = [
  { what: 'summer camp counselor', place: 'plainfield park district', icon: '/places/plainfield-parks.png', link: 'https://www.plfdparks.org/', note: 'summers of 2025 and 2026. reworked sign-out for 150+ parents a day and cut the wait in half.' },
  { what: 'private event server', place: "hu's assisting", icon: '/places/hus-assisting.png', link: 'http://husassisting.com/', note: '' },
  { what: 'crew member', place: 'little caesars', icon: '/places/little-caesars.png', link: 'https://littlecaesars.com/en-us/', note: '' },
]

// Your recent places on Beli, newest first. Beli has no public feed, so these are typed in.
// The first one joins the song and film at the top; all of them show under "outside cs".
// Example: { name: 'a restaurant', score: '8.7' },
export const places: { name: string; score: string }[] = [
]

type Project = { name: string; year: string; line: string; when: string; about: string; points: string[]; stack: string; code?: string; site?: string; event?: { name: string; is: string; link: string }; aside?: { before: string; words: string; link: string; after: string } }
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
    name: 'this website',
    year: '2026',
    line: 'a home on the internet that changes with what i listen to and watch',
    when: 'started december 2026 · in progress',
    about: 'my resume, projects and hobbies in one place, with a few things to find along the way.',
    points: [
      "pixel art of chicago and the main quad drawn in code, with windows that light up by conway's game of life",
      'takes its colors from the cover of the last song i played or film i watched',
      'pulls live data from spotify, letterboxd, monkeytype and retro rewind, and remembers the last answer in case one is down',
      'a wii-style channel menu, two games and a leaderboard',
      'publishes itself about a minute after every push to github',
    ],
    stack: 'typescript · react · tanstack start · vite · cloudflare workers · d1 (sqlite)',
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
    aside: { before: 'the day before it started, i ', words: 'rang the opening bell', link: 'https://www.instagram.com/p/DfsR3ydui8F/', after: ' at cboe global markets in chicago. it was friday the 13th. (is that good or bad luck?)' },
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
    name: 'study group finder',
    year: '2025',
    line: 'an app that helps uiuc students find people to study with',
    when: 'september to december 2025 · cs 124 honors · team of five',
    about: 'students post a study session for their course, and others find it and show up. i planned the data, started the backend and built much of the app:',
    points: [
      'session posting with place search and live updates from the database',
      "course search that works however you type the course's name",
      'a button that adds a session to google calendar',
      'a campus map for finding and rating study spots, and a profile with your past sessions',
    ],
    stack: 'typescript · react native · expo · firebase · google maps',
    code: 'https://github.com/CS196Illinois/FA25-Group8',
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
  monkeytype: 'https://monkeytype.com/profile/eghan',
  uiuc: 'https://illinois.edu/',
  retro: 'https://rwfc.net/',
  wii: 'https://rwfc.net/player/3526-5399-9859',
}
