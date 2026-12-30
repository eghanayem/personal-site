import { Link, createFileRoute } from '@tanstack/react-router'
import { longDate, posts } from '../lib/posts'

export const Route = createFileRoute('/writing/')({
  head: () => ({ meta: [{ title: 'writing · elias ghanayem' }] }),
  component: Writing,
})

function Writing() {
  return (
    <>
      {posts.length === 0 && <p>nothing here yet.</p>}
      {posts.map((p) => (
        <div className="project" key={p.slug}>
          <Link className="row post-row" to="/writing/$slug" params={{ slug: p.slug }}>
            <b>{p.title}</b>
            <time className="when" dateTime={p.date}>{longDate(p.date)}</time>
            <span>{p.summary}</span>
          </Link>
        </div>
      ))}
      <p className="small feed">
        <a href="/rss.xml">rss feed</a>
      </p>
    </>
  )
}
