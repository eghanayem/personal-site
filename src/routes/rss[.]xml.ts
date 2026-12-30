import { createFileRoute } from '@tanstack/react-router'
import { posts, toHtml } from '../lib/posts'

const safe = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const Route = createFileRoute('/rss.xml')({
  server: {
    handlers: {
      GET: ({ request }) => {
        const home = new URL(request.url).origin
        const items = posts.map((p) => {
          const url = `${home}/writing/${p.slug}`
          return `<item><title>${safe(p.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(`${p.date}T12:00:00Z`).toUTCString()}</pubDate><description>${safe(toHtml(p))}</description></item>`
        })
        const xml = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>elias ghanayem</title><link>${home}/writing</link><description>writing by elias ghanayem</description><atom:link href="${home}/rss.xml" rel="self" type="application/rss+xml"/>${items.join('')}</channel></rss>`
        return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
      },
    },
  },
})
