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
  shots?: { src: string; says: string; alt: string; video?: true }[] // 1200 by 750, in public/projects. The first is the one shown when the page is shared. A video has the same name as its picture, ending in .mp4.
  problem: string
  does?: string
  how: { part: string; with: string; is: string; why?: string; mine?: true }[] // in the order things happen, so each step hands off to the next
  hard: { title: string; text: string[] }[]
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
    shots: [
      { src: '/projects/this-website.webp', says: 'the home page at night, with the last song i played', alt: 'the home page at night, with a pixel art chicago skyline above the last song i played' },
      { src: '/projects/this-website-walk.webp', says: 'day, night, and a walk over to the main quad', alt: 'a recording of the home page switching between day and night, and from chicago to the main quad', video: true },
      { src: '/projects/this-website-404.webp', says: "the 404 falls apart by conway's game of life, then finds its way back", alt: 'a recording of the number 404 breaking into squares and coming back together', video: true },
      { src: '/projects/this-website-menu.webp', says: 'the channel menu, based on the wii', alt: 'a grid of channels, with one for the site and one for a gamepad' },
      { src: '/projects/this-website-tengen.webp', says: 'a random level of tengen. every one can be finished', alt: 'a game level with walls, red enemies, a blue player and a white goal' },
    ],
    problem: "a resume fits on one page and says nothing about what i'm like. i wanted one place that answers a recruiter's questions quickly, and has something to find for anyone who stays longer.",
    how: [
      {
        part: 'the page',
        with: 'react and tanstack start',
        is: 'is built on the server and sent with its words already in it. react then takes over in the browser. the pages and the questions they ask the server live in one project.',
        why: "a plain react site sends an empty page that fills in later. a site of only saved files would be simpler, but couldn't show live cards or keep scores.",
      },
      {
        part: 'the server',
        with: 'cloudflare workers',
        is: 'builds each page and answers its questions: the last song, the last film, the high scores. it runs close to whoever is visiting.',
        why: "there's no server to rent or keep running, and it goes from no visitors to many without me doing anything.",
      },
      {
        part: 'the live cards',
        with: 'spotify, letterboxd, monkeytype and retro rewind',
        is: 'come through the server, which asks each service on a timer and saves the answer. browsers never talk to those services.',
        why: 'it keeps my keys off the page, and a hundred visitors cost the same as one. if a service is down, its last good answer is shown.',
      },
      {
        part: 'the database',
        with: 'd1, which is sqlite',
        is: 'holds those saved answers, the high scores, and a record of every game being played.',
        why: "scores need to be sorted, and a game has to be checked and used up in one step so it can't count twice. sqlite does both, and sits right beside the server.",
      },
      {
        part: 'the skyline',
        with: 'javascript and canvas',
        is: 'is drawn out of rectangles in code. each window is a cell in the game of life, and one number turns day into night.',
        why: "pictures would need a copy for every time of day, and couldn't light one window at a time.",
      },
      {
        part: 'the colors',
        with: 'css',
        is: 'come from a single hue taken from the cover on screen. css decides how light or dark everything is.',
        why: "taking several colors from a cover often gives ones that clash or can't be read. with one hue, any cover works.",
      },
      {
        part: 'the menu and games',
        with: 'plain javascript and p5.js',
        is: 'are separate files that the main pages never load.',
        why: 'the games came first, in high school. keeping them apart means a recruiter never waits for a game to download.',
      },
      {
        part: 'publishing',
        with: 'typescript, vite+ and github actions',
        is: 'checks types and runs the tests on every push to github, and cloudflare puts the new version online about a minute later.',
      },
    ],
    hard: [
      {
        title: 'making levels that can always be won',
        text: [
          'tengen, one of the games, makes a new random level each time. with walls placed at random, only 62 of 200 test levels could be finished.',
          'now it draws a secret way through first, then only adds walls that leave it open. enemies move, so it also plays the level ahead of time and shrinks whichever enemy is most in the way until there is a way past. that takes about 20 milliseconds, and 200 of 200 can be finished.',
        ],
      },
      {
        title: 'scores nobody can make up',
        text: [
          "the games run in the visitor's browser, so a score sent from there could say anything. the server writes down when each game starts, and refuses a score that's higher than the time played.",
          'tengen never sends a score at all. it says a level was finished, and the server does the counting.',
        ],
      },
    ],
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
    shots: [
      { src: '/projects/tortes.webp', says: 'the front page', alt: 'the front page, which says your time, at your pace, beside a drawing of a clock' },
      { src: '/projects/tortes-walk.webp', says: 'starting a timer for a class, then the week so far and where it happened. the records are made up', alt: 'a recording of a timer starting, then the sessions, planning and map pages', video: true },
      { src: '/projects/tortes-planning.webp', says: 'cs 225 is under both classes and coding, and counts once in each. the records are made up', alt: 'a list of nested jobs with the hours spent on each this week, and a goal that has been met' },
      { src: '/projects/tortes-map.webp', says: 'sessions by where they happened. the records are made up', alt: 'a map of champaign and urbana with numbered pins' },
    ],
    problem: "what you planned to do and what you did are easy to mix up. tortes keeps them apart: a plan never counts as time worked until you say it happened.",
    how: [
      {
        part: 'the web page',
        with: 'react, vite and tanstack query',
        is: 'starts timers, and shows plans beside what really happened. after every change it asks the server for the latest, so it shows what was saved and not what it hoped was saved.',
      },
      {
        part: 'the agreement',
        with: 'openapi',
        is: "is one file that describes everything the page can ask the api. it writes the page's requests and the api's checks.",
        why: 'written by hand, the two sides can slowly stop matching. made from one file, they change together.',
      },
      {
        part: 'sign-in',
        with: 'clerk',
        is: 'handles accounts and passwords, and tells the api who is asking.',
        why: 'tortes never sees a password. the api also takes the account from clerk, and never from what the browser claims.',
      },
      {
        part: 'the api',
        with: 'express',
        is: 'holds the rules about time: goals, repeating plans, daylight saving, and jobs inside other jobs.',
        why: 'it also does work while nobody has the page open, like finishing plans that came due. that needs a server that stays on.',
      },
      {
        part: 'the database',
        with: 'postgresql and drizzle',
        is: 'keeps each account as one document, and locks it while it changes. if two tabs start a timer at the same moment, the second is told one is already running.',
        why: "a timer, its job and its goals have to change together or not at all, and one document makes that simple. the cost is that comparing many accounts would be harder, which a personal tracker doesn't need.",
      },
      {
        part: 'the calendar worker',
        with: 'google calendar',
        is: 'sends finished and planned time to google in the background, from its own table with its own lock.',
        why: 'google can be slow. kept apart, it can never hold up a timer.',
      },
      {
        part: 'the map',
        with: 'leaflet, openstreetmap and photon',
        is: 'finds a place by its name and shows where time was spent. finished sessions keep their place, even if the job moves later.',
        why: 'the map data is open, and needs no key.',
      },
    ],
    hard: [
      {
        title: 'keeping google calendar right when things go wrong',
        text: [
          'google can be unreachable, and events can be edited or deleted there. so changes wait in a saved line instead of being sent once and forgotten. if one fails it tries again, waiting longer each time, up to an hour.',
          "tortes is always the one that's right. if an event was changed in google, it's put back.",
        ],
      },
      {
        title: 'counting an hour once',
        text: [
          "a job can sit inside more than one other job. cs 225 is a class, and it's also coding. an hour of it should show up in both, but still be one hour of the day.",
          "so each session follows every path up, and each job above it counts it once, even when two paths lead to the same place. finished sessions remember where they belonged, so moving a job later doesn't rewrite the past.",
        ],
      },
    ],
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
    shots: [
      { src: '/projects/project-lago.webp', says: 'eleven months of movement. the darkest red is sinking fastest', alt: 'a map of mexico city with the sinking areas in red, strongest in the east around nezahualcóyotl and xico' },
      { src: '/projects/project-lago-walk.webp', says: 'from the whole city to the new lake in chalco', alt: 'a recording of the map changing to ground motion, then moving in on new lake chalco', video: true },
      { src: '/projects/project-lago-swipe.webp', says: 'swiping between radar on the left, where water is dark, and sinking on the right', alt: 'a recording of a slider moving between two layers over the lake', video: true },
      { src: '/projects/project-lago-bell.webp', says: 'ringing the opening bell at cboe, the day before it started. video by nasa space apps chicago', alt: 'a recording of a crowd on a stage clapping as the opening bell rings', video: true },
    ],
    problem: 'mexico city was built on an old lakebed, and the ground is still dropping. a nasa and isro satellite called nisar measures it, but the results come as huge files made for scientists.',
    does: 'the map shows how fast the ground is moving, and radar pictures from 11 dates between november 2025 and october 2026. you can swipe between two dates, open seven landmarks, or take a guided tour. nasa still calls this data provisional, and the map says so.',
    how: [
      {
        part: "nasa's files",
        with: 'nisar radar, in hdf5',
        is: 'are about 7 gb for each radar scene. every one is from the same satellite track, so each picture was taken from the same angle.',
      },
      {
        part: 'the downloader',
        with: 'python, earthaccess and h5py',
        is: 'signs in to nasa, opens each file where it is, and reads only the part over mexico city.',
        why: 'all the files together were about 270 gb, and the venue wi-fi was 60 mbps. downloading them whole would have taken about ten hours with the wi-fi all to ourselves.',
        mine: true,
      },
      {
        part: 'the map maker',
        with: 'numpy, rasterio and pillow',
        is: 'turns those numbers into pictures. it lines every date up on one grid, uses one brightness scale for all of them, and saves each under 1 mb.',
        why: 'if each date had its own scale, the same ground could look different on two days when nothing had changed.',
        mine: true,
      },
      {
        part: 'the ground motion',
        with: 'python',
        is: 'was worked out by our team lead from 27 pairs of satellite passes. i turned that into a map layer, which checks its units and location before it will build.',
      },
      {
        part: 'the data bundle',
        with: 'json and pictures',
        is: 'is the one folder everything after this reads: the pictures, the dates and the landmarks.',
        why: 'the pictures are made once, ahead of time, so nothing has to be worked out while someone is looking at the map.',
        mine: true,
      },
      {
        part: 'the api',
        with: 'typescript, on azure functions',
        is: 'gives the same data to anyone else who wants it.',
        why: 'the map reads the files directly and never needs the api, so if it goes down the map keeps working.',
        mine: true,
      },
      {
        part: 'the website',
        with: 'react and maplibre',
        is: 'draws the map, the swipe and the tour. my teammates built it.',
      },
      {
        part: 'publishing',
        with: 'github actions, azure and cloudflare',
        is: 'tests all three parts, then sends one finished build to both hosts and checks that each really works.',
        why: "one of the awards needed azure. cloudflare was the backup, so one host failing couldn't end our demo.",
        mine: true,
      },
    ],
    hard: [
      {
        title: 'downloads that froze without an error',
        text: [
          "sometimes a read from nasa's servers just stopped. nothing failed, so there was nothing to retry.",
          "each download now runs as its own program with a time limit. if it goes past three minutes for a radar picture, or five for ground motion, it's stopped and started again, up to three times. a file is only saved once it's complete. the time limit was my teammate diego's idea.",
        ],
      },
    ],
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
    shots: [
      { src: '/projects/professor-guide.webp', says: 'courses sorted by average gpa, the part i added', alt: 'a list of uiuc courses sorted by average gpa, highest first' },
      { src: '/projects/professor-guide-walk.webp', says: 'sorting by gpa, then looking up cs 225', alt: 'a recording of courses being sorted, searched and opened', video: true },
    ],
    problem: 'picking classes means checking grades in one place, ratings in another and the schedule in a third.',
    does: 'one search covers courses and professors, with average grades, ratings and who has taught what since 2023. the schedule refreshes every week.',
    how: [
      {
        part: 'a public dataset',
        with: 'csv',
        is: 'lists the grades given in uiuc courses.',
      },
      {
        part: 'the importer',
        with: 'python',
        is: 'checks every row, works out its gpa, and writes one file of results. it also records exactly which version of the dataset it read.',
        why: 'it uses only what comes with python, so there is nothing to install, and nothing that can change underneath it.',
        mine: true,
      },
      {
        part: 'name matching',
        with: 'python',
        is: "connects each grade to the right professor. a teammate built it. if it isn't sure, the guide says pending instead of guessing.",
      },
      {
        part: 'the saved files',
        with: 'json',
        is: 'hold everything the website shows. each one carries a fingerprint, so a file that changed by accident is caught.',
        why: "there is no database or server to run. the website only reads files, and the grades behind them don't change from day to day.",
      },
      {
        part: 'the website',
        with: 'react and vite',
        is: 'searches it all in the browser. i added the gpa sort, including what to do with courses that have no gpa yet.',
        mine: true,
      },
      {
        part: 'the weekly refresh',
        with: 'github actions',
        is: 'collects the new schedule, checks it, and publishes the site again on github pages.',
      },
    ],
    hard: [
      {
        title: 'not losing a single row quietly',
        text: [
          "the dataset has 110,326 rows, and most are from semesters the guide doesn't cover. dropping the wrong ones would be easy to miss.",
          "so every row has to end up somewhere: 18,624 were used, 91,510 are outside the guide's dates, and 192 were set aside with a reason, like a missing instructor. if those ever don't add up to the total, the importer stops. it also keeps exact fractions until the last step, so rounding never builds up in a gpa.",
        ],
      },
    ],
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
      {
        part: 'the camera',
        with: 'opencv and mediapipe',
        is: "opencv reads each picture from the camera, and mediapipe finds the hands in it and what they're doing.",
      },
      {
        part: 'the wand',
        with: 'esp32 and two motion sensors',
        is: "senses how it's being tilted and rolled.",
      },
      {
        part: 'the messages',
        with: 'aws iot',
        is: "carry the wand's movements to the computer running the canvas.",
      },
      {
        part: 'the canvas',
        with: 'python and opencv',
        is: 'puts the hands and the wand on one drawing, and hands me the finished picture.',
      },
      {
        part: 'the sound',
        with: 'sounddevice',
        is: 'listens to the microphone and passes it along beside the pictures.',
        why: 'each system names its microphones differently. this asks for whichever one is the default, so the same code runs on windows, mac and linux.',
        mine: true,
      },
      {
        part: 'the stream',
        with: 'ffmpeg',
        is: 'takes the raw pictures and sound, squeezes them into video, and sends it to youtube.',
        why: "opencv can save a video, but not with sound. ffmpeg does both, and runs as its own program, so squeezing video doesn't slow the drawing.",
        mine: true,
      },
    ],
    hard: [
      {
        title: 'a stream that kept freezing',
        text: [
          "my first version sent each picture to youtube as it was drawn. drawing doesn't take the same time every frame, so the video froze, rushed to catch up, then froze again.",
          "in the second version, streaming has its own thread with its own clock. it sends 30 pictures a second no matter what the drawing is doing: always the newest one, or the last one again if there's nothing new. the drawing never waits for the stream.",
        ],
      },
    ],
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
      {
        part: 'the phone side',
        with: 'react native and expo',
        is: 'is every screen: sessions, campus, feedback and profile.',
        why: 'one set of code runs on both iphone and android.',
      },
      {
        part: 'posting a session',
        with: 'google places',
        is: 'finds the place as you type, and saves its name and its spot on the map together.',
        why: 'typed by hand, one building ends up with five names, and none of them can go on a map.',
        mine: true,
      },
      {
        part: 'the database',
        with: 'firebase',
        is: 'holds every session in the shape i planned at the start: who made it, the course, the place, and how many can come.',
        why: "it tells every phone when something changes. with a server of our own we would have had to build that part. i did start one, and the finished version didn't need it.",
        mine: true,
      },
      {
        part: "everyone's list",
        with: 'firebase',
        is: 'listens for changes, so a new session shows up by itself.',
        mine: true,
      },
      {
        part: 'joining',
        with: 'firebase',
        is: "checks there's still room, so a session can't be overfilled. a teammate built it.",
      },
      {
        part: 'the calendar button',
        with: 'google calendar',
        is: 'opens google calendar with the session already filled in.',
        why: "it's only a link, so nobody has to give us access to their calendar.",
        mine: true,
      },
    ],
    hard: [
      {
        title: 'finding "CS 124" when someone types "cs124"',
        text: [
          'everyone writes course names differently, and a plain search misses most of them. i strip out spaces and symbols and ignore capitals, on both the search and the sessions, before comparing. "cs124", "CS 124" and "cs-124" all find the same thing.',
        ],
      },
    ],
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
    site: 'https://scarlettriverahair.com',
    role: 'design and code',
    status: 'live since january 2027',
    shots: [
      { src: '/projects/scarlett-rivera-hair.webp', says: 'the home page', alt: 'the top of the website, which says luxury cuts, laidback vibes, above a button to book an appointment' },
      { src: '/projects/scarlett-rivera-hair-walk.webp', says: 'from the home page to prices to weddings', alt: 'a recording of the home, services and bridal pages', video: true },
      { src: '/projects/scarlett-rivera-hair-services.webp', says: 'every service with its price', alt: 'a list of haircuts with their prices' },
      { src: '/projects/scarlett-rivera-hair-bridal.webp', says: 'the wedding page, with flowers drawn for it', alt: 'the bridal hair page, with line drawings of flowers on both sides' },
    ],
    problem: "someone choosing a stylist wants to see the work, know the price and book. and the stylist shouldn't need a programmer to add a photo.",
    how: [
      {
        part: 'a photo',
        with: 'one folder and one list',
        is: 'is all it takes to add to the gallery: put it in the folder, and write a line to describe it.',
        why: 'an editor with a login would be one more thing to run and keep safe.',
      },
      {
        part: 'the pages',
        with: 'react',
        is: 'are written in pieces, so the menu, the booking button and the footer exist once and appear on every page.',
      },
      {
        part: 'the build',
        with: 'babel and node',
        is: 'turns those pieces into four finished pages ahead of time, and writes the descriptions and site map search engines read.',
        why: "the first version, from 2025, drew everything in the visitor's browser. finished pages show up sooner, and a search engine can read them without running any code.",
      },
      {
        part: 'the gallery',
        with: 'javascript',
        is: 'measures each photo during the build and works out how the rows fit together.',
        why: 'measuring in the browser would make the page jump around as photos arrive.',
      },
      {
        part: 'hosting',
        with: 'cloudflare pages',
        is: 'rebuilds the site by itself whenever something changes on github.',
        why: 'the finished site is only files, so there is no server to look after.',
      },
    ],
    hard: [
      {
        title: 'photos of every shape, and no cropping',
        text: [
          "cropping a photo of someone's hair can cut off the part that matters, but photos of different shapes leave ragged gaps.",
          'the gallery works out how wide each photo has to be for its row to end level. it reads their shapes while the site is being built, so nothing jumps around as they load.',
        ],
      },
    ],
    numbers: [
      ['24', 'photos in the gallery, none of them cropped'],
      ['4', 'pages, written ahead of time'],
    ],
  },
]
