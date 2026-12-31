import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Place } from '../components/Place'
import { about, links, otherJobs, places } from '../content'
import type { Typing, Wii } from '../lib/types'

export const Route = createFileRoute('/outside')({
  head: () => ({ meta: [{ title: 'outside cs · elias ghanayem' }] }),
  component: Outside,
})

const CODE = '3526-5399-9859'

function Outside() {
  const [wii, setWii] = useState<Wii | null>(null)
  useEffect(() => { fetch('/api/wii').then((r) => (r.ok ? r.json() : null)).then((w) => setWii(w as Wii | null), () => {}) }, [])
  const [typing, setTyping] = useState<Typing | null>(null)
  useEffect(() => { fetch('/api/typing').then((r) => (r.ok ? r.json() : null)).then((t) => setTyping(t as Typing | null), () => {}) }, [])
  const [note, setNote] = useState('copy')
  const copy = async () => {
    setNote(await navigator.clipboard.writeText(CODE).then(() => 'copied', () => 'select it to copy'))
    setTimeout(() => setNote('copy'), 1500)
  }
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
        <div>
          <dt>typing</dt>
          <dd>
            <Place place={typing ? `${typing.wpm} wpm` : 'eghan'} icon="/places/monkeytype.png" link={links.monkeytype} /> on monkeytype
            {typing && <small>best 15 seconds, {typing.acc}% accurate</small>}
          </dd>
        </div>
        <div>
          <dt>
            racing
            {wii?.mii && <img className="mii" src={`data:image/png;base64,${wii.mii}`} alt="my mii" width={72} height={72} />}
          </dt>
          <dd>
            <Place place="mario kart wii" icon="/places/wii.png" /> online, with the <a href={links.retro}>retro rewind</a> mod
            {wii && (
              <small>
                {wii.vr.toLocaleString('en-US')} rating{wii.week > 0 && `, up ${wii.week.toLocaleString('en-US')} this week`}<br />
                last online {new Date(wii.seen).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }).toLowerCase()}
              </small>
            )}
            <small>friend code:</small>
            <span className="code">
              <a href={links.wii}>{CODE}</a>
              <button className="copy plain" type="button" onClick={copy}>{note}</button>
            </span>
          </dd>
        </div>
      </dl>
      <h2>other jobs</h2>
      <ul className="roles">
        {otherJobs.map((job) => <li key={job.place}>{job.what} @ <Place {...job} />{job.note && <span>{job.note}</span>}</li>)}
      </ul>
    </>
  )
}
