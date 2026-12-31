import { createFileRoute } from '@tanstack/react-router'
import { about, projects } from '../content'

export const Route = createFileRoute('/home')({ component: Home })

function Home() {
  return (
    <>
      <p className="lead">{about.intro}</p>
      {about.more && <p>{about.more}</p>}
      <h2>lately</h2>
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
    </>
  )
}
