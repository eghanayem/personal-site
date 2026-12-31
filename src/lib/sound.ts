// The gamepad's sounds are in public/games/sound.js, which its games and the channel menu use too.
// The rest of the site is silent, so nothing is downloaded until someone opens the gamepad.
type Sound = {
  on: boolean
  changed: (on: boolean) => void
  set: (on: boolean) => void
  tune: (name: 'gamepad' | null) => void
  play: (name: 'open' | 'pick' | 'back') => void
}
declare global { interface Window { Sound?: Sound } }

let loading: Promise<Sound | undefined> | undefined

/** Downloads the sounds once. If that fails, the gamepad still works, just quietly. */
export const loadSound = () => (loading ??= new Promise((done) => {
  const script = document.createElement('script')
  script.src = '/games/sound.js'
  script.onload = () => done(window.Sound)
  script.onerror = () => { loading = undefined; done(undefined) }
  document.head.appendChild(script)
}))
