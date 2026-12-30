import { createFileRoute } from '@tanstack/react-router'
import { currentSong } from '../../server/spotify'

export const Route = createFileRoute('/api/song')({
  server: { handlers: { GET: async () => Response.json(await currentSong(), { headers: { 'Cache-Control': 'no-store' } }) } },
})
