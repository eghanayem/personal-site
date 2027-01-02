import { useRef, useState } from 'react'
import type { Project } from '../projects'

// A row you can swipe, with a caption under everything. Videos only download once someone presses play, and start muted.
export function Slides({ shots }: { shots: NonNullable<Project['shots']> }) {
  const row = useRef<HTMLUListElement>(null)
  const [at, setAt] = useState(0)

  const go = (to: number) => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    row.current?.scrollTo({ left: to * row.current.clientWidth, behavior: still ? 'instant' : 'smooth' })
  }
  const scrolled = () => {
    const el = row.current!
    const now = Math.round(el.scrollLeft / el.clientWidth)
    if (now === at) return
    setAt(now)
    el.querySelectorAll('video').forEach((video) => video.pause())
  }

  return (
    <section className="slides" aria-label="pictures and videos">
      <ul ref={row} onScroll={scrolled} tabIndex={0}>
        {shots.map((shot, i) => (
          <li key={shot.src}>
            <figure>
              {shot.video
                ? <video src={shot.src.replace('.webp', '.mp4')} poster={shot.src} aria-label={shot.alt} controls muted playsInline preload="none" width={1200} height={750} />
                : <img src={shot.src} alt={shot.alt} loading={i ? 'lazy' : undefined} width={1200} height={750} />}
              <figcaption>{shot.says}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {shots.length > 1 && (
        <p>
          <button onClick={() => go(at - 1)} disabled={at === 0} aria-label="previous">‹</button>
          <span aria-live="polite">{at + 1} of {shots.length}</span>
          <button onClick={() => go(at + 1)} disabled={at === shots.length - 1} aria-label="next">›</button>
        </p>
      )}
    </section>
  )
}
