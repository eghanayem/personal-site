import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { projects } from '../content'

export const Route = createFileRoute('/projects')({
  head: () => ({ meta: [{ title: 'projects · elias ghanayem' }] }),
  component: () => projects.map((p) => <Project key={p.name} {...p} />),
})

function Project(p: (typeof projects)[number]) {
  const [open, setOpen] = useState(false)
  const id = p.name.replaceAll(' ', '-')
  return (
    <div className={open ? 'project open' : 'project'}>
      <button className="row" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <b>{p.name}</b>
        <span className="when">{p.year}</span>
        <span>{p.line}</span>
      </button>
      <div className="more" id={id}>
        <div>
          <div className="detail">
            <p className="small">{p.when}</p>
            <p>{p.about}</p>
            {p.points.length > 0 && (
              <ul>
                {p.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            )}
            {p.event && <p className="small"><a href={p.event.link}>{p.event.name}</a> is {p.event.is}</p>}
            {p.aside && <p>{p.aside.before}<a href={p.aside.link}>{p.aside.words}</a>{p.aside.after}</p>}
            <p className="small">{p.stack}</p>
            {(p.site || p.code) && (
              <p className="links">
                {p.site && <a href={p.site}>see it live</a>}
                {p.code && <a href={p.code}>view code</a>}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
