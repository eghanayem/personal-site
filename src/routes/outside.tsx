import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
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
        <div><dt>music</dt><dd><a href={links.spotify}>my spotify</a></dd></div>
        <div><dt>films</dt><dd><a href={links.letterboxd}>eejaythegoat</a> on letterboxd</dd></div>
        <div><dt>food</dt><dd><a href={links.beli}>eliasghanayem</a> on beli{places.length > 0 && <ul className="places">{places.map((p) => <li key={p.name}>{p.name} <small>{p.score}</small></li>)}</ul>}</dd></div>
        <div><dt>typing</dt><dd><a href={links.monkeytype}>{typing ? `${typing.wpm} wpm` : 'eghan'}</a> on monkeytype{typing && `, ${typing.acc}% accurate over 15 seconds`}</dd></div>
        <div>
          <dt>mario kart wii</dt>
          <dd className="wii">
            {wii?.mii && <img src={`data:image/png;base64,${wii.mii}`} alt="my mii" width={72} height={72} />}
            {wii && (
              <span>
                {wii.vr.toLocaleString('en-US')} vr{wii.week > 0 && `, up ${wii.week.toLocaleString('en-US')} this week`}
                <small>last online {new Date(wii.seen).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }).toLowerCase()}</small>
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt>friend code</dt>
          <dd>
            <a href={links.wii}>{CODE}</a>
            <button className="copy plain" type="button" onClick={copy}>{note}</button>
          </dd>
        </div>
      </dl>
      <h2>other jobs</h2>
      <ul className="roles">
        {otherJobs.map((job) => <li key={job.place}>{job.what} @ {job.link ? <a href={job.link}><img src={job.icon} alt="" width={18} height={18} />{job.place}</a> : job.place}{job.note && <span>{job.note}</span>}</li>)}
      </ul>
    </>
  )
}
