import { createFileRoute } from '@tanstack/react-router'
import { about, currently, previously, projects } from '../content'

export const Route = createFileRoute('/home')({ component: Home })

function Home() {
  return (
    <>
      <p className="lead">{about.intro}</p>
      {about.more && <p>{about.more}</p>}
      <h2>currently</h2>
      <Roles list={currently} />
      <dl>
        <div>
          <dt>building</dt>
          <dd>
            <a href={projects[0].code}>tortes</a>, a time and habit tracker
          </dd>
        </div>
        {about.into && (
          <div>
            <dt>into</dt>
            <dd>{about.into}</dd>
          </div>
        )}
      </dl>
      {previously.length > 0 && <><h2>previously</h2><Roles list={previously} /></>}
      <details className="story">
        <summary>how i got here</summary>
        {about.story.map((part) => <p key={part}>{part}</p>)}
      </details>
    </>
  )
}

const Place = ({ place, icon, link }: { place: string; icon: string; link?: string }) => {
  const inside = <><img src={icon} alt="" width={18} height={18} />{place}</>
  return link ? <a href={link}>{inside}</a> : <span className="place">{inside}</span>
}

const Roles = ({ list }: { list: typeof currently }) => (
  <ul className="roles">
    {list.map((r) => (
      <li key={r.place}>
        {r.what} @ <Place {...r} />{r.at && <>, <Place {...r.at} /></>}
        <details>
          <summary aria-label={`about ${r.place}`} />
          <span>{r.is}</span>
          <p>{r.line}</p>
        </details>
      </li>
    ))}
  </ul>
)
