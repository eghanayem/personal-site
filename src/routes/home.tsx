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
    </>
  )
}

const Roles = ({ list }: { list: typeof currently }) => (
  <ul className="roles">
    {list.map((r) => (
      <li key={r.place}>
        {r.what} @ <a href={r.link}><img src={r.icon} alt="" width={18} height={18} />{r.place}</a>
        <details>
          <summary aria-label={`about ${r.place}`} />
          <span>{r.is}</span>
          <p>{r.line}</p>
        </details>
      </li>
    ))}
  </ul>
)
