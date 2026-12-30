import { createFileRoute } from '@tanstack/react-router'
import { startSignIn } from '../server/spotify'

// Elias visits this once every 6 months to connect Spotify
export const Route = createFileRoute('/connect')({ server: { handlers: { GET: ({ request }) => startSignIn(request) } } })
