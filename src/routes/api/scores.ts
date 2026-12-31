import { createFileRoute } from '@tanstack/react-router'
import { addScore, finishLevel, startRun, top, type Game } from '../../server/scores'

const fresh = { headers: { 'Cache-Control': 'no-store' } }
const gameOf = (request: Request): Game => (new URL(request.url).searchParams.get('game') === 'tengen' ? 'tengen' : 'dodger')

/** Only this site's own games can change anything */
const fromHere = (answer: (game: Game, body: Record<string, unknown>) => Promise<Response>) => async ({ request }: { request: Request }) => {
  if (request.headers.get('Origin') !== new URL(request.url).origin) return new Response(null, { status: 403 })
  const body: unknown = await request.json().catch(() => null)
  return answer(gameOf(request), body && typeof body === 'object' ? (body as Record<string, unknown>) : {})
}

export const Route = createFileRoute('/api/scores')({
  server: {
    handlers: {
      GET: async ({ request }) => Response.json(await top(gameOf(request)), fresh),
      // PUT starts a game, PATCH completes a tengen level, POST puts a score on the board
      PUT: fromHere(async (game, body) => Response.json(await startRun(game, body), fresh)),
      PATCH: fromHere(async (_, body) => Response.json(await finishLevel(body), fresh)),
      POST: fromHere(async (game, body) => {
        const result = await addScore(game, body)
        return Response.json({ result, top: await top(game) }, { status: result === 'ok' ? 200 : 400, ...fresh })
      }),
    },
  },
})
