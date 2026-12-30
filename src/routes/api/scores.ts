import { createFileRoute } from '@tanstack/react-router'
import { addScore, startRun, top } from '../../server/scores'

const fresh = { headers: { 'Cache-Control': 'no-store' } }
const fromHere = (request: Request) => request.headers.get('Origin') === new URL(request.url).origin

export const Route = createFileRoute('/api/scores')({
  server: {
    handlers: {
      GET: async () => Response.json(await top(), fresh),
      // PUT starts a game, POST ends one
      PUT: async ({ request }) => (fromHere(request) ? Response.json({ run: await startRun() }, fresh) : new Response(null, { status: 403 })),
      POST: async ({ request }) => {
        if (!fromHere(request)) return new Response(null, { status: 403 })
        const result = await addScore(await request.json().catch(() => null))
        return Response.json({ result, top: await top() }, { status: result === 'ok' ? 200 : 400, ...fresh })
      },
    },
  },
})
