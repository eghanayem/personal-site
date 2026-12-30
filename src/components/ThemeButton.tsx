import { useEffect, useState } from 'react'

export function ThemeButton() {
  const [night, setNight] = useState(false)
  useEffect(() => setNight(document.documentElement.dataset.theme === 'night'), [])
  const flip = () => {
    const theme = night ? 'day' : 'night'
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch {}
    setNight(!night)
    dispatchEvent(new Event('themechange'))
  }
  const label = night ? 'day mode' : 'night mode'
  return (
    <button id="theme" type="button" onClick={flip} aria-label={`switch to ${label}`} title={label}>
      <svg className="icon sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      <svg className="icon moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.8 8.8 0 1 1 9.8 3.5a7 7 0 0 0 10.7 10.7z" /></svg>
    </button>
  )
}
