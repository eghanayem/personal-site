import { createFileRoute } from '@tanstack/react-router'
import { typing } from '../../server/monkeytype'

export const Route = createFileRoute('/api/typing')({
  server: { handlers: { GET: async () => Response.json(await typing(), { headers: { 'Cache-Control': 'public, max-age=300' } }) } },
})
