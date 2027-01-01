// Your projects, newest first. Each one is a row on /projects and has its own page at /projects/<slug>.

export type Project = {
  slug: string // the end of the page's address
  name: string
  year: string
  line: string
  // The row on /projects, opened
  when: string
  about: string
  points: string[] // on a team, what you did. On your own, what it does.
  event?: { name: string; is: string; link: string }
  aside?: { before: string; words: string; link: string; after: string }
  stack: string
  site?: string
  siteIs?: string // the words on the link, if "see it live" isn't right
  code: string
  // The page
  role: string
  team?: string // leave out if you built it alone
  status: string
  picture?: { src: string; alt: string } // 1200 by 750, in public/projects
  problem: string
  does?: string
  how: { part: string; is: string; mine?: boolean }[]
  hard: { title: string; text: string[] }
  numbers?: [string, string][]
  differently?: string // what you'd do differently next time. The heading shows up once this is filled in.
}

export const projects: Project[] = [
  {
    slug: 'this-website',
    name: 'this website',
    year: '2026',
    line: 'a home on the internet that changes with what i listen to and watch',
    when: 'started december 2026 · in progress',
    about: 'my resume, projects and hobbies in one place, with a few things to find along the way.',
    points: [
      "pixel art of chicago and the main quad drawn in code, with windows that light up by conway's game of life",
      'takes its colors from the cover of the last song i played or film i watched',
      'pulls live data from spotify, letterboxd, monkeytype and retro rewind, and remembers the last answer in case one is down',
      'a wii-style channel menu and two games i made in high school, each with a leaderboard',
      'publishes itself about a minute after every push to github',
    ],
    stack: 'typescript · react · tanstack start · vite+ · cloudflare workers · d1 (sqlite)',
    code: 'https://github.com/eghanayem/site',
    role: 'design and code',
    status: 'live, and still growing',
    picture: { src: '/projects/this-website.webp', alt: 'the home page at night, with a pixel art chicago skyline above the last song i played' },
    problem: "a resume fits on one page and says nothing about what i'm like. i wanted one place that answers a recruiter's questions quickly, and has something to find for anyone who stays longer.",
    how: [
      { part: 'the page', is: 'is built on the server, so the words are there before any javascript runs' },
      { part: 'a worker', is: "runs close to each visitor, and asks the other services on a timer instead of once per visit" },
      { part: 'the database', is: 'keeps scores and the last good answer from every service' },
      { part: 'the browser', is: 'draws the skyline and picks one color from the cover on screen' },
    ],
    hard: {
      title: 'making levels that can always be won',
      text: [
        'tengen, one of the games, makes a new random level each time. with walls placed at random, only 62 of 200 test levels could be finished.',
        'now it draws a secret way through first, then only adds walls that leave it open. enemies move, so it also plays the level ahead of time and shrinks whichever enemy is most in the way until there is a way past. that takes about 20 milliseconds, and 200 of 200 can be finished.',
      ],
    },
    numbers: [
      ['30 ms', 'for the home page to answer, measured from my laptop'],
      ['546 a second', 'pages answered with 50 requests at once, and none failed'],
      ['40', 'tests, run on every push'],
    ],
  },
  {
    slug: 'tortes',
    name: 'tortes',
    year: '2026',
    line: 'plan your time, track it, and see how the two compare',
    when: 'started november 2026 · in progress',
    about:
      'a time and habit tracker, named for the tortoise who beat the hare. planned work stays separate from finished work until you confirm it.',
    points: [
      'timed sessions, habits and counts, grouped into nested jobs',
      'goals, and reports of where the time went',
      'publishes to google calendar, or to any calendar through a private feed',
      'a map of where your time was spent',
    ],
    stack: 'typescript · react · express · postgresql · vite · clerk',
    code: 'https://github.com/eghanayem/tortes',
    role: 'my own project',
    status: 'in progress',
    problem: "what you planned to do and what you did are easy to mix up. tortes keeps them apart: a plan never counts as time worked until you say it happened.",
    how: [
      { part: 'the web page', is: 'starts and stops timers, and shows plans beside what really happened' },
      { part: 'the api', is: "checks who's signed in, and only lets them reach their own records" },
      { part: 'postgresql', is: "locks an account while it changes, so two open tabs can't start two timers" },
      { part: 'a worker', is: 'sends changes to google calendar in the background' },
    ],
    hard: {
      title: 'keeping google calendar right when things go wrong',
      text: [
        'google can be unreachable, and events can be edited or deleted there. so changes wait in a saved line instead of being sent once and forgotten. if one fails it tries again, waiting longer each time, up to an hour.',
        "tortes is always the one that's right. if an event was changed in google, it's put back.",
      ],
    },
    numbers: [['150', 'tests, run on windows and linux with every change']],
  },
  {
    slug: 'project-lago',
    name: 'project lago',
    year: '2026',
    line: 'a map of mexico city sinking, made from nasa radar data',
    when: 'november 2026 · nasa space apps, chicago · team of five from b[u]ilt',
    about: 'parts of mexico city are sinking, and a new lake has formed where the ground dropped. the map shows eleven months of that movement as measured from space. i handled the data, the api and getting it online:',
    points: [
      'wrote the pipeline that downloads satellite radar scenes and turns them into map layers',
      "built the api that serves the map's data",
      'set up automatic tests and publishing to two hosts, azure and cloudflare, with a check that both really work after each update',
    ],
    event: { name: 'nasa space apps', is: 'a free weekend hackathon held around the world, where teams answer challenges using open data from nasa and its partners.', link: 'https://www.spaceappschallenge.org/' },
    aside: { before: 'the day before it started, i ', words: 'rang the opening bell', link: 'https://www.instagram.com/p/DfsR3ydui8F/', after: ' at cboe global markets in chicago. it was friday the 13th. (is that good or bad luck?)' },
    stack: 'python · typescript · react · azure · cloudflare',
    code: 'https://github.com/BUILT-Illinois/built-to-last-nasa-space-apps-2026',
    site: 'https://built-to-last-6or.pages.dev',
    role: 'data pipeline, api and publishing',
    team: 'five people from b[u]ilt',
    status: 'finished in one weekend, still live',
    picture: { src: '/projects/project-lago.webp', alt: 'a map of mexico city with the sinking areas in red, strongest in the east around nezahualcóyotl and xico' },
    problem: 'mexico city was built on an old lakebed, and the ground is still dropping. a nasa and isro satellite called nisar measures it, but the results come as huge files made for scientists.',
    does: 'the map shows how fast the ground is moving, and radar pictures from 11 dates between november 2025 and october 2026. you can swipe between two dates, open seven landmarks, or take a guided tour. nasa still calls this data provisional, and the map says so.',
    how: [
      { part: "nasa's files", is: 'are about 7 gb for each radar scene' },
      { part: 'the downloader', is: 'reads only the part over mexico city, without downloading the rest', mine: true },
      { part: 'the map maker', is: 'lines up every date on one grid and one brightness scale, so they can be compared fairly', mine: true },
      { part: 'the ground motion', is: 'was worked out by our team lead from 27 pairs of satellite passes. i turned it into a map layer' },
      { part: 'the api', is: 'serves the same data to anyone else who wants it', mine: true },
      { part: 'the website', is: 'was built by my teammates, and works even if the api is down' },
    ],
    hard: {
      title: 'downloads that froze without an error',
      text: [
        "sometimes a read from nasa's servers just stopped. nothing failed, so there was nothing to retry.",
        "each download now runs as its own program with a time limit. if it goes past three minutes for a radar picture, or five for ground motion, it's stopped and started again, up to three times. a file is only saved once it's complete. the time limit was my teammate diego's idea.",
      ],
    },
    numbers: [
      ['27', 'of my pull requests merged that weekend'],
      ['33', 'radar pictures on the map, about 25 mb in all'],
    ],
  },
  {
    slug: 'professor-guide',
    name: 'professor guide',
    year: '2026',
    line: 'a search for uiuc courses and professors, coming soon to the daily illini',
    when: 'october to november 2026 · with a team at illini media',
    about: 'students can look up a course or professor and see grades and ratings in one place. it will be on the daily illini website soon. my part is the grade data:',
    points: [
      'wrote the importer that turns a public grade dataset into 18,624 checked records',
      'added gpa sorting for courses, by semester',
      'tested both, and fixed a bug that broke published files on windows',
    ],
    stack: 'python · react · javascript · vite · github actions',
    code: 'https://github.com/illini-media-company/professor-guide',
    site: 'https://illini-media-company.github.io/professor-guide/',
    role: 'grade data and gpa sorting',
    team: 'illini media',
    status: 'live, and coming to the daily illini website',
    picture: { src: '/projects/professor-guide.webp', alt: 'a list of uiuc courses sorted by average gpa, highest first' },
    problem: 'picking classes means checking grades in one place, ratings in another and the schedule in a third.',
    does: 'one search covers courses and professors, with average grades, ratings and who has taught what since 2023. the schedule refreshes every week.',
    how: [
      { part: 'a public dataset', is: 'lists the grades given in uiuc courses' },
      { part: 'the importer', is: "checks every row, works out its gpa, and stops if the numbers don't add up", mine: true },
      { part: 'name matching', is: 'connects each grade to the right professor. a teammate built it' },
      { part: 'the website', is: 'searches it all. i added the gpa sort' },
    ],
    hard: {
      title: 'not losing a single row quietly',
      text: [
        "the dataset has 110,326 rows, and most are from semesters the guide doesn't cover. dropping the wrong ones would be easy to miss.",
        "so every row has to end up somewhere: 18,624 were used, 91,510 are outside the guide's dates, and 192 were set aside with a reason, like a missing instructor. if those ever don't add up to the total, the importer stops. it also keeps exact fractions until the last step, so rounding never builds up in a gpa.",
      ],
    },
    numbers: [
      ['110,326', 'rows read, and every one accounted for'],
      ['18,624', 'grade records in the guide'],
    ],
  },
  {
    slug: 'air-canvas',
    name: 'air canvas',
    year: '2026',
    line: 'draw in the air with a wand or your hands',
    when: 'spring 2026 · engineering open house · with a team from b[u]ilt',
    about: 'modeled after the old disney channel wand that drew mickey mouse ears. visitors draw with a wand we built on an esp32, or with a finger in front of a camera, and it all lands on one screen. my part was the live stream, which ran at the event so people could watch the drawings on youtube:',
    points: [
      'added live streaming to youtube',
      'reworked it after early versions froze and skipped, so the video stays smooth',
      'added microphone sound that works on windows, mac and linux',
    ],
    event: { name: 'engineering open house', is: "uiuc's free, student-run engineering fair. thousands of visitors come each spring to try what students have built.", link: 'https://eoh.ec.illinois.edu/' },
    stack: 'python · opencv · mediapipe · esp32 · aws iot · ffmpeg',
    code: 'https://github.com/BUILT-Illinois/built-air-canvas-cv',
    site: 'https://eoh.built-illinois.org/project',
    siteIs: 'how the exhibit worked',
    role: 'live streaming to youtube',
    team: 'b[u]ilt',
    status: 'shown in april 2026',
    problem: 'only the people standing at the table could see the drawings. streaming the screen let anyone watch.',
    does: 'point a finger to draw, make a fist to stop, and open your hand to clear the screen. the wand draws by tilting, and rolling it changes how hard it presses. both draw on the same canvas.',
    how: [
      { part: 'the camera', is: 'finds hands and reads their gestures' },
      { part: 'the wand', is: "senses how it's being tilted and rolled" },
      { part: 'the canvas', is: 'puts both on one screen' },
      { part: 'the stream', is: 'takes the finished picture, adds sound, and sends it to youtube', mine: true },
    ],
    hard: {
      title: 'a stream that kept freezing',
      text: [
        "my first version sent each picture to youtube as it was drawn. drawing doesn't take the same time every frame, so the video froze, rushed to catch up, then froze again.",
        "in the second version, streaming has its own thread with its own clock. it sends 30 pictures a second no matter what the drawing is doing: always the newest one, or the last one again if there's nothing new. the drawing never waits for the stream.",
      ],
    },
  },
  {
    slug: 'study-group-finder',
    name: 'study group finder',
    year: '2025',
    line: 'an app that helps uiuc students find people to study with',
    when: 'september to december 2025 · cs 124 honors · team of five',
    about: 'students post a study session for their course, and others find it and show up. i planned the data, started the backend and built much of the app:',
    points: [
      'session posting with place search and live updates from the database',
      "course search that works however you type the course's name",
      'a button that adds a session to google calendar',
      'a profile with the sessions you made, joined and finished, and a campus map',
      'presented it to 100 people at the end-of-semester demo',
    ],
    stack: 'typescript · react native · expo · firebase · google maps',
    code: 'https://github.com/CS196Illinois/FA25-Group8',
    role: 'data plan, session posting, search and profile',
    team: 'five students and a project manager',
    status: 'finished as a class project',
    problem: 'in a big class, finding someone to study with mostly comes down to who you already know.',
    does: 'you pick a course, topic, time and place, and say how many people can come. others search for it, join, and add it to their calendar.',
    how: [
      { part: 'a student', is: 'posts a session, and google finds the place as they type', mine: true },
      { part: 'the database', is: "holds every session in the shape i planned at the start", mine: true },
      { part: "everyone's list", is: 'updates by itself when something is added', mine: true },
      { part: 'joining', is: "checks there's still room, so a session can't be overfilled. a teammate built it" },
      { part: 'google calendar', is: 'opens with the session already filled in', mine: true },
    ],
    hard: {
      title: 'finding "CS 124" when someone types "cs124"',
      text: [
        'everyone writes course names differently, and a plain search misses most of them. i strip out spaces and symbols and ignore capitals, on both the search and the sessions, before comparing. "cs124", "CS 124" and "cs-124" all find the same thing.',
      ],
    },
  },
  {
    slug: 'scarlett-rivera-hair',
    name: 'scarlett rivera hair',
    year: '2025',
    line: 'a website for a working hairstylist',
    when: 'started october 2025',
    about: 'services, bridal work and a photo gallery for a hairstylist, built so new photos and prices are easy to add.',
    points: [
      'services with their prices, a page for weddings, and a button to book on every page',
      'a gallery that arranges itself around whatever photos are added',
      'a description search engines can read, for people looking nearby',
    ],
    stack: 'react · javascript · cloudflare pages',
    code: 'https://github.com/eghanayem/scarlettriverahair',
    role: 'design and code',
    status: 'rebuilt in december 2026, not online yet',
    picture: { src: '/projects/scarlett-rivera-hair.webp', alt: 'the top of the website, which says luxury cuts, laidback vibes, above a button to book an appointment' },
    problem: "someone choosing a stylist wants to see the work, know the price and book. and the stylist shouldn't need a programmer to add a photo.",
    how: [
      { part: 'a photo', is: 'goes in a folder, with one line to describe it' },
      { part: 'the build', is: 'measures each photo and writes all four pages ahead of time' },
      { part: 'the visitor', is: 'gets a finished page, with the words and layout already in place' },
    ],
    hard: {
      title: 'photos of every shape, and no cropping',
      text: [
        "cropping a photo of someone's hair can cut off the part that matters, but photos of different shapes leave ragged gaps.",
        'the gallery works out how wide each photo has to be for its row to end level. it reads their shapes while the site is being built, so nothing jumps around as they load.',
      ],
    },
    numbers: [
      ['24', 'photos in the gallery, none of them cropped'],
      ['4', 'pages, written ahead of time'],
    ],
  },
]
