import { createFileRoute } from '@tanstack/react-router'
import { about, currently, links, previously, projects } from '../content'
import { Email } from '../components/Footer'

export const Route = createFileRoute('/home')({ component: Home })

function Home() {
  const [before, after] = about.intro.split('{uiuc}')
  return (
    <>
      <p className="lead">{before}<Place place="the university of illinois" icon="/places/illinois.png" link={links.uiuc} />{after}</p>
      {about.more && <p>{about.more}</p>}
      {about.looking && <p><strong>looking for {about.looking}.</strong></p>}
      <h2>currently</h2>
      <Roles list={currently} />
      <dl>
        <div>
          <dt>building</dt>
          <dd>
            <a href={projects[0].code}>tortes</a>, a time and habit tracker
          </dd>
        </div>
        <div>
          <dt>freelance</dt>
          <dd>
            websites for people and small businesses, like <a href={projects.at(-1)!.code}>scarlett rivera hair</a>. want one? <Email label="email me" />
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
          <ul>{r.points.map((point) => <li key={point}>{point}</li>)}</ul>
        </details>
      </li>
    ))}
  </ul>
)
