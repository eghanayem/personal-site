import { useEffect, useState } from 'react'
import { setSound, startSound } from '../lib/sound'

export function SoundButton() {
  const [on, setOn] = useState(false)
  useEffect(() => startSound(setOn), [])
  const label = on ? 'turn sound off' : 'turn sound on'
  return (
    <button id="sound" type="button" aria-label={label} title={label} onClick={() => { setSound(!on); setOn(!on) }}>
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
        <path d={on ? 'M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.5a7.8 7.8 0 0 1 0 11' : 'M16 9.8l4.5 4.5M20.5 9.8L16 14.3'} />
      </svg>
    </button>
  )
}
