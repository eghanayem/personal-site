import type { Skyline } from './skyline'

const EASE = 'cubic-bezier(.5, 0, .2, 1)', TIME = 1100

/** Start on the channel menu leads here: the full-screen skyline and name shrink into their places on the page. */
export async function arrive(city: HTMLCanvasElement, skyline: Skyline) {
  const root = document.documentElement
  if (location.hash !== '#arrive') return
  history.replaceState(history.state, '', '/home')
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return root.classList.remove('arriving')
  await document.fonts.ready
  scrollTo(0, 0)

  const title = document.querySelector('h1')!
  const cover = document.createElement('div')
  cover.className = 'arrival'
  cover.innerHTML = '<div class="back"></div><canvas width="184" height="72"></canvas><span>elias ghanayem</span>'
  const [back, picture, name] = [...cover.children] as [HTMLElement, HTMLCanvasElement, HTMLElement]
  name.style.fontSize = getComputedStyle(title).fontSize
  document.body.appendChild(cover)
  skyline.copyTo(picture)

  const range = document.createRange()
  range.selectNodeContents(title)
  // Measure where things end up first, then animate from full screen to there
  const c = city.getBoundingClientRect(), n = range.getBoundingClientRect()
  const w = name.offsetWidth, h = name.offsetHeight, big = Math.min((innerWidth * 0.72) / w, (innerHeight * 0.5) / h), small = n.width / w
  const place = (x: number, y: number, k: number) => `translate(${x}px, ${y}px) scale(${k})`

  root.classList.remove('arriving')
  root.classList.add('landing')
  const options = { duration: TIME, delay: 200, easing: EASE, fill: 'both' } as const
  back.animate({ opacity: [1, 0] }, { duration: 700, delay: 350, easing: 'ease', fill: 'both' })
  picture.animate([
    { left: 0, top: 0, width: `${innerWidth}px`, height: `${innerHeight}px` },
    { left: `${c.left}px`, top: `${c.top}px`, width: `${c.width}px`, height: `${c.height}px` },
  ], options)
  name.animate([
    { transform: place((innerWidth - w * big) / 2, (innerHeight - h * big) / 2, big), color: '#fff', textShadow: '0 2px 0 #10203c, 0 0 14px #10203ccc' },
    { transform: place(n.left, n.top + (n.height - h * small) / 2, small), color: getComputedStyle(title).color, textShadow: '0 0 0 transparent, 0 0 0 transparent' },
  ], options)
  // A timer and not the animation's own ending, which can stall in a background tab
  await new Promise((r) => setTimeout(r, TIME + 250))
  skyline.copyTo(null)
  root.classList.remove('landing')
  cover.remove()
}
