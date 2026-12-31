import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { about, links, otherJobs } from '../content'

export const Route = createFileRoute('/outside')({
  head: () => ({ meta: [{ title: 'outside cs · elias ghanayem' }] }),
  component: Outside,
})

const CODE = '3526-5399-9859'

function Outside() {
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
        <div><dt>food</dt><dd><a href={links.beli}>eliasghanayem</a> on beli</dd></div>
        <div>
          <dt>wii friend code</dt>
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
