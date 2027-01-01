import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { projects } from '../projects'

const SITE = 'https://me.eghan.workers.dev'

export const Route = createFileRoute('/projects/$slug')({
  loader: ({ params }) => {
    const at = projects.findIndex((p) => p.slug === params.slug)
    if (at < 0) throw notFound()
    return { at }
  },
  head: ({ loaderData }) => {
    const p = loaderData && projects[loaderData.at]
    if (!p) return {}
    const title = `${p.name} · elias ghanayem`
    return {
      meta: [
        { title },
        { name: 'description', content: p.line },
        { property: 'og:title', content: title },
        { property: 'og:description', content: p.line },
        ...(p.picture ? [{ property: 'og:image', content: SITE + p.picture.src }] : []),
      ],
    }
  },
  component: ProjectPage,
})

function ProjectPage() {
  const { at } = Route.useLoaderData()
  const p = projects[at]
  const next = projects[(at + 1) % projects.length]
  const facts = [['my part', p.role], ['team', p.team], ['when', p.when.split(' · ')[0]], ['status', p.status], ['built with', p.stack]]
  const points = <ul>{p.points.map((point) => <li key={point}>{point}</li>)}</ul>
  return (
    <article className="case">
      <p className="small"><Link to="/projects">all projects</Link></p>
      <h2 className="post-title">{p.name}</h2>
      <p className="lead">{p.line}</p>
      <p className="links">
        {p.site && <a href={p.site}>{p.siteIs ?? 'see it live'}</a>}
        <a href={p.code}>view code</a>
      </p>
      {p.picture && <img src={p.picture.src} alt={p.picture.alt} width={1200} height={750} />}
      <dl>{facts.map(([name, is]) => is && <div key={name}><dt>{name}</dt><dd>{is}</dd></div>)}</dl>

      <h3>the problem</h3>
      <p>{p.problem}</p>

      <h3>what it does</h3>
      {p.does && <p>{p.does}</p>}
      {!p.team && points}

      {p.team && <><h3>what i did</h3>{points}</>}

      <h3>how it works</h3>
      <ol className="flow">
        {p.how.map((step) => (
          <li key={step.part} className={step.mine ? 'mine' : undefined}>
            <b>{step.part}</b> {step.is}{step.mine && <small>my part</small>}
          </li>
        ))}
      </ol>

      <h3>the hard part: {p.hard.title}</h3>
      {p.hard.text.map((part) => <p key={part}>{part}</p>)}

      {p.numbers && (
        <>
          <h3>in numbers</h3>
          <dl>{p.numbers.map(([n, is]) => <div key={n}><dt><b>{n}</b></dt><dd>{is}</dd></div>)}</dl>
        </>
      )}

      {p.differently && <><h3>what i'd do differently</h3><p>{p.differently}</p></>}

      {p.event && <p className="small"><a href={p.event.link}>{p.event.name}</a> is {p.event.is}</p>}

      <Link className="row post-row next" to="/projects/$slug" params={{ slug: next.slug }}>
        <span>next project</span>
        <b>{next.name}</b>
        <span>{next.line}</span>
      </Link>
    </article>
  )
}
