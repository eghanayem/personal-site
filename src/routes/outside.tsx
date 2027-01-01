import { createFileRoute } from '@tanstack/react-router'
import { Place } from '../components/Place'
import { about, links, otherJobs, places } from '../content'

export const Route = createFileRoute('/outside')({
  head: () => ({ meta: [{ title: 'outside cs · elias ghanayem' }] }),
  component: Outside,
})

function Outside() {
  return (
    <>
      {about.outside && <p>{about.outside}</p>}
      <dl>
        <div><dt>music</dt><dd><Place place="eghan" icon="/places/listenbrainz.svg" link={links.listenbrainz} /> on listenbrainz</dd></div>
        <div><dt>films</dt><dd><Place place="eghanayem" icon="/places/letterboxd.svg" link={links.letterboxd} /> on letterboxd</dd></div>
        <div>
          <dt>food</dt>
          <dd>
            <Place place="eliasghanayem" icon="/places/beli.png" link={links.beli} /> on beli
            {places.length > 0 && <ul className="places">{places.map((p) => <li key={p.name}>{p.name} <small>{p.score}</small></li>)}</ul>}
          </dd>
        </div>
        <div><dt>typing</dt><dd><Place place="eghan" icon="/places/monkeytype.svg" link={links.monkeytype} /> on monkeytype</dd></div>
        <div><dt>racing</dt><dd><Place place="3526-5399-9859" icon="/places/wii.png" link={links.wii} /> on retro rewind (mario kart wii)</dd></div>
      </dl>
      <h2>other jobs</h2>
      <ul className="roles">
        {otherJobs.map((job) => <li key={job.place}>{job.what} @ <Place {...job} />{job.note && <span>{job.note}</span>}</li>)}
      </ul>
    </>
  )
}
