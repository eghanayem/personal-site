import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { longDate, posts, toHtml } from '../lib/posts'

export const Route = createFileRoute('/writing/$slug')({
  loader: ({ params }) => {
    const post = posts.find((p) => p.slug === params.slug)
    if (!post) throw notFound()
    return { title: post.title, date: post.date, html: toHtml(post) }
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.title ?? 'writing'} · elias ghanayem` }] }),
  component: Post,
})

function Post() {
  const post = Route.useLoaderData()
  return (
    <article>
      <h2 className="post-title">{post.title}</h2>
      <p className="small"><time dateTime={post.date}>{longDate(post.date)}</time></p>
      {/* The posts are files in this repository, so their html is trusted */}
      <div className="post" dangerouslySetInnerHTML={{ __html: post.html }} />
      <p className="small"><Link to="/writing" resetScroll={false}>all writing</Link></p>
    </article>
  )
}
