import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { Slides } from '../components/Slides'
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
        ...(p.shots ? [{ property: 'og:image', content: SITE + p.shots[0].src }] : []),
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
      {p.shots && <Slides shots={p.shots} />}
      <dl>{facts.map(([name, is]) => is && <div key={name}><dt>{name}</dt><dd>{is}</dd></div>)}</dl>

      <h3>the problem</h3>
      <p>{p.problem}</p>

      <h3>what it does</h3>
      {p.does && <p>{p.does}</p>}
      {!p.team && points}

      {p.team && <><h3>what i did</h3>{points}</>}

      <h3>how it's built</h3>
      <p>each part, what it's made with, and how it connects to the rest.{p.team && ' the filled dots are mine.'}</p>
      <ol className="flow">
        {p.how.map((step) => (
          <li key={step.part} className={step.mine ? 'mine' : undefined}>
            <b>{step.part}</b> <small>{step.with}{step.mine && <em> · my part</em>}</small>
            <p>{step.is}</p>
            {step.why && <p className="why"><b>why:</b> {step.why}</p>}
          </li>
        ))}
      </ol>

      {p.hard.map((hard) => (
        <section key={hard.title}>
          <h3>a hard part: {hard.title}</h3>
          {hard.text.map((part) => <p key={part}>{part}</p>)}
        </section>
      ))}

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
