import { createFileRoute } from '@tanstack/react-router'
import { wii } from '../../server/wii'

export const Route = createFileRoute('/api/wii')({
  server: { handlers: { GET: async () => Response.json(await wii(), { headers: { 'Cache-Control': 'public, max-age=300' } }) } },
})
