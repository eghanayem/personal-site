import { posts } from '../lib/posts'
import { Link, createFileRoute } from '@tanstack/react-router'
import { about, currently, links, previously, projects } from '../content'
import type { MouseEvent } from 'react'
import { Place } from '../components/Place'

const codeOf = (name: string) => projects.find((p) => p.name === name)?.code
const STORY = 'how-i-got-here' // the link shows up once posts/how-i-got-here.md is published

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
            <a href={codeOf('tortes')}>tortes</a>, a time and habit tracker
          </dd>
        </div>
        <div>
          <dt>freelance</dt>
          <dd>
            websites for people and small businesses, like <a href={codeOf('scarlett rivera hair')}>scarlett rivera hair</a>. want one? <a href="#contact" onClick={toFooter}>get in touch</a>
          </dd>
        </div>
        <div>
          <dt>interests</dt>
          <dd>
            in cs: {about.interests.cs}
            <br />
            <Link to="/outside" resetScroll={false}>outside cs</Link>: {about.interests.outside}
          </dd>
        </div>
      </dl>
      {previously.length > 0 && <><h2>previously</h2><Roles list={previously} /></>}
      <details className="story">
        <summary>how i got here</summary>
        {about.story.map((part) => <p key={part}>{part}</p>)}
        {posts.some((p) => p.slug === STORY) && <p><Link to="/writing/$slug" params={{ slug: STORY }}>read the whole story</Link></p>}
      </details>
    </>
  )
}

/** Glides down to the footer, then lifts its links so they're easy to spot */
function toFooter(e: MouseEvent) {
  const icons = document.querySelector('#contact')
  if (!icons) return
  e.preventDefault()
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  icons.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' })
  icons.classList.remove('hello')
  setTimeout(() => icons.classList.add('hello'), still ? 0 : 450)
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
