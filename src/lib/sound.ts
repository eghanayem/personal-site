// The site's own sounds, made in the browser. Off until a visitor turns them on.
let audio: AudioContext | undefined
let on = false
let tune: ReturnType<typeof setInterval> | undefined

function note(freq: number, when = 0, length = 0.16, loud = 0.07, type: OscillatorType = 'triangle') {
  if (!audio || !on) return
  const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + when
  o.type = type
  o.frequency.value = freq
  o.connect(g).connect(audio.destination)
  // Fading in and out quickly avoids the click that a sound makes when it starts or stops at full volume.
  // The fade ends just above 0 because an exponential one can't reach it.
  g.gain.setValueAtTime(0, at)
  g.gain.linearRampToValueAtTime(loud, at + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, at + length)
  o.start(at)
  o.stop(at + length + 0.02)
}

const chime = (list: number[]) => list.forEach((f, i) => note(f, i * 0.075, 0.3))
// The tune, in hertz. 0 is a rest.
const LINE = [262, 330, 392, 494, 440, 392, 330, 0, 220, 262, 330, 440, 392, 330, 294, 0]

function play() {
  if (tune || !on) return
  let i = 0
  tune = setInterval(() => {
    if (document.hidden || audio?.state !== 'running') return
    const f = LINE[i % LINE.length]
    if (f) note(f, 0, 0.55, 0.025, 'sine')
    // A low note under every eighth one, going back and forth between two
    if (i % 8 === 0) note(i % 16 ? 110 : 131, 0, 1.6, 0.035, 'sine')
    i++
  }, 330)
}

export function setSound(value: boolean) {
  on = value
  try { localStorage.setItem('site-sound', value ? 'on' : 'off') } catch {}
  if (value) {
    audio ??= new AudioContext()
    void audio.resume()
    chime([392, 523, 659])
    play()
  } else {
    clearInterval(tune)
    tune = undefined
  }
}

/** Remembers the last choice, and adds small sounds to links and buttons. Returns a function that undoes it. */
export function startSound(changed: (value: boolean) => void) {
  const wanted = () => {
    try { return localStorage.getItem('site-sound') === 'on' } catch { return false }
  }
  changed(wanted())
  // Browsers only allow sound after a click or key press, so a remembered "on" waits for one
  const wake = (e: Event) => {
    if (!wanted() || (e.target as Element).closest?.('#sound')) return
    on = true
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
    play()
  }
  const target = (e: Event) => (e.target as Element).closest?.('a, button')
  const over = (e: PointerEvent) => {
    const el = target(e)
    // Moving between the icon and the words inside one button shouldn't make the sound again
    if (el && !el.contains(e.relatedTarget as Node | null)) note(880, 0, 0.06, 0.02)
  }
  const click = (e: Event) => { if (target(e) && !(e.target as Element).closest('#sound')) chime([523, 659]) }
  addEventListener('pointerdown', wake, true)
  addEventListener('click', wake, true) // on phones, only a finished tap counts
  addEventListener('keydown', wake, true)
  addEventListener('pointerover', over)
  addEventListener('click', click)
  return () => {
    removeEventListener('pointerdown', wake, true)
    removeEventListener('click', wake, true)
    removeEventListener('keydown', wake, true)
    removeEventListener('pointerover', over)
    removeEventListener('click', click)
    clearInterval(tune)
    tune = undefined
  }
}
