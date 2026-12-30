import { createFileRoute } from '@tanstack/react-router'
import { finishSignIn } from '../server/spotify'

export const Route = createFileRoute('/callback')({ server: { handlers: { GET: ({ request }) => finishSignIn(request) } } })
