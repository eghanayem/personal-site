import { createFileRoute } from '@tanstack/react-router'
import { poster } from '../../server/letterboxd'

export const Route = createFileRoute('/api/poster')({ server: { handlers: { GET: () => poster() } } })
