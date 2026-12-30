import { createFileRoute } from '@tanstack/react-router'
import { lastFilm } from '../../server/letterboxd'

export const Route = createFileRoute('/api/film')({
  server: { handlers: { GET: async () => Response.json(await lastFilm(), { headers: { 'Cache-Control': 'public, max-age=300' } }) } },
})
