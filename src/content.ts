// The words on the site that you'll want to change by hand. Anything left empty is not shown.

export const about = {
  // {uiuc} becomes the school's name with its icon
  intro: "hey, i'm elias. i'm a first-gen computer science student at {uiuc}, class of 2029, from plainfield, illinois.",
  more: "i build software and the systems behind it. i care most about work that helps people, including the infrastructure nobody sees but everybody relies on. i also like to fail. i get back up, learn from the mistake and try again, even when i'm the underdog.",
  interests: 'systems, infrastructure, backend, agents, full stack, machine learning, robotics, embedded technology', // only cs here. everything else goes in `outside`
  looking: 'software engineering internships for summer 2027', // leave empty once you have one
  story: [
    "my new high school couldn't keep me on the band roster, so i took programming instead, and later became president of byte club. i lost 100 pounds between the summer before freshman year and the end of sophomore year. i was rejected from computer science here, accepted my offer to come in engineering undeclared, and then got into computer science off the waitlist.",
    "i don't think setbacks define who i am. but i think it's important to acknowledge everything that brought me here, because it empowers me to do meaningful work and care about my future.",
  ], // folded under "how i got here"
  outside: "i go to the gym, love shopping for vintage clothes and trying new foods, and i'm always listening to music. lately i've been racing people online in mario kart wii.", // a sentence or two about you when you're not at a computer
  // at the bottom of every page, above the email button
  contact: "i love meeting new people and hearing new ideas. if you want to collaborate, have an opportunity, or just want someone to chat with about software, ai and where technology is going, say hi.",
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
  {
    what: 'peer mentor', place: 'peer mentoring center', icon: '/places/illinois.png', link: 'https://siebelschool.illinois.edu/peermentoringcenter/elias-ghanayem',
    is: "a place in uiuc's computer science building where students can talk with other students about classes, clubs, internships and finding their way.",
    points: [
      'volunteer every week, helping students feel supported in and out of class',
      'come chat in person: tuesdays from 6 to 8 pm on the first floor of siebel, room 1214, when the center is open',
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
  { what: 'crew member', place: 'little caesars', icon: '/places/little-caesars.png', link: 'https://littlecaesars.com/en-us/', note: 'my first job, april to october 2024.' },
]

// Your recent places on Beli, newest first. Beli has no public feed, so these are typed in.
// The first one joins the song and film at the top; all of them show under "outside cs".
// Example: { name: 'a restaurant', score: '8.7' },
export const places: { name: string; score: string }[] = [
]

export const links = {
  github: 'https://github.com/eghanayem',
  linkedin: 'https://www.linkedin.com/in/eliasghanayem',
  listenbrainz: 'https://listenbrainz.org/user/eghan/',
  letterboxd: 'https://letterboxd.com/eghanayem/',
  beli: 'https://beliapp.co/app/eliasghanayem',
  monkeytype: 'https://monkeytype.com/profile/eghan',
  uiuc: 'https://illinois.edu/',
  wii: 'https://rwfc.net/player/3526-5399-9859',
}
